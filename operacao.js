/* NOX P2 — Painel do dia, Empilhador, Separação das lojas e Pesagem. */
'use strict';
/* ---------- Painel ---------- */
TELAS.painel = function () {
  const P = painel(), feitos = P.passos.filter(x => x.ok).length; let prox = P.passos.findIndex(x => !x.ok);
  let h = topo('Painel do dia', S.recs.length ? 'Turno de ' + turnoBR() + ' · entrega ' + br(entrega()) + ' · responsável ' + esc(S.resp) : 'Nenhum pedido importado ainda.',
    '<div class="bar" style="margin:0"><a class="bt pri" href="#triagem">Ir para a Triagem</a><a class="bt" href="#folhas">Folhas e PDFs</a></div>');
  if (!S.recs.length) h += '<div class="card pad" style="margin-bottom:14px"><h3 style="margin-top:0">Começar o turno</h3><p class="hint">Importe os PDFs do Bluesoft para montar o dia.</p><div class="bar" style="margin:0"><button class="bt pri" id="pnImportar">Importar PDFs</button></div></div>';
  h += kpis([[P.nPre, 'pré-transferências'], [P.nL, 'lojas'], [P.nP, 'produtos'], [nf(P.tot.cx), 'caixas a descer'], [P.tot.cheios + (P.tot.inc ? ' + ' + P.tot.inc : ''), 'pallets (cheios + incompletos)'], [P.alertas.length, 'alertas', P.alertas.length > 0]]);
  { const nR = typeof regFaltasTotal === 'function' && typeof segPode === 'function' && segPode('exppainel') ? regFaltasTotal() : 0;   // dias anteriores com registro faltando e sem justificativa
    const nP = typeof pendentesSemana === 'function' ? pendentesSemana().filter(x => x.d < (S.turno || '')).length : 0;
    if (nP) h += '<div class="rgAviso"><b>' + nP + ' item(ns) não separado(s)</b> em turnos anteriores desta semana ainda sem baixa — precisam sair até o fim da semana. <a href="#separacao">Ver em Separação das lojas → Pendentes da semana</a></div>';
    if (nR) h += '<div class="rgAviso"><b>' + nR + ' registro(s) sem justificativa</b> em dias já lançados (contagem, quem desceu, frigorífico…). Os pontos desses dias ficam incompletos. <a href="#exppainel">Ver em Painel da expedição → Registros do período</a></div>'; }
  h += '<div class="prog" aria-label="Progresso do dia"><i style="width:' + Math.round(feitos / P.passos.length * 100) + '%"></i></div><div class="steps">' +
    P.passos.map((x, k) => '<a class="step' + (x.ok ? ' ok' : x.and ? ' and' : '') + (k === prox ? ' prox' : '') + '" href="#' + x.ir + '" style="color:inherit;text-decoration:none"><b>' + esc(x.t) + (x.ok ? ' — feito' : k === prox ? ' — próximo' : '') + '</b><small>' + esc(x.det) + '</small></a>').join('') + '</div>';
  if (typeof amarrPainelHtml === 'function') h += amarrPainelHtml();
  if (typeof prevCaixasPainel === 'function') { try { h += prevCaixasPainel(); } catch (e) { console.error(e); } }
  h += '<div class="grid2"><div><h2>Resumo por grupo</h2><div class="tw"><table class="lt"><thead><tr><th>Grupo</th><th class="n">Produtos</th><th class="n">Caixas</th><th class="n">Pallets cheios</th><th class="n">Kg pedido</th><th class="n">Kg para as lojas</th></tr></thead><tbody>' +
    P.resumo.map(r => '<tr><td>' + esc(r[0]) + '</td><td class="n">' + r[1] + '</td><td class="n">' + nf(r[2]) + '</td><td class="n">' + r[3] + '</td><td class="n">' + (r[4] === '' ? '' : nf(r[4], 1)) + '</td><td class="n">' + (r[5] === '' ? '' : nf(r[5], 1)) + (r[6] ? ' <span class="hint">(' + esc(r[6]) + ')</span>' : '') + '</td></tr>').join('') + '</tbody></table></div></div>';
  h += '<div><h2>Alertas</h2><div class="card pad">' + (P.alertas.length ? P.alertas.slice(0, 40).map(a => '<div class="al"><span class="dot ' + a[0] + '"></span><div><b>' + esc(a[1]) + '</b> — ' + esc(a[2]) + '<br><span class="hint">' + esc(a[3]) + '</span></div></div>').join('') : '<span class="hint">Nenhum alerta.</span>') + '</div></div></div>';
  h += '<h2>Cadastro pendente</h2>' + (P.pend.length ? '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Tipo</th><th>Falta</th></tr></thead><tbody>' + P.pend.map(p => '<tr><td>' + esc(p[0]) + '</td><td class="w">' + esc(p[1]) + '</td><td>' + esc(p[2]) + '</td><td>' + esc(p[3]) + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="hint">Nada pendente nos produtos do dia.</p>');
  $('v-painel').innerHTML = h;
};

/* ---------- Empilhador ---------- */
let empModo = 'det';
TELAS.empilhador = function () {
  const T = itensCaixa(), U = T.filter(i => i.tipo === 'unidade'), P = T.filter(i => i.tipo === 'peso'), todos = U.concat(P), F = empFora(), cta = empConta();   // dois fornecedores: uma linha para cada um
  let h = topo('Empilhador', 'Quantidade a descer em caixas, montagem dos pallets e quem desceu cada produto.',
    '<div class="bar" style="margin:0"><button class="bt" id="empCp" title="Copia os códigos de todos os produtos do empilhador (um por linha)">Copiar códigos</button><button class="bt" id="ajTopo">+ Ajudante do empilhador</button><div class="seg" id="empModo"><button data-m="det" class="' + (empModo === 'det' ? 'on' : '') + '">Detalhado</button><button data-m="pal" class="' + (empModo === 'pal' ? 'on' : '') + '">Só pallets</button></div></div>');
  if (!todos.length && !F.length) { $('v-empilhador').innerHTML = h + semDados(S.recs.length ? 'Classifique os produtos como Unitário ou Peso na Triagem.' : undefined); return; }
  h += '<p><b>Já desceram: ' + cta.ok + ' de ' + cta.tot + ' produtos</b></p>';
  if (empModo === 'pal') {
    const lin = todos.map(soDividido).concat(F.map(o => Object.assign({}, o, { prod: o.prod + ' (fora da pré)' }))).map(i => { const t = palCurto(i.calc); return { i, t, o: t === null ? -1 : i.calc.cx / i.calc.P }; }).sort((a, b) => b.o - a.o);
    const ch = lin.reduce((t, x) => t + (x.i.calc.P ? x.i.calc.n : 0), 0), inc = lin.filter(x => x.i.calc.P && x.i.calc.rest).length;
    h += '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Pallets</th><th>Quem desceu</th></tr></thead><tbody>' + lin.map(x => '<tr><td>' + esc(codTela(x.i.cod)) + '</td><td class="w">' + esc(x.i.prod) + '</td><td' + (x.t === null ? ' class="bd"' : '') + '><b>' + esc(x.t === null ? (x.i.calc.cx == null ? (x.i.tipo === 'peso' ? 'falta caixas ou kg/cx' : 'falta Un/cx') : 'falta amarração/altura') : x.t) + '</b></td>' + desceuTd(x.i.chave || x.i.cod) + '</tr>').join('') +
      '<tr class="tot"><td>TOTAL</td><td>' + lin.length + ' produtos</td><td>' + ch + ' pallets' + (inc ? ' + ' + inc + ' incompletos' : '') + '</td><td></td></tr></tbody></table></div>';
  } else {
    let tP = 0, tC = 0;
    [['Unitário', U], ['Peso', P]].forEach(g => {
      if (!g[1].length) return; let sP = 0, sC = 0;
      h += '<h2>' + g[0] + '</h2><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th class="n">Pedido</th><th class="n">Caixas a descer</th><th>Pallets (amarração)</th><th>Quem desceu</th></tr></thead><tbody>' +
        g[1].map(soDividido).map(i => { sP += i.total; sC += i.calc.cx || 0; return '<tr><td>' + esc(codTela(i.cod)) + '</td><td class="w">' + esc(i.prod) + '</td><td class="n">' + nf(i.total) + ' ' + unid(i) + '</td><td class="n"><b class="big">' + (i.calc.cx == null ? '—' : nf(i.calc.cx)) + '</b></td><td class="palAm">' + esc(i.calc.cx == null ? (i.tipo === 'peso' ? 'falta caixas que desceram ou kg/cx' : 'falta Un/cx') : palTxt(i.calc, i.lay, i.alt) || 'falta amarração') + '</td>' + desceuTd(i.cod) + '</tr>'; }).join('') +
        '<tr class="tot"><td>Subtotal ' + g[0] + '</td><td></td><td class="n">' + somaPedido(g[1]) + '</td><td class="n">' + nf(sC) + '</td><td></td><td></td></tr></tbody></table></div>';
      tP += sP; tC += sC;
    });
    if (F.length) { const sf = F.reduce((a, o) => a + (o.calc.cx || 0), 0); tC += sf;
      h += '<h2>Fora da pré</h2><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Pedido</th><th class="n">Caixas a descer</th><th>Pallets (amarração)</th><th>Quem desceu</th></tr></thead><tbody>' + F.map(o => '<tr><td>' + esc(o.cod) + '</td><td class="w">' + esc(o.prod) + '</td><td>' + esc(foraPedido(o)) + '</td><td class="n"><b class="big">' + (o.calc.cx == null ? '—' : nf(o.calc.cx)) + '</b></td><td class="palAm">' + esc(foraPallets(o)) + '</td>' + desceuTd(o.chave) + '</tr>').join('') +
        '<tr class="tot"><td>Subtotal Fora da pré</td><td></td><td></td><td class="n">' + nf(sf) + '</td><td></td><td></td></tr></tbody></table></div>'; }
    h += '<p><b>' + empTotalTxt(tC, empSobra(todos)) + '</b></p>';
  }
  $('v-empilhador').innerHTML = h + ajudaHtml() + dlDesceu() + '<p class="hint">Quem desceu: digite o nome (o começo basta; vírgula para mais de um). Com o nome anotado, o produto conta como feito, e os pontos vão para quem desceu. <b>+</b> = ressuprimento: quando outra pessoa precisou descer mais pallets para completar a demanda, anote “NOME desceu mais N pallets” — esses pallets vão para ela e saem da conta de quem começou.</p>';
};
$('v-empilhador').addEventListener('click', e => { if (e.target.closest('#empCp')) { const T = itens(), L = T.filter(i => i.tipo === 'unidade').concat(T.filter(i => i.tipo === 'peso'), S.fora || []); copiarCodigos(codigosValidos(L), 'empilhador', semCodigo(L)); return; } const b = e.target.closest('#empModo [data-m]'); if (b) { empModo = b.dataset.m; desenhar(); } });

/* Ajudante do empilhador (pedido do dono, 25/12): quadro separado de "Quem desceu", com pontuação própria. */
function ajudaHtml() {
  return '<div class="card" id="ajCard" style="margin-top:16px"><div class="hd"><h3>Quem ajudou o empilhador</h3><span class="sub">puxar pallets ou organizar o setor · conta ponto à parte</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Nome</th><th class="n">Pallets puxados</th><th>Organizou o setor</th><th></th></tr></thead><tbody>' +
    (S.ajuda || []).map((a, k) => '<tr><td><input class="in t" list="dlDesceu" data-ajn="' + k + '" value="' + esc(a.n || '') + '" placeholder="nome"></td><td class="n"><input class="in" inputmode="decimal" data-ajp="' + k + '" value="' + esc(vaz(a.p) ? '' : String(a.p).replace('.', ',')) + '" placeholder="0"></td><td><input type="checkbox" data-ajo="' + k + '"' + (a.org ? ' checked' : '') + ' aria-label="Organizou o setor"></td><td><button class="ac" data-ajx="' + k + '" title="Tirar esta linha">×</button></td></tr>').join('') +
    '</tbody></table></div><div class="bd"><button class="bt sm" id="ajAdd">+ Ajudante</button></div></div>';
}
$('v-empilhador').addEventListener('click', e => { const x = e.target.closest('[data-ajx]');
  if (e.target.closest('#ajAdd, #ajTopo')) { (S.ajuda = S.ajuda || []).push({ n: '', p: '', org: 0 }); mudou(); desenhar(); const n = document.querySelector('#v-empilhador [data-ajn="' + (S.ajuda.length - 1) + '"]'); if (n) { n.scrollIntoView({ block: 'center' }); n.focus(); } return; }
  if (x) { S.ajuda.splice(Number(x.dataset.ajx), 1); mudou(); desenhar(); const b = $('ajAdd'); if (b) b.focus(); } });
$('v-empilhador').addEventListener('change', e => { const t = e.target, D = t.dataset, k = D.ajn !== undefined ? D.ajn : D.ajp !== undefined ? D.ajp : D.ajo; if (k === undefined) return; const a = (S.ajuda || [])[Number(k)]; if (!a) return;
  if (D.ajn !== undefined) { const n = normNomes(t.value); if (/,/.test(n)) { aviso('Um nome por linha: use “+ Ajudante” para a outra pessoa.', 'bad'); t.value = a.n || ''; return; }
    a.n = n; t.value = n; const rep = n && (S.ajuda || []).some(o => o !== a && o.n === n) ? [n + ' já está em outra linha: os paletes das duas vão somar.'] : []; const av = normNomes.av.concat(rep); if (av.length) aviso(av.join(' '), 'bad'); }
  else if (D.ajp !== undefined) { const v = numV(t.value); a.p = v === '' || !(v >= 0) || v > 200 ? '' : v; if (t.value.trim() && a.p === '') aviso('“' + t.value + '” não vale em Pallets puxados: digite um número de 0 a 200.', 'bad'); t.value = vaz(a.p) ? '' : String(a.p).replace('.', ','); } else a.org = t.checked ? 1 : 0;
  mudou(); });

/* ---------- Separação das lojas ---------- */
const detHtml = x => x.det ? '<br><span class="f2det">' + esc(x.det) + '</span>' : '';   // produto com dois fornecedores: de quem são as caixas desta loja
let sepLoja = (() => { try { return sessionStorage.getItem('noxp2-sepLoja') || '*'; } catch (e) { return '*'; } })(), sepAberto = {};   // F-080 (20/12): o F5 mantém a loja escolhida   // seletores de equipe abertos (loja|tipo); fechados por padrão
function dadosSeparacao() {
  const porLoja = {}, fora = {};
  itens(true).forEach(i => {
    if (i.tipo !== 'peso' && i.tipo !== 'unidade') return;
    Object.keys(i.lojasExcl).forEach(l => { (fora[l] = fora[l] || []).push({ cod: i.cod, prod: i.prod, ped: nf(i.lojasExcl[l]) + ' ' + unid(i) }); });
    if (i.tipo === 'peso') { const a = i.calc.aviso, ok = a && (pos(i.caixas) || a.modo === 'pedido');
      // F-094 (D-013, 20/12): o que foi lançado à mão ('+ Item de peso') fica em linha própria, com 'Tirar'; as caixas ficam na linha do pedido
      Object.keys(i.lojas).forEach(l => { const pr = i.pres[l] || [], L = porLoja[l] = porLoja[l] || [], base = { peso: true, cod: i.cod, gtin: i.gtin || i.cod, prod: i.prod, det: ok ? detForn(i, l) : '' }, cx = ok ? (a.cx[l] || 0) : null;
        const mao = pr.filter(x => /^PESO-/.test(x)).map(x => ({ pre: x, kg: S.recs.reduce((t, r) => t + (r.manual && r.pre === x && r.dest === l && r.cod === i.cod ? n_(r.qPed) : 0), 0) })), ped = pr.filter(x => !/^PESO-/.test(x));
        if (ped.length || !mao.length) L.push(Object.assign({ pre: ped.join(' + '), ped: nf(i.lojas[l] - mao.reduce((t, m) => t + m.kg, 0)) + ' ' + unid(i), cx }, base));
        mao.forEach((m, k) => { const junto = ped.length > 0 || k > 0; L.push(Object.assign({ pre: m.pre, ped: nf(m.kg) + ' ' + unid(i), cx: junto ? null : cx, junto, k: junto ? m.pre : i.cod }, base)); }); }); return; }
    if (i.d.atac) { Object.keys(i.lojas).forEach(l => { const cx = caixasUnit(i, l); (porLoja[l] = porLoja[l] || []).push({ atac: true, pre: (i.pres[l] || []).join(' + '), cod: i.cod, gtin: i.gtin || i.cod, prod: i.prod, det: detForn(i, l), cx: cx === null ? 0 : cx }); }); return; }
    Object.keys(i.lojas).forEach(l => { const cx = caixasUnit(i, l), pr = i.pres[l] || [];
      (porLoja[l] = porLoja[l] || []).push({ pre: pr.join(' + '), rep: pr.length > 1, cod: i.cod, gtin: i.gtin || i.cod, prod: i.prod, det: detForn(i, l), ped: i.lojas[l], u: unid(i), un: unCaixa(i, l), cx: cx === null ? '—' : cx, fin: cx === null ? '' : qtdFinal(i, l) }); });
  });
  const ord = (a, b) => a.prod < b.prod ? -1 : a.prod > b.prod ? 1 : 0;
  // itens fora da pré-transferência (forçados à mão na Separação)
  const FA = {}; (S.fora || []).forEach(a => { (FA[a.loja] = FA[a.loja] || []).push({ fora: true, k: 'F:' + a.id, id: a.id, pre: 'sem pré', cod: a.cod || ('AV' + a.id), gtin: a.gtin || a.cod || '', prod: a.prod,
    un: pos(a.uncx) ? Number(a.uncx) : '', cx: vaz(a.cx) ? '—' : Number(a.cx), ped: vaz(a.un) ? '' : Number(a.un), fin: vaz(a.un) ? '' : Number(a.un) }); });
  // lojas sem itens do pedido, mas com frigorífico/transferência/observação ou adicionadas à mão ("+ Adicionar loja", 12/12)
  const EX = {}; (S.lojasExtra || []).forEach(l => { EX[l] = []; }); Object.keys(S.obs || {}).forEach(l => { if (obsLojaTxt(l).length) EX[l] = []; });
  return ordL(Object.assign({}, EX, fora, porLoja, FA)).map(l => { const L = porLoja[l] || [], U = L.filter(x => !x.peso && !x.atac).sort(ord), P = L.filter(x => x.peso).sort(ord), A = L.filter(x => x.atac).sort(ord);
    return { loja: l, extra: !L.length && !(FA[l] || []).length, U, P, A, F: (FA[l] || []).sort(ord), X: (fora[l] || []).sort(ord), colab: (S.colab || {})[l] || '', totCx: U.reduce((t, x) => t + (typeof x.cx === 'number' ? x.cx : 0), 0), totAt: A.reduce((t, x) => t + x.cx, 0), totP: P.reduce((t, x) => t + (x.cx || 0), 0), nP: P.filter(x => !x.junto).length }; });
}
/* ---- quem separou: equipe da loja (unidades+atacado = 'u', peso = 'p') e quem fez cada item ---- */
const nomesSep = txt => s_(txt).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[,+;\/]/).map(x => x.replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean).filter((x, k, a) => a.indexOf(x) === k);
/** Equipe que separou a loja. Peso sem ninguém marcado = o conferente automático de PESOS (ex.: ANDRE). */
function equipeSep(l, tipo, semPadrao) {
  if (tipo === 'p' && (S.colabP || {})[l] === '—') return [];   // F-090 (20/12): o padrão (ex.: ANDRE) foi tirado de propósito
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
  const g = {}, ord = []; lista.forEach(x => { if (x.junto) return; const q = quemItem(l, x.cod, tipo); if (!q.length) return; const k = q.join(','); if (!g[k]) { g[k] = { q, n: 0 }; ord.push(k); } g[k].n++; });
  return ord.map(k => g[k].q.map(n => n + ' ' + g[k].n).join(', ')).join(' + ');
}
function tituloLoja(g) { return g.U.length + ' produto(s) · ' + nf(g.totCx) + ' cx' + (g.nP ? ' · + ' + g.nP + ' de peso' + (g.totP ? ' (' + nf(g.totP) + ' cx)' : '') : '') + (g.A.length ? ' · + ' + g.A.length + ' do atacado (' + nf(g.totAt) + ' cx)' : '') + (g.F && g.F.length ? ' · + ' + g.F.length + ' fora da pré' : ''); }
TELAS.separacao = function () {
  const D = dadosSeparacao();
  if (sepLoja !== '*' && !D.some(g => g.loja === sepLoja)) sepLoja = '*';
  try { sessionStorage.setItem('noxp2-sepLoja', sepLoja); } catch (e) {}
  let h = topo('Separação das lojas', 'Anote quem separou cada loja. Se um item não foi separado, toque em “Não separou”: ele sai da loja (Empilhador, Pesagem e folhas acompanham) e dá para voltar.',
    '<label class="f">Loja<select class="in" id="sepLoja"><option value="*">Todas</option>' + D.map(g => '<option value="' + esc(g.loja) + '"' + (sepLoja === g.loja ? ' selected' : '') + '>Loja ' + esc(g.loja) + '</option>').join('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt" id="lojaAdd" title="Loja sem itens no pedido do dia, mas com frigorífico, transferência ou algo para puxar: aparece aqui e sai na folha de separação">+ Adicionar loja</button></label>' +
    '<label class="f">&nbsp;<button class="bt" id="pesoAdd" title="Produto de peso que não veio no pedido: entra no turno como uma linha de pedido (Triagem, Pesagem, Memória e folhas acompanham)">+ Item de peso</button></label>' +
    '<label class="f">&nbsp;<button class="bt pri" id="foraAdd" title="Produto pedido que não veio em pré-transferência (ou dia sem PDF): entra na separação como item forçado, sem nº de pré">+ Item fora da pré</button></label>');
  h += pendentesHtml();
  if (!D.length) { $('v-separacao').innerHTML = h + semDados(S.recs.length ? 'Nenhum produto classificado como Unitário ou Peso.' : undefined); return; }
  h += barraCodigos(D);
  const motTd = (cod, l) => { const q = (S.quem || {})['ns|' + cod + '|' + l], m = nsMotivo(q); return (m ? '<div class="hint">' + esc(m) + (q.por ? ' · ' + esc(q.por) : '') + '</div>' : '') + (!m || typeof segAdmin !== 'function' || segAdmin() ? '<button class="ac" data-nmot="' + esc(cod) + '" data-l="' + esc(l) + '">' + (m ? 'Mudar motivo' : 'Dizer o motivo') + '</button>' : ''); };
  const bt = (cod, l, volta) => '<button class="ac' + (volta ? ' on' : '') + '" data-nsep="' + esc(cod) + '" data-l="' + esc(l) + '">' + (volta ? 'Voltar a separar' : 'Não separou') + '</button>';
  D.filter(g => sepLoja === '*' || g.loja === sepLoja).forEach(g => {
    const eqU = equipeSep(g.loja, 'u'), eqP = equipeSep(g.loja, 'p'), todos = typeof expM === 'function' ? expM().equipe : [];
    const nfL = (S.nf || {})[g.loja], nc = nfL ? 10 : 9, el = esc(g.loja);
    const nfTd = x => { if (!nfL) return ''; const k = x.k || x.cod, v = (nfL.qs || {})[k]; return '<td><input class="in" style="width:84px" inputmode="decimal" data-nfq="' + esc(k) + '" data-l="' + el + '" value="' + (vaz(v) ? '' : String(v).replace('.', ',')) + '"' + (nfL.nf ? ' placeholder="qtde"' : ' disabled placeholder="NF primeiro" title="Digite o número da NF da loja para liberar"') + '></td>'; };
    // fechado: mostra só quem está marcado e o botão "escolher"; aberto: a equipe inteira para marcar
    // o botão escolher/fechar vem antes dos nomes: ao abrir a lista o cursor fica nele e o Tab segue pelos nomes, e Enter duas
    // vezes só abre e fecha (antes ele ficava depois dos 16 nomes: 13 Shift+Tab até o DIEGO — F-075, Tribunal 19/12)
    const grupoEq = (chave, marc, rot, attr, cls) => { const ab = !!sepAberto[g.loja + '|' + chave];
      return '<div class="sepeq ' + (cls || '') + (ab ? ' aberto' : ' fechado') + '"><span class="hint">' + rot + '</span>' +
        '<button class="ac abre" data-sab="' + esc(g.loja + '|' + chave) + '">' + (ab ? 'fechar ▴' : 'escolher ▾') + '</button>' +
        (ab && !todos.length ? '<span class="hint">Nenhum nome cadastrado. ' + (typeof segAdmin !== 'function' || segAdmin() ? '</span><button class="ac" data-ireq="1">Cadastrar em Equipe e lojas</button>' : 'Peça ao administrador para cadastrar em Expedição → Equipe e lojas.</span>') : ab ? todos.map(n => '<button class="ac' + (marc.indexOf(normE(n)) >= 0 ? ' on' : '') + '" ' + attr + ' data-l="' + el + '" data-n="' + esc(normE(n)) + '">' + esc(n) + '</button>').join('')
            : (marc.length ? marc.map(n => '<span class="ac on">' + esc(n) + '</span>').join('') : '<span class="hint vz">ninguém marcado</span>')) + '</div>'; };
    const seletor = (tipo, eq, rot) => grupoEq(tipo, eq, rot, 'data-seq="' + tipo + '"');
    const seletorConf = (q, rot) => grupoEq('c' + q, nomesSep((S['conf' + q] || {})[g.loja]), rot, 'data-sconf="' + q + '"', 'conf');
    // quem fez cada item: os nomes são botões (tocar tira/põe naquele item) e o + marca outra pessoa da equipe
    const quem = (x, tipo) => { const eq = tipo === 'p' ? eqP : eqU, q = quemItem(g.loja, x.cod, tipo), nomes = eq.concat(q.filter(n => eq.indexOf(n) < 0)), at = ' data-l="' + esc(g.loja) + '" data-c="' + esc(x.cod) + '"';
      return '<td class="quem">' + (nomes.length ? nomes.map(n => '<button class="ac' + (q.indexOf(n) >= 0 ? ' on' : '') + '" data-sqi="' + tipo + '"' + at + ' data-n="' + esc(n) + '" title="' + esc(n) + (q.indexOf(n) >= 0 ? ' separou este item — toque para tirar' : ' não separou este item — toque para marcar') + '">' + esc(n.split(' ')[0]) + '</button>').join('') : '') +
        (!q.length ? '<span class="hint">ninguém</span>' : '') + '<button class="ac mais" data-sqo="' + tipo + '"' + at + ' title="Marcar outra pessoa neste item (ex.: quem fez o item antes de começar a separação)">+</button></td>'; };
    const ant = D[D.indexOf(g) - 1], temEq = l => ['colab', 'colabP'].some(c => (S[c] || {})[l]), repetir = ant && temEq(ant.loja) && !temEq(g.loja);
    h += '<h2>Loja ' + esc(g.loja) + (repetir ? ' <button class="ac" data-repeq="' + esc(ant.loja) + '|' + el + '" title="Marca aqui quem separou a loja ' + esc(ant.loja) + ' (os conferentes não são copiados)">Mesma equipe da loja ' + esc(ant.loja) + '</button>' : '') + ' <span class="hint">· ' + (g.extra ? 'sem itens no pedido de hoje' : tituloLoja(g)) + '</span>' + (g.extra && (S.lojasExtra || []).indexOf(g.loja) >= 0 ? ' <button class="ac" data-lojatira="' + el + '" title="Tirar esta loja da separação de hoje">Tirar loja</button>' : '') + ' <button class="ac' + (nfL ? ' on' : '') + '" data-nfon="' + el + '" title="A NF desta loja deu problema no envio à SEFAZ: separar com a folha que leva o número da NF e a quantidade separada">NF com problema (SEFAZ)</button></h2>' +
      (nfL ? '<div class="nfbox"><label class="f">Nº da NF<input class="in" data-nfn="' + el + '" inputmode="numeric" value="' + esc(nfL.nf || '') + '" placeholder="número da nota"></label><span class="hint">' + (nfL.nf ? 'Digite a <b>quantidade separada</b> de cada item. A loja sai em Folhas e PDFs → <b>Folha de separação com NF</b>.' : 'Digite o número da NF para liberar a quantidade separada.') + '</span></div>' : '') +
      ((g.U.length || g.A.length || g.F.length) ? seletor('u', eqU, 'Separaram (unidades e atacado):') + seletorConf('U', 'Conf. unid. (separação, atacado e FIFO):') + seletorConf('T', 'Conf. total (só depois da conferência de saída):') : '') + (g.P.length ? seletor('p', eqP, 'Separaram o peso:') : '') +
      ((eqU.length || eqP.length) ? '<p class="hint" style="margin:2px 0 6px">Num nome, <b>Ctrl+Enter</b> marca, fecha a lista e vai para a próxima. Em cada item, quem separou a loja começa marcado. Toque no nome para tirar daquele item; use o <b>+</b> para marcar outra pessoa (ex.: quem fez o item antes de começar a separação).</p>' : '') +
      '<div class="tw"><table class="lt sepL"><thead><tr><th>Nº pré-transf.</th><th>GTIN</th><th>Produto</th><th class="n">Pedido</th><th class="n">Un/cx</th><th class="n">Caixas</th><th class="n">Qtde final</th>' + (nfL ? '<th class="n">Qtde separada</th>' : '') + '<th>Quem separou</th><th></th></tr></thead><tbody>' +
      g.U.map(x => '<tr' + (x.rep ? ' class="mx"' : '') + '><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + detHtml(x) + '</td><td class="n">' + nf(x.ped) + ' ' + x.u + '</td><td class="n">' + esc(x.un) + '</td><td class="n"><b class="big">' + esc(x.cx) + '</b></td><td class="n">' + (x.fin === '' ? '—' : nf(x.fin)) + '</td>' + nfTd(x) + quem(x, 'u') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') +
      (g.P.length ? '<tr class="ban"><td colspan="' + nc + '">Produtos de peso — pedido e caixas a descer (a pesagem vai na Folha da balança)</td></tr>' + g.P.map(x => '<tr><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + detHtml(x) + '</td><td class="n">' + esc(x.ped) + '</td><td class="n">—</td><td class="n"><b class="big">' + (x.junto ? '<span class="hint">junto</span>' : x.cx == null ? '—' : nf(x.cx)) + '</b></td><td class="n">—</td>' + nfTd(x) + quem(x, 'p') + '<td>' + (/^PESO-/.test(x.pre) ? '<button class="ac" data-mtira="' + esc(x.pre + '|' + g.loja) + '" title="Item de peso adicionado à mão">Tirar</button>' : bt(x.cod, g.loja)) + '</td></tr>').join('') : '') +
      (g.A.length ? '<tr class="ban"><td colspan="' + nc + '">Pedido do atacado — separação por caixa</td></tr>' + g.A.map(x => '<tr><td>' + esc(x.pre) + '</td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + detHtml(x) + '</td><td class="n">' + nf(x.cx) + ' cx</td><td class="n">—</td><td class="n"><b class="big">' + nf(x.cx) + '</b></td><td class="n">' + nf(x.cx) + ' cx</td>' + nfTd(x) + quem(x, 'u') + '<td>' + bt(x.cod, g.loja) + '</td></tr>').join('') : '') +
      (g.F.length ? '<tr class="ban"><td colspan="' + nc + '">Fora da pré-transferência — item forçado (sem nº de pré)</td></tr>' + g.F.map(x => '<tr class="fora"><td><span class="st w">sem pré</span></td><td>' + esc(x.gtin) + '</td><td class="w">' + esc(x.prod) + '</td><td class="n">' + (x.ped === '' ? '—' : nf(x.ped) + ' un') + '</td><td class="n">' + esc(x.un) + '</td><td class="n"><b class="big">' + esc(x.cx) + '</b></td><td class="n">' + (x.fin === '' ? '—' : nf(x.fin)) + '</td>' + nfTd(x) + quem(x, 'u') + '<td><button class="ac" data-fedit="' + esc(x.id) + '">Editar</button> <button class="ac" data-ftira="' + esc(x.id) + '">Tirar</button></td></tr>').join('') : '') +
      (g.X.length ? '<tr class="ban"><td colspan="' + nc + '">Não separados nesta loja</td></tr>' + g.X.map(x => '<tr style="opacity:.6"><td></td><td></td><td class="w"><s>' + esc(x.prod) + '</s></td><td class="n">' + esc(x.ped) + '</td><td></td><td></td><td></td>' + (nfL ? '<td></td>' : '') + '<td>' + motTd(x.cod, g.loja) + '</td><td>' + bt(x.cod, g.loja, true) + '</td></tr>').join('') : '') + '</tbody></table></div>' +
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
  $('qeCorpo').onclick = e => { const b = e.target.closest('[data-qe]'); if (!b) return; const q = quemItem(l, cod, tipo).slice(), v = b.dataset.qe, k = q.indexOf(v); if (k >= 0) q.splice(k, 1); else q.push(v); gravarQuemItem(l, cod, tipo, q); mudou(); desenhar(); $('qeCorpo').innerHTML = corpo();
    const nb = $('qeCorpo').querySelector('[data-qe="' + CSS.escape(v) + '"]'); if (nb) nb.focus(); };   // o cursor fica no nome que acabou de marcar (F-077, 19/12)
}
/* ---------- pendentes da semana (12/12): o que não foi separado no dia precisa estar separado até o fim da semana ---------- */
const pendChave = x => x.d + '|' + x.loja + '|' + x.cod;
/** Itens não separados nos turnos desta semana (segunda até hoje) que ainda não tiveram baixa. */
function pendentesSemana(todos) {
  if (typeof expM !== 'function') return []; const hoje = S.turno || turnoHoje(), ini = semanaDe(hoje), ok = M.pendSep || {}, L = [];
  Object.keys(expM().dias).filter(d => d >= ini && d < hoje).sort().forEach(d => ((expDia(d) || {}).naoSep || []).forEach(x => L.push(Object.assign({ d }, x))));
  naoSeparadosTurno().forEach(x => L.push(Object.assign({ d: hoje }, x)));
  return L.map(x => Object.assign(x, { baixa: ok[pendChave(x)] || null })).filter(x => todos || !x.baixa);
}
let pendAberto = false, pendTodos = false;   // a lista começa fechada e fica como a pessoa deixou (redesenhar não reabre)
/** Agrupa por turno + produto + motivo: uma linha com as lojas, em vez de uma linha por loja. */
function pendentesGrupos(L) {
  const G = {}; L.forEach(x => { const k = x.d + '|' + x.cod + '|' + x.motivo, g = G[k] = G[k] || { d: x.d, cod: x.cod, prod: x.prod, motivo: x.motivo, por: x.por, itens: [] }; g.itens.push(x); });
  return Object.values(G).sort((a, b) => a.d.localeCompare(b.d) || a.prod.localeCompare(b.prod));
}
function pendentesHtml() {
  const L = pendentesSemana(true), ab = L.filter(x => !x.baixa); if (!L.length) return '';
  const G = pendentesGrupos(pendTodos ? L : ab), nG = pendentesGrupos(ab).length;
  let h = '<details class="card pendS"' + (pendAberto ? ' open' : '') + '><summary><b>Pendentes da semana</b> <span class="' + (ab.length ? 'st w' : 'st ok') + '">' + (ab.length ? nG + ' produto(s) · ' + ab.length + ' loja(s) sem baixa' : 'tudo resolvido') + '</span> <span class="hint">o que não foi separado em algum turno desta semana — toque para ' + (pendAberto ? 'fechar' : 'abrir') + '</span></summary>';
  if (!pendAberto) return h + '</details>';
  h += '<div class="bd" style="padding:8px 14px"><label class="hint"><input type="checkbox" id="pendTodos"' + (pendTodos ? ' checked' : '') + '> mostrar também os que já tiveram baixa</label></div>' +
    '<div class="tw" style="border:0;box-shadow:none;max-height:420px;overflow:auto"><table class="lt"><thead><tr><th>Turno</th><th>Produto</th><th>Lojas</th><th>O que aconteceu</th><th>Situação</th></tr></thead><tbody>' +
    (G.length ? G.map(g => { const sem = g.itens.filter(x => !x.baixa), k = esc(g.itens.map(pendChave).join('~')), b0 = (g.itens.find(x => x.baixa) || {}).baixa;
      return '<tr' + (!sem.length ? ' style="opacity:.6"' : '') + '><td>' + esc(br(g.d).slice(0, 5)) + '</td><td class="w"><b>' + esc(g.prod) + '</b></td><td>' + g.itens.map(x => '<span title="' + esc(x.q) + '"' + (x.baixa ? ' style="text-decoration:line-through"' : '') + '>' + esc(x.loja) + '</span>').join(', ') + ' <span class="hint">(' + g.itens.length + ')</span></td><td>' + esc(g.motivo) + (g.por ? ' <span class="hint">· ' + esc(g.por) + '</span>' : '') + '</td><td style="white-space:nowrap">' +
        (!sem.length ? esc(b0.como === 'sep' ? 'Separado' : 'Não vai mais') + ' <span class="hint">' + esc(br(b0.em.slice(0, 10)).slice(0, 5) + ' · ' + b0.por) + '</span> <button class="ac" data-pend="' + k + '|desfaz">Desfazer</button>'
          : '<button class="ac" data-pend="' + k + '|sep">Separado</button> <button class="ac" data-pend="' + k + '|nao">Não vai mais</button>') + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="hint">Nada sem baixa.</td></tr>') + '</tbody></table></div></details>';
  return h;
}
/* Enter num campo de número das janelas de lançar (item de peso, adicionar loja, item fora da pré) faz o mesmo que o botão
   principal (Adicionar/Salvar), com os mesmos avisos — se falta algo, a janela continua aberta. No Produto, que tem
   sugestões, o Enter continua servindo para escolher a sugestão. A janela de pallets da Pesagem já era assim (F-078, 19/12). */
function enterGrava() {
  const c = $('mcorpo'); if (!c) return;
  c.addEventListener('keydown', e => {
    const t = e.target; if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || t.tagName !== 'INPUT' || !/^(numeric|decimal)$/.test(t.inputMode)) return;
    e.preventDefault(); t.dispatchEvent(new Event('change', { bubbles: true }));   // F-114: sem isso o número recém-digitado se perdia
    setTimeout(() => { const b = $('mbox').querySelector('.mbtn .pri[data-mb]'); if (b) b.click(); });   // depois de o navegador terminar o Enter (sugestão escolhida)
  });
}
/** + Item de peso (12/12): produto de peso que não veio no pedido. Entra como uma linha de pedido do turno (nº "PESO-…"),
    então Triagem (caixas e tara), Pesagem, Memória de cálculo e folhas tratam igual aos outros. */
function adicionarItemPeso() {
  const L = produtosConhecidos();
  janela('Adicionar item de peso', '<p class="hint">Produto de peso que <b>não veio no pedido</b> (ou a loja pediu a mais). Entra no turno como uma linha de pedido: depois confira caixas e tara na <b>Triagem</b> e pese na <b>Pesagem</b>, como os outros.</p>' +
    '<datalist id="dlProdP">' + L.map(p => '<option value="' + esc(p.prod + (p.cod ? ' (' + p.cod + ')' : '')) + '">').join('') + '</datalist>' +
    '<div class="flds"><label class="f">Loja<input class="in" id="ipL" inputmode="numeric" style="width:80px" value="' + esc(sepLoja !== '*' ? sepLoja : '') + '"></label><label class="f" style="flex:1 1 280px">Produto<input class="in" id="ipP" list="dlProdP" autocomplete="off" placeholder="nome ou código"></label></div>' +
    '<div class="flds"><label class="f">Código<input class="in" id="ipC" style="width:120px"></label><label class="f">Pedido (kg)<input class="in" id="ipK" inputmode="decimal" style="width:110px"></label></div><p class="hint" id="ipMsg"></p>',
    [['Adicionar', 'pri', () => {
      const loja = String(Number(s_($('ipL').value).replace(/\D/g, '')) || ''), ach = acharProduto($('ipP').value), prod = ach ? ach.prod : normE($('ipP').value), kg = contaV($('ipK').value), cod = s_($('ipC').value).trim() || (ach ? ach.cod : '') || ('M' + Date.now().toString(36).toUpperCase());
      if (!loja || loja === '0') { aviso('Informe a loja.', 'bad'); return false; } if (!lojaExiste(loja)) { aviso('A loja ' + loja + ' não está na lista nem no pedido de hoje. Confira o número (ou cadastre em Expedição → Equipe e lojas).', 'bad'); return false; } if (!prod) { aviso('Informe o produto.', 'bad'); return false; } if (!(kg > 0)) { aviso('Informe o pedido em kg.', 'bad'); return false; }
      const pre = 'PESO-' + Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
      if ((S.dec[cod] || {}).atac && !S.recs.some(r => r.cod === cod && !r.atac)) separarAtac(cod);   // o código só tinha vindo no atacado: o item de peso começa limpo (F-349)
      S.recs.push({ pre, orig: '5', dest: loja, cod, gtin: ach ? (ach.gtin || cod) : cod, prod, qPed: kg, manual: true, por: quemAgora(), em: new Date().toISOString() });
      const d = dec(cod); if (!d.tipo) d.tipo = 'peso'; mudou(); sepLoja = loja; desenhar(); aviso(prod + ' (' + nf(kg, 1) + ' kg) entrou na loja ' + loja + '. Confira caixas e tara na Triagem.'); }], ['Cancelar', '', null]]);
  const pre = () => { const p = acharProduto($('ipP').value); $('ipMsg').textContent = p ? 'Produto conhecido: ' + p.prod + (p.cod ? ' · cód. ' + p.cod : '') : ''; if (p && !$('ipC').value) $('ipC').value = p.cod || ''; };
  $('ipP').addEventListener('change', pre); $('ipP').addEventListener('input', () => { if (acharProduto($('ipP').value)) pre(); });
  enterGrava();
  // a loja já vem preenchida (a do filtro): o número chega marcado, para o que se digitar trocar e não grudar ("3" virava loja 33 — F-070, 19/12)
  setTimeout(() => { const l = $('ipL'); if (l) { l.focus(); try { l.select(); } catch (er) {} } }, 30);
}
const lojaExiste = l => ((typeof expM === 'function' ? expM().lojas : []) || []).indexOf(l) >= 0 || S.recs.some(r => String(r.dest) === l) || (S.lojasExtra || []).indexOf(l) >= 0;
/** + Adicionar loja: loja que não tem itens no pedido do dia, mas tem frigorífico, transferência ou algo para o separador puxar. */
function adicionarLoja() {
  const L = (typeof expM === 'function' ? expM().lojas : []) || [];
  janela('Adicionar loja na separação', '<p class="hint">Para a loja que <b>não tem itens no pedido de hoje</b>, mas tem frigorífico, transferência ou outra coisa para o separador puxar. Ela aparece na Separação (marque Frigorífico/Transferência e as quantidades) e sai na folha de separação.</p><label class="f">Loja<input class="in" id="laL" inputmode="numeric" list="laDl" style="width:120px"></label><datalist id="laDl">' + L.map(l => '<option value="' + esc(l) + '">').join('') + '</datalist>',
    [['Adicionar', 'pri', () => { const l = String(Number(s_($('laL').value).replace(/\D/g, '')) || '').trim(); if (!l || l === '0') { aviso('Digite o número da loja.', 'bad'); return false; }
      S.lojasExtra = S.lojasExtra || []; if (S.lojasExtra.indexOf(l) < 0) S.lojasExtra.push(l); sepLoja = l; mudou(); desenhar(); aviso('Loja ' + l + ' adicionada: marque frigorífico/transferência e as quantidades.'); }], ['Cancelar', '', null]]);
  enterGrava();
  setTimeout(() => $('laL') && $('laL').focus(), 30);
}
/* ---------- item fora da pré-transferência ---------- */
/** Produtos que o app já conhece (cadastros, GTIN e o pedido do dia), para achar pelo nome ou código. */
function produtosConhecidos() {
  const m = {}, add = (cod, prod, uncx, gtin) => { cod = s_(cod).trim(); prod = s_(prod).trim(); if (!prod) return; const k = cod || normE(prod); if (!m[k]) m[k] = { cod, prod, uncx: '', gtin: '' }; if (pos(uncx)) m[k].uncx = Number(uncx); if (gtin) m[k].gtin = gtin; };
  Object.keys(M.mem || {}).filter(c => !/-AT$/.test(c)).forEach(c => add(c, M.mem[c].prod, M.mem[c].uncx));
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
      const v = k => $(k).value.trim(), loja = String(Number(v('fLj')) || ''), achado = acharProduto(v('fPr')), prod = achado ? achado.prod : normE(v('fPr')), cx = numQ(v('fCx')), un = numQ(v('fUn')), uc = numV(v('fUc'));
      if (!loja || loja === '0') { aviso('Informe a loja.', 'bad'); return false; }
      if (!prod) { aviso('Informe o produto.', 'bad'); return false; }
      if (!achado && !/[A-ZÀ-Ú]{3}/i.test(prod)) { aviso('"' + prod + '" não é um nome de produto. Escreva o nome ou escolha da lista.', 'bad'); return false; }
      if ((un > 0 && !Number.isInteger(un)) || (cx > 0 && !Number.isInteger(cx))) { aviso('Caixas e unidades: só número inteiro.', 'bad'); return false; }
      if (!(cx > 0) && !(un > 0)) { aviso('Informe as caixas ou as unidades.', 'bad'); return false; }
      const o = { id: a0 ? a0.id : Date.now() * 10 + Math.floor(Math.random() * 10), loja, prod, cod: v('fCd') || (achado ? achado.cod : ''), gtin: achado ? achado.gtin : '', uncx: uc > 0 ? uc : '', cx: cx > 0 ? cx : (un > 0 && uc > 0 ? Math.ceil(un / uc) : ''), un: un > 0 ? un : (cx > 0 && uc > 0 ? cx * uc : ''), dono, por: quemAgora(), em: new Date().toISOString() };
      const tela = {}; ['fLj', 'fPr', 'fCd', 'fUc', 'fCx', 'fUn'].forEach(k => { tela[k] = $(k).value; });
      const grava = () => { S.fora = (S.fora || []).filter(x => x !== a0 && x.id !== o.id).concat(o); sepLoja = loja; mudou(); desenhar(); aviso(prod + ' entrou na loja ' + loja + ' como item fora da pré.'); };
      // dono, 01/01/2027 (F-529): o produto que a loja já tem contaria duas vezes. Pergunta, sem travar: pode ser mais do mesmo, pedido por fora
      const igual = x => o.cod ? s_(x.cod) === s_(o.cod) : normE(x.prod) === normE(o.prod), doPed = itens(true).find(i => igual(i) && i.todas[loja]), outro = (S.fora || []).find(x => x !== a0 && x.id !== o.id && String(x.loja) === loja && igual(x));
      if ((doPed || outro) && !(a0 && String(a0.loja) === loja && igual(a0))) { janela(prod + ' já está na loja ' + loja, '<p>' + (doPed ? 'Ele veio no pedido de hoje' + (doPed.lojas[loja] ? '' : ' e foi tirado desta loja') : 'Ele já foi lançado como item fora da pré') + '. Lançar de novo conta como <b>mais um item</b>, nas folhas e nos pontos.</p>', [['Lançar mais um', 'dng', grava], ['Cancelar', '', () => { editarFora(id); Object.keys(tela).forEach(k => { $(k).value = tela[k]; }); setTimeout(() => { $('fPr').focus(); $('fPr').select(); }, 60); return false; }]], 1); escCancela(); return false; }   // cancelou: volta à janela com o que foi digitado
      grava(); }], ['Cancelar', '', null]]);   // a tela vai para a loja do item, como no item de peso (F-076, 19/12)
  const prenche = () => { const p = acharProduto($('fPr').value); $('fMsg').textContent = p ? 'Produto conhecido: ' + p.prod + (p.cod ? ' · cód. ' + p.cod : '') + (p.uncx ? ' · ' + p.uncx + ' un/cx' : '') : ($('fPr').value.trim() ? 'Produto novo (não está no cadastro): entra com o nome digitado.' : 'Basta saber as caixas ou as unidades; com as unidades por caixa o app calcula a outra.');
    if (p) { if (!$('fCd').value) $('fCd').value = p.cod; if (!$('fUc').value && p.uncx) $('fUc').value = p.uncx; } };
  // o que a pessoa digitou por último; o outro campo é calculado. Item já lançado: vale o que foi guardado ou, nos antigos, as unidades quando não são caixas × un/cx (F-351, 26/12)
  let dono = a.dono || (a.cx !== '' && !(numQ(a.un) > 0 && Number(a.cx) * numV(a.uncx) !== numQ(a.un)) ? 'cx' : 'un');
  const quebra = /^[\d.,]+ unidades? d(ão|á) /;
  const conta = de => { if (!$('fUc')) return;   // Esc no campo: a janela já fechou (F-622)
    const uc = numV($('fUc').value), cx = numQ($('fCx').value), un = numQ($('fUn').value);
    if (quebra.test($('fMsg').textContent)) $('fMsg').textContent = '';   // a conta de antes não vale mais (F-365)
    if (!(uc > 0)) return;   // sem Un. por caixa não há o que calcular: o outro campo fica como está (F-350, 26/12)
    if (de === 'un') { $('fCx').value = un > 0 ? Math.ceil(un / uc) : ''; if (un > 0 && !Number.isInteger(un / uc)) $('fMsg').textContent = nf(un) + (un === 1 ? ' unidade dá ' : ' unidades dão ') + nf(un / uc, 2) + ' caixas: ficam ' + Math.ceil(un / uc) + (Math.ceil(un / uc) === 1 ? ' caixa.' : ' caixas.'); return; }
    $('fUn').value = cx > 0 ? cx * uc : ''; };   // apagou as caixas: as unidades calculadas saem junto (F-364)
  $('fPr').addEventListener('change', prenche); $('fPr').addEventListener('input', () => { if ($('fPr') && acharProduto($('fPr').value)) prenche(); });
  $('fCx').addEventListener('input', () => { dono = 'cx'; conta('cx'); }); $('fUn').addEventListener('input', () => { dono = 'un'; conta('un'); }); $('fUc').addEventListener('input', () => conta(dono));
  enterGrava();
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
  if ((t.dataset.obq !== undefined || t.dataset.nfq !== undefined) && qtdErro(t)) { t.setAttribute('aria-invalid', 'true'); aviso(qtdErro(t), 'bad'); prenderCursor(t); return; }
  if (t.dataset.obq !== undefined) { t.removeAttribute('aria-invalid'); const [l, ch] = t.dataset.obq.split('|'), v = numQ(t.value);
    S.obs = S.obs || {}; const o = S.obs[l] = S.obs[l] || {}; o.q = o.q || {}; if (v === '' || v === 0) delete o.q[ch]; else o.q[ch] = v; if (!Object.keys(o.q).length) delete o.q; mudou(); return; }
  if (t.dataset.obs !== undefined) { S.obs = S.obs || {}; const o = S.obs[t.dataset.obs] = S.obs[t.dataset.obs] || {}; o.txt = t.value; if (!o.txt.trim() && !o.frig && !o.transf) delete S.obs[t.dataset.obs]; mudou(); return; }
  if (t.dataset.nfn !== undefined) { const o = (S.nf || {})[t.dataset.nfn]; if (o) { o.nf = s_(t.value).replace(/\s+/g, ''); mudou(); desenhar(); if (o.nf) aviso('NF ' + o.nf + ' da loja ' + t.dataset.nfn + ': quantidade separada liberada.'); } return; }
  if (t.dataset.nfq !== undefined) { const o = (S.nf || {})[t.dataset.l]; if (!o) return; t.removeAttribute('aria-invalid'); const v = numQ(t.value);
    o.qs = o.qs || {}; if (v === '') delete o.qs[t.dataset.nfq]; else o.qs[t.dataset.nfq] = v; mudou(); return; }
  if (t.dataset.colab !== undefined) { S.colab = S.colab || {}; const v = s_(t.value).trim(); if (v) S.colab[t.dataset.colab] = v; else delete S.colab[t.dataset.colab]; mudou(); desenhar(); }
});
/* F-072 (D-014, 20/12): letra na quantidade não apaga o número nem deixa o cursor sair do campo; Esc volta ao que estava gravado. */
function qtdErro(t) {
  const txt = s_(t.value).trim(); if (!txt) return ''; const v = numQ(txt);
  if (t.dataset.obq !== undefined) return v !== '' && v >= 0 && Number.isInteger(v) ? '' : 'Quantidade: só número inteiro (ex.: 5). Corrija ou aperte Esc.';
  return v !== '' && v >= 0 ? '' : 'Quantidade separada: só número (ex.: 1600). Corrija ou aperte Esc.';
}
function prenderCursor(t) { setTimeout(() => { if (t.isConnected && qtdErro(t) && document.activeElement !== t) { t.focus(); try { t.select(); } catch (e) {} } }, 0); }
const ehQtd = t => t && t.dataset && (t.dataset.obq !== undefined || t.dataset.nfq !== undefined);
$('v-separacao').addEventListener('focusout', e => { const t = e.target; if (ehQtd(t) && qtdErro(t) && t.isConnected) prenderCursor(t); });
$('v-separacao').addEventListener('keydown', e => {
  const t = e.target; if (!ehQtd(t) || (e.key !== 'Escape' && !qtdErro(t))) return;
  if (e.key === 'Escape') { if (!qtdErro(t)) return; e.preventDefault(); e.stopPropagation();
    const v = t.dataset.obq !== undefined ? (((S.obs || {})[t.dataset.obq.split('|')[0]] || {}).q || {})[t.dataset.obq.split('|')[1]] : (((S.nf || {})[t.dataset.l] || {}).qs || {})[t.dataset.nfq];
    t.value = vaz(v) ? '' : String(v).replace('.', ','); t.removeAttribute('aria-invalid'); try { t.select(); } catch (er) {} return; }
  if (/^(Enter|ArrowUp|ArrowDown|Tab)$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); t.setAttribute('aria-invalid', 'true'); aviso(qtdErro(t), 'bad'); try { t.select(); } catch (er) {} }
}, true);
/* Separação mais rápida (bateria às cegas, 25/12): num nome, Ctrl+Enter marca, fecha a lista e vai para a próxima "escolher ▾".
   O Enter sozinho continua só marcando, porque uma loja pode ter mais de uma pessoa. */
$('v-separacao').addEventListener('keydown', e => {
  const t = e.target; if (e.key !== 'Enter' || !(e.ctrlKey || e.metaKey) || !t.matches || !t.matches('.sepeq [data-n]')) return;
  e.preventDefault(); e.stopPropagation();
  const chave = t.closest('.sepeq').querySelector('[data-sab]').dataset.sab, todas = () => [...document.querySelectorAll('#v-separacao [data-sab]')];
  const i = todas().findIndex(b => b.dataset.sab === chave);
  if (!t.classList.contains('on')) t.click();
  sepAberto[chave] = false; desenhar(); const B = todas(), alvo = B[i + 1] || B[i]; if (alvo) alvo.focus();
}, true);
/* D-003 (F-076, 20/12): PageDown vai para a próxima loja e PageUp para a anterior, com o cursor no 'escolher ▾' dela e o
   título à vista. No filtro Loja e na observação as teclas continuam com o que já faziam. */
document.addEventListener('keydown', e => {
  if ((e.key !== 'PageDown' && e.key !== 'PageUp') || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || telaAtual !== 'separacao' || !$('modal').hidden) return;
  const t = e.target; if (t.id === 'sepLoja' || t.tagName === 'TEXTAREA' || t.closest('#qk, #segTela, #tvTela')) return;
  const H = [...document.querySelectorAll('#v-separacao h2')]; if (!H.length) return;
  let i = -1; H.forEach((h, k) => { if (h === t || h.contains(t) || (h.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING)) i = k; });
  const h2 = H[e.key === 'PageDown' ? i + 1 : i - 1]; if (!h2) return;
  let alvo = h2.querySelector('[data-nfon]'); for (let n = h2.nextElementSibling; n && n.tagName !== 'H2'; n = n.nextElementSibling) { const b = n.matches('[data-sab]') ? n : n.querySelector('[data-sab]'); if (b) { alvo = b; break; } }
  if (!alvo) return;
  e.preventDefault(); alvo.focus({ preventScroll: true }); mostrarTitulo(h2);
});
/* Depois de tirar o item de peso ou o item fora da pré, o cursor vai para o botão de lançar outro ('+ Item de peso' ou
   '+ Item fora da pré'), o mesmo para onde volta depois de Adicionar e de Salvar, e a tela mostra o botão. Um Enter a mais
   só abre a janela de lançar. Antes o cursor caía no próximo botão da tela — o 'Palete fechado' do frigorífico ou o 1º nome
   de 'Quem separou' da linha de baixo — e o 2º Enter marcava sem aviso (F-079, Tribunal 19/12). */
function focarBotao(id) {
  const b = $(id); if (!b || !b.isConnected) { focarTela(); return; }
  b.focus({ preventScroll: true }); if (b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
  const r = b.getBoundingClientRect(), bar = document.querySelector('.topbar'), topo = bar ? bar.getBoundingClientRect().bottom : 0; if (r.top < topo) window.scrollBy(0, r.top - topo - 8);
}
/* Copiar os códigos de UMA loja, unitário e peso separados (pedido do dono, 26/12). Sai um código por linha, como no
   "Copiar códigos" da Triagem e do Empilhador. O fora da pré vai com o unitário; o que não vai ser separado fica de fora. */
let copLoja = '';
/** Só códigos do sistema: tira o "-AT" do atacado e deixa de fora os itens sem código (o app inventa um para eles). */
const semF2 = L => L.map(x => codBase(x.cod) === s_(x.cod) ? x : Object.assign({}, x, { cod: codBase(x.cod) }));   // dois fornecedores: o código é um só
const codigosValidos = L => { const ref = codsDeRef(); L = semF2(L); return [...new Set(L.filter(x => !ref(x.cod)).map(x => s_(x.cod).replace(/-AT$/, '')).filter(c => /^\d+$/.test(c)))]; };
/** Atacado sem PLU no PDF: o código que está na linha é a referência do fornecedor, não o Cód. interno (F-363, 26/12). */
function codsDeRef() {
  const R = new Set(Object.values(S.atac || {}).flatMap(A => A.itens.filter(p => !p.plu && (!p.ref || p.cod === p.ref)).map(p => p.cod))); if (!R.size) return () => false;
  const pre = codsDaPre(); return c => { c = s_(c); return ehAtac(c) ? R.has(c.replace(/-AT$/, '')) : R.has(c) && !pre.has(c); };
}
const semCodigo = L => { const ref = codsDeRef(); L = semF2(L); return new Set(L.filter(x => ref(x.cod) || !/^\d+$/.test(s_(x.cod).replace(/-AT$/, ''))).map(x => s_(x.cod) || s_(x.prod))).size; };
const itensCopia = (g, tipo) => tipo === 'p' ? g.P : g.U.concat(g.A, g.F);   // o atacado vai com o unitário
const codigosLoja = (g, tipo) => codigosValidos(itensCopia(g, tipo));
function barraCodigos(D) {
  const L = D.filter(g => g.U.length || g.A.length || g.P.length || g.F.length || g.X.length || g.loja === sepLoja); if (!L.length) return '';
  const g = L.find(x => x.loja === (sepLoja !== '*' ? sepLoja : copLoja)) || L[0]; copLoja = g.loja;
  const bt = (tipo, rot) => { const n = codigosLoja(g, tipo).length; return '<button class="bt" data-cpcod="' + tipo + '"' + (n ? '' : ' disabled') + '>Copiar ' + rot + ' (' + n + ')</button>'; };
  const sem = semCodigo(itensCopia(g, 'u')) + semCodigo(itensCopia(g, 'p'));
  return '<div class="card" style="margin-bottom:12px"><div class="bd bar" style="margin:0;padding:10px 14px;flex-wrap:wrap;align-items:center"><b>Copiar códigos da loja</b>' +
    '<select class="in" id="copLoja" aria-label="Loja para copiar os códigos">' + L.map(x => '<option value="' + esc(x.loja) + '"' + (x.loja === g.loja ? ' selected' : '') + '>Loja ' + esc(x.loja) + '</option>').join('') + '</select>' +
    bt('u', 'unitário') + bt('p', 'peso') + (sem ? '<span class="hint">' + sem + (sem > 1 ? ' itens' : ' item') + ' desta loja sem Cód. interno ' + (sem > 1 ? 'ficam' : 'fica') + ' fora da cópia.</span>' : '') + '</div></div>';
}
$('v-separacao').addEventListener('change', e => { if (e.target.id !== 'copLoja') return; copLoja = e.target.value; if (sepLoja !== '*') sepLoja = copLoja; desenhar(); const s = $('copLoja'); if (s) s.focus(); });
$('v-separacao').addEventListener('click', e => {
  const b = e.target.closest('[data-cpcod]'); if (!b) return; const g = dadosSeparacao().find(x => x.loja === $('copLoja').value); if (!g) return;
  copiarCodigos(codigosLoja(g, b.dataset.cpcod), 'loja ' + g.loja + ', ' + (b.dataset.cpcod === 'p' ? 'peso' : 'unitário'), semCodigo(itensCopia(g, b.dataset.cpcod)));
});
$('v-painel').addEventListener('click', e => { if (e.target.id !== 'pnImportar') return; 
  window.addEventListener('hashchange', () => setTimeout(() => { const b = document.querySelector('label[for="arq"]'), a = document.activeElement; if (b && (!a || a === document.body)) b.focus(); }, 0), { once: true });
  location.hash = '#triagem'; $('arq').click(); });   // o cursor vai para o botão da Triagem, senão o 1º Tab caía na data do Turno (F-373, 26/12)
const CAMPOS_EQUIPE = ['colab', 'colabP', 'confU', 'confT'];
$('v-separacao').addEventListener('click', e => {
  const rq = e.target.closest('[data-repeq]');
  if (rq) { const [de, para] = rq.dataset.repeq.split('|'); ['colab', 'colabP'].forEach(c => { const v = (S[c] || {})[de]; if (v && !(S[c] || {})[para]) { S[c] = S[c] || {}; S[c][para] = v; } }); mudou(); desenhar(); aviso('Loja ' + para + ': mesma equipe da loja ' + de + '. Confira.');
    const b = document.querySelector('#v-separacao [data-sab^="' + CSS.escape(para) + '|"]'); if (b) b.focus(); return; }
  if (e.target.id === 'foraAdd') { editarFora(null); return; }
  if (e.target.id === 'lojaAdd') { adicionarLoja(); return; }
  if (e.target.id === 'pesoAdd') { adicionarItemPeso(); return; }
  const mt = e.target.closest('[data-mtira]'); if (mt) { const [pre, l] = mt.dataset.mtira.split('|'); S.recs = S.recs.filter(r => !(r.manual && r.pre === pre && r.dest === l)); mudou(); desenhar(); focarBotao('pesoAdd'); aviso('Item de peso tirado da loja ' + l + '.'); return; }
  const pb = e.target.closest('[data-pend]'); if (pb) { const tr0 = pb.closest('tr'), nLin = tr0 ? [...tr0.parentNode.children].indexOf(tr0) : -1, v = pb.dataset.pend, acao = v.slice(v.lastIndexOf('|') + 1), ks = v.slice(0, v.lastIndexOf('|')).split('~'); M.pendSep = M.pendSep || {};
    ks.forEach(k => { if (acao === 'desfaz') delete M.pendSep[k]; else if (!M.pendSep[k]) M.pendSep[k] = { como: acao, em: new Date().toISOString(), por: quemAgora() }; }); salvar(); desenhar();
    // F-086 (24/12): o cursor fica na LINHA que veio para o lugar, não no botão dela: um Enter a mais não faz nada; o Tab leva ao botão
    setTimeout(() => { const R = document.querySelectorAll('#v-separacao .pendS tbody tr'), tr = nLin >= 0 && R[Math.min(nLin, R.length - 1)]; if (tr) { tr.tabIndex = -1; tr.focus(); } }, 0); return; }
  if (e.target.id === 'pendTodos') { pendTodos = e.target.checked; desenhar(); return; }
  const sm = e.target.closest('.pendS > summary'); if (sm) { e.preventDefault(); pendAberto = !pendAberto; desenhar(); setTimeout(() => { const s = document.querySelector('#v-separacao .pendS > summary'); if (s) s.focus(); }, 0); return; }
  const lx = e.target.closest('[data-lojatira]'); if (lx) { const l = lx.dataset.lojatira;
    // F-074 (D-018, 20/12): com frigorífico, transferência ou observação a loja continua na folha; o app avisa em vez de só sumir com o botão
    if (obsLojaTxt(l).length) { aviso('A Loja ' + l + ' continua na folha: ela tem ' + obsLojaTxt(l).join(' · ') + '. Para tirar, desmarque ou apague isso antes.', 'bad'); return; }
    S.lojasExtra = (S.lojasExtra || []).filter(x => x !== lx.dataset.lojatira); mudou(); desenhar(); return; }
  const fe = e.target.closest('[data-fedit]'); if (fe) { editarFora(fe.dataset.fedit); return; }
  const ft = e.target.closest('[data-ftira]');
  if (ft) { const a = (S.fora || []).find(x => String(x.id) === ft.dataset.ftira); if (!a) return; janela('Tirar ' + a.prod + ' da loja ' + a.loja + '?', '<p>O item fora da pré sai da separação, das folhas e da Expedição.</p>', [['Tirar', 'dng', () => { S.fora = S.fora.filter(x => x !== a); mudou(); desenhar(); focarBotao('foraAdd'); }], ['Cancelar', '', null]]); return; }
  if (e.target.closest('[data-ireq]')) { expAba = 'equipe'; location.hash = '#expedicao'; setTimeout(() => { const t = $('expEq'); if (t) t.focus(); }, 300); return; }   // F-392 (26/12)
  const sa = e.target.closest('[data-sab]'); if (sa) { sepAberto[sa.dataset.sab] = !sepAberto[sa.dataset.sab]; desenhar(); return; }
  const ob = e.target.closest('[data-obe]');
  if (ob) { S.obs = S.obs || {}; const l = ob.dataset.l, o = S.obs[l] = S.obs[l] || {}; const lv = obsLista(o[ob.dataset.obe]), ix = lv.indexOf(ob.dataset.obt); if (ix >= 0) { lv.splice(ix, 1); if (o.q) { delete o.q[ob.dataset.obe + '.' + ob.dataset.obt]; if (!Object.keys(o.q).length) delete o.q; } } else lv.push(ob.dataset.obt); o[ob.dataset.obe] = OBS_TIPO.map(x => x[0]).filter(x => lv.indexOf(x) >= 0).join(','); if (!s_(o.txt).trim() && !o.frig && !o.transf) delete S.obs[l]; mudou(); desenhar(); return; }
  const sc = e.target.closest('[data-sconf]');
  if (sc) { const campo = 'conf' + sc.dataset.sconf, l = sc.dataset.l; S[campo] = S[campo] || {}; const L = nomesSep(S[campo][l]), n = sc.dataset.n, k = L.indexOf(n); if (k >= 0) L.splice(k, 1); else L.push(n); if (L.length) S[campo][l] = L.join(', '); else if (campo === 'colabP' && typeof expM === 'function' && s_(expM().confAuto).trim()) S[campo][l] = '—'; else delete S[campo][l]; mudou(); desenhar(); return; }
  const nb = e.target.closest('[data-nfon]');
  if (nb) { const l = nb.dataset.nfon; S.nf = S.nf || {};
    if (!S.nf[l]) { S.nf[l] = { nf: '', qs: {}, por: quemAgora(), em: new Date().toISOString() }; mudou(); desenhar(); const i = document.querySelector('[data-nfn="' + CSS.escape(l) + '"]'); if (i) i.focus(); return; }
    const o = S.nf[l], tem = o.nf || Object.keys(o.qs || {}).length;
    const tira = () => { delete S.nf[l]; mudou(); desenhar(); };
    if (tem) janela('Tirar a NF da loja ' + l + '?', '<p>Apaga o número da NF' + (o.nf ? ' (' + esc(o.nf) + ')' : '') + ' e as quantidades separadas digitadas. A loja sai da Folha de separação com NF.</p>', [['Tirar', 'dng', tira], ['Cancelar', '', null]]); else tira();
    return; }
  const se = e.target.closest('[data-seq]');
  if (se) { const l = se.dataset.l, campo = se.dataset.seq === 'p' ? 'colabP' : 'colab'; S[campo] = S[campo] || {}; const L = se.dataset.seq === 'p' ? equipeSep(l, 'p').slice() : nomesSep(S[campo][l]), n = se.dataset.n, k = L.indexOf(n); if (k >= 0) L.splice(k, 1); else L.push(n); if (L.length) S[campo][l] = L.join(', '); else if (campo === 'colabP' && typeof expM === 'function' && s_(expM().confAuto).trim()) S[campo][l] = '—'; else delete S[campo][l]; mudou(); desenhar(); return; }
  const si = e.target.closest('[data-sqi]');
  if (si) { const l = si.dataset.l, tipo = si.dataset.sqi, c = si.dataset.c, q = quemItem(l, c, tipo).slice(), n = si.dataset.n, k = q.indexOf(n);
    if (k >= 0) q.splice(k, 1); else q.push(n); gravarQuemItem(l, c, tipo, q); mudou(); desenhar();
    if (!q.length) aviso('Ninguém marcado neste item: ele não conta para ninguém. Use o + para marcar quem fez.'); return; }
  const so = e.target.closest('[data-sqo]'); if (so) { escolherQuemItem(so.dataset.l, so.dataset.c, so.dataset.sqo); return; }
  const nm = e.target.closest('[data-nmot]'); if (nm) { const l = nm.dataset.l, c = nm.dataset.nmot, q = (S.quem || {})['ns|' + c + '|' + l];
    perguntarMotivo(c, l, m => { const de = nsMotivo(q); S.quem = S.quem || {}; S.quem['ns|' + c + '|' + l] = Object.assign({ por: quemAgora(), em: new Date().toISOString() }, q, { m }); if (de && typeof segLog === 'function') segLog('motivo do item não separado (loja ' + l + '): ' + de + ' → ' + NS_MOT[m][0]); mudou(); desenhar(); }); return; }
  const b = e.target.closest('[data-nsep]'); if (!b) return; const c = b.dataset.nsep, l = b.dataset.l, k = dec(c).ns.indexOf(l);
  if (k >= 0) { dec(c).ns.splice(k, 1); marcarQuem('ns|' + c + '|' + l, false); mudou(); desenhar(); return; }
  perguntarMotivo(c, l, m => { tirarDaLoja(c, l, m); });
});
/** Pergunta por que o item não foi separado (dono, 31/12). Teclas 1 a 4 escolhem; o cursor abre no Cancelar para o Enter repetido não tirar nada (F-055). */
function perguntarMotivo(cod, l, fn, nota) {
  const i = itens(true).find(x => x.cod === cod), K = Object.keys(NS_MOT);
  janela('Por que não separou para a loja ' + l + '?', '<p><b>' + esc(i ? i.prod : cod) + '</b></p>' + (nota || '') + '<p class="hint">Aperte o número do motivo.</p>', K.map((m, n) => [(n + 1) + ' · ' + NS_MOT[m][0], '', () => fn(m)]).concat([['Cancelar', '', null]]), K.length);
  $('mbox').onkeydown = e => { if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return; const m = K[Number(e.key) - 1]; if (!m) return; e.preventDefault(); $('mbox').onkeydown = null; $('mbox').querySelector('[data-mb="' + (Number(e.key) - 1) + '"]').click(); };
}
function tirarDaLoja(cod, l, m) {
  const d = dec(cod), i = itens(true).find(x => x.cod === cod); if (d.ns.indexOf(l) < 0) d.ns.push(l); marcarQuem('ns|' + cod + '|' + l, true, m); mudou(); desenhar(); const cel = i && i.tipo === 'peso' ? 'pesos' : 'sep', mao = m === 'c' && ptsNova(S.turno) && expLinha(expDia(S.turno), l)[cel] && !celAuto(S.turno, l, cel);   // F-526
  aviso((i ? i.prod : cod) + ' saiu da loja ' + l + ': ' + NS_MOT[m][0].toLowerCase() + '.' + (mao ? ' O número desta loja na Expedição foi digitado à mão: para tirar o ponto, acerte lá.' : ''), mao ? 'bad' : undefined);
}

/* ---------- Pesagem (aba Peso) ---------- */
let pesoLoja = (() => { try { return sessionStorage.getItem('noxp2-pesoLoja') || '*'; } catch (e) { return '*'; } })(), pesoSoFalta = false, pesoManter = '';
TELAS.peso = function () {
  const LP = linhasPeso(), tot = LP.reduce((t, g) => t + g.linhas.length, 0), ok = LP.reduce((t, g) => t + g.linhas.filter(lotePesado).length, 0);
  const neg = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'neg').length, 0), fora = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'fora').length, 0), aceitos = LP.reduce((t, g) => t + g.linhas.filter(x => x.st === 'aceito').length, 0), longe = LP.reduce((t, g) => t + g.linhas.filter(x => x.longe === 1).length, 0);
  if (pesoLoja !== '*' && LP.length && !LP.some(g => g.loja === pesoLoja)) pesoLoja = '*';
  let h = topo('Pesagem', 'Digite o peso bruto, as caixas e a tara do palete de cada pré-transferência. Líquido = Bruto − Caixas × (Peso da caixa + Peças × Peso da embalagem) − Tara do palete.',
    '<div class="bar" style="margin:0"><label class="f">Loja<select class="in" id="pesoLoja"><option value="*">Todas</option>' + LP.map(g => '<option value="' + esc(g.loja) + '"' + (pesoLoja === g.loja ? ' selected' : '') + '>Loja ' + esc(g.loja) + '</option>').join('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt' + (pesoSoFalta ? ' pri' : '') + '" id="soFalta">Só o que falta pesar</button></label>' +
    '<label class="f" title="Tara usada quando o pallet chega sem a tara do conferente">Média pallet azul (kg)<input class="in" id="mpA" inputmode="decimal" style="width:80px" value="' + nf(mediasPal().a, 1) + '"></label>' +
    '<label class="f" title="Pallet marrom / PBR (quebrado, mais fino)">Média pallet marrom (kg)<input class="in" id="mpM" inputmode="decimal" style="width:80px" value="' + nf(mediasPal().m, 1) + '"></label></div>');
  if (!tot) { $('v-peso').innerHTML = h + semDados(S.recs.length ? 'Nenhum produto de Peso hoje (ou ainda não classificado).' : undefined); return; }
  h += kpis([[ok + ' de ' + tot, 'linhas pesadas'], [tot - ok, 'faltam pesar', tot - ok > 0], [neg, 'líquido negativo', neg > 0], [fora, 'fora de 10% da média' + (aceitos ? ' · ' + aceitos + ' aceito(s)' : ''), fora > 0]].concat(longe ? [[longe, 'longe do pedido', true]] : [], [
    [(() => { const RT = resumoTaraTurno(), ls = Object.keys(RT); return ls.filter(l => RT[l].a || RT[l].m).length + ' de ' + ls.length; })(), 'lojas com tara por média'], [fkg(LP.reduce((t, g) => t + g.linhas.reduce((a, x) => a + (lotePesado(x) ? x.N : 0), 0), 0)), 'peso líquido do dia'], [LP.length, 'lojas']]));
  h += '<p class="hint leg-peso"><span class="lp falta">Falta pesar</span><span class="lp fora">Fora da média (o kg por caixa passou 10% da média da caixa cheia — confira caixas e peso) ou longe do pedido (menos da metade ou mais de uma vez e meia do que a loja pediu)</span><span class="lp neg">Líquido negativo</span> · Valor em cinza tracejado = veio da Triagem (pode trocar).<br>Tara palete: <b>•</b> tara do conferente · <b>Az</b> / <b>Mr</b> média do pallet azul / marrom · <b>B</b> pesado na balança do CD · clique na tara para marcar os pallets. Pelo teclado, no peso bruto ou na tara: <b>A</b> soma um pallet azul, <b>M</b> um marrom.</p>';
  try { sessionStorage.setItem('noxp2-pesoLoja', pesoLoja); } catch (e) {}   // F-107: o F5 mantém a loja
  LP.filter(g => pesoLoja === '*' || g.loja === pesoLoja).forEach(g => {
    // F-103: a linha em uso não some no meio do Tab
    const L = g.linhas.filter(x => !pesoSoFalta || !lotePesado(x) || x.k === pesoManter); if (!L.length) return;
    const liq = g.linhas.reduce((a, x) => a + (lotePesado(x) ? x.N : 0), 0), rt = resumoTaraTurno()[g.loja];
    const rtTxt = rt ? ' · pallets: ' + ['c', 'a', 'm', 'p'].filter(o => rt[o]).map(o => rt[o] + ' ' + ORIG_PAL[o].marca).join(' + ') + (rt.s ? (rt.c + rt.a + rt.m + rt.p ? ' + ' : '') + rt.s + ' sem marca' : '') : '';
    h += '<h2>Loja destino ' + esc(g.loja) + ' <span class="hint">· ' + g.linhas.filter(lotePesado).length + '/' + g.linhas.length + ' pesadas · líquido ' + fkg(liq) + esc(rtTxt) + '</span></h2><div class="tw"><table class="lt peso"><thead><tr><th>Nº pré</th><th>Cód.</th><th>Produto</th><th class="n">Pedido</th><th>Peso bruto</th><th>Qtd cxs</th><th>Peso da cx</th><th>Peças/cx</th><th>Peso emb (kg)</th><th>Tara palete</th><th class="n">Peso líquido</th><th>Situação</th><th></th></tr></thead><tbody>' +
      L.map(x => { const inp = (c, ph) => { const dg = !vaz(x.dg[c]), v = c === 'H' || c === 'M' || c === 'I' ? x[c] : (dg ? x.dg[c] : x.padrao[c]); return '<input class="in' + (dg || c === 'H' || c === 'M' ? '' : ' sug') + '" inputmode="decimal" data-pk="' + esc(x.k) + '" data-col="' + c + '" value="' + esc(vaz(v) ? '' : String(v).replace('.', ',')) + '" placeholder="' + (ph || '') + '"' + (x.sem && c !== 'H' ? ' disabled' : '') + '>'; };
        return '<tr' + (x.cb ? ' data-cb="1"' : '') + ' class="' + (x.st === 'falta' ? 'falta' : x.st === 'neg' ? 'neg' : x.st === 'fora' || x.longe === 1 ? 'fora' : x.st === 'aceito' || x.longe === 2 ? 'aceito' : '') + '"><td>' + esc(x.pre) + '</td><td>' + esc(x.cod) + '</td><td class="w">' + esc(x.prod) + (x.parcial ? ' <span class="hint"><b>Juntei as transferências e só uma parte estava pesada: confira o peso bruto e as caixas.</b></span>' : '') + (x.cb ? '<div class="pBts"><span class="st ok">caixa branca</span><button class="ac pExt" tabindex="-1" data-pcb="' + esc(x.k) + '" title="Volta a pedir peso bruto, caixas e taras (tecla B no Peso líquido)">Desfazer</button></div>' : x.sem ? ' <span class="hint">(sem tara)</span>' : '<div class="pBts"><button class="ac pExt" tabindex="-1" data-pcb="' + esc(x.k) + '" title="O produto veio na caixa branca, com tudo já descontado: fica só o peso líquido para digitar (tecla B no Peso bruto)">Caixa branca</button><button class="ac pExt" data-pext="' + esc(x.k) + '" title="Caixas de outro fornecedor neste mesmo lote (cada fornecedor com a sua tara)">+ fornecedor</button></div>' + (x.deQuem ? '<span class="f2det">' + esc(x.deQuem) + '</span>' : '') + (x.ext.length ? (x.deQuem ? '<br>' : '') + '<span class="hint">' + x.ext.map(e => '+ ' + esc(e.forn || 'outro') + ': ' + nf(n_(e.cx), 0) + ' cx × (' + nf(n_(e.pcx), 3) + ' + ' + nf(n_(e.pcs), 0) + ' × ' + nf(n_(e.emb), 3) + ')').join(' · ') + '</span>' : '')) + '</td><td class="n">' + nf(x.ped) + (x.cb ? '</td>' + '<td class="hint">—</td>'.repeat(6) + '<td class="n">' + '<input class="in" inputmode="decimal" data-pk="' + esc(x.k) + '" data-col="N" aria-label="Peso líquido" value="' + esc(vaz(x.H) ? '' : String(x.H).replace('.', ',')) + '" placeholder="líquido"></td>' : '</td><td>' + inp('H', 'kg') + '</td><td>' + inp('I') + '</td><td>' + inp('J') + '</td><td>' + inp('K') + '</td><td>' + inp('L') + '</td><td>' + palCel(x) + '</td><td class="n ' + (x.st === 'neg' ? 'bd' : '') + '"><b class="big">' + (vaz(x.H) ? '—' : f3(x.N)) + '</b></td>') + '<td class="sit">' + sitPeso(x) + '</td><td><button class="ac" data-pns="' + esc(x.cod) + '" data-l="' + esc(g.loja) + '" title="Tira este produto da loja (não separou / não tinha para mandar). Volta pela Separação das lojas.">Não separou</button></td></tr>'; }).join('') + '</tbody></table></div>';
  });
  $('v-peso').innerHTML = h;
};
/** + fornecedor no lote da pesagem: caixas de outro fornecedor, cada um com a sua tara (o líquido desconta todos). */
function editarFornPeso(k) {
  const x = linhasPeso().flatMap(g => g.linhas).find(y => y.k === k); if (!x) return;
  const it = itens().find(i => i.cod === x.cod), bl = it && typeof bancoDe === 'function' ? bancoDe(it) : [], o = S.peso[k] = S.peso[k] || {};
  let L = x.ext.map(e => Object.assign({}, e)); if (!L.length) L.push({ forn: '', cx: '', pcx: '', pcs: '', emb: '' });
  const corpo = () => '<p class="hint">Lote <b>' + esc(x.pre) + '</b> · ' + esc(x.prod) + ' · loja ' + esc(x.loja) + '. A linha da pesagem continua com o fornecedor principal (' + esc(x.forn || 'tara da Triagem') + ', ' + nf(n_(x.I), 0) + ' cx). Aqui entram as caixas dos <b>outros</b> fornecedores que vieram no mesmo palete.</p>' +
    '<datalist id="pfDl">' + bl.map(b => '<option value="' + esc(b.forn) + '">').join('') + '</datalist>' +
    L.map((e, j) => '<div class="flds"><label class="f">Fornecedor<input class="in" list="pfDl" data-pf="' + j + '.forn" value="' + esc(e.forn || '') + '" style="width:150px"></label><label class="f">Caixas<input class="in" inputmode="numeric" data-pf="' + j + '.cx" value="' + esc(vaz(e.cx) ? '' : e.cx) + '" style="width:70px"></label><label class="f">Peso da cx (kg)<input class="in" inputmode="decimal" data-pf="' + j + '.pcx" value="' + esc(vaz(e.pcx) ? '' : String(e.pcx).replace('.', ',')) + '" style="width:80px"></label><label class="f">Peças/cx<input class="in" inputmode="numeric" data-pf="' + j + '.pcs" value="' + esc(vaz(e.pcs) ? '' : e.pcs) + '" style="width:70px"></label><label class="f">Peso emb (kg)<input class="in" inputmode="decimal" data-pf="' + j + '.emb" value="' + esc(vaz(e.emb) ? '' : String(e.emb).replace('.', ',')) + '" style="width:80px"></label><button class="ac" data-pfx="' + j + '" style="align-self:flex-end">×</button></div>').join('') +
    '<div class="bar"><button class="ac" id="pfMais">+ outro fornecedor</button></div><p class="hint">Escolha o fornecedor da lista e a tara do banco vem sozinha (dá para trocar).</p>';
  janela('Outro fornecedor no mesmo lote', '<div id="pfCorpo">' + corpo() + '</div>', [['Salvar', 'pri', () => { if (L.some(e => !vaz(e.cx) && !(Number.isInteger(n_(e.cx)) && n_(e.cx) >= 0))) { aviso('Caixas: só número inteiro.', 'bad'); return false; }   // F-122
      const v = L.filter(e => n_(e.cx) > 0).map(e => ({ forn: s_(e.forn).trim(), cx: n_(e.cx), pcx: n_(e.pcx), pcs: n_(e.pcs), emb: n_(e.emb) }));
    if (JSON.stringify(x.ext) !== JSON.stringify(v)) { delete o.ok; delete o.okPed; }   // F-121: mudou caixas/fornecedor, o aceite não vale mais
      // com 2º fornecedor na Triagem, tirar tudo aqui fica anotado (lista vazia); igual ao da Triagem continua acompanhando a Triagem
      if (JSON.stringify(v) === JSON.stringify(x.extPad)) delete o.ext; else o.ext = v; pesoVisto(k); mudou(); desenhar(); aviso(v.length ? 'Lote ' + x.pre + ': ' + v.length + ' fornecedor(es) a mais.' : 'Lote ' + x.pre + ' só com o fornecedor principal.'); }], ['Cancelar', '', null]]);
  const box = $('pfCorpo');
  enterGrava(); setTimeout(() => { const f = box.querySelector('[data-pf="0.forn"]'); if (f) f.focus(); }, 30);
  box.addEventListener('change', ev => { const t = ev.target, p = t.dataset.pf; if (!p) return; const [j, c] = p.split('.'); L[j][c] = c === 'forn' ? t.value : numV(t.value);
    if (c === 'forn') { const b = bl.find(y => normE(y.forn) === normE(t.value)); if (b) { L[j].pcx = n_(b.cx); L[j].pcs = n_(b.pcs); L[j].emb = n_(b.te) / 1000; ['pcx', 'pcs', 'emb'].forEach(k2 => { const el = box.querySelector('[data-pf="' + j + '.' + k2 + '"]'); if (el) el.value = vaz(L[j][k2]) ? '' : String(L[j][k2]).replace('.', ','); }); } } });
  box.addEventListener('click', ev => { if (ev.target.id === 'pfMais') { L.push({ forn: '', cx: '', pcx: '', pcs: '', emb: '' }); box.innerHTML = corpo(); } const xx = ev.target.closest('[data-pfx]'); if (xx) { L.splice(Number(xx.dataset.pfx), 1); if (!L.length) L.push({ forn: '', cx: '', pcx: '', pcs: '', emb: '' }); box.innerHTML = corpo(); } });
}
/* F-267 (25/12): conta inválida no peso não deixa o Enter, as setas e o Tab saírem do campo (antes o cursor já estava no lote de
   baixo quando o aviso aparecia); Esc volta ao que estava gravado. Mesmo jeito da quantidade na Separação (F-072). */
/** Botão "Caixa branca" (dono, 31/12): o lote passa a pedir só o peso líquido. Com o mesmo produto em outras lojas, pergunta se vale
    para todas; lote que já foi pesado fica como está. Desfazer é pelo mesmo caminho. */
function caixaBranca(k) {
  const L = linhasPeso().flatMap(g => g.linhas), x = L.find(y => y.k === k); if (!x) return; const liga = !x.cb, d = dec(x.cod);
  const irm = L.filter(y => y.cod === x.cod && y.k !== k && !!y.cb !== liga), ja = irm.filter(y => !vaz(y.H)), livres = irm.filter(y => vaz(y.H));
  const marca = (q, v) => { const o = S.peso[q] = S.peso[q] || {}; if (!!d.cb === !!v && vaz(o.H) && vaz(o.liq)) delete o.cb; else o.cb = v; delete o.ok; delete o.okPed; if (Object.keys(o).every(c => vaz(o[c]))) delete S.peso[q]; };
  const fazer = todas => {
    if (todas) { const era = L.filter(y => y.cod === x.cod).map(y => [y.k, !!y.cb]); if (liga) d.cb = 1; else delete d.cb; era.forEach(([q, v]) => marca(q, q === k || livres.some(y => y.k === q) ? (liga ? 1 : 0) : (v ? 1 : 0))); }
    else marca(k, liga ? 1 : 0);
    pesoManter = k; mudou(); desenhar();
    const tinha = S.peso[k] || {}; aviso(liga ? 'Caixa branca: digite só o peso líquido.' + (!vaz(tinha.H) ? ' O peso bruto que estava (' + nf(n_(tinha.H), 3) + ' kg) fica guardado e volta se desfizer.' : '') : 'Voltou ao normal: peso bruto, caixas e taras.' + (!vaz(tinha.liq) ? ' O líquido que estava (' + nf(n_(tinha.liq), 3) + ' kg) fica guardado.' : ''));
    setTimeout(() => { const c = document.querySelector('#v-peso [data-pk="' + CSS.escape(k) + '"][data-col="' + (liga ? 'N' : 'H') + '"]'); if (c) { c.focus(); try { c.select(); } catch (e) {} } UNDO.segue = true; }, 0);   // quem pôs o cursor no campo foi o botão: o Ctrl+Z logo em seguida desfaz a caixa branca
  };
  if (!livres.length) return fazer(false);
  janela(liga ? 'Caixa branca em quais lojas?' : 'Tirar a caixa branca de quais lojas?', '<p><b>' + esc(x.prod) + '</b></p><p class="hint">' + (liga ? 'Fica só o peso líquido para digitar: sem peso bruto, caixas, tara da caixa, embalagem e palete.' : 'Volta a pedir peso bruto, caixas e taras.') + (ja.length ? ' ' + (ja.length > 1 ? 'As lojas ' + esc(ja.map(y => y.loja).join(', ')) + ', já pesadas, não mudam.' : 'A loja ' + esc(ja[0].loja) + ', já pesada, não muda.') : '') + '</p>',
    [[ja.length ? 'Esta e as que faltam pesar (' + (livres.length + 1) + ')' : 'Todas as lojas (' + (livres.length + 1) + ')', 'pri', () => { fecharJanela(); fazer(true); return false; }], ['Só a loja ' + x.loja, '', () => { fecharJanela(); fazer(false); return false; }], ['Cancelar', '', null]]);
}
function pesoErro(t) {
  const col = t.dataset && t.dataset.col; if (!t.dataset.pk || vaz(s_(t.value).trim())) return '';
  if (col !== 'I' && MILHAR.test(t.value.trim())) return milharTxt(t.value.trim()) + ' Corrija ou aperte Esc.';
  if (col === 'H' || col === 'N') { const v = contaV(t.value), q = col === 'N' ? 'líquido' : 'bruto'; return v === '' ? 'Conta inválida no peso ' + q + ': use números com + − * / (ex.: 120,5+98,3). Corrija ou aperte Esc.' : v > 0 ? '' : 'Peso ' + q + ': só número maior que zero. Corrija ou aperte Esc.'; }
  const v = numV(t.value);
  if (col === 'I') return v !== '' && v >= 0 && Number.isInteger(v) ? '' : 'Qtd de caixas: só número inteiro. Corrija ou aperte Esc.';
  return v !== '' && v >= 0 ? '' : 'Só número (ex.: 1,2). Corrija ou aperte Esc.';   // F-272: peso da cx, peças e embalagem
}
$('v-peso').addEventListener('keydown', e => {   // tecla B no peso: liga ou desliga a caixa branca (o botão fica fora do Tab, para não custar uma tecla por linha)
  const t = e.target, col = t.dataset && t.dataset.col; if (!/^b$/i.test(e.key) || e.ctrlKey || e.altKey || e.metaKey || e.repeat || !t.dataset.pk || (col !== 'H' && col !== 'N')) return;
  const k = t.dataset.pk, x = linhasPeso().flatMap(g => g.linhas).find(y => y.k === k); e.preventDefault(); e.stopPropagation(); if (!x || (x.sem && !x.cb)) return;
  const erro = pesoErro(t); if (erro) { t.setAttribute('aria-invalid', 'true'); aviso(erro, 'bad'); return; }
  t.blur(); caixaBranca(k);
}, true);
/* Teclas A e M no peso bruto ou na Tara palete: somam um pallet azul ou marrom, pela média, sem abrir a janela (dono, 01/01/2027, F-523: eram 22 teclas por lote). */
let palTecla = '';   // lote em que o último pallet entrou pela tecla: ali o Enter desce para o próximo lote, em vez de abrir a janela
$('v-peso').addEventListener('keydown', e => {
  const t = e.target, col = t.dataset && t.dataset.col, k = t.dataset && t.dataset.pk; if (!k || (col !== 'H' && col !== 'M') || e.ctrlKey || e.altKey || e.metaKey) return;
  if (col === 'M' && e.key === 'Enter' && palTecla === k) { e.preventDefault(); e.stopPropagation(); palTecla = ''; const L = [...document.querySelectorAll('#v-peso [data-col="H"]:not([disabled]),#v-peso [data-col="N"]')], tr = t.closest('tr'), n = L.find(c => tr.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING && !tr.contains(c)); if (n) { n.focus(); try { n.select(); } catch (er) {} } return; }
  if (!/^[am]$/i.test(e.key) || e.repeat) return; e.preventDefault(); e.stopPropagation();
  if (col === 'H') { const erro = pesoErro(t); if (erro) { t.setAttribute('aria-invalid', 'true'); aviso(erro, 'bad'); return; } }
  somarPallet(k, e.key.toLowerCase(), col, t);
}, true);
$('v-peso').addEventListener('focusout', e => { const k = e.target.dataset && e.target.dataset.pk; if (k && k === palTecla) setTimeout(() => { const a = document.activeElement; if (!a || !a.dataset || a.dataset.pk !== palTecla) palTecla = ''; }, 0); });
function somarPallet(k, o, col, t) {
  const x = linhasPeso().flatMap(g => g.linhas).find(y => y.k === k); if (!x) return; if (x.sem) { aviso('Este lote é só líquido: não desconta pallet.', 'bad'); return; }
  const d0 = S.peso[k] || {}, nome = o === 'a' ? 'azul' : 'marrom';
  if (!(d0.pal && d0.pal.length) && !vaz(d0.M) && n_(d0.M) > 0) { aviso('Este lote já tem ' + nf(n_(d0.M), 1) + ' kg de tara sem marca. Aperte Enter na Tara palete e escolha a origem.', 'bad'); return; }
  if (col === 'H') t.blur();   // grava primeiro o peso que estava sendo digitado
  const d = S.peso[k] = S.peso[k] || {};
  d.pal = (d.pal || []).concat({ o, kg: mediasPal()[o] }); d.M = somaPal(d.pal); delete d.ok; delete d.okPed;
  pesoManter = k; mudou(); desenhar(); const n = d.pal.filter(p => p.o === o).length, alto = !vaz(d.H) && n_(d.M) > n_(d.H);
  aviso(alto ? 'A tara do palete está maior que o peso bruto — confira.' : 'Loja ' + x.loja + ' · ' + x.prod + ': ' + n + (n > 1 ? ' pallets ' + (o === 'a' ? 'azuis' : 'marrons') : ' pallet ' + nome) + ', tara ' + nf(n_(d.M), 1) + ' kg. Ctrl+Z desfaz.', alto ? 'bad' : undefined);
  palTecla = k; setTimeout(() => { const c = document.querySelector('#v-peso [data-pk="' + CSS.escape(k) + '"][data-col="' + col + '"]'); if (c) { c.focus(); try { c.select(); } catch (er) {} } palTecla = k; UNDO.segue = true; }, 0);
}
$('v-peso').addEventListener('keydown', e => {
  const t = e.target; if (!t.dataset || !t.dataset.pk || e.ctrlKey || e.altKey || e.metaKey) return; const erro = pesoErro(t); if (!erro) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); t.value = t.defaultValue; t.removeAttribute('aria-invalid'); try { t.select(); } catch (er) {} return; }
  // ← → na ponta do texto (ou com tudo marcado) também trocam de campo
  const tudo = t.selectionStart === 0 && t.selectionEnd === t.value.length, sai = (e.key === 'ArrowLeft' && (tudo || t.selectionStart === 0)) || (e.key === 'ArrowRight' && (tudo || t.selectionEnd === t.value.length));
  if (sai || /^(Enter|ArrowUp|ArrowDown|Tab)$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); t.setAttribute('aria-invalid', 'true'); aviso(erro, 'bad'); try { t.select(); } catch (er) {} }
}, true);
$('v-peso').addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pext]'); if (b) editarFornPeso(b.dataset.pext); const c = e.target.closest && e.target.closest('[data-pcb]'); if (c) caixaBranca(c.dataset.pcb); });
/** Guarda as caixas que a pessoa está vendo no lote (F-518). Ao trocar só o peso, as caixas digitadas antes continuam sendo as contadas naquela hora. */
function pesoVisto(k, soPeso) {
  const o = S.peso[k]; if (!o) return; const era = soPeso && !vaz(o.I) && o.cxv ? s_(o.cxv).split('|')[1] : null; delete o.cxv; if (vaz(o.H) && vaz(o.I)) return;
  const y = linhasPeso().flatMap(g => g.linhas).find(z => z.k === k); if (y && !y.sem) o.cxv = n_(y.cxTot) + '|' + (era !== null ? era : y.extPad.reduce((t, e) => t + e.cx, 0));
}
/** F-110: avisa quando o líquido que ficou está longe do pedido da loja. */
function pesoLonge(k, v) { if (vaz(v)) return; const y = linhasPeso().flatMap(g => g.linhas).find(z => z.k === k); if (y && (y.longe === 1 || y.longeFora)) aviso('Loja ' + y.loja + ' · ' + y.prod + ': ' + nf(y.N, 1) + ' kg está longe dos ' + nf(y.pedKg, 1) + ' kg pedidos. Confira a vírgula' + (y.longePct ? ' ou, se o pedido é em pacote, o Kg por pacote na Triagem' : '') + '.', 'bad'); }
$('v-peso').addEventListener('change', e => {
  const t = e.target; if (t.id === 'pesoLoja') { pesoLoja = t.value; desenhar(); return; }
  if (t.id === 'mpA' || t.id === 'mpM') { const v = numV(t.value); if (!(v > 0)) { aviso('Média do pallet: só número maior que zero.', 'bad'); desenhar(); return; }
    M.taraPal = Object.assign({}, M.taraPal, { [t.id === 'mpA' ? 'a' : 'm']: v }); salvar(); desenhar(); aviso('Média guardada. Vale para os próximos pallets; os já marcados ficam com o valor de quando foram marcados.'); return; }
  const k = t.dataset.pk; if (!k) return; const col = t.dataset.col, v = col === 'H' || col === 'N' ? contaV(t.value) : numV(t.value), o = S.peso[k] = S.peso[k] || {};
  if (col === 'N') {   // caixa branca: o líquido digitado
    if ((!vaz(t.value) && v === '') || (v !== '' && !(v > 0))) { if (!Object.keys(o).length) delete S.peso[k]; aviso('Peso líquido: só número maior que zero (ou uma conta, ex.: 120,5+98,3).', 'bad'); desenhar(); return; }
    o.liq = v; delete o.ok; delete o.okPed; delete o.parcial; if (Object.keys(o).every(c => vaz(o[c]))) delete S.peso[k];
    pesoManter = k; mudou(); desenhar(); pesoLonge(k, v); return; }
  if (col === 'H' && !vaz(t.value) && v === '') { aviso('Conta inválida no peso bruto: use números com + − * / (ex.: 120,5+98,3).', 'bad'); desenhar(); return; }
  if (col === 'H' && v !== '' && !(v > 0)) { aviso('Peso bruto: só número maior que zero.', 'bad'); desenhar(); return; }
  if (col === 'I' && v !== '' && (v < 0 || Math.floor(v) !== v)) { aviso('Qtd de caixas: só número inteiro.', 'bad'); desenhar(); return; }
  if ((col === 'M' && v !== '' && v < 0)) { aviso('Tara do palete: só número positivo.', 'bad'); desenhar(); return; }
  o[col] = v; if (col === 'H' || col === 'I' || col === 'M') { delete o.ok; delete o.okPed; } if (col === 'H') delete o.parcial; if (Object.keys(o).every(c => vaz(o[c]))) delete S.peso[k];
  if (col === 'H' || col === 'I') { pesoVisto(k, col === 'H'); if (S.peso[k] && Object.keys(S.peso[k]).every(c => vaz(S.peso[k][c]))) delete S.peso[k]; }
  const x = (S.peso[k] || {}); if (!vaz(x.H) && !vaz(x.M) && n_(x.M) > n_(x.H)) aviso('A tara do palete está maior que o peso bruto — confira.', 'bad');
  // pula sozinho para a próxima coluna só quando saiu com Tab; com setas, Enter, Shift+Tab ou clique o cursor vai para
  // onde a pessoa mandou (o ui.js cuida disso) — antes ia para a Qtd cxs e o próximo número grudava nela (20012 caixas)
  const pula = typeof saiuComTab !== 'undefined' && saiuComTab;
  pesoManter = k; mudou(); desenhar();
  if (col === 'H') pesoLonge(k, v);
  // F-100 (24/12): só do Peso bruto e da Qtd cxs o Tab pula; do Peso da cx, Peças e Emb ele segue a ordem normal (antes voltava
  // ao Peso bruto marcado e o número seguinte trocava o peso)
  const dest = { H: 'I', I: 'M' }[col], prox = dest && document.querySelector('[data-pk="' + CSS.escape(k) + '"][data-col="' + dest + '"]');
  if (prox && pula) { prox.focus(); try { if (prox.select) prox.select(); } catch (er) {} }   // texto marcado: o que digitar troca a sugestão
});
/** Célula da Tara palete: total e a marca de cada pallet; clique abre os pallets. */
function palCel(x) {
  if (x.sem) return '<span class="hint">—</span>';
  const a = ' data-pal="' + esc(x.k) + '" data-pk="' + esc(x.k) + '" data-col="M" title="Marcar os pallets: tara do conferente, média azul/marrom ou pesado na balança do CD. Tecla A soma um azul, M um marrom"';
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
    if (foco !== undefined) { const tr = document.querySelector('#palLista [data-i="' + foco + '"]'), inp = tr && tr.querySelector('input:not([readonly])'); if (inp) inp.focus(); else { const tipo = lista[foco] && lista[foco].o, bt = $('mcorpo').querySelector('[data-add="' + tipo + '"]'); if (bt) bt.focus(); } }
  };
  const gravarPal = () => {
    ler();
    if (lista.some(p => !p.o)) { aviso('Escolha a origem da tara de todos os pallets.', 'bad'); return false; }
    if (lista.some(p => !(n_(p.kg) > 0))) { aviso('Digite a tara (kg) de cada pallet do conferente ou pesado por você.', 'bad'); return false; }
    const d = S.peso[k] = S.peso[k] || {};
    if (lista.length) { d.pal = lista.map(p => ({ o: p.o, kg: n_(p.kg) })); d.M = somaPal(d.pal); } else { delete d.pal; d.M = ''; }
    delete d.ok; delete d.okPed; if (Object.keys(d).every(c => vaz(d[c]))) delete S.peso[k];
    if (!vaz(d.H) && n_(d.M) > n_(d.H)) aviso('A tara do palete está maior que o peso bruto — confira.', 'bad');
    mudou(); desenhar();
  };
  janela('Pallets da pré-transferência', '', [['Salvar', 'pri', gravarPal], ['Cancelar', '', null]]);
  pintar();
  $('mcorpo').addEventListener('click', e => {
    const a = e.target.closest('[data-add]'), t = e.target.closest('[data-tira]'); if (!a && !t) return;
    ler();
    if (a) { const c = a.dataset.add; lista.push({ o: c, kg: c === 'a' ? MP.a : c === 'm' ? MP.m : '' }); pintar(lista.length - 1); }
    else { const n = Number(t.dataset.tira); lista.splice(n, 1); pintar(); const bt = $('mcorpo').querySelector('#palLista [data-i="' + Math.min(n, lista.length - 1) + '"] select') || $('mcorpo').querySelector('[data-add]'); if (bt) bt.focus(); }   // F-126: o cursor fica na janela
  });
  $('mcorpo').addEventListener('change', e => {
    const sel = e.target.closest('select'); ler();
    if (sel) { const i = Number(sel.closest('tr').dataset.i), c = sel.value; if (c === 'a' || c === 'm') lista[i].kg = MP[c]; else if (lista[i].kg === MP.a || lista[i].kg === MP.m) lista[i].kg = ''; pintar(); const s2 = document.querySelector('#palLista [data-i="' + i + '"] select'); if (s2) s2.focus(); return; }   // F-117: o cursor fica na origem
    $('palTot').textContent = total();
  });
  $('mcorpo').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (gravarPal() !== false) fecharJanela(); } });
}
/** Texto da situação da linha da pesagem (o motivo da cor). */
function sitPeso(x) {
  if (x.st === 'falta') return '<span class="st w">falta pesar</span>';
  if (x.st === 'neg') return '<span class="st bad">líquido negativo</span>';
  if (x.sem && x.parcial && (x.st === 'fora' || x.st === 'aceito')) { const ac = x.st === 'aceito'; return '<button type="button" class="st ' + (ac ? 'ok' : 'fora') + ' sitbt" data-pok="' + esc(x.k) + '"' + (ac ? ' data-des="1"' : '') + '>' + (ac ? 'aceito' : 'só uma parte pesada, confira') + ' · <u>' + (ac ? 'desfazer' : 'aceitar') + '</u></button>'; }
  if (x.cxMudou) return '<button type="button" class="st fora sitbt" data-pok="' + esc(x.k) + '" data-cxm="1" title="As caixas deste lote vêm da Triagem e mudaram depois do peso. Se as de agora estão certas, aceite; se não, digite na Qtd cxs quantas o palete tem.">pesado com ' + nf(x.cxMudou) + ' cx, agora ' + nf(x.cxTot) + ': confira · <u>aceitar</u></button>';
  const cxs = n_(x.cxTot) || n_(x.I), kgcx = cxs > 0 ? (n_(x.H) - n_(x.M)) / cxs : 0;   // F-120: conta as caixas de todos os fornecedores
  if (x.semMedia && (x.st === 'fora' || x.st === 'aceito')) { const ac = x.st === 'aceito'; return '<button type="button" class="st ' + (ac ? 'ok' : 'fora') + ' sitbt" data-pok="' + esc(x.k) + '"' + (ac ? ' data-des="1"' : '') + ' title="Sem média de caixa cheia: compara o bruto ÷ caixas com o kg da caixa do cadastro.">' + (ac ? 'aceito: ' : 'confira o peso: ') + nf(kgcx, 1) + ' kg/cx, ' + x.semMedia + ' · <u>' + (ac ? 'desfazer' : 'aceitar') + '</u></button>'; }
  if (x.st === 'fora') return '<button type="button" class="st fora sitbt" data-pok="' + esc(x.k) + '" title="Bruto ÷ caixas (sem a tara do palete) comparado com a média da caixa cheia. Clique para aceitar: você autoriza mandar assim.">fora da média: ' + nf(kgcx, 1) + ' kg/cx × média ' + nf(x.media, 1) + ' · <u>aceitar</u></button>';
  if (x.st === 'aceito') return '<button type="button" class="st ok sitbt" data-pok="' + esc(x.k) + '" data-des="1" title="Você autorizou mandar fora da média. Clique para desfazer.">aceito: ' + nf(kgcx, 1) + ' kg/cx × média ' + nf(x.media, 1) + ' · <u>desfazer</u></button>';
  const falta = !x.sem && !(n_(x.cxTot) > 0) ? '<span class="st fora">sem caixas: conta o bruto</span>' : !x.sem && !(n_(x.J) > 0) && !x.extTara ? '<span class="st fora">sem tara de caixa</span>' : '';
  if (x.longe) { const ac = x.longe === 2; return '<button type="button" class="st ' + (ac ? 'ok' : 'fora') + ' sitbt" data-pok="' + esc(x.k) + '" data-ped="' + x.pedKg + '"' + (ac ? ' data-des="1"' : '') + ' title="Peso líquido do lote comparado com o que a loja pediu: menos da metade ou mais de uma vez e meia.' + (x.longePct ? ' Se o pedido é em pacote, preencha o Kg por pacote na Triagem.' : '') + '">' + (ac ? 'aceito: ' : 'longe do pedido: ') + nf(x.N, 1) + ' kg de ' + nf(x.pedKg, 1) + ' pedidos · <u>' + (ac ? 'desfazer' : 'aceitar') + '</u></button>' + (falta ? ' ' + falta : ''); }
  return falta || '<span class="st ok">ok</span>';
}
$('v-peso').addEventListener('click', e => {
  if (e.target.id === 'soFalta') { pesoSoFalta = !pesoSoFalta; pesoManter = ''; desenhar(); return; }
  const pb = e.target.closest('[data-pal]'); if (pb) { editarPal(pb.dataset.pal); return; }
  const ok = e.target.closest('[data-pok]');
  if (ok) { const k = ok.dataset.pok, o = S.peso[k] = S.peso[k] || {};
    if (ok.dataset.ped) { if (ok.dataset.des) delete o.okPed; else o.okPed = { em: new Date().toISOString(), por: S.resp || RESP_PADRAO, ped: Number(ok.dataset.ped) }; mudou(); desenhar(); aviso(ok.dataset.des ? 'Aceitação desfeita: o peso volta a aparecer longe do pedido.' : 'Aceito: este lote vai com o peso que está, mesmo longe do pedido.'); return; }   // F-110
    if (ok.dataset.cxm) { pesoVisto(k); mudou(); desenhar(); aviso('Caixas confirmadas neste lote.'); return; }   // F-518
    if (ok.dataset.des) delete o.ok; else o.ok = { em: new Date().toISOString(), por: S.resp || RESP_PADRAO }; mudou(); desenhar(); aviso(ok.dataset.des ? 'Aceitação desfeita: a linha volta a ficar fora da média.' : 'Aceito: esta linha vai fora da média, autorizada por você.'); return; }
  const b = e.target.closest('[data-pns]'); if (!b) return; const cod = b.dataset.pns, l = b.dataset.l;
  // F-520 (31/12): o cursor vai para o peso do lote que ficou no lugar (antes caía no "+ fornecedor" dele, e o número digitado se perdia)
  const linhas = [...document.querySelectorAll('#v-peso table.peso tbody tr')], n = linhas.indexOf(b.closest('tr')), pk = t => { const c = t && t.querySelector('[data-pk]'); return c ? c.dataset.pk : ''; }, meu = t => { const p = t.querySelector('[data-pns]'); return p && p.dataset.pns === cod && p.dataset.l === l; };
  const vai = linhas.slice(n + 1).concat(linhas.slice(0, n).reverse()).filter(t => !meu(t)).map(pk).find(Boolean);
  perguntarMotivo(cod, l, m => { tirarDaLoja(cod, l, m); if (vai) setTimeout(() => { const s = '#v-peso [data-pk="' + CSS.escape(vai) + '"]', c = document.querySelector(s + '[data-col="H"],' + s + '[data-col="N"]'); if (c) { c.focus(); try { c.select(); } catch (er) {} } }, 0); }, '<p>Sai da pesagem, da memória de cálculo, da separação e das folhas. Para voltar: Separação das lojas → “Não separados nesta loja” → Voltar a separar.</p>');
});
