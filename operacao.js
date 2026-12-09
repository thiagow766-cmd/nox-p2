/* NOX P2 — Painel do dia, Empilhador, Separação das lojas e Pesagem. */
'use strict';
/* ---------- Painel ---------- */
TELAS.painel = function () {
  const P = painel(), feitos = P.passos.filter(x => x.ok).length; let prox = P.passos.findIndex(x => !x.ok);
  let h = topo('Painel do dia', S.recs.length ? 'Turno de ' + turnoBR() + ' · entrega ' + br(entrega()) + ' · responsável ' + esc(S.resp) : 'Nenhum pedido importado ainda.',
    '<div class="bar" style="margin:0"><a class="bt pri" href="#triagem">Ir para a Triagem</a><a class="bt" href="#folhas">Folhas e PDFs</a></div>');
  h += kpis([[P.nPre, 'pré-transferências'], [P.nL, 'lojas'], [P.nP, 'produtos'], [nf(P.tot.cx), 'caixas a descer'], [P.tot.cheios + (P.tot.inc ? ' + ' + P.tot.inc : ''), 'pallets (cheios + incompletos)'], [P.alertas.length, 'alertas', P.alertas.length > 0]]);
  { const nR = typeof regFaltasTotal === 'function' && typeof segPode === 'function' && segPode('exppainel') ? regFaltasTotal() : 0;   // dias anteriores com registro faltando e sem justificativa
    if (nR) h += '<div class="rgAviso"><b>' + nR + ' registro(s) sem justificativa</b> em dias já lançados (contagem, quem desceu, frigorífico…). Os pontos desses dias ficam incompletos. <a href="#exppainel">Ver em Painel da expedição → Registros do período</a></div>'; }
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
    h += '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Pallets</th><th>Quem desceu</th><th>Conferido</th></tr></thead><tbody>' + lin.map(x => '<tr><td>' + esc(x.i.cod) + '</td><td class="w">' + esc(x.i.prod) + '</td><td' + (x.t === null ? ' class="bd"' : '') + '><b>' + esc(x.t === null ? (x.i.calc.cx == null ? (x.i.tipo === 'peso' ? 'falta caixas ou kg/cx' : 'falta Un/cx') : 'falta amarração/altura') : x.t) + '</b></td>' + desceuTd(x.i.cod) + '<td><input type="checkbox" data-emp="' + esc(x.i.cod) + '"' + (S.emp[x.i.cod] ? ' checked' : '') + ' aria-label="Conferido"></td></tr>').join('') +
      '<tr class="tot"><td>TOTAL</td><td>' + lin.length + ' produtos</td><td>' + ch + ' pallets' + (inc ? ' + ' + inc + ' incompletos' : '') + '</td><td></td><td></td></tr></tbody></table></div>';
  } else {
    let tP = 0, tC = 0;
    [['Unitário', U], ['Peso', P]].forEach(g => {
      if (!g[1].length) return; let sP = 0, sC = 0;
      h += '<h2>' + g[0] + '</h2><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th class="n">Pedido</th><th class="n">Caixas a descer</th><th>Pallets (amarração)</th><th>Quem desceu</th><th>Conferido</th></tr></thead><tbody>' +
        g[1].map(i => { sP += i.total; sC += i.calc.cx || 0; return '<tr' + (S.emp[i.cod] ? '' : '') + '><td>' + esc(i.cod) + '</td><td class="w">' + esc(i.prod) + '</td><td class="n">' + nf(i.total) + ' ' + unid(i) + '</td><td class="n"><b class="big">' + (i.calc.cx == null ? '—' : nf(i.calc.cx)) + '</b></td><td class="palAm">' + esc(i.calc.cx == null ? (i.tipo === 'peso' ? 'falta caixas que desceram ou kg/cx' : 'falta Un/cx') : palTxt(i.calc, i.lay, i.alt) || 'falta amarração') + '</td>' + desceuTd(i.cod) + '<td><input type="checkbox" data-emp="' + esc(i.cod) + '"' + (S.emp[i.cod] ? ' checked' : '') + ' aria-label="Conferido"></td></tr>'; }).join('') +
        '<tr class="tot"><td>Subtotal ' + g[0] + '</td><td></td><td class="n">' + nf(sP) + '</td><td class="n">' + nf(sC) + '</td><td></td><td></td><td></td></tr></tbody></table></div>';
      tP += sP; tC += sC;
    });
    h += '<p><b>Total geral: ' + nf(tC) + ' caixas</b></p>';
  }
  $('v-empilhador').innerHTML = h + dlDesceu() + '<p class="hint">Quem desceu: digite o nome (o começo basta; vírgula para mais de um). Os pallets do produto contam ponto para quem desceu. <b>+</b> = ressuprimento: quando outra pessoa precisou descer mais pallets para completar a demanda, anote “NOME desceu mais N pallets” — esses pallets vão para ela e saem da conta de quem começou.</p>';
};
$('v-empilhador').addEventListener('click', e => { const b = e.target.closest('#empModo [data-m]'); if (b) { empModo = b.dataset.m; desenhar(); } });
$('v-empilhador').addEventListener('change', e => { const c = e.target.dataset.emp; if (!c) return; if (e.target.checked) S.emp[c] = 1; else delete S.emp[c]; mudou(); desenhar(); });

/* ---------- Separação das lojas ---------- */
let sepLoja = '*', sepAberto = {};   // seletores de equipe abertos (loja|tipo); fechados por padrão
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
  // itens fora da pré-transferência (forçados à mão na Separação)
  const FA = {}; (S.fora || []).forEach(a => { (FA[a.loja] = FA[a.loja] || []).push({ fora: true, id: a.id, pre: 'sem pré', cod: a.cod || ('AV' + a.id), gtin: a.gtin || a.cod || '', prod: a.prod,
    un: pos(a.uncx) ? Number(a.uncx) : '', cx: vaz(a.cx) ? '—' : Number(a.cx), ped: vaz(a.un) ? '' : Number(a.un), fin: vaz(a.un) ? '' : Number(a.un) }); });
  return ordL(Object.assign({}, fora, porLoja, FA)).map(l => { const L = porLoja[l] || [], U = L.filter(x => !x.peso && !x.atac).sort(ord), P = L.filter(x => x.peso).sort(ord), A = L.filter(x => x.atac).sort(ord);
    return { loja: l, U, P, A, F: (FA[l] || []).sort(ord), X: (fora[l] || []).sort(ord), colab: (S.colab || {})[l] || '', totCx: U.reduce((t, x) => t + (typeof x.cx === 'number' ? x.cx : 0), 0), totAt: A.reduce((t, x) => t + x.cx, 0), totP: P.reduce((t, x) => t + (x.cx || 0), 0) }; });
}
/* ---- quem separou: equipe da loja (unidades+atacado = 'u', peso = 'p') e quem fez cada item ---- */
const nomesSep = txt => s_(txt).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[,+;\/]/).map(x => x.replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean).filter((x, k, a) => a.indexOf(x) === k);
/** Equipe que separou a loja. Peso sem ninguém marcado = o conferente automático de PESOS (ex.: THIAGO). */
function equipeSep(l, tipo, semPadrao) {
  const L = nomesSep(tipo === 'p' ? (S.colabP || {})[l] : (S.colab || {})[l]);
  if (!L.length && tipo === 'p' && !semPadrao && typeof expM === 'function') { const a = s_(expM().confAuto).trim().toUpperCase(); if (a) return [a]; }
  return L;
}
/** Quem separou um item da loja (padrão: a equipe toda da loja). O item pode ter gente de fora da equipe da loja
    (ex.: quem fez o item antes de começar a separação) ou ninguém ("—": o nome foi tirado e ninguém foi marcado). */
function quemItem(l, cod, tipo) { const eq = equipeSep(l, tipo), q = ((S.sepq || {})[l] || {})[tipo + ':' + cod]; if (q == null || q === '') return eq; return nomesSep(q); }
/** Grava quem fez o item: igual à equipe da loja = volta ao padrão; vazio = "—". */
function gravarQuemItem(l, cod, tipo, q) {
  const eq = equipeSep(l, tipo), ch = tipo + ':' + cod; S.sepq = S.sepq || {}; const m = S.sepq[l] = S.sepq[l] || {};
  q = q.filter((n, k, a) => n && a.indexOf(n) === k); q = eq.filter(x => q.indexOf(x) >= 0).concat(q.filter(x => eq.indexOf(x) < 0));
  if (q.length === eq.length && eq.every(x => q.indexOf(x) >= 0)) delete m[ch]; else m[ch] = q.length ? q.join(', ') : '—';
  if (!Object.keys(m).length) delete S.sepq[l];
}
/** Texto da célula da Expedição para uma lista de itens: itens feitos pelo mesmo grupo ficam juntos (vírgula, vale o maior); grupos diferentes com "+" (soma). */
function textoSep(l, lista, tipo) {
  const g = {}, ord = []; lista.forEach(x => { const q = quemItem(l, x.cod, tipo); if (!q.length) return; const k = q.join(','); if (!g[k]) { g[k] = { q, n: 0 }; ord.push(k); } g[k].n++; });
  return ord.map(k => g[k].q.map(n => n + ' ' + g[k].n).join(', ')).join(' + ');
}
function tituloLoja(g) { return g.U.length + ' produto(s) · ' + nf(g.totCx) + ' cx' + (g.P.length ? ' · + ' + g.P.length + ' de peso' + (g.totP ? ' (' + nf(g.totP) + ' cx)' : '') : '') + (g.A.length ? ' · + ' + g.A.length + ' do atacado (' + nf(g.totAt) + ' cx)' : '') + (g.F && g.F.length ? ' · + ' + g.F.length + ' fora da pré' : ''); }
TELAS.separacao = function () {
  const D = dadosSeparacao();
  let h = topo('Separação das lojas', 'Anote quem separou cada loja. Se um item não foi separado, toque em “Não separou”: ele sai da loja (Empilhador, Pesagem e folhas acompanham) e dá para voltar.',
    '<label class="f">Loja<select class="in" id="sepLoja"><option value="*">Todas</option>' + D.map(g => '<option value="' + esc(g.loja) + '"' + (sepLoja === g.loja ? ' selected' : '') + '>Loja ' + esc(g.loja) + '</option>').join('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt pri" id="foraAdd" title="Produto pedido que não veio em pré-transferência (ou dia sem PDF): entra na separação como item forçado, sem nº de pré">+ Item fora da pré</button></label>');
  if (!D.length) { $('v-separacao').innerHTML = h + semDados(S.recs.length ? 'Nenhum produto classificado como Unitário ou Peso.' : undefined); return; }
  const bt = (cod, l, volta) => '<button class="ac' + (volta ? ' on' : '') + '" data-nsep="' + esc(cod) + '" data-l="' + esc(l) + '">' + (volta ? 'Voltar a separar' : 'Não separou') + '</button>';
  D.filter(g => sepLoja === '*' || g.loja === sepLoja).forEach(g => {
    const eqU = equipeSep(g.loja, 'u'), eqP = equipeSep(g.loja, 'p'), todos = typeof expM === 'function' ? expM().equipe : [];
    const nfL = (S.nf || {})[g.loja], nc = nfL ? 10 : 9, el = esc(g.loja);
    const nfTd = x => { if (!nfL) return ''; const v = (nfL.qs || {})[x.cod]; return '<td><input class="in" style="width:84px" inputmode="decimal" data-nfq="' + esc(x.cod) + '" data-l="' + el + '" value="' + (vaz(v) ? '' : String(v).replace('.', ',')) + '"' + (nfL.nf ? ' placeholder="qtde"' : ' disabled placeholder="NF primeiro" title="Digite o número da NF da loja para liberar"') + '></td>'; };
    // fechado: mostra só quem está marcado e o botão "escolher"; aberto: a equipe inteira para marcar
    const grupoEq = (chave, marc, rot, attr, cls) => { const ab = !!sepAberto[g.loja + '|' + chave];
      return '<div class="sepeq ' + (cls || '') + (ab ? ' aberto' : ' fechado') + '"><span class="hint">' + rot + '</span>' +
        (ab ? todos.map(n => '<button class="ac' + (marc.indexOf(normE(n)) >= 0 ? ' on' : '') + '" ' + attr + ' data-l="' + el + '" data-n="' + esc(normE(n)) + '">' + esc(n) + '</button>').join('')
            : (marc.length ? marc.map(n => '<span class="ac on">' + esc(n) + '</span>').join('') : '<span class="hint vz">ninguém marcado</span>')) +
        '<button class="ac abre" data-sab="' + esc(g.loja + '|' + chave) + '">' + (ab ? 'fechar ▴' : 'escolher ▾') + '</button></div>'; };
    const seletor = (tipo, eq, rot) => grupoEq(tipo, eq, rot, 'data-seq="' + tipo + '"');
    const seletorConf = (q, rot) => grupoEq('c' + q, nomesSep((S['conf' + q] || {})[g.loja]), rot, 'data-sconf="' + q + '"', 'conf');
    // quem fez cada item: os nomes são botões (tocar tira/põe naquele item) e o + marca outra pessoa da equipe
    const quem = (x, tipo) => { const eq = tipo === 'p' ? eqP : eqU, q = quemItem(g.loja, x.cod, tipo), nomes = eq.concat(q.filter(n => eq.indexOf(n) < 0)), at = ' data-l="' + esc(g.loja) + '" data-c="' + esc(x.cod) + '"';
      return '<td class="quem">' + (nomes.length ? nomes.map(n => '<button class="ac' + (q.indexOf(n) >= 0 ? ' on' : '') + '" data-sqi="' + tipo + '"' + at + ' data-n="' + esc(n) + '" title="' + esc(n) + (q.indexOf(n) >= 0 ? ' separou este item — toque para tirar' : ' não separou este item — toque para marcar') + '">' + esc(n.split(' ')[0]) + '</button>').join('') : '') +
        (!q.length ? '<span class="hint">ninguém</span>' : '') + '<button class="ac mais" data-sqo="' + tipo + '"' + at + ' title="Marcar outra pessoa neste item (ex.: quem fez o item antes de começar a separação)">+</button></td>'; };
    h += '<h2>Loja ' + esc(g.loja) + ' <span class="hint">· ' + tituloLoja(g) + '</span> <button class="ac' + (nfL ? ' on' : '') + '" data-nfon="' + el + '" title="A NF desta loja deu problema no envio à SEFAZ: separar com a folha que leva o número da NF e a quantidade separada">NF com problema (SEFAZ)</button></h2>' +
      (nfL ? '<div class="nfbox"><label class="f">Nº da NF<input class="in" data-nfn="' + el + '" inputmode="numeric" value="' + esc(nfL.nf || '') + '" placeholder="número da nota"></label><span class="hint">' + (nfL.nf ? 'Digite a <b>quantidade separada</b> de cada item. A loja sai em Folhas e PDFs → <b>Folha de separação com NF</b>.' : 'Digite o número da NF para liberar a quantidade separada.') + '</span></div>' : '') +
      ((g.U.length || g.A.length || g.F.length) ? seletor('u', eqU, 'Separaram (unidades e atacado):') + seletorConf('U', 'Conf. unid. (separação, atacado e FIFO):') + seletorConf('T', 'Conf. total (só depois da conferência de saída):') : '') + (g.P.length ? seletor('p', eqP, 'Separaram o peso:') : '') +
      ((eqU.length || eqP.length) ? '<p class="hint" style="margin:2px 0 6px">Em cada item, quem separou a loja começa marcado. Toque no nome para tirar daquele item; use o <b>+</b> para marcar outra pessoa (ex.: quem fez o item antes de começar a separação).</p>' : '') +
      '<div class="tw"><table class="lt"><thead><tr><th>Nº pré-transf.</th><th>GTIN</th><th>Produto</th><th class="n">Pedido</th><th class="n">Un/cx</th><th class="n">Caixas</th><th class="n">Qtde final</th>' + (nfL ? '<th class="n">Qtde separada</th>' : '') + '<th>Quem separou</th><th></th></tr></thead><tbody>' +
      g.U.map(x => '<tr' + (x.rep ? ' class="mx"' : '') + '><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + nf(x.ped) + ' un</td><td class="n">' + esc(x.un) + '</td><td class="n"><b class="big">' + esc(x.cx) + '</b></td><td class="n">' + (x.fin === '' ? '—' : nf(x.fin)) + '</td>' + nfTd(x) + quem(x, 'u') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') +
      (g.P.length ? '<tr class="ban"><td colspan="' + nc + '">Produtos de peso — pedido e caixas a descer (a pesagem vai na Folha da balança)</td></tr>' + g.P.map(x => '<tr><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + esc(x.ped) + '</td><td class="n">—</td><td class="n"><b class="big">' + (x.cx == null ? '—' : nf(x.cx)) + '</b></td><td class="n">—</td>' + nfTd(x) + quem(x, 'p') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') : '') +
      (g.A.length ? '<tr class="ban"><td colspan="' + nc + '">Pedido do atacado — separação por caixa</td></tr>' + g.A.map(x => '<tr><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + nf(x.cx) + ' cx</td><td class="n">—</td><td class="n"><b class="big">' + nf(x.cx) + '</b></td><td class="n">' + nf(x.cx) + ' cx</td>' + nfTd(x) + quem(x, 'u') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') : '') +
      (g.F.length ? '<tr class="ban"><td colspan="' + nc + '">Fora da pré-transferência — item forçado (sem nº de pré)</td></tr>' + g.F.map(x => '<tr class="fora"><td><span class="st w">sem pré</span></td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + (x.ped === '' ? '—' : nf(x.ped) + ' un') + '</td><td class="n">' + esc(x.un) + '</td><td class="n"><b class="big">' + esc(x.cx) + '</b></td><td class="n">' + (x.fin === '' ? '—' : nf(x.fin)) + '</td>' + nfTd(x) + quem(x, 'u') + '<td><button class="ac" data-fedit="' + esc(x.id) + '">Editar</button> <button class="ac" data-ftira="' + esc(x.id) + '">Tirar</button></td></tr>').join('') : '') +
      (g.X.length ? '<tr class="ban"><td colspan="' + nc + '">Não separados nesta loja</td></tr>' + g.X.map(x => '<tr style="opacity:.6"><td></td><td></td><td class="w"><s>' + esc(x.prod) + '</s></td><td class="n">' + esc(x.ped) + '</td><td></td><td></td><td></td><td></td>' + (nfL ? '<td></td>' : '') + '<td>' + bt(x.cod, g.loja, true) + '</td></tr>').join('') : '') + '</tbody></table></div>' +
      (g.U.some(x => x.rep) ? '<p class="hint">Linha destacada = produto repetido na loja: apague as pré-transferências no sistema e lance a quantidade final numa só.</p>' : '') +
      obsLojaHtml(g.loja);
  });
  $('v-separacao').innerHTML = h;
};
/** Janela do +: toda a equipe; marca/desmarca quem fez este item. */
function escolherQuemItem(l, cod, tipo) {
  const it = itens(true).find(i => i.cod === cod), corpo = () => { const q = quemItem(l, cod, tipo), eq = equipeSep(l, tipo);
    return '<p class="hint">Loja ' + esc(l) + ' · ' + esc(it ? it.prod : cod) + '. Toque para marcar ou tirar. Quem separou a loja está em negrito.</p><div class="quem" style="display:flex;flex-wrap:wrap;gap:6px">' +
      (expM().equipe || []).map(n => { const v = normE(n); return '<button class="ac' + (q.indexOf(v) >= 0 ? ' on' : '') + '" data-qe="' + esc(v) + '"' + (eq.indexOf(v) >= 0 ? ' style="font-weight:700"' : '') + '>' + esc(n) + '</button>'; }).join('') + '</div>'; };
  janela('Quem fez este item', '<div id="qeCorpo">' + corpo() + '</div>', [['Pronto', 'pri', null], ['Voltar ao padrão da loja', '', () => { const m = (S.sepq || {})[l]; if (m) { delete m[tipo + ':' + cod]; if (!Object.keys(m).length) delete S.sepq[l]; } mudou(); desenhar(); }]]);
  $('qeCorpo').onclick = e => { const b = e.target.closest('[data-qe]'); if (!b) return; const q = quemItem(l, cod, tipo).slice(), v = b.dataset.qe, k = q.indexOf(v); if (k >= 0) q.splice(k, 1); else q.push(v); gravarQuemItem(l, cod, tipo, q); mudou(); desenhar(); $('qeCorpo').innerHTML = corpo(); };
}
/* ---------- item fora da pré-transferência ---------- */
/** Produtos que o app já conhece (cadastros, GTIN e o pedido do dia), para achar pelo nome ou código. */
function produtosConhecidos() {
  const m = {}, add = (cod, prod, uncx, gtin) => { cod = s_(cod).trim(); prod = s_(prod).trim(); if (!prod) return; const k = cod || normE(prod); if (!m[k]) m[k] = { cod, prod, uncx: '', gtin: '' }; if (pos(uncx)) m[k].uncx = Number(uncx); if (gtin) m[k].gtin = gtin; };
  Object.keys(M.mem || {}).forEach(c => add(c, M.mem[c].prod, M.mem[c].uncx));
  Object.keys(M.gtin || {}).forEach(g => add(M.gtin[g].cod, M.gtin[g].prod, '', g));
  itens(true).forEach(i => add(i.cod, i.prod, i.uncx, i.gtin));
  return Object.values(m).sort((a, b) => a.prod.localeCompare(b.prod));
}
function acharProduto(txt) {
  const t = normE(txt).replace(/\s+/g, ' ').trim(); if (!t) return null; const L = produtosConhecidos(), cod = (t.match(/\((\w+)\)\s*$/) || [])[1];
  return L.find(p => cod && p.cod === cod) || L.find(p => p.cod === t || p.gtin === t) || L.find(p => normE(p.prod) === t) || null;
}
function editarFora(id) {
  const a0 = id ? (S.fora || []).find(x => String(x.id) === String(id)) : null, a = Object.assign({ loja: sepLoja !== '*' ? sepLoja : '', prod: '', cod: '', gtin: '', uncx: '', cx: '', un: '' }, a0 || {});
  const L = produtosConhecidos();
  janela(a0 ? 'Editar item fora da pré' : 'Item fora da pré-transferência',
    '<p class="hint">Produto pedido que não veio em pré-transferência. Entra na separação como item forçado, sem nº de pré. Escreva o nome: se o app conhecer o produto, preenche o código e as unidades por caixa.</p>' +
    '<datalist id="dlProdF">' + L.map(p => '<option value="' + esc(p.prod + (p.cod ? ' (' + p.cod + ')' : '')) + '">').join('') + '</datalist>' +
    '<div class="flds"><label class="f">Loja<input class="in" id="fLj" inputmode="numeric" style="width:80px" value="' + esc(a.loja) + '"></label>' +
    '<label class="f" style="flex:1 1 280px">Produto<input class="in" id="fPr" list="dlProdF" autocomplete="off" value="' + esc(a.prod) + '" placeholder="nome do produto"></label></div>' +
    '<div class="flds"><label class="f">Código (se tiver)<input class="in" id="fCd" style="width:120px" value="' + esc(a.cod) + '"></label>' +
    '<label class="f">Un. por caixa<input class="in" id="fUc" inputmode="numeric" style="width:90px" value="' + esc(a.uncx) + '"></label>' +
    '<label class="f">Caixas<input class="in" id="fCx" inputmode="numeric" style="width:90px" value="' + esc(a.cx) + '"></label>' +
    '<label class="f">Unidades<input class="in" id="fUn" inputmode="numeric" style="width:100px" value="' + esc(a.un) + '"></label></div>' +
    '<p class="hint" id="fMsg">Basta saber as caixas ou as unidades; com as unidades por caixa o app calcula a outra.</p>',
    [['Salvar', 'pri', () => {
      const v = k => $(k).value.trim(), loja = String(Number(v('fLj')) || ''), achado = acharProduto(v('fPr')), prod = achado ? achado.prod : normE(v('fPr')), cx = numV(v('fCx')), un = numV(v('fUn')), uc = numV(v('fUc'));
      if (!loja || loja === '0') { aviso('Informe a loja.', 'bad'); return false; }
      if (!prod) { aviso('Informe o produto.', 'bad'); return false; }
      if (!(cx > 0) && !(un > 0)) { aviso('Informe as caixas ou as unidades.', 'bad'); return false; }
      const o = { id: a0 ? a0.id : Date.now(), loja, prod, cod: v('fCd') || (achado ? achado.cod : ''), gtin: achado ? achado.gtin : '', uncx: uc > 0 ? uc : '', cx: cx > 0 ? cx : (un > 0 && uc > 0 && Number.isInteger(un / uc) ? un / uc : ''), un: un > 0 ? un : (cx > 0 && uc > 0 ? cx * uc : ''), por: quemAgora(), em: new Date().toISOString() };
      S.fora = (S.fora || []).filter(x => x !== a0).concat(o); mudou(); desenhar(); aviso(prod + ' entrou na loja ' + loja + ' como item fora da pré.'); }], ['Cancelar', '', null]]);
  const prenche = () => { const p = acharProduto($('fPr').value); $('fMsg').textContent = p ? 'Produto conhecido: ' + p.prod + (p.cod ? ' · cód. ' + p.cod : '') + (p.uncx ? ' · ' + p.uncx + ' un/cx' : '') : ($('fPr').value.trim() ? 'Produto novo (não está no cadastro): entra com o nome digitado.' : 'Basta saber as caixas ou as unidades; com as unidades por caixa o app calcula a outra.');
    if (p) { if (!$('fCd').value) $('fCd').value = p.cod; if (!$('fUc').value && p.uncx) $('fUc').value = p.uncx; } };
  const conta = de => { const uc = numV($('fUc').value), cx = numV($('fCx').value), un = numV($('fUn').value); if (!(uc > 0)) return; if (de === 'cx' && cx > 0) $('fUn').value = cx * uc; if (de === 'un' && un > 0 && Number.isInteger(un / uc)) $('fCx').value = un / uc; };
  $('fPr').addEventListener('change', prenche); $('fPr').addEventListener('input', () => { if (acharProduto($('fPr').value)) prenche(); });
  $('fCx').addEventListener('input', () => conta('cx')); $('fUn').addEventListener('input', () => conta('un')); $('fUc').addEventListener('input', () => conta($('fCx').value ? 'cx' : 'un'));
  setTimeout(() => (a.loja ? $('fPr') : $('fLj')).focus(), 30);
}
/** Observação da loja: vai na folha de separação logo depois dos itens. */
const OBS_ENV = [['frig', 'Frigorífico'], ['transf', 'Transferência']], OBS_TIPO = [['pal', 'Palete fechado'], ['cx', 'Caixa']];
// Frigorífico / Transferência guardam 'pal', 'cx' ou 'pal,cx' (a loja pode ter palete fechado e caixa)
// linhas que saem destacadas (maiores) na folha de separação
const OBS_DESTAQUE = /^(Frigorífico|Transferência|Observação:)/;
const obsLista = v => s_(v).split(',').filter(Boolean), obsTem = (v, t) => obsLista(v).indexOf(t) >= 0;
function obsLojaHtml(l) {
  const o = (S.obs || {})[l] || {}, el = esc(l);
  // quantidade ao lado de cada opção marcada (ex.: Frigorífico: Palete fechado [2] · Caixa [5])
  return '<div class="obsl"><div class="obsr">' + OBS_ENV.map(e => '<span class="hint">' + e[1] + ':</span>' + OBS_TIPO.map(t => { const on = obsTem(o[e[0]], t[0]), q = (o.q || {})[e[0] + '.' + t[0]];
    return '<button class="ac' + (on ? ' on' : '') + '" data-obe="' + e[0] + '" data-obt="' + t[0] + '" data-l="' + el + '">' + t[1] + '</button>' + (on ? '<input class="in obq" inputmode="numeric" data-obq="' + el + '|' + e[0] + '.' + t[0] + '" value="' + esc(vaz(q) ? '' : q) + '" placeholder="qtd" title="Quantos ' + (t[0] === 'pal' ? 'paletes fechados' : 'caixas') + ' de ' + e[1].toLowerCase() + '">' : ''); }).join('')).join('<span class="sp1"></span>') + '</div>' +
    '<textarea class="in" rows="2" data-obs="' + el + '" placeholder="Observação da loja ' + el + ' (sai na folha de separação, depois dos itens)">' + esc(o.txt || '') + '</textarea></div>';
}
function obsLojaTxt(l) {
  const o = (S.obs || {})[l] || {}, nome = (L, v) => (L.find(x => x[0] === v) || [])[1];
  const qtd = (e, v) => { const q = n_((o.q || {})[e + '.' + v]); if (!(q > 0)) return nome(OBS_TIPO, v).toLowerCase(); return nf(q, 0) + ' ' + (v === 'pal' ? (q === 1 ? 'palete fechado' : 'paletes fechados') : (q === 1 ? 'caixa' : 'caixas')); };
  const env = OBS_ENV.filter(e => obsLista(o[e[0]]).length).map(e => e[1] + ': ' + obsLista(o[e[0]]).map(v => qtd(e[0], v)).join(' e '));
  return (env.length ? [env.join(' · ')] : []).concat(s_(o.txt).trim() ? ['Observação: ' + s_(o.txt).trim()] : []);
}
$('v-separacao').addEventListener('change', e => {
  const t = e.target; if (t.id === 'sepLoja') { sepLoja = t.value; desenhar(); return; }
  if (t.dataset.obq !== undefined) { const [l, ch] = t.dataset.obq.split('|'), v = numV(t.value); if (v !== '' && !(v >= 0 && Number.isInteger(v))) { aviso('Quantidade: só número inteiro.', 'bad'); desenhar(); return; }
    S.obs = S.obs || {}; const o = S.obs[l] = S.obs[l] || {}; o.q = o.q || {}; if (v === '' || v === 0) delete o.q[ch]; else o.q[ch] = v; if (!Object.keys(o.q).length) delete o.q; mudou(); return; }
  if (t.dataset.obs !== undefined) { S.obs = S.obs || {}; const o = S.obs[t.dataset.obs] = S.obs[t.dataset.obs] || {}; o.txt = t.value; if (!o.txt.trim() && !o.frig && !o.transf) delete S.obs[t.dataset.obs]; mudou(); return; }
  if (t.dataset.nfn !== undefined) { const o = (S.nf || {})[t.dataset.nfn]; if (o) { o.nf = s_(t.value).replace(/\s+/g, ''); mudou(); desenhar(); if (o.nf) aviso('NF ' + o.nf + ' da loja ' + t.dataset.nfn + ': quantidade separada liberada.'); } return; }
  if (t.dataset.nfq !== undefined) { const o = (S.nf || {})[t.dataset.l]; if (!o) return; const v = numV(t.value); if (v !== '' && !(v >= 0)) { aviso('Quantidade separada: só número.', 'bad'); desenhar(); return; }
    o.qs = o.qs || {}; if (v === '') delete o.qs[t.dataset.nfq]; else o.qs[t.dataset.nfq] = v; mudou(); return; }
  if (t.dataset.colab !== undefined) { S.colab = S.colab || {}; const v = s_(t.value).trim(); if (v) S.colab[t.dataset.colab] = v; else delete S.colab[t.dataset.colab]; mudou(); desenhar(); }
});
$('v-separacao').addEventListener('click', e => {
  if (e.target.id === 'foraAdd') { editarFora(null); return; }
  const fe = e.target.closest('[data-fedit]'); if (fe) { editarFora(fe.dataset.fedit); return; }
  const ft = e.target.closest('[data-ftira]');
  if (ft) { const a = (S.fora || []).find(x => String(x.id) === ft.dataset.ftira); if (!a) return; janela('Tirar ' + a.prod + ' da loja ' + a.loja + '?', '<p>O item fora da pré sai da separação, das folhas e da Expedição.</p>', [['Tirar', 'dng', () => { S.fora = S.fora.filter(x => x !== a); mudou(); desenhar(); }], ['Cancelar', '', null]]); return; }
  const sa = e.target.closest('[data-sab]'); if (sa) { sepAberto[sa.dataset.sab] = !sepAberto[sa.dataset.sab]; desenhar(); return; }
  const ob = e.target.closest('[data-obe]');
  if (ob) { S.obs = S.obs || {}; const l = ob.dataset.l, o = S.obs[l] = S.obs[l] || {}; const lv = obsLista(o[ob.dataset.obe]), ix = lv.indexOf(ob.dataset.obt); if (ix >= 0) { lv.splice(ix, 1); if (o.q) { delete o.q[ob.dataset.obe + '.' + ob.dataset.obt]; if (!Object.keys(o.q).length) delete o.q; } } else lv.push(ob.dataset.obt); o[ob.dataset.obe] = OBS_TIPO.map(x => x[0]).filter(x => lv.indexOf(x) >= 0).join(','); if (!s_(o.txt).trim() && !o.frig && !o.transf) delete S.obs[l]; mudou(); desenhar(); return; }
  const sc = e.target.closest('[data-sconf]');
  if (sc) { const campo = 'conf' + sc.dataset.sconf, l = sc.dataset.l; S[campo] = S[campo] || {}; const L = nomesSep(S[campo][l]), n = sc.dataset.n, k = L.indexOf(n); if (k >= 0) L.splice(k, 1); else L.push(n); if (L.length) S[campo][l] = L.join(', '); else delete S[campo][l]; mudou(); desenhar(); return; }
  const nb = e.target.closest('[data-nfon]');
  if (nb) { const l = nb.dataset.nfon; S.nf = S.nf || {};
    if (!S.nf[l]) { S.nf[l] = { nf: '', qs: {}, por: quemAgora(), em: new Date().toISOString() }; mudou(); desenhar(); const i = document.querySelector('[data-nfn="' + CSS.escape(l) + '"]'); if (i) i.focus(); return; }
    const o = S.nf[l], tem = o.nf || Object.keys(o.qs || {}).length;
    const tira = () => { delete S.nf[l]; mudou(); desenhar(); };
    if (tem) janela('Tirar a NF da loja ' + l + '?', '<p>Apaga o número da NF' + (o.nf ? ' (' + esc(o.nf) + ')' : '') + ' e as quantidades separadas digitadas. A loja sai da Folha de separação com NF.</p>', [['Tirar', 'dng', tira], ['Cancelar', '', null]]); else tira();
    return; }
  const se = e.target.closest('[data-seq]');
  if (se) { const l = se.dataset.l, campo = se.dataset.seq === 'p' ? 'colabP' : 'colab'; S[campo] = S[campo] || {}; const L = se.dataset.seq === 'p' ? equipeSep(l, 'p').slice() : nomesSep(S[campo][l]), n = se.dataset.n, k = L.indexOf(n); if (k >= 0) L.splice(k, 1); else L.push(n); if (L.length) S[campo][l] = L.join(', '); else delete S[campo][l]; mudou(); desenhar(); return; }
  const si = e.target.closest('[data-sqi]');
  if (si) { const l = si.dataset.l, tipo = si.dataset.sqi, c = si.dataset.c, q = quemItem(l, c, tipo).slice(), n = si.dataset.n, k = q.indexOf(n);
    if (k >= 0) q.splice(k, 1); else q.push(n); gravarQuemItem(l, c, tipo, q); mudou(); desenhar();
    if (!q.length) aviso('Ninguém marcado neste item: ele não conta para ninguém. Use o + para marcar quem fez.'); return; }
  const so = e.target.closest('[data-sqo]'); if (so) { escolherQuemItem(so.dataset.l, so.dataset.c, so.dataset.sqo); return; }
  const b = e.target.closest('[data-nsep]'); if (!b) return; const d = dec(b.dataset.nsep), l = b.dataset.l, k = d.ns.indexOf(l);
  if (k >= 0) d.ns.splice(k, 1); else d.ns.push(l); marcarQuem('ns|' + b.dataset.nsep + '|' + l, k < 0); mudou(); desenhar();
});

/* ---------- Pesagem (aba Peso) ---------- */
let pesoLoja = '*', pesoSoFalta = false;
TELAS.peso = function () {
  const LP = linhasPeso(), tot = LP.reduce((t, g) => t + g.linhas.length, 0), ok = LP.reduce((t, g) => t + g.linhas.filter(x => !vaz(x.H)).length, 0);
  const neg = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'neg').length, 0), fora = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'fora').length, 0), aceitos = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'aceito').length, 0);
  let h = topo('Pesagem', 'Digite o peso bruto, as caixas e a tara do palete de cada pré-transferência. Líquido = Bruto − Caixas × (Peso da caixa + Peças × Peso da embalagem) − Tara do palete.',
    '<div class="bar" style="margin:0"><label class="f">Loja<select class="in" id="pesoLoja"><option value="*">Todas</option>' + LP.map(g => '<option value="' + esc(g.loja) + '"' + (pesoLoja === g.loja ? ' selected' : '') + '>Loja ' + esc(g.loja) + '</option>').join('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt' + (pesoSoFalta ? ' pri' : '') + '" id="soFalta">Só o que falta pesar</button></label>' +
    '<label class="f" title="Tara usada quando o pallet chega sem a tara do conferente">Média pallet azul (kg)<input class="in" id="mpA" inputmode="decimal" style="width:80px" value="' + nf(mediasPal().a, 1) + '"></label>' +
    '<label class="f" title="Pallet marrom / PBR (quebrado, mais fino)">Média pallet marrom (kg)<input class="in" id="mpM" inputmode="decimal" style="width:80px" value="' + nf(mediasPal().m, 1) + '"></label></div>');
  if (!tot) { $('v-peso').innerHTML = h + semDados(S.recs.length ? 'Nenhum produto de Peso hoje (ou ainda não classificado).' : undefined); return; }
  h += kpis([[ok + ' de ' + tot, 'linhas pesadas'], [tot - ok, 'faltam pesar', tot - ok > 0], [neg, 'líquido negativo', neg > 0], [fora, 'fora de 10% da média' + (aceitos ? ' · ' + aceitos + ' aceito(s)' : ''), fora > 0],
    [(() => { const RT = resumoTaraTurno(), ls = Object.keys(RT); return ls.filter(l => RT[l].a || RT[l].m).length + ' de ' + ls.length; })(), 'lojas com tara por média'], [fkg(LP.reduce((t, g) => t + g.linhas.reduce((a, x) => a + (vaz(x.H) ? 0 : x.N), 0), 0)), 'peso líquido do dia'], [LP.length, 'lojas']]);
  h += '<p class="hint leg-peso"><span class="lp falta">Falta pesar</span><span class="lp fora">Fora da média (o kg por caixa passou 10% da média da caixa cheia — confira caixas e peso)</span><span class="lp neg">Líquido negativo</span> · Valor em cinza tracejado = veio da Triagem (pode trocar).<br>Tara palete: <b>•</b> tara do conferente · <b>Az</b> / <b>Mr</b> média do pallet azul / marrom · <b>B</b> pesado na balança do CD · clique na tara para marcar os pallets.</p>';
  LP.filter(g => pesoLoja === '*' || g.loja === pesoLoja).forEach(g => {
    const L = g.linhas.filter(x => !pesoSoFalta || vaz(x.H)); if (!L.length) return;
    const liq = g.linhas.reduce((a, x) => a + (vaz(x.H) ? 0 : x.N), 0), rt = resumoTaraTurno()[g.loja];
    const rtTxt = rt ? ' · pallets: ' + ['c', 'a', 'm', 'p'].filter(o => rt[o]).map(o => rt[o] + ' ' + ORIG_PAL[o].marca).join(' + ') + (rt.s ? (rt.c + rt.a + rt.m + rt.p ? ' + ' : '') + rt.s + ' sem marca' : '') : '';
    h += '<h2>Loja destino ' + esc(g.loja) + ' <span class="hint">· ' + g.linhas.filter(x => !vaz(x.H)).length + '/' + g.linhas.length + ' pesadas · líquido ' + fkg(liq) + esc(rtTxt) + '</span></h2><div class="tw"><table class="lt peso"><thead><tr><th>Nº pré</th><th>Cód.</th><th>Produto</th><th class="n">Pedido</th><th>Peso bruto</th><th>Qtd cxs</th><th>Peso da cx</th><th>Peças/cx</th><th>Peso emb (kg)</th><th>Tara palete</th><th class="n">Peso líquido</th><th>Situação</th><th></th></tr></thead><tbody>' +
      L.map(x => { const inp = (c, ph) => { const dg = !vaz(x.dg[c]), v = c === 'H' || c === 'M' ? x[c] : (dg ? x.dg[c] : x.padrao[c]); return '<input class="in' + (dg || c === 'H' || c === 'M' ? '' : ' sug') + '" inputmode="decimal" data-pk="' + esc(x.k) + '" data-col="' + c + '" value="' + esc(vaz(v) ? '' : String(v).replace('.', ',')) + '" placeholder="' + (ph || '') + '"' + (x.sem && c !== 'H' ? ' disabled' : '') + '>'; };
        return '<tr class="' + (x.st === 'falta' ? 'falta' : x.st === 'neg' ? 'neg' : x.st === 'fora' ? 'fora' : x.st === 'aceito' ? 'aceito' : '') + '"><td>' + esc(x.pre) + '</td><td>' + esc(x.cod) + '</td><td class="w">' + esc(x.prod) + (x.sem ? ' <span class="hint">(sem tara)</span>' : '') + '</td><td class="n">' + nf(x.ped) + '</td><td>' + inp('H', 'kg') + '</td><td>' + inp('I') + '</td><td>' + inp('J') + '</td><td>' + inp('K') + '</td><td>' + inp('L') + '</td><td>' + palCel(x) + '</td><td class="n ' + (x.st === 'neg' ? 'bd' : '') + '"><b class="big">' + (vaz(x.H) ? '—' : f3(x.N)) + '</b></td><td class="sit">' + sitPeso(x) + '</td><td><button class="ac" data-pns="' + esc(x.cod) + '" data-l="' + esc(g.loja) + '" title="Tira este produto da loja (não separou / não tinha para mandar). Volta pela Separação das lojas.">Não separou</button></td></tr>'; }).join('') + '</tbody></table></div>';
  });
  $('v-peso').innerHTML = h;
};
$('v-peso').addEventListener('change', e => {
  const t = e.target; if (t.id === 'pesoLoja') { pesoLoja = t.value; desenhar(); return; }
  if (t.id === 'mpA' || t.id === 'mpM') { const v = numV(t.value); if (!(v > 0)) { aviso('Média do pallet: só número maior que zero.', 'bad'); desenhar(); return; }
    M.taraPal = Object.assign({}, M.taraPal, { [t.id === 'mpA' ? 'a' : 'm']: v }); salvar(); desenhar(); aviso('Média guardada. Vale para os próximos pallets; os já marcados ficam com o valor de quando foram marcados.'); return; }
  const k = t.dataset.pk; if (!k) return; const col = t.dataset.col, v = col === 'H' ? contaV(t.value) : numV(t.value), o = S.peso[k] = S.peso[k] || {};
  if (col === 'H' && !vaz(t.value) && v === '') { aviso('Conta inválida no peso bruto: use números com + − * / (ex.: 120,5+98,3).', 'bad'); desenhar(); return; }
  if (col === 'H' && v !== '' && !(v > 0)) { aviso('Peso bruto: só número maior que zero.', 'bad'); desenhar(); return; }
  if (col === 'I' && v !== '' && (v < 0 || Math.floor(v) !== v)) { aviso('Qtd de caixas: só número inteiro.', 'bad'); desenhar(); return; }
  if ((col === 'M' && v !== '' && v < 0)) { aviso('Tara do palete: só número positivo.', 'bad'); desenhar(); return; }
  o[col] = v; if (col === 'H' || col === 'I' || col === 'M') delete o.ok; if (Object.keys(o).every(c => vaz(o[c]))) delete S.peso[k];
  const x = (S.peso[k] || {}); if (!vaz(x.H) && !vaz(x.M) && n_(x.M) > n_(x.H)) aviso('A tara do palete está maior que o peso bruto — confira.', 'bad');
  const moveu = document.activeElement && document.activeElement !== t && document.activeElement !== document.body;   // já andou com as setas/Enter: não pula de novo
  mudou(); desenhar();
  const prox = document.querySelector('[data-pk="' + CSS.escape(k) + '"][data-col="' + ({ H: 'I', I: 'M', M: 'H' }[col] || 'H') + '"]'); if (prox && col !== 'M' && !moveu) prox.focus();
});
/** Célula da Tara palete: total e a marca de cada pallet; clique abre os pallets. */
function palCel(x) {
  if (x.sem) return '<span class="hint">—</span>';
  const a = ' data-pal="' + esc(x.k) + '" data-pk="' + esc(x.k) + '" data-col="M" title="Marcar os pallets: tara do conferente, média azul/marrom ou pesado na balança do CD"';
  if (x.pal) return '<button type="button" class="palbt"' + a + '><b>' + nf(n_(x.M), 1) + '</b><small>' + esc(palMarcas(x.pal)) + '</small></button>';
  if (!vaz(x.M)) return '<button type="button" class="palbt sm"' + a + '><b>' + nf(n_(x.M), 1) + '</b><small>sem marca</small></button>';
  return '<button type="button" class="palbt vz"' + a + '>+ tara</button>';
}
/** Janela dos pallets da pré-transferência k. */
function editarPal(k) {
  const x = linhasPeso().flatMap(g => g.linhas).find(y => y.k === k); if (!x) return;
  const o = S.peso[k] || {}, MP = mediasPal();
  let lista = (o.pal || []).map(p => ({ o: p.o, kg: p.kg }));
  if (!lista.length && !vaz(o.M) && n_(o.M) > 0) lista = [{ o: '', kg: n_(o.M) }];
  const ler = () => { const L = document.querySelectorAll('#palLista [data-i]'); if (L.length) lista = Array.from(L).map(tr => ({ o: tr.querySelector('select').value, kg: numV(tr.querySelector('input').value) })); };
  const total = () => nf(lista.reduce((a, p) => a + (vaz(p.kg) ? 0 : n_(p.kg)), 0), 1) + ' kg';
  const linha = (p, i) => '<tr data-i="' + i + '"><td>' + (i + 1) + 'º</td><td><select class="in">' + (p.o ? '' : '<option value="" selected>— escolha a origem —</option>') + Object.keys(ORIG_PAL).map(c => '<option value="' + c + '"' + (p.o === c ? ' selected' : '') + '>' + ORIG_PAL[c].marca + ' · ' + ORIG_PAL[c].nome + '</option>').join('') + '</select></td>' +
    '<td><input class="in" inputmode="decimal" style="width:90px" value="' + (vaz(p.kg) ? '' : String(p.kg).replace('.', ',')) + '"' + (p.o === 'a' || p.o === 'm' ? ' readonly tabindex="-1"' : '') + ' placeholder="kg"></td><td><button type="button" class="ac" data-tira="' + i + '">Tirar</button></td></tr>';
  const pintar = foco => {
    $('mcorpo').innerHTML = '<p><b>' + esc(x.prod) + '</b> · loja ' + esc(x.loja) + ' · pré ' + esc(x.pre) + '</p>' +
      '<div class="bar" style="margin:0 0 8px"><button type="button" class="bt" data-add="c">+ • Tara do conferente</button><button type="button" class="bt" data-add="a">+ Az média azul (' + nf(MP.a, 0) + ' kg)</button><button type="button" class="bt" data-add="m">+ Mr média marrom (' + nf(MP.m, 0) + ' kg)</button><button type="button" class="bt" data-add="p">+ B pesado na balança do CD</button></div>' +
      (lista.length ? '<table class="lt" id="palLista"><thead><tr><th></th><th>Origem da tara</th><th>Tara (kg)</th><th></th></tr></thead><tbody>' + lista.map(linha).join('') + '</tbody></table>' : '<p class="hint">Nenhum pallet marcado. Use os botões acima (um toque por pallet).</p>') +
      '<p>Tara do palete (soma): <b id="palTot">' + total() + '</b></p>';
    if (foco !== undefined) { const tr = document.querySelector('#palLista [data-i="' + foco + '"]'), inp = tr && tr.querySelector('input:not([readonly])'); if (inp) inp.focus(); }
  };
  const gravarPal = () => {
    ler();
    if (lista.some(p => !p.o)) { aviso('Escolha a origem da tara de todos os pallets.', 'bad'); return false; }
    if (lista.some(p => !(n_(p.kg) > 0))) { aviso('Digite a tara (kg) de cada pallet do conferente ou pesado por você.', 'bad'); return false; }
    const d = S.peso[k] = S.peso[k] || {};
    if (lista.length) { d.pal = lista.map(p => ({ o: p.o, kg: n_(p.kg) })); d.M = somaPal(d.pal); } else { delete d.pal; d.M = ''; }
    delete d.ok; if (Object.keys(d).every(c => vaz(d[c]))) delete S.peso[k];
    if (!vaz(d.H) && n_(d.M) > n_(d.H)) aviso('A tara do palete está maior que o peso bruto — confira.', 'bad');
    mudou(); desenhar();
  };
  janela('Pallets da pré-transferência', '', [['Salvar', 'pri', gravarPal], ['Cancelar', '', null]]);
  pintar();
  $('mcorpo').addEventListener('click', e => {
    const a = e.target.closest('[data-add]'), t = e.target.closest('[data-tira]'); if (!a && !t) return;
    ler();
    if (a) { const c = a.dataset.add; lista.push({ o: c, kg: c === 'a' ? MP.a : c === 'm' ? MP.m : '' }); pintar(lista.length - 1); }
    else { lista.splice(Number(t.dataset.tira), 1); pintar(); }
  });
  $('mcorpo').addEventListener('change', e => {
    const sel = e.target.closest('select'); ler();
    if (sel) { const i = Number(sel.closest('tr').dataset.i), c = sel.value; if (c === 'a' || c === 'm') lista[i].kg = MP[c]; else if (lista[i].kg === MP.a || lista[i].kg === MP.m) lista[i].kg = ''; pintar(i); return; }
    $('palTot').textContent = total();
  });
  $('mcorpo').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (gravarPal() !== false) fecharJanela(); } });
}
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
  const pb = e.target.closest('[data-pal]'); if (pb) { editarPal(pb.dataset.pal); return; }
  const ok = e.target.closest('[data-pok]');
  if (ok) { const k = ok.dataset.pok, o = S.peso[k] = S.peso[k] || {}; if (ok.dataset.des) delete o.ok; else o.ok = { em: new Date().toISOString(), por: S.resp || RESP_PADRAO }; mudou(); desenhar(); aviso(ok.dataset.des ? 'Aceitação desfeita: a linha volta a ficar fora da média.' : 'Aceito: esta linha vai fora da média, autorizada por você.'); return; }
  const b = e.target.closest('[data-pns]'); if (!b) return; const cod = b.dataset.pns, l = b.dataset.l, i = itens().find(x => x.cod === cod);
  janela('Não separou para a loja ' + esc(l) + '?', '<p><b>' + esc(i ? i.prod : cod) + '</b> sai da loja ' + esc(l) + ' (pesagem, memória de cálculo, separação e folhas acompanham). Use quando não deu para separar ou não tinha para mandar.</p><p class="hint">Para voltar: Separação das lojas → “Não separados nesta loja” → Voltar a separar.</p>',
    [['Tirar da loja', 'dng', () => { const d = dec(cod); if (d.ns.indexOf(l) < 0) d.ns.push(l); marcarQuem('ns|' + cod + '|' + l, true); mudou(); desenhar(); aviso((i ? i.prod : cod) + ' tirado da loja ' + l + '.'); }], ['Cancelar', '', null]]);
});
