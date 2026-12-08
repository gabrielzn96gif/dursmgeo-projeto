/* ================== DADOS ================== */
const ORCAMENTO = 100000000; // R$ 100 milhões (fictício)

const ic = p => `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

const INVEST = [
  {id:'pav',  nome:'Pavimentação de ruas',  problema:'Ruas sem infraestrutura',            cor:'#f08a24', tipo:'infra',
   icone:ic('<path d="M4 20 8 4M20 20 16 4M12 5v3M12 11v3M12 17v3"/>')},
  {id:'san',  nome:'Saneamento básico',     problema:'Falta de esgotamento e drenagem',    cor:'#1565f0', tipo:'infra',
   icone:ic('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>')},
  {id:'hab',  nome:'Habitação popular',     problema:'Moradias precárias',                 cor:'#7a4cd6', tipo:'social',
   icone:ic('<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>')},
  {id:'ilu',  nome:'Iluminação pública',    problema:'Falta de iluminação adequada',       cor:'#e6b422', tipo:'infra',
   icone:ic('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3Z"/>')},
  {id:'esc',  nome:'Reforma de escolas',    problema:'Estrutura escolar inadequada',       cor:'#12a150', tipo:'social',
   icone:ic('<path d="M2 9l10-5 10 5-10 5Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v5"/>')},
  {id:'ubs',  nome:'Construção de UBS',     problema:'Dificuldade de acesso à saúde',      cor:'#d93a3a', tipo:'social',
   icone:ic('<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20Z"/><path d="M9 12h6M12 9v6"/>')},
  {id:'pra',  nome:'Construção de praças',  problema:'Falta de espaços de lazer',          cor:'#14a8a8', tipo:'verde',
   icone:ic('<circle cx="12" cy="8" r="5"/><path d="M12 13v8M8 21h8"/>')},
  {id:'tra',  nome:'Transporte público',    problema:'Dificuldade de mobilidade',          cor:'#0b1f4d', tipo:'infra',
   icone:ic('<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/><path d="M7 17l-2 4M17 17l2 4"/>')},
  {id:'arb',  nome:'Arborização urbana',    problema:'Falta de áreas verdes',              cor:'#6bbf3a', tipo:'verde',
   icone:ic('<path d="M12 21v-7"/><path d="M12 14c-4 0-7-3-7-6.5C5 4.5 8 3 12 3s7 1.5 7 4.5C19 11 16 14 12 14Z"/>')}
];

// Dados reais — LOA Natal 2025
const LOA_TOTAL = 5298687582.63;
const LOA = [
  ['Saúde',1520310200.00],['Urbanismo',980498175.07],['Educação',948077600.00],
  ['Previdência Social',635310900.00],['Encargos Especiais',492982160.00],
  ['Administração',133300000.00],['Essencial à Justiça',131860000.00],
  ['Assistência Social',115144000.00],['Legislativa',100109987.56],
  ['Habitação',76075000.00],['Cultura',72140960.00],['Segurança Pública',51202000.00],
  ['Desporto e Lazer',19339600.00],['Gestão Ambiental',11318000.00],['Comércio e Serviços',11019000.00]
];

// Exemplo hipotético do texto
const EXEMPLO = {pav:30, san:20, hab:20, esc:15, ilu:10, pra:5};

/* ================== ESTADO ================== */
const pct = {};
INVEST.forEach(i => pct[i.id] = 0);

/* ================== UTIL ================== */
const $ = id => document.getElementById(id);
const fmtR = v => v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:2,maximumFractionDigits:2});
const fmtMi = v => 'R$ ' + (v/1e6).toLocaleString('pt-BR',{maximumFractionDigits:1}) + ' mi';
const valorDe = p => (p / 100) * ORCAMENTO;            // fórmula do simulador
const soma = () => INVEST.reduce((s,i) => s + pct[i.id], 0);

/* ================== CONTROLES ================== */
function montarSliders(){
  $('sliders').innerHTML = INVEST.map(i => `
    <div class="sl" style="--c:${i.cor}">
      <div class="sl-top">
        <div class="sl-ic" style="background:${i.cor}">${i.icone}</div>
        <div class="sl-tx"><b>${i.nome}</b><small>${i.problema}</small></div>
        <div class="sl-val"><b id="p-${i.id}">0%</b><small id="v-${i.id}">${fmtR(0)}</small></div>
      </div>
      <input type="range" min="0" max="100" step="1" value="0" id="r-${i.id}" aria-label="Percentual para ${i.nome}">
    </div>`).join('');
  INVEST.forEach(i => {
    $('r-'+i.id).addEventListener('input', e => { pct[i.id] = +e.target.value; atualizar(); });
  });
}

function atualizar(){
  INVEST.forEach(i => {
    const r = $('r-'+i.id);
    r.value = pct[i.id];
    r.style.setProperty('--p', pct[i.id] + '%');
    $('p-'+i.id).textContent = pct[i.id] + '%';
    $('v-'+i.id).textContent = fmtR(valorDe(pct[i.id]));
  });

  const t = soma(), st = $('status'), bar = $('budgetBar'), hint = $('hint');
  bar.style.width = Math.min(t,100) + '%';
  bar.className = t === 100 ? 'ok' : t > 100 ? 'over' : '';
  st.className = 'budget-status' + (t === 100 ? ' ok' : t > 100 ? ' over' : '');
  if (t === 100){
    st.textContent = 'Distribuído: 100% ✓ distribuição válida';
    hint.className = 'hint ok'; hint.textContent = 'Tudo certo! Clique para ver o resultado.';
  } else if (t < 100){
    st.textContent = `Distribuído: ${t}% · faltam ${100 - t}%`;
    hint.className = 'hint bad'; hint.textContent = `A distribuição ainda não está válida: faltam ${100 - t}% para chegar a 100%.`;
  } else {
    st.textContent = `Distribuído: ${t}% · excedeu ${t - 100}%`;
    hint.className = 'hint bad'; hint.textContent = `A distribuição ainda não está válida: ultrapassou ${t - 100}% do orçamento.`;
  }
  $('finalizar').disabled = t !== 100;

  // se o resultado estava aberto e a distribuição mudou, volta ao estado de espera
  if (!$('resBox').hidden){ $('resBox').hidden = true; $('vazio').hidden = false; }
}

$('exemplo').onclick = () => {
  INVEST.forEach(i => pct[i.id] = EXEMPLO[i.id] || 0);
  atualizar(); toast('Exemplo carregado: 30% pavimentação, 20% saneamento…');
};
$('igual').onclick = () => {
  const base = Math.floor(100 / INVEST.length);
  INVEST.forEach(i => pct[i.id] = base);
  pct[INVEST[0].id] += 100 - base * INVEST.length;
  atualizar();
};
$('zerar').onclick = () => { INVEST.forEach(i => pct[i.id] = 0); atualizar(); };

/* ================== RESULTADO ================== */
function finalizar(){
  if (soma() !== 100) return;
  const lista = INVEST.map(i => ({...i, p:pct[i.id], v:valorDe(pct[i.id])}))
                      .sort((a,b) => b.v - a.v);
  const total = lista.reduce((s,x) => s + x.v, 0);
  const ativos = lista.filter(x => x.p > 0);
  const max = lista[0].p;
  const lideres = lista.filter(x => x.p === max);

  $('kTotal').textContent = fmtR(total);
  $('kTop').textContent = lideres.map(x => x.nome).join(' e ') + ` (${max}%)`;

  // gráfico (donut SVG)
  let acc = 0;
  const r = 15.9155;
  const arcos = ativos.map(x => {
    const seg = `<circle cx="21" cy="21" r="${r}" fill="none" stroke="${x.cor}" stroke-width="6"
      stroke-dasharray="${x.p} ${100 - x.p}" stroke-dashoffset="${-acc}"><title>${x.nome}: ${x.p}%</title></circle>`;
    acc += x.p; return seg;
  }).join('');
  $('donut').innerHTML = `<svg viewBox="0 0 42 42" role="img" aria-label="Gráfico da distribuição dos recursos">
      <circle cx="21" cy="21" r="${r}" fill="none" stroke="#eef3fb" stroke-width="6"/>${arcos}</svg>
    <div class="ctr"><b>${fmtMi(total)}</b><small>distribuídos</small></div>`;
  $('legend').innerHTML = ativos.map(x =>
    `<li><i style="background:${x.cor}"></i><span>${x.nome}</span><b>${x.p}%</b></li>`).join('');

  // tabela de valores
  $('resTable').innerHTML = lista.map(x => `
    <div class="res-row">
      <div class="nm">${x.nome}</div>
      <div class="tr"><i style="width:${x.p}%;background:${x.cor}"></i></div>
      <div class="v">${fmtR(x.v)}<small>${x.p}%</small></div>
    </div>`).join('');

  // problemas com mais atenção (top 3 com valor > 0)
  $('topList').innerHTML = ativos.slice(0,3).map(x =>
    `<li><div><b>${x.problema}</b><small>${x.nome} · ${fmtR(x.v)} (${x.p}%)</small></div></li>`).join('');

  $('message').className = 'message good';
  $('message').innerHTML = mensagem(lista, ativos, lideres);

  $('vazio').hidden = true;
  $('resBox').hidden = false;
  $('resultado').scrollIntoView({behavior:'smooth', block:'start'});
}
$('finalizar').onclick = finalizar;

function mensagem(lista, ativos, lideres){
  const soc = ['hab','esc','ubs'].reduce((s,k) => s + pct[k], 0);
  const inf = ['pav','san','ilu','tra'].reduce((s,k) => s + pct[k], 0);
  const ver = ['pra','arb'].reduce((s,k) => s + pct[k], 0);
  const minus = n => n.charAt(0).toLowerCase() + n.slice(1);
  const top = lideres.map(x => minus(x.nome)).join(' e ');
  let t = `Sua maior prioridade foi <b>${top}</b>, com ${lideres[0].p}% do orçamento. `;

  if (inf >= 50) t += `Você concentrou <b>${inf}%</b> em infraestrutura básica (ruas, saneamento, luz e transporte), que costuma ser o que mais falta nos bairros periféricos e mais pesa no dia a dia. `;
  else if (soc >= 50) t += `Você apostou <b>${soc}%</b> em serviços sociais (moradia, escolas e saúde), que atacam direto a desigualdade de oportunidades entre os bairros. `;
  else if (ver >= 40) t += `Você destinou <b>${ver}%</b> a espaços de lazer e áreas verdes, que melhoram a qualidade de vida e o convívio, mas dependem de infraestrutura básica para funcionar bem. `;
  else t += `Sua distribuição ficou equilibrada: ${inf}% em infraestrutura, ${soc}% em serviços sociais e ${ver}% em lazer e áreas verdes. `;

  const zerados = lista.filter(x => x.p === 0);
  if (zerados.length) t += `Repare que ${zerados.length === 1 ? 'um investimento ficou' : zerados.length + ' investimentos ficaram'} sem recursos (${zerados.map(x => minus(x.nome)).join(', ')}): na cidade real, cada escolha também significa abrir mão de outra. `;

  t += `Lembre: a segregação socioespacial é multidimensional, e combinar infraestrutura, serviços e moradia tende a reduzir as desigualdades entre os bairros de Natal de forma mais duradoura. `;
  t += `Na administração pública real, há ainda despesas obrigatórias e recursos com destinação legal específica.`;
  return t;
}

/* ================== ORÇAMENTO REAL ================== */
function montarLOA(){
  const max = LOA[0][1];
  $('loa').innerHTML = LOA.map(([n,v]) => `
    <div class="loa-row">
      <div class="nm">${n}</div>
      <div class="tr"><i style="width:${v/max*100}%"></i></div>
      <div class="v">${fmtR(v)}<small>${(v/LOA_TOTAL*100).toLocaleString('pt-BR',{maximumFractionDigits:1})}% do total</small></div>
    </div>`).join('');
}

/* ================== UI GERAL ================== */
$('ano').textContent = new Date().getFullYear();
const header = $('header');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 30));
$('menuBtn').onclick = () => { $('menuBtn').classList.toggle('open'); $('nav').classList.toggle('open'); };

let tm;
function toast(t){
  const el = $('toast'); el.textContent = t; el.classList.add('show');
  clearTimeout(tm); tm = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ================== INICIALIZA ================== */
montarSliders(); montarLOA(); atualizar();
