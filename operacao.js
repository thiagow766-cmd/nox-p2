/* NOX P2 — Painel do dia, Empilhador, Separação das lojas e Pesagem. */
'use strict';
/* ---------- Painel ---------- */
TELAS.painel = function () {
  const P = painel(), feitos = P.passos.filter(x => x.ok).length; let prox = P.passos.findIndex(x => !x.ok);
  let h = topo('Painel do dia', S.recs.length ? 'Turno de ' + turnoBR() + ' · entrega ' + br(entrega()) + ' · responsável ' + esc(S.resp) : 'Nenhum pedido importado ainda.',
    '<div class="bar" style="margin:0"><a class="bt pri" href="#triagem">Ir para a Triagem</a><a class="bt" href="#folhas">Folhas e PDFs</a></div>');
  h += kpis([[P.nPre, 'pré-transferências'], [P.nL, 'lojas'], [P.nP, 'produtos'], [nf(P.tot.cx), 'caixas a descer'], [P.tot.cheios + (P.tot.inc ? ' + ' + P.tot.inc : ''), 'pallets (cheios + incompletos)'], [P.alertas.length, 'alertas', P.alertas.length > 0]]);
  h += '<div class="prog" aria-label="Progresso do dia"><i style="width:' + Math.round(feitos / P.passos.length * 100) + '%"></i></div><div class="steps">' +
    P.passos.map((x, k) => '<a class="step' + (x.ok ? ' ok' : x.and ? ' and' : '') + (k === prox ? ' prox' : '') + '" href="#' + x.ir + '" style="color:inherit;text-decoration:none"><b>' + esc(x.t) + (x.ok ? ' — feito' : k === prox ? ' — próximo' : '') + '</b><small>' + esc(x.det) + '</small></a>').join('') + '</div>';
  h += '<div class="grid2"><div><h2>Resumo por grupo</h2><div class="tw"><table class="lt"><thead><tr><th>Grupo</th><th class="n">Produtos</th><th class="n">Caixas</th><th class="n">Pallets cheios</th><th class="n">Kg</th></tr></thead><tbody>' +
    P.resumo.map(r => '<tr><td>' + esc(r[0]) + '</td><td class="n">' + r[1] + '</td><td class="n">' + nf(r[2]) + '</td><td class="n">' + r[3] + '</td><td class="n">' + (r[4] === '' ? '' : nf(r[4], 1)) + '</td></tr>').join('') + '</tbody></table></div></div>';
  h += '<div><h2>Alertas</h2><div class="card pad">' + (P.alertas.length ? P.alertas.slice(0, 40).map(a => '<div class="al"><span class="dot ' + a[0] + '"></span><div><b>' + esc(a[1]) + '</b> — ' + esc(a[2]) + '<br><span class="hint">' + esc(a[3]) + '</span></div></div>').join('') : '<span class="hint">Nenhum alerta.</span>') + '</div></div></div>';
  h += '<h2>Cadastro pendente</h2>' + (P.pend.length ? '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Tipo</th><th>Falta</th></tr></thead><tbody>' + P.pend.map(p => '<tr><td>' + esc(p[0]) + '</td><td class="w">' + esc(p[1]) + '</td><td>' + esc(p[2]) + '</td><td>' + esc(p[3]) + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="hint">Nada pendente nos produtos do dia.</p>');
  $('v-painel').innerHTML = h;
};

/* ---------- Empilhador ---------- */
let empModo = 'det';
TELAS.empilhador = function () {
  const T = itens(), U = T.filter(i => i.tipo === 'unidade'), P = T.filter(i => i.tipo === 'peso'), todos = U.concat(P), ok = todos.filter(i => S.emp[i.cod]).length;
  let h = topo('Empilhador', 'Relatório de separação e conferência: quantidade a descer em caixas e montagem dos pallets.',
    '<div class="seg" id="empModo"><button data-m="det" class="' + (empModo === 'det' ? 'on' : '') + '">Detalhado</button><button data-m="pal" class="' + (empModo === 'pal' ? 'on' : '') + '">Só pallets</button></div>');
  if (!todos.length) { $('v-empilhador').innerHTML = h + semDados(S.recs.length ? 'Classifique os produtos como Unitário ou Peso na Triagem.' : undefined); return; }
  h += '<p><b class="' + (ok >= todos.length ? '' : '') + '">Conferidos pelo empilhador: ' + ok + ' de ' + todos.length + ' produtos</b></p>';
  if (empModo === 'pal') {
    const lin = todos.map(i => { const t = palCurto(i.calc); return { i, t, o: t === null ? -1 : i.calc.cx / i.calc.P }; }).sort((a, b) => b.o - a.o);
    const ch = todos.reduce((t, i) => t + (i.calc.P ? i.calc.n : 0), 0), inc = todos.filter(i => i.calc.P && i.calc.rest).length;
    h += '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Pallets</th><th>Conferido</th></tr></thead><tbody>' + lin.map(x => '<tr><td>' + esc(x.i.cod) + '</td><td class="w">' + esc(x.i.prod) + '</td><td' + (x.t === null ? ' class="bd"' : '') + '><b>' + esc(x.t === null ? (x.i.calc.cx == null ? (x.i.tipo === 'peso' ? 'falta caixas ou kg/cx' : 'falta Un/cx') : 'falta amarração/altura') : x.t) + '</b></td><td><input type="checkbox" data-emp="' + esc(x.i.cod) + '"' + (S.emp[x.i.cod] ? ' checked' : '') + ' aria-label="Conferido"></td></tr>').join('') +
      '<tr class="tot"><td>TOTAL</td><td>' + lin.length + ' produtos</td><td>' + ch + ' pallets' + (inc ? ' + ' + inc + ' incompletos' : '') + '</td><td></td></tr></tbody></table></div>';
  } else {
    let tP = 0, tC = 0;
    [['Unitário', U], ['Peso', P]].forEach(g => {
      if (!g[1].length) return; let sP = 0, sC = 0;
      h += '<h2>' + g[0] + '</h2><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th class="n">Pedido</th><th class="n">Caixas a descer</th><th>Pallets (amarração)</th><th>Conferido</th></tr></thead><tbody>' +
        g[1].map(i => { sP += i.total; sC += i.calc.cx || 0; return '<tr' + (S.emp[i.cod] ? '' : '') + '><td>' + esc(i.cod) + '</td><td class="w">' + esc(i.prod) + '</td><td class="n">' + nf(i.total) + ' ' + unid(i) + '</td><td class="n"><b class="big">' + (i.calc.cx == null ? '—' : nf(i.calc.cx)) + '</b></td><td>' + esc(i.calc.cx == null ? (i.tipo === 'peso' ? 'falta caixas que desceram ou kg/cx' : 'falta Un/cx') : palTxt(i.calc, i.lay, i.alt) || 'falta amarração') + '</td><td><input type="checkbox" data-emp="' + esc(i.cod) + '"' + (S.emp[i.cod] ? ' checked' : '') + ' aria-label="Conferido"></td></tr>'; }).join('') +
        '<tr class="tot"><td>Subtotal ' + g[0] + '</td><td></td><td class="n">' + nf(sP) + '</td><td class="n">' + nf(sC) + '</td><td></td><td></td></tr></tbody></table></div>';
      tP += sP; tC += sC;
    });
    h += '<p><b>Total geral: ' + nf(tC) + ' caixas</b></p>';
  }
  $('v-empilhador').innerHTML = h;
};
$('v-empilhador').addEventListener('click', e => { const b = e.target.closest('#empModo [data-m]'); if (b) { empModo = b.dataset.m; desenhar(); } });
$('v-empilhador').addEventListener('change', e => { const c = e.target.dataset.emp; if (!c) return; if (e.target.checked) S.emp[c] = 1; else delete S.emp[c]; mudou(); desenhar(); });

/* ---------- Separação das lojas ---------- */
let sepLoja = '*';
function dadosSeparacao() {
  const porLoja = {}, fora = {};
  itens(true).forEach(i => {
    if (i.tipo !== 'peso' && i.tipo !== 'unidade') return;
    Object.keys(i.lojasExcl).forEach(l => { (fora[l] = fora[l] || []).push({ cod: i.cod, prod: i.prod, ped: nf(i.lojasExcl[l]) + ' ' + unid(i) }); });
    if (i.tipo === 'peso') { const a = i.calc.aviso, ok = a && (pos(i.caixas) || a.modo === 'pedido');
      Object.keys(i.lojas).forEach(l => { (porLoja[l] = porLoja[l] || []).push({ peso: true, pre: (i.pres[l] || []).join(' + '), cod: i.cod, gtin: i.gtin || i.cod, prod: i.prod, ped: nf(i.lojas[l]) + ' ' + unid(i), cx: ok ? (a.cx[l] || 0) : null }); }); return; }
    if (i.d.atac) { Object.keys(i.lojas).forEach(l => { const cx = caixasUnit(i, l); (porLoja[l] = porLoja[l] || []).push({ atac: true, pre: (i.pres[l] || []).join(' + '), cod: i.cod, gtin: i.gtin || i.cod, prod: i.prod, cx: cx === null ? 0 : cx }); }); return; }
    Object.keys(i.lojas).forEach(l => { const cx = caixasUnit(i, l), pr = i.pres[l] || [];
      (porLoja[l] = porLoja[l] || []).push({ pre: pr.join(' + '), rep: pr.length > 1, cod: i.cod, gtin: i.gtin || i.cod, prod: i.prod, ped: i.lojas[l], un: pos(i.uncx) ? Number(i.uncx) : '', cx: cx === null ? '—' : cx, fin: cx === null ? '' : cx * Number(i.uncx) }); });
  });
  const ord = (a, b) => a.prod < b.prod ? -1 : a.prod > b.prod ? 1 : 0;
  return ordL(Object.assign({}, fora, porLoja)).map(l => { const L = porLoja[l] || [], U = L.filter(x => !x.peso && !x.atac).sort(ord), P = L.filter(x => x.peso).sort(ord), A = L.filter(x => x.atac).sort(ord);
    return { loja: l, U, P, A, X: (fora[l] || []).sort(ord), colab: (S.colab || {})[l] || '', totCx: U.reduce((t, x) => t + (typeof x.cx === 'number' ? x.cx : 0), 0), totAt: A.reduce((t, x) => t + x.cx, 0), totP: P.reduce((t, x) => t + (x.cx || 0), 0) }; });
}
/* ---- quem separou: equipe da loja (unidades+atacado = 'u', peso = 'p') e quem fez cada item ---- */
const nomesSep = txt => s_(txt).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[,+;\/]/).map(x => x.replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean).filter((x, k, a) => a.indexOf(x) === k);
/** Equipe que separou a loja. Peso sem ninguém marcado = o conferente automático de PESOS (ex.: THIAGO). */
function equipeSep(l, tipo, semPadrao) {
  const L = nomesSep(tipo === 'p' ? (S.colabP || {})[l] : (S.colab || {})[l]);
  if (!L.length && tipo === 'p' && !semPadrao && typeof expM === 'function') { const a = s_(expM().confAuto).trim().toUpperCase(); if (a) return [a]; }
  return L;
}
/** Quem separou um item da loja (padrão: a equipe toda da loja). */
function quemItem(l, cod, tipo) { const eq = equipeSep(l, tipo), q = ((S.sepq || {})[l] || {})[tipo + ':' + cod]; if (!q) return eq; const sel = nomesSep(q).filter(n => eq.indexOf(n) >= 0); return sel.length ? sel : eq; }
/** Texto da célula da Expedição para uma lista de itens: itens feitos pelo mesmo grupo ficam juntos (vírgula, vale o maior); grupos diferentes com "+" (soma). */
function textoSep(l, lista, tipo) {
  const g = {}, ord = []; lista.forEach(x => { const q = quemItem(l, x.cod, tipo); if (!q.length) return; const k = q.join(','); if (!g[k]) { g[k] = { q, n: 0 }; ord.push(k); } g[k].n++; });
  return ord.map(k => g[k].q.map(n => n + ' ' + g[k].n).join(', ')).join(' + ');
}
function tituloLoja(g) { return g.U.length + ' produto(s) · ' + nf(g.totCx) + ' cx' + (g.P.length ? ' · + ' + g.P.length + ' de peso' + (g.totP ? ' (' + nf(g.totP) + ' cx)' : '') : '') + (g.A.length ? ' · + ' + g.A.length + ' do atacado (' + nf(g.totAt) + ' cx)' : ''); }
TELAS.separacao = function () {
  const D = dadosSeparacao();
  let h = topo('Separação das lojas', 'Anote quem separou cada loja. Se um item não foi separado, toque em “Não separou”: ele sai da loja (Empilhador, Pesagem e folhas acompanham) e dá para voltar.',
    '<label class="f">Loja<select class="in" id="sepLoja"><option value="*">Todas</option>' + D.map(g => '<option value="' + esc(g.loja) + '"' + (sepLoja === g.loja ? ' selected' : '') + '>Loja ' + esc(g.loja) + '</option>').join('') + '</select></label>');
  if (!D.length) { $('v-separacao').innerHTML = h + semDados(S.recs.length ? 'Nenhum produto classificado como Unitário ou Peso.' : undefined); return; }
  const bt = (cod, l, volta) => '<button class="ac' + (volta ? ' on' : '') + '" data-nsep="' + esc(cod) + '" data-l="' + esc(l) + '">' + (volta ? 'Voltar a separar' : 'Não separou') + '</button>';
  D.filter(g => sepLoja === '*' || g.loja === sepLoja).forEach(g => {
    const eqU = equipeSep(g.loja, 'u'), eqP = equipeSep(g.loja, 'p'), todos = typeof expM === 'function' ? expM().equipe : [];
    const seletor = (tipo, eq, rot) => '<div class="sepeq"><span class="hint">' + rot + '</span>' + todos.map(n => '<button class="ac' + (eq.indexOf(normE(n)) >= 0 ? ' on' : '') + '" data-seq="' + tipo + '" data-l="' + esc(g.loja) + '" data-n="' + esc(normE(n)) + '">' + esc(n) + '</button>').join('') + '</div>';
    const quem = (x, tipo) => { const eq = tipo === 'p' ? eqP : eqU; if (eq.length < 2) return '<td class="hint">' + esc(eq.join(', ')) + '</td>'; const q = quemItem(g.loja, x.cod, tipo); return '<td class="quem">' + eq.map(n => '<button class="ac' + (q.indexOf(n) >= 0 ? ' on' : '') + '" data-sqi="' + tipo + '" data-l="' + esc(g.loja) + '" data-c="' + esc(x.cod) + '" data-n="' + esc(n) + '" title="' + esc(n) + (q.indexOf(n) >= 0 ? ' separou' : ' não separou') + ' este item">' + esc(n.split(' ')[0]) + '</button>').join('') + '</td>'; };
    h += '<h2>Loja ' + esc(g.loja) + ' <span class="hint">· ' + tituloLoja(g) + '</span></h2>' +
      ((g.U.length || g.A.length) ? seletor('u', eqU, 'Separaram (unidades e atacado):') : '') + (g.P.length ? seletor('p', eqP, 'Separaram o peso:') : '') +
      ((eqU.length > 1 || eqP.length > 1) ? '<p class="hint" style="margin:2px 0 6px">Em cada item, todos começam marcados (separaram juntos). Se alguém só ajudou em alguns itens, desmarque o nome nos itens que ele não fez.</p>' : '') +
      '<div class="tw"><table class="lt"><thead><tr><th>Nº pré-transf.</th><th>GTIN</th><th>Produto</th><th class="n">Pedido</th><th class="n">Un/cx</th><th class="n">Caixas</th><th class="n">Qtde final</th><th>Quem separou</th><th></th></tr></thead><tbody>' +
      g.U.map(x => '<tr' + (x.rep ? ' class="mx"' : '') + '><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + nf(x.ped) + ' un</td><td class="n">' + esc(x.un) + '</td><td class="n"><b class="big">' + esc(x.cx) + '</b></td><td class="n">' + (x.fin === '' ? '—' : nf(x.fin)) + '</td>' + quem(x, 'u') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') +
      (g.P.length ? '<tr class="ban"><td colspan="9">Produtos de peso — pedido e caixas a descer (a pesagem vai na Folha da balança)</td></tr>' + g.P.map(x => '<tr><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + esc(x.ped) + '</td><td class="n">—</td><td class="n"><b class="big">' + (x.cx == null ? '—' : nf(x.cx)) + '</b></td><td class="n">—</td>' + quem(x, 'p') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') : '') +
      (g.A.length ? '<tr class="ban"><td colspan="9">Pedido do atacado — separação por caixa</td></tr>' + g.A.map(x => '<tr><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + nf(x.cx) + ' cx</td><td class="n">—</td><td class="n"><b class="big">' + nf(x.cx) + '</b></td><td class="n">' + nf(x.cx) + ' cx</td>' + quem(x, 'u') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') : '') +
      (g.X.length ? '<tr class="ban"><td colspan="9">Não separados nesta loja</td></tr>' + g.X.map(x => '<tr style="opacity:.6"><td></td><td></td><td class="w"><s>' + esc(x.prod) + '</s></td><td class="n">' + esc(x.ped) + '</td><td></td><td></td><td></td><td></td><td>' + bt(x.cod, g.loja, true) + '</td></tr>').join('') : '') + '</tbody></table></div>' +
      (g.U.some(x => x.rep) ? '<p class="hint">Linha destacada = produto repetido na loja: apague as pré-transferências no sistema e lance a quantidade final numa só.</p>' : '');
  });
  $('v-separacao').innerHTML = h;
};
$('v-separacao').addEventListener('change', e => {
  const t = e.target; if (t.id === 'sepLoja') { sepLoja = t.value; desenhar(); return; }
  if (t.dataset.colab !== undefined) { S.colab = S.colab || {}; const v = s_(t.value).trim(); if (v) S.colab[t.dataset.colab] = v; else delete S.colab[t.dataset.colab]; mudou(); desenhar(); }
});
$('v-separacao').addEventListener('click', e => {
  const se = e.target.closest('[data-seq]');
  if (se) { const l = se.dataset.l, campo = se.dataset.seq === 'p' ? 'colabP' : 'colab'; S[campo] = S[campo] || {}; const L = se.dataset.seq === 'p' ? equipeSep(l, 'p').slice() : nomesSep(S[campo][l]), n = se.dataset.n, k = L.indexOf(n); if (k >= 0) L.splice(k, 1); else L.push(n); if (L.length) S[campo][l] = L.join(', '); else delete S[campo][l]; mudou(); desenhar(); return; }
  const si = e.target.closest('[data-sqi]');
  if (si) { const l = si.dataset.l, tipo = si.dataset.sqi, ch = tipo + ':' + si.dataset.c, eq = equipeSep(l, tipo); S.sepq = S.sepq || {}; const m = S.sepq[l] = S.sepq[l] || {}; let q = quemItem(l, si.dataset.c, tipo).slice(); const n = si.dataset.n, k = q.indexOf(n);
    if (k >= 0) { if (q.length === 1) { aviso('Cada item precisa de pelo menos uma pessoa.', 'bad'); return; } q.splice(k, 1); } else q.push(n);
    q = eq.filter(x => q.indexOf(x) >= 0); if (q.length === eq.length) delete m[ch]; else m[ch] = q.join(', '); if (!Object.keys(m).length) delete S.sepq[l]; mudou(); desenhar(); return; }
  const b = e.target.closest('[data-nsep]'); if (!b) return; const d = dec(b.dataset.nsep), l = b.dataset.l, k = d.ns.indexOf(l);
  if (k >= 0) d.ns.splice(k, 1); else d.ns.push(l); mudou(); desenhar();
});

/* ---------- Pesagem (aba Peso) ---------- */
let pesoLoja = '*', pesoSoFalta = false;
TELAS.peso = function () {
  const LP = linhasPeso(), tot = LP.reduce((t, g) => t + g.linhas.length, 0), ok = LP.reduce((t, g) => t + g.linhas.filter(x => !vaz(x.H)).length, 0);
  const neg = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'neg').length, 0), fora = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'fora').length, 0), aceitos = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'aceito').length, 0);
  let h = topo('Pesagem', 'Digite o peso bruto, as caixas e a tara do palete de cada pré-transferência. Líquido = Bruto − Caixas × (Peso da caixa + Peças × Peso da embalagem) − Tara do palete.',
    '<div class="bar" style="margin:0"><label class="f">Loja<select class="in" id="pesoLoja"><option value="*">Todas</option>' + LP.map(g => '<option value="' + esc(g.loja) + '"' + (pesoLoja === g.loja ? ' selected' : '') + '>Loja ' + esc(g.loja) + '</option>').join('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt' + (pesoSoFalta ? ' pri' : '') + '" id="soFalta">Só o que falta pesar</button></label></div>');
  if (!tot) { $('v-peso').innerHTML = h + semDados(S.recs.length ? 'Nenhum produto de Peso hoje (ou ainda não classificado).' : undefined); return; }
  h += kpis([[ok + ' de ' + tot, 'linhas pesadas'], [tot - ok, 'faltam pesar', tot - ok > 0], [neg, 'líquido negativo', neg > 0], [fora, 'fora de 10% da média' + (aceitos ? ' · ' + aceitos + ' aceito(s)' : ''), fora > 0],
    [fkg(LP.reduce((t, g) => t + g.linhas.reduce((a, x) => a + (vaz(x.H) ? 0 : x.N), 0), 0)), 'peso líquido do dia'], [LP.length, 'lojas']]);
  h += '<p class="hint leg-peso"><span class="lp falta">Falta pesar</span><span class="lp fora">Fora da média (o kg por caixa passou 10% da média da caixa cheia — confira caixas e peso)</span><span class="lp neg">Líquido negativo</span> · Valor em cinza tracejado = veio da Triagem (pode trocar).</p>';
  LP.filter(g => pesoLoja === '*' || g.loja === pesoLoja).forEach(g => {
    const L = g.linhas.filter(x => !pesoSoFalta || vaz(x.H)); if (!L.length) return;
    const liq = g.linhas.reduce((a, x) => a + (vaz(x.H) ? 0 : x.N), 0);
    h += '<h2>Loja destino ' + esc(g.loja) + ' <span class="hint">· ' + g.linhas.filter(x => !vaz(x.H)).length + '/' + g.linhas.length + ' pesadas · líquido ' + fkg(liq) + '</span></h2><div class="tw"><table class="lt peso"><thead><tr><th>Nº pré</th><th>Cód.</th><th>Produto</th><th class="n">Pedido</th><th>Peso bruto</th><th>Qtd cxs</th><th>Peso da cx</th><th>Peças/cx</th><th>Peso emb (kg)</th><th>Tara palete</th><th class="n">Peso líquido</th><th>Situação</th><th></th></tr></thead><tbody>' +
      L.map(x => { const inp = (c, ph) => { const dg = !vaz(x.dg[c]), v = c === 'H' || c === 'M' ? x[c] : (dg ? x.dg[c] : x.padrao[c]); return '<input class="in' + (dg || c === 'H' || c === 'M' ? '' : ' sug') + '" inputmode="decimal" data-pk="' + esc(x.k) + '" data-col="' + c + '" value="' + esc(vaz(v) ? '' : String(v).replace('.', ',')) + '" placeholder="' + (ph || '') + '"' + (x.sem && c !== 'H' ? ' disabled' : '') + '>'; };
        return '<tr class="' + (x.st === 'falta' ? 'falta' : x.st === 'neg' ? 'neg' : x.st === 'fora' ? 'fora' : x.st === 'aceito' ? 'aceito' : '') + '"><td>' + esc(x.pre) + '</td><td>' + esc(x.cod) + '</td><td class="w">' + esc(x.prod) + (x.sem ? ' <span class="hint">(sem tara)</span>' : '') + '</td><td class="n">' + nf(x.ped) + '</td><td>' + inp('H', 'kg') + '</td><td>' + inp('I') + '</td><td>' + inp('J') + '</td><td>' + inp('K') + '</td><td>' + inp('L') + '</td><td>' + inp('M', '0') + '</td><td class="n ' + (x.st === 'neg' ? 'bd' : '') + '"><b class="big">' + (vaz(x.H) ? '—' : f3(x.N)) + '</b></td><td class="sit">' + sitPeso(x) + '</td><td><button class="ac" data-pns="' + esc(x.cod) + '" data-l="' + esc(g.loja) + '" title="Tira este produto da loja (não separou / não tinha para mandar). Volta pela Separação das lojas.">Não separou</button></td></tr>'; }).join('') + '</tbody></table></div>';
  });
  $('v-peso').innerHTML = h;
};
$('v-peso').addEventListener('change', e => {
  const t = e.target; if (t.id === 'pesoLoja') { pesoLoja = t.value; desenhar(); return; }
  const k = t.dataset.pk; if (!k) return; const col = t.dataset.col, v = numV(t.value), o = S.peso[k] = S.peso[k] || {};
  if (col === 'H' && v !== '' && !(v > 0)) { aviso('Peso bruto: só número maior que zero.', 'bad'); desenhar(); return; }
  if (col === 'I' && v !== '' && (v < 0 || Math.floor(v) !== v)) { aviso('Qtd de caixas: só número inteiro.', 'bad'); desenhar(); return; }
  if ((col === 'M' && v !== '' && v < 0)) { aviso('Tara do palete: só número positivo.', 'bad'); desenhar(); return; }
  o[col] = v; if (col === 'H' || col === 'I' || col === 'M') delete o.ok; if (Object.keys(o).every(c => vaz(o[c]))) delete S.peso[k];
  const x = (S.peso[k] || {}); if (!vaz(x.H) && !vaz(x.M) && n_(x.M) > n_(x.H)) aviso('A tara do palete está maior que o peso bruto — confira.', 'bad');
  mudou(); const foco = t.closest('tr') && t.closest('td').nextElementSibling ? null : null; desenhar();
  const prox = document.querySelector('[data-pk="' + CSS.escape(k) + '"][data-col="' + ({ H: 'I', I: 'M', M: 'H' }[col] || 'H') + '"]'); if (prox && col !== 'M') prox.focus();
});
/** Texto da situação da linha da pesagem (o motivo da cor). */
function sitPeso(x) {
  if (x.st === 'falta') return '<span class="st w">falta pesar</span>';
  if (x.st === 'neg') return '<span class="st bad">líquido negativo</span>';
  const kgcx = n_(x.I) > 0 ? (n_(x.H) - n_(x.M)) / n_(x.I) : 0;
  if (x.st === 'fora') return '<button type="button" class="st fora sitbt" data-pok="' + esc(x.k) + '" title="Bruto ÷ caixas (sem a tara do palete) comparado com a média da caixa cheia. Clique para aceitar: você autoriza mandar assim.">fora da média: ' + nf(kgcx, 1) + ' kg/cx × média ' + nf(x.media, 1) + ' · <u>aceitar</u></button>';
  if (x.st === 'aceito') return '<button type="button" class="st ok sitbt" data-pok="' + esc(x.k) + '" data-des="1" title="Você autorizou mandar fora da média. Clique para desfazer.">aceito: ' + nf(kgcx, 1) + ' kg/cx × média ' + nf(x.media, 1) + ' · <u>desfazer</u></button>';
  return '<span class="st ok">ok</span>';
}
$('v-peso').addEventListener('click', e => {
  if (e.target.id === 'soFalta') { pesoSoFalta = !pesoSoFalta; desenhar(); return; }
  const ok = e.target.closest('[data-pok]');
  if (ok) { const k = ok.dataset.pok, o = S.peso[k] = S.peso[k] || {}; if (ok.dataset.des) delete o.ok; else o.ok = { em: new Date().toISOString(), por: S.resp || 'Thiago' }; mudou(); desenhar(); aviso(ok.dataset.des ? 'Aceitação desfeita: a linha volta a ficar fora da média.' : 'Aceito: esta linha vai fora da média, autorizada por você.'); return; }
  const b = e.target.closest('[data-pns]'); if (!b) return; const cod = b.dataset.pns, l = b.dataset.l, i = itens().find(x => x.cod === cod);
  janela('Não separou para a loja ' + esc(l) + '?', '<p><b>' + esc(i ? i.prod : cod) + '</b> sai da loja ' + esc(l) + ' (pesagem, memória de cálculo, separação e folhas acompanham). Use quando não deu para separar ou não tinha para mandar.</p><p class="hint">Para voltar: Separação das lojas → “Não separados nesta loja” → Voltar a separar.</p>',
    [['Tirar da loja', 'dng', () => { const d = dec(cod); if (d.ns.indexOf(l) < 0) d.ns.push(l); mudou(); desenhar(); aviso((i ? i.prod : cod) + ' tirado da loja ' + l + '.'); }], ['Cancelar', '', null]]);
});
