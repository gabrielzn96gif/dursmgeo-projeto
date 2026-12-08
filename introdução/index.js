// Ano automático no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Sombra no header ao rolar
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 30);
});

// Menu mobile
const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('nav');
menuBtn.addEventListener('click', () => {
  menuBtn.classList.toggle('open');
  nav.classList.toggle('open');
});

// Dropdown "Mais"
const drop = document.getElementById('drop');
const dropBtn = document.getElementById('dropBtn');
dropBtn.addEventListener('click', e => {
  e.stopPropagation();
  const aberto = drop.classList.toggle('open');
  dropBtn.setAttribute('aria-expanded', aberto);
});
document.addEventListener('click', e => {
  if (!drop.contains(e.target)) drop.classList.remove('open');
});

// Links do menu: marca ativo, fecha menus e mostra aviso
document.querySelectorAll('nav a').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('nav a').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
    menuBtn.classList.remove('open');
    nav.classList.remove('open');
    drop.classList.remove('open');
    if (link.dataset.msg && !link.getAttribute('href').endsWith('.html')) {
      mostrarToast(link.dataset.msg);
      destacarCard(link.dataset.msg);
    }
  });
});

// Animação de entrada dos cards
const cards = document.querySelectorAll('.card');
const obs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const i = [...cards].indexOf(e.target);
      setTimeout(() => e.target.classList.add('show'), i * 90);
      obs.unobserve(e.target);
    }
  });
}, { threshold: .2 });
cards.forEach(c => obs.observe(c));

// Clique nos cards
const ARQUIVOS = {
  "Histórico e Desigualdade": "../historico/historico.html",
  "Políticas Urbanas": "../politica_mercado/politica.html",
  "Mercado Imobiliário": "../politica_mercado/mercado.html",
  "Direito à Cidade": "../direito_a_cidade/direito-a-cidade.html",
  "Estudos de Caso": "estudos.html",
  "Mapa de Natal": "../mapa-de-natal/mapa.html",
  "Propostas": "../proposta_intervencao/propostas-intervencao.html",
  "Participação Social": "../participacao_social/participacao.html"
};

cards.forEach(card => {
  card.addEventListener('click', () => {
    const destino = ARQUIVOS[card.dataset.msg];
    if (destino) location.href = destino;
  });
  card.addEventListener('keydown', e => { if (e.key === 'Enter') card.click(); });
});

// Destaca o card correspondente ao item do menu
function destacarCard(nome) {
  cards.forEach(c => c.classList.toggle('destaque', c.dataset.msg === nome));
  setTimeout(() => cards.forEach(c => c.classList.remove('destaque')), 2200);
}

// Toast de aviso
const toast = document.getElementById('toast');
let timer;
function mostrarToast(secao) {
  toast.textContent = `Seção "${secao}" em breve!`;
  toast.classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove('show'), 2200);
}
