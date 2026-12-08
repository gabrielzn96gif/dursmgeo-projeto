const AREA = { x: 88, y: 278, largura: 784, altura: 554 };
const ZOOM_MAXIMO = 2.75;
const ENQUADRAMENTO = { x: AREA.x, y: AREA.y, zoom: 1 };
const ordenarPorNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');
const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor));

function normalizar(texto) {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function medirBairro(svg, vetor) {
  const caixa = vetor.getBBox();
  const matriz = svg.getScreenCTM().inverse().multiply(vetor.getScreenCTM());
  const converter = (x, y) => new DOMPoint(x, y).matrixTransform(matriz);
  const inicio = converter(caixa.x, caixa.y);
  const fim = converter(caixa.x + caixa.width, caixa.y + caixa.height);
  const centro = new DOMPoint(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
  let ancora = centro;
  let menorDistancia = Infinity;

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

async function iniciarAplicacao() {
  const [respostaSvg, respostaDados] = await Promise.all([
    fetch('./assets/mapa-natal.svg'),
    fetch('./dados/bairros.json'),
  ]);

  const malhaSvg = await respostaSvg.text();
  const dadosJson = await respostaDados.json();
  const bairros = Array.isArray(dadosJson) ? dadosJson : dadosJson.bairros;

  const opcoesDeBairro = bairros.filter(bairro => bairro.selecionavel).sort(ordenarPorNome);
  const bairroPorId = new Map(opcoesDeBairro.map(bairro => [bairro.id, bairro]));

  const elCanvas = document.getElementById('canvas-mapa');
  const elMalha = document.getElementById('malha-mapa');
  const elMarcador = document.getElementById('marcador-mapa');
  const elMarcadorNome = document.getElementById('marcador-nome');
  const elTooltip = document.getElementById('tooltip-mapa');
  const elBuscador = document.getElementById('buscador-bairro');
  const elBusca = document.getElementById('busca-bairro');
  const elBtnLimpar = document.getElementById('btn-limpar-busca');
  const elBtnToggle = document.getElementById('btn-toggle-lista');
  const elIconeSeta = document.getElementById('icone-seta-lista');
  const elDropdown = document.getElementById('dropdown-bairros');
  const elMsgSemBairro = document.getElementById('msg-sem-bairro');
  const elListaOpcoes = document.getElementById('opcoes-bairro');
  const elPainelPerfil = document.getElementById('painel-perfil');
  const elPerfilVazio = document.getElementById('perfil-vazio');
  const elPerfilConteudo = document.getElementById('perfil-conteudo');
  const elStatus = document.getElementById('status-acessibilidade');
  const elZoomMais = document.getElementById('btn-zoom-mais');
  const elZoomMenos = document.getElementById('btn-zoom-menos');
  const elRestaurar = document.getElementById('btn-restaurar');

  elMalha.innerHTML = malhaSvg;
  const svg = elMalha.querySelector('svg');
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', 'Mapa de Natal. Você também pode selecionar um bairro no campo de busca.');

  const estado = {
    bairroSelecionadoId: null,
    busca: '',
    listaAberta: false,
    filtrar: false,
    indiceAtivo: -1,
    opcoesAtuais: [...opcoesDeBairro],
    camera: { ...ENQUADRAMENTO },
    larguraCanvas: elCanvas.clientWidth,
    alturaCanvas: elCanvas.clientHeight,
    arrastando: false,
    vetores: new Map(),
    medidas: new Map(),
    animacao: 0,
    arraste: null,
    ignorarClique: false,
  };

  for (const vetor of svg.querySelectorAll('#RN_NATAL_bairros > path')) {
    const bairro = bairroPorId.get(vetor.id);
    if (!bairro) continue;
    vetor.dataset.bairro = bairro.id;
    vetor.setAttribute('role', 'button');
    vetor.setAttribute('tabindex', '-1');
    vetor.setAttribute('aria-label', bairro.nome);
    vetor.setAttribute('aria-pressed', 'false');
    estado.vetores.set(bairro.id, vetor);
  }

  function atualizarBotoesZoom() {
    const ampliado = estado.camera.zoom > 1.001;
    const zoomMaximo = estado.camera.zoom >= ZOOM_MAXIMO - 0.001;
    elZoomMais.disabled = zoomMaximo;
    elZoomMenos.disabled = !ampliado;
    elRestaurar.disabled = !ampliado;
    elCanvas.classList.toggle('ampliado', ampliado);
  }

  function atualizarMarcador() {
    const medida = estado.medidas.get(estado.bairroSelecionadoId);
    const bairro = bairroPorId.get(estado.bairroSelecionadoId);
    if (!medida || !bairro || !estado.larguraCanvas) {
      elMarcador.classList.add('hidden');
      return;
    }
    const { x, y, zoom } = estado.camera;
    const px = (medida.ancora.x - x) * zoom * estado.larguraCanvas / AREA.largura;
    const py = (medida.ancora.y - y) * zoom * estado.alturaCanvas / AREA.altura;
    if (px < 8 || px > estado.larguraCanvas - 8 || py < 8 || py > estado.alturaCanvas - 8) {
      elMarcador.classList.add('hidden');
      return;
    }
    const esquerda = estado.larguraCanvas - px < Math.min(196, estado.larguraCanvas * 0.32 + 28);
    const acima = !(estado.camera.zoom > 1.001) || estado.alturaCanvas - py < 62;
    elMarcador.style.left = px + 'px';
    elMarcador.style.top = py + 'px';
    elMarcador.classList.toggle('esquerda', esquerda);
    elMarcador.classList.toggle('acima', acima);
    elMarcadorNome.textContent = bairro.nome;
    elMarcador.classList.remove('hidden');
  }

  function aplicarCamera(camera) {
    const zoom = limitar(camera.zoom, 1, ZOOM_MAXIMO);
    const largura = AREA.largura / zoom;
    const altura = AREA.altura / zoom;
    const x = limitar(camera.x, AREA.x, AREA.x + AREA.largura - largura);
    const y = limitar(camera.y, AREA.y, AREA.y + AREA.altura - altura);
    estado.camera = { x, y, zoom };
    svg.setAttribute('viewBox', [x, y, largura, altura].join(' '));
    atualizarBotoesZoom();
    atualizarMarcador();
  }

  function cameraCentrada(ponto, zoom) {
    return {
      zoom,
      x: ponto.x - AREA.largura / (2 * zoom),
      y: ponto.y - AREA.altura / (2 * zoom),
    };
  }

  function moverCamera(destino) {
    cancelAnimationFrame(estado.animacao);
    const origem = { ...estado.camera };
    const inicio = performance.now();
    const duracao = reduzirMovimento.matches ? 0 : 340;
    const passo = agora => {
      const progresso = duracao ? limitar((agora - inicio) / duracao, 0, 1) : 1;
      const curva = 1 - (1 - progresso) ** 3;
      aplicarCamera({
        x: origem.x + (destino.x - origem.x) * curva,
        y: origem.y + (destino.y - origem.y) * curva,
        zoom: origem.zoom + (destino.zoom - origem.zoom) * curva,
      });
      if (progresso < 1) estado.animacao = requestAnimationFrame(passo);
    };
    passo(inicio);
  }

  function renderizarPerfil() {
    const bairro = bairroPorId.get(estado.bairroSelecionadoId);
    if (!bairro) {
      elPerfilConteudo.classList.add('hidden');
      elPerfilVazio.classList.remove('hidden');
      elStatus.textContent = 'Nenhum bairro selecionado.';
      return;
    }

    elPerfilVazio.classList.add('hidden');
    elPerfilConteudo.className = 'perfil-conteudo pt-6' + (bairro.id === 'Ponta_Negra' ? ' perfil-ponta-negra' : '');
    elPerfilConteudo.innerHTML = `
      <header class="border-b border-divisor pb-[15px]">
        <div class="flex items-start justify-between gap-2.5">
          <h3 class="min-w-0 font-manrope text-[28px]/[35px] font-extrabold sm:text-[32px]/[40px]">${escaparHtml(bairro.nome)}</h3>
          <span class="mt-1 inline-flex min-h-7 min-w-[86px] shrink-0 items-center justify-center rounded-full bg-fundo px-4 text-[12px]/4 font-semibold text-icone">${escaparHtml(bairro.zona)}</span>
        </div>
        <p class="text-[13px]/[19px] text-secundario">Natal, Rio Grande do Norte</p>
      </header>
      <div class="border-b border-divisor pt-3.5 pb-3">
        <section class="mb-[19px]">
          <h4 class="titulo-bloco">Sobre o bairro</h4>
          <p class="corpo-perfil">${escaparHtml(bairro.sobre)}</p>
        </section>
        <section>
          <h4 class="titulo-bloco">Perfil socioespacial</h4>
          <p class="corpo-perfil">${escaparHtml(bairro.perfilSocioespacial)}</p>
        </section>
      </div>
      <section class="pt-3">
        <h4 class="titulo-bloco">Características do bairro</h4>
        <ul class="etiquetas mt-2 flex flex-wrap items-start gap-2">
          ${(bairro.caracteristicas || []).map(c => `<li class="max-w-full rounded-md bg-etiqueta px-3 py-1.5 text-[12px]/4 font-medium text-icone">${escaparHtml(c)}</li>`).join('')}
        </ul>
      </section>
      <section class="mt-[22px]">
        <h4 class="titulo-bloco">Principais desafios</h4>
        <ul class="grade-desafios text-[14px]/[24px] text-secundario">
          ${(bairro.desafios || []).map(d => `<li>${escaparHtml(d)}</li>`).join('')}
        </ul>
      </section>
    `;
    elStatus.textContent = `${bairro.nome} selecionado. Perfil atualizado.`;
  }

  function atualizarBotaoLimpar() {
    const temValor = Boolean(estado.bairroSelecionadoId || estado.busca);
    elBtnLimpar.classList.toggle('hidden', !temValor);
    elBtnLimpar.setAttribute('aria-label', estado.bairroSelecionadoId ? 'Limpar seleção' : 'Limpar busca');
  }

  function renderizarLista() {
    const termo = estado.filtrar ? normalizar(estado.busca) : '';
    estado.opcoesAtuais = opcoesDeBairro.filter(b => normalizar(b.nome).includes(termo));

    if (!estado.opcoesAtuais.length) {
      elMsgSemBairro.classList.remove('hidden');
      elListaOpcoes.classList.add('hidden');
      elListaOpcoes.innerHTML = '';
      elBusca.removeAttribute('aria-activedescendant');
      return;
    }

    elMsgSemBairro.classList.add('hidden');
    elListaOpcoes.classList.remove('hidden');
    elListaOpcoes.innerHTML = estado.opcoesAtuais.map((opcao, indice) => {
      const selecionada = opcao.id === estado.bairroSelecionadoId;
      const ativa = indice === estado.indiceAtivo;
      return `
        <li id="opcao-${escaparHtml(opcao.id)}" role="option" data-id="${escaparHtml(opcao.id)}"
          aria-selected="${selecionada}"
          class="opcao flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-[13px] ${ativa ? 'ativa' : ''}">
          <span>${escaparHtml(opcao.nome)}</span><span class="text-xs text-secundario">${escaparHtml(opcao.zona)}</span>
        </li>
      `;
    }).join('');

    const opcaoAtiva = estado.listaAberta ? estado.opcoesAtuais[estado.indiceAtivo] : null;
    if (opcaoAtiva) {
      elBusca.setAttribute('aria-activedescendant', 'opcao-' + opcaoAtiva.id);
      document.getElementById('opcao-' + opcaoAtiva.id)?.scrollIntoView({ block: 'nearest' });
    } else {
      elBusca.removeAttribute('aria-activedescendant');
    }
  }

  function abrirLista() {
    estado.listaAberta = true;
    elDropdown.classList.remove('hidden');
    elBusca.setAttribute('aria-expanded', 'true');
    elBtnToggle.setAttribute('aria-expanded', 'true');
    elBtnToggle.setAttribute('aria-label', 'Fechar lista de bairros');
    elIconeSeta.classList.add('rotate-180');
    renderizarLista();
  }

  function fecharLista() {
    estado.listaAberta = false;
    estado.filtrar = false;
    estado.indiceAtivo = -1;
    estado.busca = bairroPorId.get(estado.bairroSelecionadoId)?.nome ?? '';
    elBusca.value = estado.busca;
    elDropdown.classList.add('hidden');
    elBusca.setAttribute('aria-expanded', 'false');
    elBtnToggle.setAttribute('aria-expanded', 'false');
    elBtnToggle.setAttribute('aria-label', 'Abrir lista de bairros');
    elIconeSeta.classList.remove('rotate-180');
    elBusca.removeAttribute('aria-activedescendant');
    atualizarBotaoLimpar();
  }

  function selecionarBairro(id) {
    const vetor = estado.vetores.get(id);
    if (!vetor) return;
    const medida = estado.medidas.get(id) ?? medirBairro(svg, vetor);
    estado.medidas.set(id, medida);
    estado.vetores.get(estado.bairroSelecionadoId)?.setAttribute('aria-pressed', 'false');
    estado.bairroSelecionadoId = id;
    vetor.setAttribute('aria-pressed', 'true');
    elTooltip.classList.add('hidden');
    fecharLista();
    renderizarPerfil();
    elPainelPerfil.scrollTop = 0;
    const escala = Math.min(AREA.largura / medida.largura, AREA.altura / medida.altura);
    const zoom = limitar(escala * 0.43, 1.22, 1.65);
    moverCamera(cameraCentrada(medida.centro, zoom));
  }

  function limparSelecao() {
    estado.vetores.get(estado.bairroSelecionadoId)?.setAttribute('aria-pressed', 'false');
    estado.bairroSelecionadoId = null;
    elTooltip.classList.add('hidden');
    fecharLista();
    renderizarPerfil();
    moverCamera(ENQUADRAMENTO);
    elBusca.focus({ preventScroll: true });
  }

  const observador = new ResizeObserver(([entrada]) => {
    estado.larguraCanvas = entrada.contentRect.width;
    estado.alturaCanvas = entrada.contentRect.height;
    elTooltip.classList.add('hidden');
    atualizarMarcador();
  });
  observador.observe(elCanvas);

  elMalha.addEventListener('click', evento => {
    if (estado.ignorarClique) {
      estado.ignorarClique = false;
      return;
    }
    const id = evento.target.closest('[data-bairro]')?.dataset.bairro;
    if (id) selecionarBairro(id);
  });

  elMalha.addEventListener('keydown', evento => {
    if ((evento.key === 'Enter' || evento.key === ' ') && evento.target.dataset.bairro) {
      evento.preventDefault();
      selecionarBairro(evento.target.dataset.bairro);
    }
  });

  function mostrarTooltip(evento) {
    if (evento.pointerType !== 'mouse' || estado.arrastando) return;
    const id = evento.target.closest('[data-bairro]')?.dataset.bairro;
    const bairro = bairroPorId.get(id);
    if (bairro && id !== estado.bairroSelecionadoId) {
      const caixa = elCanvas.getBoundingClientRect();
      elTooltip.textContent = bairro.nome;
      elTooltip.style.left = limitar(evento.clientX - caixa.left, 72, caixa.width - 72) + 'px';
      elTooltip.style.top = Math.max(53, evento.clientY - caixa.top - 12) + 'px';
      elTooltip.classList.remove('hidden');
    } else {
      elTooltip.classList.add('hidden');
    }
  }

  elMalha.addEventListener('pointerover', mostrarTooltip);
  elMalha.addEventListener('pointerleave', () => elTooltip.classList.add('hidden'));

  elMalha.addEventListener('pointerdown', evento => {
    estado.ignorarClique = false;
    if (!(estado.camera.zoom > 1.001) || evento.button !== 0 || !evento.isPrimary) return;
    cancelAnimationFrame(estado.animacao);
    estado.arraste = { ponteiro: evento.pointerId, x: evento.clientX, y: evento.clientY, camera: { ...estado.camera } };
  });

  elMalha.addEventListener('pointermove', evento => {
    const arraste = estado.arraste;
    if (!arraste || arraste.ponteiro !== evento.pointerId) {
      mostrarTooltip(evento);
      return;
    }
    const dx = evento.clientX - arraste.x;
    const dy = evento.clientY - arraste.y;
    if (!estado.arrastando && Math.hypot(dx, dy) < 5) return;
    if (!estado.arrastando) {
      estado.arrastando = true;
      elCanvas.classList.add('arrastando');
      elTooltip.classList.add('hidden');
      elMalha.setPointerCapture(evento.pointerId);
    }
    const { x, y, zoom } = arraste.camera;
    aplicarCamera({
      x: x - dx * AREA.largura / estado.larguraCanvas / zoom,
      y: y - dy * AREA.altura / estado.alturaCanvas / zoom,
      zoom,
    });
  });

  function terminarArraste(evento) {
    if (estado.arraste?.ponteiro !== evento.pointerId) return;
    estado.ignorarClique = estado.arrastando;
    estado.arraste = null;
    estado.arrastando = false;
    elCanvas.classList.remove('arrastando');
  }

  elMalha.addEventListener('pointerup', terminarArraste);
  elMalha.addEventListener('pointercancel', terminarArraste);
  elMalha.addEventListener('lostpointercapture', terminarArraste);

  elZoomMais.addEventListener('click', () => {
    const { x, y, zoom } = estado.camera;
    const centro = { x: x + AREA.largura / (2 * zoom), y: y + AREA.altura / (2 * zoom) };
    moverCamera(cameraCentrada(centro, limitar(zoom * 1.3, 1, ZOOM_MAXIMO)));
  });

  elZoomMenos.addEventListener('click', () => {
    const { x, y, zoom } = estado.camera;
    const centro = { x: x + AREA.largura / (2 * zoom), y: y + AREA.altura / (2 * zoom) };
    moverCamera(cameraCentrada(centro, limitar(zoom / 1.3, 1, ZOOM_MAXIMO)));
  });

  elRestaurar.addEventListener('click', () => moverCamera(ENQUADRAMENTO));

  elBusca.addEventListener('input', evento => {
    estado.busca = evento.target.value;
    estado.filtrar = true;
    estado.indiceAtivo = -1;
    atualizarBotaoLimpar();
    abrirLista();
  });

  elBusca.addEventListener('click', abrirLista);

  elBusca.addEventListener('keydown', evento => {
    const { key } = evento;
    if (key === 'Escape' && estado.listaAberta) {
      evento.preventDefault();
      fecharLista();
      return;
    }
    if (key === 'Enter' && estado.listaAberta) {
      const opcao = estado.opcoesAtuais[estado.indiceAtivo] ?? (estado.opcoesAtuais.length === 1 ? estado.opcoesAtuais[0] : null);
      if (opcao) {
        selecionarBairro(opcao.id);
        elBusca.focus({ preventScroll: true });
      }
      return;
    }
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return;
    evento.preventDefault();
    if (!estado.listaAberta) abrirLista();
    if (!estado.opcoesAtuais.length) return;
    const direcao = key === 'ArrowDown' ? 1 : -1;
    const base = estado.indiceAtivo === -1 && direcao < 0 ? 0 : estado.indiceAtivo;
    estado.indiceAtivo = (base + direcao + estado.opcoesAtuais.length) % estado.opcoesAtuais.length;
    renderizarLista();
  });

  elBtnLimpar.addEventListener('click', limparSelecao);

  elBtnToggle.addEventListener('click', () => {
    if (estado.listaAberta) {
      fecharLista();
    } else {
      abrirLista();
      elBusca.focus();
    }
  });

  elListaOpcoes.addEventListener('mousedown', evento => evento.preventDefault());
  elListaOpcoes.addEventListener('click', evento => {
    const item = evento.target.closest('li[data-id]');
    if (item) {
      selecionarBairro(item.dataset.id);
      elBusca.focus({ preventScroll: true });
    }
  });

  elBuscador.addEventListener('focusout', evento => {
    if (!elBuscador.contains(evento.relatedTarget)) fecharLista();
  });

  aplicarCamera(ENQUADRAMENTO);
  renderizarLista();
}

iniciarAplicacao();
