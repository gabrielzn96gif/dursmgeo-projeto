import { createApp, markRaw } from 'vue';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import '../css/style.css';
import malhaSvg from '../assets/mapa-natal.svg?raw';
import { bairros } from '../dados/bairros.json';

const AREA = { x: 88, y: 278, largura: 784, altura: 554 };
const ZOOM_MAXIMO = 2.75;
const ENQUADRAMENTO = { x: AREA.x, y: AREA.y, zoom: 1 };
const ordenarPorNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');
const opcoesDeBairro = bairros.filter(bairro => bairro.selecionavel).sort(ordenarPorNome);
const bairroPorId = new Map(opcoesDeBairro.map(bairro => [bairro.id, bairro]));
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor));

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

// Calcula a posição em coordenadas do SVG, antes da transformação da câmera.
function medirBairro(svg, vetor) {
  const caixa = vetor.getBBox();
  const matriz = svg.getScreenCTM().inverse().multiply(vetor.getScreenCTM());
  const converter = (x, y) => new DOMPoint(x, y).matrixTransform(matriz);
  const inicio = converter(caixa.x, caixa.y);
  const fim = converter(caixa.x + caixa.width, caixa.y + caixa.height);
  const centro = new DOMPoint(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  let ancora = centro;
  let menorDistancia = Infinity;

  // O centro do retângulo pode cair fora de um bairro côncavo ou com recortes.
  if (!vetor.isPointInFill(centro)) {
    for (let coluna = 1; coluna < 12; coluna++) {
      for (let linha = 1; linha < 12; linha++) {
        const ponto = new DOMPoint(caixa.x + coluna * caixa.width / 12, caixa.y + linha * caixa.height / 12);
        const distancia = Math.hypot(ponto.x - centro.x, ponto.y - centro.y);
        if (distancia < menorDistancia && vetor.isPointInFill(ponto)) {
          ancora = ponto;
          menorDistancia = distancia;
        }
      }
    }
  }
  return {
    centro: converter(centro.x, centro.y),
    ancora: vetor.id === 'Ponta_Negra' ? { x: 590.375, y: 760.125 } : converter(ancora.x, ancora.y),
    largura: fim.x - inicio.x,
    altura: fim.y - inicio.y,
  };
}

createApp({
  data() {
    return {
      malhaSvg,
      bairroSelecionadoId: null,
      busca: '',
      listaAberta: false,
      filtrar: false,
      indiceAtivo: -1,
      camera: { ...ENQUADRAMENTO },
      larguraCanvas: 0,
      alturaCanvas: 0,
      tooltip: null,
      arrastando: false,
      mapa: markRaw({ svg: null, vetores: new Map(), medidas: new Map(), animacao: 0, arraste: null, ignorarClique: false }),
    };
  },
  computed: {
    bairroSelecionado() {
      return bairroPorId.get(this.bairroSelecionadoId);
    },
    opcoes() {
      const termo = this.filtrar ? normalizar(this.busca) : '';
      return opcoesDeBairro.filter(bairro => normalizar(bairro.nome).includes(termo));
    },
    opcaoAtiva() {
      return this.listaAberta ? this.opcoes[this.indiceAtivo] : null;
    },
    ampliado() {
      return this.camera.zoom > 1.001;
    },
    zoomMaximo() {
      return this.camera.zoom >= ZOOM_MAXIMO - 0.001;
    },
    marcador() {
      const medida = this.mapa.medidas.get(this.bairroSelecionadoId);
      if (!medida || !this.larguraCanvas) return null;
      const { x, y, zoom } = this.camera;
      const px = (medida.ancora.x - x) * zoom * this.larguraCanvas / AREA.largura;
      const py = (medida.ancora.y - y) * zoom * this.alturaCanvas / AREA.altura;
      if (px < 8 || px > this.larguraCanvas - 8 || py < 8 || py > this.alturaCanvas - 8) return null;
      const esquerda = this.larguraCanvas - px < Math.min(196, this.larguraCanvas * .32 + 28);
      return {
        estilo: { left: px + 'px', top: py + 'px' },
        esquerda,
        acima: !this.ampliado || this.alturaCanvas - py < 62,
      };
    },
  },
  mounted() {
    const svg = this.$refs.mapa.querySelector('svg');
    svg.setAttribute('role', 'group');
    svg.setAttribute('aria-label', 'Mapa de Natal. Você também pode selecionar um bairro no campo de busca.');
    this.mapa.svg = svg;
    this.mapa.observador = new ResizeObserver(([entrada]) => {
      this.larguraCanvas = entrada.contentRect.width;
      this.alturaCanvas = entrada.contentRect.height;
      this.tooltip = null;
    });
    this.mapa.observador.observe(this.$refs.canvas);

    for (const vetor of svg.querySelectorAll('#RN_NATAL_bairros > path')) {
      const bairro = bairroPorId.get(vetor.id);
      if (!bairro) continue;
      vetor.dataset.bairro = bairro.id;
      vetor.setAttribute('role', 'button');
      // O campo pesquisável oferece navegação de teclado equivalente sem 37 paradas no Tab.
      vetor.setAttribute('tabindex', '-1');
      vetor.setAttribute('aria-label', bairro.nome);
      vetor.setAttribute('aria-pressed', 'false');
      this.mapa.vetores.set(bairro.id, vetor);
    }
    this.aplicarCamera(ENQUADRAMENTO);
  },
  beforeUnmount() {
    this.mapa.observador?.disconnect();
    cancelAnimationFrame(this.mapa.animacao);
  },
  methods: {
    // Mapa e busca usam a mesma seleção. O painel e o marcador leem este único ID.
    selecionarBairro(id) {
      const vetor = this.mapa.vetores.get(id);
      if (!vetor) return;
      // O SVG ainda está oculto pelo v-cloak durante mounted. Meça com o mapa visível.
      const medida = this.mapa.medidas.get(id) ?? medirBairro(this.mapa.svg, vetor);
      this.mapa.medidas.set(id, medida);
      this.mapa.vetores.get(this.bairroSelecionadoId)?.setAttribute('aria-pressed', 'false');
      this.bairroSelecionadoId = id;
      vetor.setAttribute('aria-pressed', 'true');
      this.tooltip = null;
      this.fecharLista();
      this.$refs.perfil.scrollTop = 0;
      const escala = Math.min(AREA.largura / medida.largura, AREA.altura / medida.altura);
      const zoom = limitar(escala * 0.43, 1.22, 1.65);
      this.moverCamera(this.cameraCentrada(medida.centro, zoom));
    },
    selecionarOpcao(id) {
      this.selecionarBairro(id);
      this.$refs.busca.focus({ preventScroll: true });
    },
    limparSelecao() {
      this.mapa.vetores.get(this.bairroSelecionadoId)?.setAttribute('aria-pressed', 'false');
      this.bairroSelecionadoId = null;
      this.tooltip = null;
      this.fecharLista();
      this.restaurarEnquadramento();
      this.$refs.busca.focus({ preventScroll: true });
    },
    abrirLista() {
      this.listaAberta = true;
    },
    fecharLista() {
      this.listaAberta = false;
      this.filtrar = false;
      this.indiceAtivo = -1;
      this.busca = this.bairroSelecionado?.nome ?? '';
    },
    alternarLista() {
      if (this.listaAberta) {
        this.fecharLista();
        return;
      }
      this.abrirLista();
      this.$refs.busca.focus();
    },
    digitarBusca(evento) {
      this.busca = evento.target.value;
      this.filtrar = true;
      this.indiceAtivo = -1;
      this.abrirLista();
    },
    verificarSaidaDeFoco(evento) {
      if (!this.$refs.buscador.contains(evento.relatedTarget)) this.fecharLista();
    },
    teclaDaBusca(evento) {
      const { key } = evento;
      if (key === 'Escape' && this.listaAberta) {
        evento.preventDefault();
        this.fecharLista();
      }
      if (key === 'Enter' && this.listaAberta) {
        const opcao = this.opcaoAtiva ?? (this.opcoes.length === 1 ? this.opcoes[0] : null);
        if (opcao) this.selecionarOpcao(opcao.id);
      }
      if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
      evento.preventDefault();
      this.abrirLista();
      if (!this.opcoes.length) return;
      const direcao = key === 'ArrowDown' ? 1 : -1;
      const base = this.indiceAtivo === -1 && direcao < 0 ? 0 : this.indiceAtivo;
      this.indiceAtivo = (base + direcao + this.opcoes.length) % this.opcoes.length;
      this.$nextTick(() => {
        if (this.opcaoAtiva) document.getElementById('opcao-' + this.opcaoAtiva.id)?.scrollIntoView({ block: 'nearest' });
      });
    },
    clicarNoMapa(evento) {
      if (this.mapa.ignorarClique) {
        this.mapa.ignorarClique = false;
        return;
      }
      const id = evento.target.closest('[data-bairro]')?.dataset.bairro;
      if (id) this.selecionarBairro(id);
    },
    teclaNoMapa(evento) {
      if ((evento.key === 'Enter' || evento.key === ' ') && evento.target.dataset.bairro) {
        evento.preventDefault();
        this.selecionarBairro(evento.target.dataset.bairro);
      }
    },
    mostrarTooltip(evento) {
      if (evento.pointerType !== 'mouse' || this.arrastando) return;
      const id = evento.target.closest('[data-bairro]')?.dataset.bairro;
      const bairro = bairroPorId.get(id);
      this.tooltip = null;
      if (bairro && id !== this.bairroSelecionadoId) {
        const caixa = this.$refs.canvas.getBoundingClientRect();
        this.tooltip = {
          nome: bairro.nome,
          estilo: {
            left: limitar(evento.clientX - caixa.left, 72, caixa.width - 72) + 'px',
            top: Math.max(53, evento.clientY - caixa.top - 12) + 'px',
          },
        };
      }
    },
    cameraCentrada(ponto, zoom) {
      return {
        zoom,
        x: ponto.x - AREA.largura / (2 * zoom),
        y: ponto.y - AREA.altura / (2 * zoom),
      };
    },
    aplicarCamera(camera) {
      const zoom = limitar(camera.zoom, 1, ZOOM_MAXIMO);
      const largura = AREA.largura / zoom;
      const altura = AREA.altura / zoom;
      const x = limitar(camera.x, AREA.x, AREA.x + AREA.largura - largura);
      const y = limitar(camera.y, AREA.y, AREA.y + AREA.altura - altura);
      this.camera = { x, y, zoom };
      this.mapa.svg.setAttribute('viewBox', [x, y, largura, altura].join(' '));
    },
    // Interpola a janela do SVG. Os caminhos vetoriais ficam intactos em qualquer zoom.
    moverCamera(destino) {
      cancelAnimationFrame(this.mapa.animacao);
      const origem = { ...this.camera };
      const inicio = performance.now();
      const duracao = reduzirMovimento.matches ? 0 : 340;
      const passo = agora => {
        const progresso = duracao ? limitar((agora - inicio) / duracao, 0, 1) : 1;
        const curva = 1 - (1 - progresso) ** 3;
        this.aplicarCamera({
          x: origem.x + (destino.x - origem.x) * curva,
          y: origem.y + (destino.y - origem.y) * curva,
          zoom: origem.zoom + (destino.zoom - origem.zoom) * curva,
        });
        if (progresso < 1) this.mapa.animacao = requestAnimationFrame(passo);
      };
      passo(inicio);
    },
    alterarZoom(direcao) {
      const { x, y, zoom } = this.camera;
      const centro = { x: x + AREA.largura / (2 * zoom), y: y + AREA.altura / (2 * zoom) };
      const novoZoom = limitar(zoom * (1.3 ** direcao), 1, ZOOM_MAXIMO);
      this.moverCamera(this.cameraCentrada(centro, novoZoom));
    },
    restaurarEnquadramento() {
      this.moverCamera(ENQUADRAMENTO);
    },
    iniciarArraste(evento) {
      this.mapa.ignorarClique = false;
      if (!this.ampliado || evento.button !== 0 || !evento.isPrimary) return;
      cancelAnimationFrame(this.mapa.animacao);
      this.mapa.arraste = { ponteiro: evento.pointerId, x: evento.clientX, y: evento.clientY, camera: { ...this.camera } };
    },
    moverPonteiro(evento) {
      const arraste = this.mapa.arraste;
      if (!arraste || arraste.ponteiro !== evento.pointerId) {
        this.mostrarTooltip(evento);
        return;
      }
      const dx = evento.clientX - arraste.x;
      const dy = evento.clientY - arraste.y;
      if (!this.arrastando && Math.hypot(dx, dy) < 5) return;
      if (!this.arrastando) {
        this.arrastando = true;
        this.tooltip = null;
        this.$refs.mapa.setPointerCapture(evento.pointerId);
      }
      const { x, y, zoom } = arraste.camera;
      this.aplicarCamera({
        x: x - dx * AREA.largura / this.larguraCanvas / zoom,
        y: y - dy * AREA.altura / this.alturaCanvas / zoom,
        zoom,
      });
    },
    terminarArraste(evento) {
      if (this.mapa.arraste?.ponteiro !== evento.pointerId) return;
      this.mapa.ignorarClique = this.arrastando;
      this.mapa.arraste = null;
      this.arrastando = false;
    },
  },
}).mount('#aplicacao');
