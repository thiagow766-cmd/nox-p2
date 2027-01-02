/* NOX P2 — folhas A4 preto e branco: na tela e em PDF (jsPDF). Cabeçalho: logo NOX P2 + turno + responsável. */
'use strict';
let LOGO_PNG = null;
(function () { const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 192); x.drawImage(im, 0, 0); LOGO_PNG = c.toDataURL('image/png'); } catch (e) {} }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgLogo(true)); })();
const R = (c, cls, cel) => ({ c, cls, cel });   // cel = estilo por célula: 'alt' (destaque) ou 'cz' (cinza)
/** Quantidade na folha de separação (pedido do dono, 25/12): alterada em destaque e o pedido do sistema em cinza ao lado;
    sem alteração, só o pedido em cinza. */
function qtdSep(ped, fin, u) { u = ' ' + (u || 'un');   // F-514: produto de peso fixo é pedido em kg
  const mudou = fin !== '' && fin != null && (ped === '' || Number(fin) !== Number(ped));
  return { a: mudou ? nf(fin) + u : '', p: ped === '' ? '—' : nf(ped) + u, cel: mudou ? { 3: 'alt', 4: 'cz' } : { 4: 'cz' } };
}
/** F-144: o "não separar" do produto vale para o pedido inteiro, inclusive loja que já tinha sido tirada antes. */
const somaTudo = L => somaPedido(L.map(i => Object.assign({}, i, { total: Object.values(i.todas).reduce((a, v) => a + n_(v), 0) })));
/** F-153: o PDF só tem as letras do Windows; seta, visto e emoji viram texto ou saem. */
const winAnsi = t => Array.isArray(t) ? t.map(winAnsi) : String(t).replace(/→/g, '->').replace(/←/g, '<-').replace(/[✓✔✅]/g, 'OK').replace(/−/g, '-').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFFŒœŠšŸŽžƒˆ˜–—‘’‚“”„†‡•…‰‹›€™]/g, '');
const comDet = x => x.prod + (x.det ? '\n' + x.det : '');   // dois fornecedores: de quem são as caixas
/** Bloco de uma loja na folha de separação. nfL = { nf, qs } quando é a folha com NF (problema na SEFAZ). */
function blocoSepLoja(g, k, nfL) {
  const L = '______________________________________________', qs = (nfL && nfL.qs) || {}, q = (x, padrao) => nfL ? (vaz(qs[x.k || x.cod]) ? '' : nf(qs[x.k || x.cod])) : padrao;
  const col7 = nfL ? 'Qtde separada' : 'Separado (estoquista)', sub = t => R([t, '', '', '', '', '', '', '', ''], 'sub');
  return { pag: k > 0, loja: g.loja, titulo: 'Loja destino ' + g.loja + (nfL ? ' · NF nº ' + (nfL.nf || '____________') : '') + ' · ' + tituloLoja(g),
    antes: ['Separaram (unidades e atacado): ' + (equipeSep(g.loja, 'u').join(', ') || L), 'Conf. unid.: ' + (nomesSep((S.confU || {})[g.loja]).join(', ') || '____________________') + '     Conf. total: ' + (nomesSep((S.confT || {})[g.loja]).join(', ') || '____________________')].concat(g.P.length ? ['Separaram o peso: ' + (equipeSep(g.loja, 'p').join(', ') || L)] : []),
    cols: ['Nº pré-transf.', 'GTIN', 'Produto', 'Qtde ALTERADA', 'Pedido', 'Un/cx', 'Caixas', col7, 'Conferido (conferente)'], w: [78, 84, 0, 64, 56, 40, 46, 80, 80], num: [3, 4, 5, 6], alto: 22,
    rows: (g.extra ? [sub('Sem itens no pedido de hoje — o que puxar está embaixo (frigorífico, transferência e observação)')] : []).concat(g.U.map(x => { const t = qtdSep(x.ped, x.fin, x.u); return R([x.pre, x.gtin, comDet(x), t.a, t.p, String(x.un), String(x.cx), q(x, ''), ''], x.rep ? 'pz' : '', t.cel); }))
      .concat(g.P.length ? [sub('Produtos de peso — pedido e caixas a descer (a pesagem vai na Folha da balança)')].concat(g.P.map(x => R([x.pre, x.gtin, comDet(x), '', x.ped, '—', x.junto ? 'junto' : x.cx == null ? '—' : String(x.cx), q(x, '-'), '-'], 'pz'))) : [])
      .concat(g.F && g.F.length ? [sub('Fora da pré-transferência — item forçado (sem nº de pré)')].concat(g.F.map(x => { const t = qtdSep('', x.fin); return R(['sem pré', x.gtin, x.prod, t.a, t.p, String(x.un || '—'), String(x.cx), q(x, ''), ''], '', t.cel); })) : [])
      .concat(g.A.length ? [sub('Pedido do atacado — separação por caixa')].concat(g.A.map(x => R([x.pre, x.gtin, comDet(x), '', nf(x.cx) + ' cx', '—', cxTxt(x.cx), q(x, ''), ''], '', { 4: 'cz' }))) : []),
    depois: obsLojaTxt(g.loja).concat(g.U.some(x => x.rep) ? ['Linha cinza = produto repetido na loja: apague as pré-transferências no sistema e lance a quantidade final numa só.'] : []).concat(nfL ? ['NF com problema no envio à SEFAZ. Conferido por: ______________________   Assinatura: ______________________'] : []) };
}
/* Paletes por loja, por tipo (dono, 31/12: "só a quantidade de paletes de peso, unidade, atacado, frigorífico e transferência, e uma
   média"). É uma média para planejar, não a contagem: caixas da loja ÷ caixas por palete. Quando falta um número no cadastro, usa a
   média dos outros produtos do mesmo tipo, em vez de listar o que falta (antes listava produto por produto). Frigorífico e
   transferência não vêm no pedido: é o que foi marcado na Separação. */
const PAL_TIPOS = [['uni', 'Unidade'], ['peso', 'Peso'], ['atac', 'Atacado'], ['frig', 'Frigorífico'], ['transf', 'Transferência']];
const palGrupo = i => i.tipo === 'peso' || (!i.tipo && /\bKG\b/i.test(i.prod)) ? 'peso' : i.d && i.d.atac ? 'atac' : 'uni';
/** Médias do dia por tipo: caixas por palete (P), unidades por caixa e kg por caixa. Sem nenhum do tipo, a dos outros tipos; depois a do cadastro. */
function palMedias() {
  const V = { uni: [], peso: [], atac: [], un: [], kg: [] }, med = L => L.length ? L.reduce((a, x) => a + x, 0) / L.length : 0;
  itensCaixa().forEach(i => { if (i.tipo === 'nao_separar') return; if (pos(i.lay) && pos(i.alt)) V[palGrupo(i)].push(i.lay * i.alt); if (i.tipo === 'peso' && pos(i.kgcx)) V.kg.push(Number(i.kgcx)); if (i.tipo === 'unidade' && !(i.d && i.d.atac) && !pesoFixo(i) && pos(i.uncx)) V.un.push(Number(i.uncx)); });
  const cad = Object.values(M.pal || {}).filter(p => p && pos(p.lay) && pos(p.alt)).map(p => p.lay * p.alt), geral = med(V.uni.concat(V.peso, V.atac)) || med(cad) || 50;
  return { uni: med(V.uni) || geral, peso: med(V.peso) || geral, atac: med(V.atac) || geral, un: med(V.un) || 12, kg: med(V.kg) || 20 };
}
/** { uni, peso, atac, frig, transf, total } em paletes; frig e transf ficam '' quando ninguém informou. */
function paletesLoja(l, R) {
  R = R || palMedias(); const soma = { uni: 0, atac: 0, peso: 0 }, out = {};
  itensCaixa().forEach(i => {
    const ped = n_(i.lojas[l]); if (!(ped > 0) || i.tipo === 'nao_separar') return; const g = palGrupo(i), c = i.calc || {}; let cx;
    if (i.tipo === 'peso' && !pos(i.caixas)) { const d = c.aviso && c.aviso.desejo ? c.aviso.desejo[l] : 0; cx = Math.max(1, Math.round((d > 0 && pos(i.kgcx) ? d : ped * (pos(i.kg) ? Number(i.kg) : 1)) / (pos(i.kgcx) ? i.kgcx : R.kg))); }   // antes de informar o que desceu: as caixas que o pedido da loja precisa
    else if (c.porLoja) cx = n_(c.porLoja[l]);
    else cx = g === 'atac' ? ped : Math.ceil(ped / (g === 'peso' ? R.kg : R.un));
    soma[g] += cx / (pos(i.lay) && pos(i.alt) ? i.lay * i.alt : R[g]);
  });
  (S.fora || []).filter(x => String(x.loja) === String(l)).forEach(x => { const g = /\bKG\b/i.test(x.prod || '') ? 'peso' : 'uni'; soma[g] += (n_(x.cx) || Math.ceil(n_(x.un) / (g === 'peso' ? R.kg : R.un))) / R[g]; });
  ['uni', 'peso', 'atac'].forEach(g => { out[g] = Math.ceil(soma[g] - 1e-9); });
  const o = (S.obs || {})[l] || {}, q = o.q || {};
  ['frig', 'transf'].forEach(g => { const n = n_(q[g + '.pal']); out[g] = n > 0 ? n : obsTem(o[g], 'pal') ? 1 : n_(q[g + '.cx']) > 0 || obsTem(o[g], 'cx') ? 0 : ''; });
  out.total = PAL_TIPOS.reduce((a, x) => a + n_(out[x[0]]), 0); return out;
}
/** Rodapé da Folha da balança: uma linha só. */
function estimativaPaletes(l, R) {
  const P = paletesLoja(l, R); estimativaPaletes.ult = { total: P.total };
  return ['PALETES DA LOJA (média, não é a contagem) — ' + PAL_TIPOS.map(x => x[1] + ': ' + (P[x[0]] === '' ? '—' : nf(P[x[0]], 0))).join(' · ') + ' · TOTAL: ' + nf(P.total, 0)];
}
/** Só os blocos da loja escolhida (quando a folha tem filtro por loja). */
function blocosDaLoja(blocos, lj) {
  if (!lj || lj === '*') return blocos;
  const i0 = blocos.findIndex(b => b.loja === lj); if (i0 < 0) return blocos;
  let i1 = blocos.findIndex((b, k) => k > i0 && b.loja && b.loja !== lj); if (i1 < 0) i1 = blocos.length;
  return blocos.slice(i0, i1).map((b, k) => k === 0 ? Object.assign({}, b, { pag: false }) : b);
}   // linha com estilo: 'pz' (cinza), 'sub' (subtítulo), 'tot' (total)
/* ---------- montagem de cada folha ---------- */
const FOLHAS = {
  id: { nome: 'Identificação do turno (anexar ao relatório de separação)', ori: 'l', semFiltro: true, nota: 'Uma folha com a data do turno bem grande, a entrega e o responsável. Imprima e prenda no relatório de separação.', fazer() {
    const t = S.turno || turnoHoje(), resp = S.resp || RESP_PADRAO;
    return { titulo: 'Identificação do turno', sub: 'Anexar ao relatório de separação', desenho: doc => desenharIdTurno(doc, t, resp), blocos: [{ cols: ['Data do turno (início)', typeof dataLonga === 'function' ? dataLonga(t) : br(t)], w: [180, 0], num: [], fonte: 13, alto: 40,
      rows: [R(['Entrega', br(entrega())]), R(['Responsável da expedição', resp])] }] }; } },
  sep: { nome: 'Folha de separação (por loja)', ori: 'l', nota: 'Uma página por loja. Embaixo: produtos de peso (pedido e caixas a descer) e o pedido do atacado (por caixa). Separado / Conferido: o estoquista e o conferente marcam à mão (no peso não se preenche).', fazer() {
    const D = dadosSeparacao().filter(g => g.U.length || g.P.length || g.A.length || g.F.length || g.extra); return { titulo: 'Folha de separação', blocos: D.map((g, k) => blocoSepLoja(g, k, null)) }; } },
  nf: { nome: 'Folha de separação com NF (problema na SEFAZ)', ori: 'l', vazio: 'Nenhuma loja marcada. Em Separação das lojas, toque em “NF com problema (SEFAZ)” na loja e digite o número da NF.', nota: 'Só as lojas marcadas em Separação das lojas com “NF com problema (SEFAZ)”: leva o número da NF e a quantidade separada digitada no app.', fazer() {
    const N = S.nf || {}, D = dadosSeparacao().filter(g => N[g.loja] && (g.U.length || g.P.length || g.A.length || g.F.length));
    return { titulo: 'Folha de separação com NF', sub: 'NF com problema no envio à SEFAZ', blocos: D.map((g, k) => blocoSepLoja(g, k, N[g.loja])) }; } },
  bal: { nome: 'Folha da balança (todas as lojas)', ori: 'l', semFiltro: true, nota: 'Todas as lojas seguidas; uma loja nunca fica cortada entre duas páginas.', fazer() {
    const porLoja = {}, RP = palMedias(); linhasPeso().forEach(g => { porLoja[g.loja] = g.linhas.slice(); });
    return { titulo: 'Folha da balança', sub: 'Preencha na pesagem: peso bruto, quantidade de caixas e tara do palete · na tara marque • tara do conferente, — média (azul ' + nf(mediasPal().a, 0) + ' kg / marrom ' + nf(mediasPal().m, 0) + ' kg) ou B pesado na balança do CD', blocos: ordL(porLoja).map((l, k) => ({ loja: l, titulo: 'Loja destino ' + l + ' · ' + porLoja[l].length + ' item(ns)', antes: ['Colaboradores que ajudaram: ______________________________________________'],
      cols: ['Nº pré-transf.', 'Loja', 'Cód.', 'Produto', 'Qtde pedida', 'Caixas previstas', 'Peso bruto (kg)', 'Qtd de caixas', 'Tara do palete (kg) · • — B'], w: [80, 34, 50, 0, 62, 62, 88, 70, 110], num: [4, 5], alto: 30,
      rows: porLoja[l].sort((a, b) => a.prod < b.prod ? -1 : 1).map(x => R([x.pre, x.loja, x.cod, x.prod + (x.cb ? '\nCAIXA BRANCA: anotar só o peso líquido' : '') + (x.deQuem ? '\n' + nf(n_(x.padrao.I)) + ' cx ' + (x.forn || '1º fornecedor').toUpperCase() + x.extPad.map(e => ' + ' + nf(e.cx) + ' cx ' + e.forn.toUpperCase()).join('') : ''), nf(x.ped), x.padrao.I === '' ? '' : [x.padrao.I].concat(x.extPad.map(e => e.cx)).join(' + '), x.cb ? 'Líquido:' : '', x.cb ? '—' : '', x.cb ? '—' : ''])), depois: estimativaPaletes(l, RP) })) }; } },
  tara: { nome: 'Folha de tara (para preencher)', ori: 'l', nota: 'Produtos de peso com a última tara do banco como referência e uma linha em branco para anotar.', fazer() {
    const P = itens().filter(i => i.tipo === 'peso' && !semTaraItem(i));
    return { titulo: 'Folha de tara', sub: 'Cx = peso da caixa (kg) · PÇ = peças por caixa · TE = tara da embalagem em gramas por peça', blocos: [{ cols: ['Cód.', 'Produto', 'Lojas (qtde pedida)', 'Última tara no banco', 'Fornecedor', 'Cx (kg)', 'PÇ / cx', 'TE (g/pç)', 'Lojas deste fornecedor'], w: [44, 150, 150, 140, 0, 46, 42, 50, 90], num: [], alto: 26,
      rows: P.flatMap(i => [R([i.cod, i.prod, ordL(i.lojas).map(l => l + ' (' + nf(i.lojas[l]) + ')').join(', '), bancoDe(i).slice(0, 2).map(taraTxt).join('\n'), '', '', '', '', ''], 'pz'), R(['', '', '', '', '', '', '', '', ''])]) }] }; } },
  emp: { nome: 'Empilhador (separação e conferência)', ori: 'l', nota: 'Caixas divididas entre as lojas e montagem dos pallets, com o espaço de quem desceu.', fazer() {
    const T0 = itensCaixa().filter(i => i.tipo === 'unidade' || i.tipo === 'peso'), T = T0.map(soDividido), bl = []; let tC = 0;
    [['Unitário', T.filter(i => i.tipo === 'unidade')], ['Peso', T.filter(i => i.tipo === 'peso')]].forEach(g => { if (!g[1].length) return; let sP = 0, sC = 0;
      const rows = g[1].map(i => { sP += i.total; sC += i.calc.cx || 0; return R([codTela(i.cod), i.prod, nf(i.total) + ' ' + unid(i), i.calc.cx == null ? '—' : nf(i.calc.cx), i.calc.cx == null ? (i.tipo === 'peso' ? 'falta caixas que desceram ou kg/cx' : 'falta Un/cx') : palTxt(i.calc, i.lay, i.alt) || 'falta amarração', empNomes(i)]); });
      tC += sC; rows.push(R(['Subtotal ' + g[0], '', somaPedido(g[1]), nf(sC), '', ''], 'tot'));
      bl.push({ titulo: g[0], cols: ['Cód.', 'Produto', 'Pedido', 'Caixas a descer', 'Pallets (amarração)', 'Quem desceu'], w: [50, 0, 70, 70, 180, 90], num: [2, 3], rows }); });
    const F = empFora();
    if (F.length) { const sc = F.reduce((a, o) => a + (o.calc.cx || 0), 0); tC += sc;
      bl.push({ titulo: 'Fora da pré', cols: ['Cód.', 'Produto', 'Pedido', 'Caixas a descer', 'Pallets (amarração)', 'Quem desceu'], w: [50, 0, 70, 70, 180, 90], num: [3], rows: F.map(o => R([o.cod, o.prod, foraPedido(o), o.calc.cx == null ? '—' : nf(o.calc.cx), foraPallets(o), empNomes(o)])).concat([R(['Subtotal Fora da pré', '', '', nf(sc), '', ''], 'tot')]) }); }
    if (bl.length) bl[bl.length - 1].depois = [empTotalTxt(tC, empSobra(T0)) + ' · Conferente: ______________________'];
    return { titulo: 'Relatório de separação e conferência', sub: 'Unitário e Peso · quantidade a descer em caixas e montagem dos pallets', blocos: bl }; } },
  ep: { nome: 'Empilhador — pallets a descer', ori: 'l', nota: 'Só código, produto e quantidade de pallets (maior primeiro).', fazer() {
    const T = itensCaixa().filter(i => i.tipo === 'unidade' || i.tipo === 'peso').map(soDividido).concat(empFora().map(o => Object.assign({}, o, { prod: o.prod + ' (fora da pré)' }))).map(i => ({ i, t: palCurto(i.calc) })).sort((a, b) => (b.t === null ? -1 : b.i.calc.cx / b.i.calc.P) - (a.t === null ? -1 : a.i.calc.cx / a.i.calc.P));
    const ch = T.reduce((t, x) => t + (x.t === null ? 0 : x.i.calc.n), 0), inc = T.filter(x => x.t !== null && x.i.calc.rest).length;
    return { titulo: 'Empilhador — pallets a descer', blocos: !T.length ? [] : [{ cols: ['Cód.', 'Produto', 'Pallets'], w: [70, 0, 220], num: [], fonte: 12, rows: T.map(x => R([codTela(x.i.cod), x.i.prod, x.t === null ? (x.i.calc.cx == null ? 'falta caixas ou Un/cx' : 'falta amarração/altura') : x.t])).concat([R(['TOTAL', T.length + ' produtos', ch + ' pallets' + (inc ? ' + ' + inc + ' incompletos' : '')], 'tot')]) }] }; } },
  res: { nome: 'Resumo do dia', ori: 'l', nota: 'Números do turno como estão agora: pedido, caixas a descer, kg pesado, o que ficou fora e os itens fora da pré.', fazer() {
    const T = itens(true), g = t => T.filter(i => (i.tipo || '') === t && !i.nunca), lj = l => new Set(l.flatMap(i => Object.keys(i.lojas))).size, cx = l => l.reduce((a, i) => a + (i.calc && i.calc.cx || 0), 0);
    const kgEst = g('peso').reduce((a, i) => a + (pos(i.kg) ? i.total * i.kg : i.total), 0), NS = g('nao_separar');
    const LP = linhasPeso().flatMap(x => x.linhas), pes = LP.filter(lotePesado), kgLiq = pes.reduce((a, x) => a + n_(x.N), 0), FA = S.fora || [];
    const rows = [R(['UNITÁRIO — separar hoje', String(g('unidade').length), somaPedido(g('unidade')), String(lj(g('unidade'))), nf(cx(g('unidade'))), '', '']),
      R(['PESO — separar hoje', String(g('peso').length), somaPedido(g('peso')), String(lj(g('peso'))), nf(cx(g('peso'))), g('peso').length ? nf(kgEst, 1) : '', LP.length ? nf(kgLiq, 1) + ' (' + pes.length + ' de ' + LP.length + ' lotes)' : '']),
      R(['NÃO SEPARAR HOJE', String(NS.length), somaTudo(NS), String(new Set(NS.flatMap(i => Object.keys(i.todas))).size), '', '', ''])];
    if (FA.length) rows.push(R(['FORA DA PRÉ (item forçado)', String(FA.length), nf(FA.reduce((a, x) => a + n_(x.un), 0)) + (FA.some(x => !n_(x.un)) ? ' + ' + nf(FA.reduce((a, x) => a + (n_(x.un) ? 0 : n_(x.cx)), 0)) + ' cx' : ''), String(new Set(FA.map(x => x.loja)).size), nf(FA.reduce((a, x) => a + n_(x.cx), 0)), '', '']));
    if (g('').length) rows.push(R(['SEM CLASSIFICAR (fora das folhas)', String(g('').length), somaPedido(g('')), String(lj(g(''))), '', '', '']));
    rows.push(R(['Volumes a separar hoje (Unitário + Peso)', '', somaPedido(g('unidade').concat(g('peso'))), '', nf(cx(g('unidade')) + cx(g('peso'))), '', ''], 'tot'));
    const excl = naoSeparadosTurno().filter(x => x.motivo !== 'Não separar hoje (produto)').map(x => R([codTela(x.cod), x.prod, 'Loja ' + x.loja + ' (' + x.q + ')', x.por ? x.por + (x.em ? ' ' + new Date(x.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '') : '']));
    const agora = new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    return { titulo: 'Resumo do dia', sub: 'Lojas atendidas hoje: ' + new Set(T.filter(i => (i.tipo === 'unidade' || i.tipo === 'peso') && !i.nunca).flatMap(i => Object.keys(i.lojas)).concat(FA.map(x => x.loja))).size + ' · atualizado em ' + agora, blocos: [
      { cols: ['Grupo', 'Produtos', 'Volumes pedidos', 'Nº lojas', 'Caixas a descer', 'Kg estimado', 'Kg pesado (líquido)'], w: [0, 60, 90, 60, 80, 80, 130], num: [1, 2, 3, 4, 5, 6], rows },
      { titulo: 'Não separar hoje', cols: ['Cód.', 'Produto', 'Qtde pedida'], w: [70, 0, 100], num: [2], rows: NS.length ? NS.map(i => R([codTela(i.cod), i.prod, somaTudo([i])])) : [R(['', 'Nenhum produto.', ''])] },
      { titulo: 'Não separar hoje para algumas lojas', cols: ['Cód.', 'Produto', 'Loja (qtde)', 'Tirado por'], w: [70, 0, 140, 110], num: [], rows: excl.length ? excl : [R(['', 'Nenhuma loja fora hoje.', '', ''])] }]
      .concat(FA.length ? [{ titulo: 'Fora da pré-transferência', cols: ['Loja', 'Produto', 'Caixas', 'Unidades', 'Lançado por'], w: [50, 0, 70, 80, 110], num: [2, 3], rows: FA.map(x => R([x.loja, x.prod, vaz(x.cx) ? '' : nf(x.cx), vaz(x.un) ? '' : nf(x.un), x.por || ''])) }] : []) }; } },
  peso: { nome: 'Pesagem (aba Peso)', ori: 'l', nota: 'A pesagem com o que já foi digitado; líquido calculado.', fazer() {
    return { titulo: 'Pré-transferência — peso', blocos: linhasPeso().map((g, k) => ({ titulo: 'Loja destino ' + g.loja, loja: g.loja, cols: ['Nº pré', 'Orig.', 'Dest.', 'Cód.', 'Produto', 'Qtde ped.', 'Peso bruto', 'Cxs', 'Peso cx', 'Pç/cx', 'Peso emb', 'Tara palete', 'Peso líquido'], w: [62, 32, 32, 44, 0, 52, 58, 34, 46, 38, 48, 56, 64], num: [5, 6, 7, 8, 9, 10, 11, 12], alto: 22,
      rows: g.linhas.map(x => R([x.pre, x.orig, x.loja, x.cod, x.prod, nf(x.ped), x.cb ? 'CX BRANCA' : vaz(x.H) ? '' : f3(x.H), [s_(x.I)].concat((x.ext || []).filter(e => n_(e.cx) > 0).map(e => nf(n_(e.cx)))).join(' + '), [vaz(x.J) ? '' : f3(x.J)].concat((x.ext || []).filter(e => n_(e.cx) > 0).map(e => f3(n_(e.pcx)))).join(' + '), s_(x.K), vaz(x.L) ? '' : f3(x.L), vaz(x.M) ? '' : f3(x.M), vaz(x.H) ? '' : f3(x.N)])) })) }; } },
  nao: { nome: 'Não separar hoje', ori: 'p', nota: '', fazer() { const NS = itens(true).filter(i => i.tipo === 'nao_separar' && !i.nunca); return { titulo: 'Não separar hoje', blocos: [{ cols: ['Cód.', 'Produto', 'Qtde pedida (não separar)', 'Nº lojas'], w: [60, 0, 120, 60], num: [2, 3], rows: NS.length ? NS.map(i => R([i.cod, i.prod, somaTudo([i]), String(Object.keys(i.todas).length)])) : [R(['', 'Nenhum produto.', '', ''])] }] }; } },
  mc: { nome: 'Memória de cálculo (por loja)', ori: 'l', nota: 'Uma loja por página, no padrão antigo. Use também a tela Memória de cálculo.', fazer() { return folhaMemorias(pesoPreenchido().lojas); } },
  rn: { nome: 'Resumo para nota (peso líquido)', ori: 'p', nota: 'Nº da pré-transferência, produto e peso líquido, com total por loja.', fazer() { return folhaResumoNota(pesoPreenchido().lojas); } }
};
function folhaMemorias(lojas) {
  const bl = [];
  lojas.forEach((l, li) => {
    bl.push({ pag: li > 0, loja: l.loja, grande: 'Memória de cálculo — Loja destino ' + l.loja, titulo: 'Pedido', cols: ['Nº pré-transf.', 'Produto', 'Cód. interno / GTIN', 'Fornecedor', 'Qtde pedida'], w: [85, 0, 125, 150, 70], num: [4], fonte: 8.5, alto: 14, rows: l.itens.map(i => R([i.pre, i.prod, i.cod + ' / ' + (i.gtin || i.cod), mcForn(i), f2(i.ped)])) });
    fatias(l.itens).forEach((fat, fi) => { const lin = linhasCalculo(fat, fi); bl.push({ titulo: fi === 0 ? 'Memória de cálculo do peso líquido' : '', cols: lin[0], w: [120].concat(fat.map(() => 0)), num: fat.map((x, k) => k + 1), rows: lin.slice(1).map((r, k) => R(r, k >= 8 ? 'tot' : '')), fonte: 8.5, alto: 14 }); });
    bl[bl.length - 1].depois = ['Legenda:'].concat(l.itens.map(mcLegenda));
  });
  return { titulo: 'Memória de cálculo', blocos: bl, semMarca: true, umaPagina: true };
}
/** Há lote com peso líquido zero ou negativo? O Resumo para nota só pergunta antes de gerar nesse caso (F-418). */
const temNegativo = () => pesoPreenchido().lojas.some(l => l.itens.some(i => !(calcVals(i).liq > 0)));
function folhaResumoNota(lojas) {
  return { titulo: 'Resumo para emissão de nota — peso líquido', blocos: lojas.map(l => { const t = l.itens.reduce((a, i) => a + Math.max(0, calcVals(i).liq), 0);   // lote com líquido negativo é erro: aparece marcado e não desconta (F-418)
    return { lojaCab: l.loja, titulo: 'Loja destino ' + l.loja, cols: ['Nº pré-transf.', 'Produto', 'Peso líquido (kg)'], w: [110, 0, 120], num: [2], fonte: 11, alto: 22, rows: l.itens.map(i => R([i.pre, i.prod, (calcVals(i).liq > 0 ? '' : 'CONFERIR ') + f3(calcVals(i).liq)])).concat([R(['TOTAL DA LOJA ' + l.loja, '', f3(t)], 'tot')]) }; }) };
}
/* ---------- PDF ---------- */
function novoPdf(ori) { const d = new jspdf.jsPDF({ unit: 'pt', format: 'a4', orientation: ori === 'l' ? 'landscape' : 'portrait' }), t0 = d.text.bind(d); d.text = (tx, ...r) => t0(winAnsi(tx), ...r); return d; }
/** Desenha um bloco (títulos + tabela + notas) a partir de y, na escala s. Devolve o y final. */
function blocoPdf(doc, b, y, s, PW, PH) {
  const quebra = h => { if (y + h > PH - 36) { doc.addPage(); y = 84; } };
  if (b.grande) { quebra(30); doc.setFont('helvetica', 'bold'); doc.setFontSize(14 * Math.max(s, 0.8)); doc.text(b.grande, PW / 2, y + 6, { align: 'center' }); y += 22 * Math.max(s, 0.8); }
  if (b.titulo) { quebra(30); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5 * Math.max(s, 0.85)); doc.setFillColor(20); doc.rect(32, y - 1, 4, 14 * Math.max(s, 0.8), 'F'); doc.text(b.titulo, 42, y + 10 * Math.max(s, 0.8)); y += 18 * Math.max(s, 0.8); }
  (b.antes || []).forEach(t => { quebra(20); doc.setFont('helvetica', 'normal'); doc.setFontSize(10 * Math.max(s, 0.8)); doc.text(t, 32, y + 10); y += 18 * Math.max(s, 0.8); });
  const cs = {}; b.w.forEach((w, j) => { if (w) cs[j] = { cellWidth: w }; if (b.num.indexOf(j) >= 0) (cs[j] = cs[j] || {}).halign = 'right'; });
  const alto = (b.alto || 18) * s, fonte = (b.fonte || 9) * Math.max(s, 0.7);
  doc.autoTable({ startY: y, margin: { left: 32, right: 32, top: 84, bottom: 36 }, head: [b.cols],
    didDrawPage: h => { if (b.loja && h.pageNumber > 1) { doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(0); doc.text('Loja destino ' + b.loja + ' — continuação', 32, 76); } },   // F-142
    body: b.rows.map(r => r.cls === 'sub' ? [{ content: r.c[0], colSpan: b.cols.length }] : r.c), theme: 'grid', columnStyles: cs, rowPageBreak: 'avoid',
    styles: { font: 'helvetica', fontSize: fonte, textColor: 20, lineColor: 20, lineWidth: 0.5, cellPadding: alto < 16 ? 2 : 4 * s, minCellHeight: alto, valign: 'middle', overflow: 'linebreak' }, headStyles: { fillColor: 225, textColor: 0, fontStyle: 'bold' },
    didParseCell: h => { if (h.section !== 'body') return; const r = b.rows[h.row.index]; if (!r) return; if (r.cls === 'pz') { h.cell.styles.fillColor = 242; h.cell.styles.textColor = 85; } else if (r.cls === 'sub') { h.cell.styles.fillColor = 215; h.cell.styles.fontStyle = 'bold'; } else if (r.cls === 'tot') { h.cell.styles.fillColor = 230; h.cell.styles.fontStyle = 'bold'; }
      const c = r.cel && r.cel[h.column.index];   // célula em destaque (preto com letra branca) ou em cinza
      if (c === 'alt') { h.cell.styles.fillColor = 30; h.cell.styles.textColor = 255; h.cell.styles.fontStyle = 'bold'; h.cell.styles.fontSize = fonte + 1.5; } else if (c === 'cz') h.cell.styles.textColor = 125; } });
  y = doc.lastAutoTable.finalY + 8 * s;
  (b.depois || []).forEach((t, j) => {
    // avisos de Frigorífico / Transferência e a Observação da loja: maiores, em negrito e com fundo, para destacar na folha
    if (OBS_DESTAQUE.test(t)) { const fs = 12.5 * Math.max(s, 0.85), lh = fs * 1.3; doc.setFont('helvetica', 'bold'); doc.setFontSize(fs);
      const alt = x => lh * doc.splitTextToSize(x, PW - 76).length + 12, ls = doc.splitTextToSize(t, PW - 76), hh = lh * ls.length + 8;
      if (j === 0 || !OBS_DESTAQUE.test(b.depois[j - 1])) { let tot = 0; for (let k = j; k < b.depois.length && OBS_DESTAQUE.test(b.depois[k]); k++) tot += alt(b.depois[k]); const pg0 = doc.internal.getNumberOfPages(); quebra(tot + 4);   // os avisos da loja ficam juntos na mesma página
        if (doc.internal.getNumberOfPages() !== pg0 && b.loja) { doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor(0); doc.text('Loja destino ' + b.loja + ' — continuação', 32, y + 10); y += 18; doc.setFontSize(fs); } }
      y += 3; doc.setFillColor(232); doc.setDrawColor(60); doc.setLineWidth(0.8); doc.rect(30, y, PW - 60, hh, 'FD'); doc.setTextColor(0); doc.text(ls, 38, y + 4 + fs * 0.95, { lineHeightFactor: 1.3 }); y += hh + 4; doc.setDrawColor(0); return; }
    quebra(12); doc.setFont('helvetica', j === 0 && b.depois.length > 1 ? 'bold' : 'normal'); doc.setFontSize(8.5 * Math.max(s, 0.8)); const ls = doc.splitTextToSize(t, PW - 64); doc.text(ls, 32, y + 8); y += 11 * Math.max(s, 0.75) * ls.length; });
  return y + 10 * s;
}
/** Altura que um grupo de blocos ocupa (medida numa folha comprida, sem quebra de página). */
function medirGrupo(G, s, PW) { const d = new jspdf.jsPDF({ unit: 'pt', format: [PW, 30000] }); let y = 84; G.forEach(b => { y = blocoPdf(d, b, y, s, PW, 30000); }); return y - 84; }
/* Pedido do dono (25/12): na folha do Empilhador sai só a quantidade dividida entre as lojas; o que ficou para separar depois não entra. */
function soDividido(i) {
  const c = i.calc || {}, L = Object.values(c.porLoja || {}); if (c.cx == null || !L.length) return i;
  const cx = L.reduce((a, v) => a + n_(v), 0); if (!cx || cx === c.cx) return i;   // nada dividido ainda: sai o total a descer (é com ele que se descem os pallets)
  const calc = Object.assign({}, c, { cx }); if (c.P) { calc.n = Math.floor(cx / c.P); calc.rest = cx % c.P; }
  return Object.assign({}, i, { calc });
}
/* Pedido do dono (25/12): o item fora da pré também desce pelo Empilhador. Junta por produto; amarração vem do cadastro. */
function empFora() {
  const out = {};
  (S.fora || []).forEach(a => { const k = a.cod || a.prod, p = (M.pal || {})[a.cod] || {}, o = out[k] = out[k] || { chave: 'F_' + k, cod: a.cod || '', prod: a.prod, lojas: [], un: 0, cx: 0, lay: p.lay, alt: p.alt };
    const u = n_(a.uncx) || n_(p.uncx); o.lojas.push(a.loja); o.un += n_(a.un); o.cx += n_(a.cx) || (u > 0 ? Math.ceil(n_(a.un) / u) : 0); });
  return Object.values(out).map(o => { const P = pos(o.lay) && pos(o.alt) ? o.lay * o.alt : null, c = { cx: o.cx || null, P: P && o.cx ? P : null, n: 0, rest: 0 }; if (c.P) { c.n = Math.floor(o.cx / P); c.rest = o.cx % P; } return Object.assign(o, { calc: c }); });
}
/* Só uma pessoa desce o produto (dono, 31/12): quem está em "Quem desceu" já diz que o produto está feito, e a caixinha "Conferido" saiu.
   (Não é o S.empQ: o app até a v0.29.45 guarda ali a marca "Conferido", e um número quebrava a tela dele; F-539.)
   S.desceuQ[produto] = quanto havia para descer quando o nome foi anotado. Se depois o pedido AUMENTA, o produto volta a ficar pendente, com aviso. */
const empItem = k => itensCaixa().concat(empFora()).find(i => (i.chave || i.cod) === k);
const empQtd = x => x.chave ? n_(x.cx) || n_(x.un) : x.tipo === 'unidade' ? n_((soDividido(x).calc || {}).cx) : n_(x.total);
const empUn = x => x.chave ? (n_(x.cx) ? 'cx' : 'un') : x.tipo === 'unidade' ? 'cx' : unid(x);
const empNomes = x => { const k = x.chave || x.cod; return [...new Set(nomesSep((S.desceu || {})[k]).concat(desceuMais(k).map(r => normE(r.n))))].join(', '); };
/** Quanto tinha descido, se o pedido aumentou depois (0 = está certo). */
const empFalta = x => { const q = (S.desceuQ || {})[x.chave || x.cod]; return typeof q === 'number' && q > 0 && empQtd(x) > q + 1e-6 && empNomes(x) ? q : 0; };
/** O produto como era antes de saírem lojas (Separação, Pesagem): a mesma conta, com todas as lojas do pedido. null = não saiu nenhuma. */
function empCheio(x) {
  const i = x.chave ? null : itens(true).find(y => y.cod === codBase(x.cod)); if (!i || !Object.keys(i.lojasExcl || {}).length) return null;
  const c = Object.assign({}, i, { lojas: i.todas, nLojas: Object.keys(i.todas).length, lojasExcl: {}, total: Object.values(i.todas).reduce((a, b) => a + b, 0), _descPor: undefined }); c.calc = calc(c);
  return partesDe(c).find(p => p.cod === x.cod) || null;
}
/** Dono, 01/01/2027 (F-531): a loja que sai depois não tira os pallets de quem já desceu. { q: quanto desceu, pal: em pallets }, ou null quando vale o que está na tela.
    Nunca passa do que o produto tinha com todas as lojas: número que foi corrigido para menos não vira pallet. */
function empAntes(x) {
  const q = (S.desceuQ || {})[x.chave || x.cod], agora = x.saiu ? 0 : empQtd(x); if (!(typeof q === 'number' && q > agora + 1e-6) || !empNomes(x)) return null;
  const c = empCheio(x), tot = c ? empQtd(c) : 0, v = Math.min(q, tot); if (!(v > agora + 1e-6)) return null;
  return { q: v, pal: c.calc.P && c.calc.cx > 0 ? c.calc.cx / c.calc.P * v / tot : 0 };
}
/** Produtos que já tinham descido e perderam todas as lojas: não aparecem mais no Empilhador, mas contam para quem desceu. */
const empSairam = () => itens(true).filter(i => !i.nLojas && Object.keys(i.lojasExcl || {}).length && (i.tipo === 'unidade' || i.tipo === 'peso')).flatMap(i => [i.cod, i.cod + F2_SUF]).map(c => ({ cod: c, saiu: true })).filter(empAntes);
function empAnotar(k) { const x = empItem(k), a = x && empAntes(x); S.desceuQ = S.desceuQ || {}; if (x && empNomes(x)) S.desceuQ[k] = a ? a.q : empQtd(x); else delete S.desceuQ[k]; }
const empOk = x => !!empNomes(x) && !empFalta(x);
/** Produtos do Empilhador com quem desceu anotado, com os itens fora da pré: o mesmo número no menu, na tela, no Painel e na conferência do fim do turno (F-370, 26/12). */
function empConta() { const L = itensCaixa().filter(i => i.tipo === 'unidade' || i.tipo === 'peso').concat(empFora()); return { tot: L.length, ok: L.filter(empOk).length, mais: L.filter(empFalta).length }; }
/** Caixas que desceram e não foram divididas entre as lojas: ficam no CD (F-372, 26/12). */
const empSobra = L => L.reduce((a, i) => a + Math.max(0, n_((i.calc || {}).cx) - n_((soDividido(i).calc || {}).cx)), 0);
const empTotalTxt = (tC, sobra) => 'Total dividido entre as lojas: ' + nf(tC) + ' caixas' + (sobra ? ' · ficam no CD: ' + nf(sobra) : '');
const foraPedido = o => (o.un ? nf(o.un) + ' un' : nf(o.cx) + ' cx') + ' · loja ' + ordL(Object.fromEntries(o.lojas.map(l => [l, 1]))).join(', ');
const foraPallets = o => o.calc.cx == null ? 'falta a quantidade de caixas' : palTxt(o.calc, o.lay, o.alt) || 'falta amarração';
function desenharFolhaPdf(doc, F, primeira, semMarca) {
  if (F.desenho) { if (!primeira) doc.addPage(); F.desenho(doc); doc.__semMarca = Object.assign(doc.__semMarca || {}, { [doc.getNumberOfPages()]: 1 }); return; }
  const PW = doc.internal.pageSize.getWidth(), PH = doc.internal.pageSize.getHeight(), XR = PW - 32, util = PH - 36 - 84;
  if (!primeira) doc.addPage();
  const inicioPag = doc.getNumberOfPages();
  // grupos: cada loja fica junta (a memória de uma loja = vários blocos); uma loja nunca começa no fim da página para ser cortada
  const grupos = []; F.blocos.forEach(b => { const cur = grupos[grupos.length - 1]; if (b.loja !== undefined || !cur || cur[0].loja === undefined || b.pag || b.lojaCab !== undefined) grupos.push([b]); else cur.push(b); });
  let y = 84;
  const cont = {};   // item 17 (dono, 25/12): página de continuação diz de qual loja é
  grupos.forEach((G, k) => {
    let s = 1, h = medirGrupo(G, 1, PW);
    if (F.umaPagina && h > util) { for (s = 0.95; s >= 0.5; s -= 0.05) { h = medirGrupo(G, s, PW); if (h <= util) break; } }   // memória: a loja inteira numa página
    if (k > 0 && (G[0].pag || (y + h > PH - 36 && y > 84))) { doc.addPage(); y = 84; }
    const p0 = doc.getNumberOfPages();
    G.forEach(b => { y = blocoPdf(doc, b, y, s, PW, PH); });
    const lj = G[0].loja !== undefined ? G[0].loja : G[0].lojaCab; if (lj !== undefined) for (let p = p0 + 1; p <= doc.getNumberOfPages(); p++) cont[p] = lj;
  });
  for (let p = inicioPag; p <= doc.getNumberOfPages(); p++) {   // cabeçalho em todas as páginas desta folha
    doc.setPage(p); doc.setTextColor(0);
    const x0 = semMarca ? 32 : 76;
    if (!semMarca && LOGO_PNG) doc.addImage(LOGO_PNG, 'PNG', 32, 26, 36, 36);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(F.titulo + (cont[p] !== undefined ? ' — Loja ' + cont[p] + ' (continuação)' : ''), x0, 44);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); if (F.sub) doc.text(F.sub, x0, 58, { maxWidth: XR - 300 });
    doc.text((semMarca ? [] : ['NOX P2']).concat(['Turno ' + turnoBR() + ' · Entrega ' + br(entrega()), 'Responsável: ' + S.resp]), XR, 36, { align: 'right' });
    doc.setLineWidth(1.2); doc.line(32, 70, XR, 70);
    if (semMarca) doc.__semMarca = Object.assign(doc.__semMarca || {}, { [p]: 1 });
  }
}
/** Folha de identificação: a data do turno bem grande (retrato ou paisagem). */
function desenharIdTurno(doc, t, resp) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M0 = 40, pais = W > H, c = W / 2;
  const dl = (typeof dataLonga === 'function' ? dataLonga(t) : br(t)).split(', '), dia = (dl[1] || br(t));
  doc.setTextColor(17); doc.setDrawColor(17); doc.setFont('helvetica', 'bold');
  doc.setFontSize(30); doc.text('P2', M0, 62); doc.setFontSize(14); doc.text('IDENTIFICAÇÃO DO TURNO', W - M0, 58, { align: 'right' });
  doc.setLineWidth(2); doc.line(M0, 80, W - M0, 80);
  const y0 = pais ? 128 : 150, sem = (dl.length > 1 ? dl[0] : '').toUpperCase();
  doc.setFontSize(22); doc.text('TURNO DE', c, y0, { align: 'center' });
  if (sem) { doc.setFontSize(pais ? 56 : 64); doc.text(sem, c, y0 + (pais ? 62 : 70), { align: 'center' }); }
  doc.setFontSize(pais ? 130 : 120); doc.text(dia.slice(0, 5), c, y0 + (pais ? 192 : 190), { align: 'center' });
  doc.setFontSize(28); doc.text(dia.slice(6), c, y0 + (pais ? 232 : 230), { align: 'center' });
  const yL = y0 + (pais ? 262 : 270); doc.setLineWidth(1); doc.line(M0, yL, W - M0, yL);
  const campo = (x, y, rot, val) => { doc.setFont('helvetica', 'normal'); doc.setFontSize(14); doc.text(rot, x, y); doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text(val, x, y + 26); };
  if (pais) { campo(M0, yL + 40, 'Entrega', br(entrega())); campo(c + 20, yL + 40, 'Responsável', resp); }
  else { campo(M0, yL + 40, 'Entrega', br(entrega())); campo(M0, yL + 100, 'Responsável', resp); }
}
function numerar(doc) { const PW = doc.internal.pageSize.getWidth(), PH = doc.internal.pageSize.getHeight(), t = doc.getNumberOfPages(), sm = doc.__semMarca || {}; for (let k = 1; k <= t; k++) { doc.setPage(k); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.text((sm[k] ? 'Gerado em ' : 'NOX P2 · gerado em ') + new Date().toLocaleString('pt-BR'), 32, PH - 18); doc.text('Página ' + k + ' de ' + t, PW - 32, PH - 18, { align: 'right' }); } }
function gerarPdf(lista, ori) {
  if (!window.jspdf) { aviso(semLib('o gerador de PDF'), 'bad'); return null; }
  const doc = novoPdf(ori); lista.forEach((F, k) => desenharFolhaPdf(doc, F, k === 0, !!F.semMarca)); numerar(doc); return doc;
}
function pdfMemorias(lojas) { return gerarPdf([folhaMemorias(lojas)], 'l'); }
function pdfResumoNota(lojas) { return gerarPdf([folhaResumoNota(lojas)], 'p'); }
/* ---------- F-148 (dono, 27/12): o que não entrou na folha escolhida (ou nos Pallets 3D), e por quê ----------
   Só aparece quando falta algo e não trava a impressão. O que o CD decidiu não separar não entra aqui: tem folha própria. */
const FORA_TRIAGEM = ['sep', 'nf', 'bal', 'tara', 'emp', 'ep', 'peso', 'mc', 'rn', 'p3d'];   // folhas montadas com o que foi classificado
function ficouDeFora(k, lj) {
  const out = [], da = l => (!lj || lj === '*' || String(l) === String(lj)) && (k !== 'nf' || !!(S.nf || {})[l]);
  const por = (cod, prod, lojas, m, ir) => { const L = lojas.filter(da); if (L.length) out.push({ cod: codTela(cod), prod, lojas: L, m, ir }); };
  if (FORA_TRIAGEM.indexOf(k) >= 0) itens().filter(i => !i.tipo).forEach(i => por(i.cod, i.prod, ordL(i.lojas), 'sem classificar', 'triagem'));
  if (k === 'mc' || k === 'rn') { const P = {}; linhasPeso().forEach(g => g.linhas.forEach(x => { if (x.st !== 'falta') return; const o = P[x.cod] = P[x.cod] || { prod: x.prod, L: [] }; if (o.L.indexOf(g.loja) < 0) o.L.push(g.loja); })); Object.keys(P).forEach(c => por(c, P[c].prod, P[c].L, 'falta pesar', 'peso')); }
  if (k === 'p3d') {
    itensCaixa().filter(i => (i.tipo === 'unidade' || i.tipo === 'peso') && !(i.calc.P != null && i.calc.cx > 0)).forEach(i => por(i.cod, i.prod, ordL(i.lojas), [!pos(i.lay) || !pos(i.alt) ? 'sem amarração' : '', i.calc.cx > 0 ? '' : i.tipo === 'peso' ? 'sem caixas que desceram ou kg/cx' : 'sem Un/cx'].filter(Boolean).join(' e ') || 'sem as caixas', 'triagem'));
    (S.fora || []).forEach(x => por(x.cod || '', x.prod, [x.loja], 'fora da pré', '')); }
  return out;
}
/** Quadro "Ficou de fora" (vazio quando entrou tudo). */
function foraHtml(L, onde) {
  if (!L.length) return '';
  const MAX = 6, ir = [...new Set(L.map(x => x.ir).filter(t => t && (typeof acNivel !== 'function' || acNivel(t) >= 1)))], nome = { triagem: 'Resolver na Triagem', peso: 'Ir para a Pesagem' };
  return '<b>Ficou de fora ' + onde + ': ' + L.length + (L.length > 1 ? ' itens' : ' item') + '</b><ul>' + L.slice(0, MAX).map(x => '<li>' + esc(x.prod) + (x.cod ? ' (' + esc(x.cod) + ')' : '') + ' · loja' + (x.lojas.length > 1 ? 's ' : ' ') + esc(x.lojas.join(', ')) + ' — <b>' + esc(x.m) + '</b></li>').join('') + '</ul>' +
    (L.length > MAX ? '<p>e mais ' + (L.length - MAX) + ' ' + (L.length - MAX > 1 ? 'itens' : 'item') + ': ' + esc(foraMotivos(L.slice(MAX))) + '.</p>' : '') + ir.map(t => '<a class="bt sm" href="#' + t + '">' + nome[t] + '</a>').join(' ');
}
const foraMotivos = L => { const c = {}; L.forEach(x => { c[x.m] = (c[x.m] || 0) + 1; }); return Object.keys(c).map(m => c[m] + ' ' + m).join(', '); };
/* ---------- tela ---------- */
function oriFolha(k) { try { return localStorage.getItem('noxp2-ori-' + k) || FOLHAS[k].ori; } catch (e) { return FOLHAS[k].ori; } }
TELAS.folhas = function () {
  const sel = $('fTipo'), atual = sel.value || 'sep';
  if (!sel.options.length) sel.innerHTML = Object.keys(FOLHAS).map(k => '<option value="' + k + '">' + esc(FOLHAS[k].nome) + '</option>').join('');
  sel.value = atual; $('fOri').value = oriFolha(atual); $('fnota').textContent = FOLHAS[atual].nota;
  let F = null; try { F = FOLHAS[atual].fazer(); } catch (e) { F = null; }
  const lojas = F && !FOLHAS[atual].semFiltro ? [...new Set(F.blocos.map(b => b.loja).filter(Boolean))] : [];
  $('fLojaL').hidden = !lojas.length;
  if (lojas.length) { const v = $('fLoja').value; $('fLoja').innerHTML = '<option value="*">Todas</option>' + lojas.map(l => '<option value="' + esc(l) + '"' + (l === v ? ' selected' : '') + '>Loja ' + esc(l) + '</option>').join(''); $('fLoja').value = v && lojas.indexOf(v) >= 0 ? v : '*'; }
  { const FO = S.recs.length ? foraHtml(ficouDeFora(atual, lojas.length ? $('fLoja').value : '*'), 'desta folha') : ''; $('fFora').innerHTML = FO; $('fFora').hidden = !FO; }
  const lj = lojas.length ? $('fLoja').value : '*', vazio = !F || !F.blocos.length || F.blocos.every(b => !b.rows.length);
  let blocos = F ? F.blocos : [];
  if (lojas.length) blocos = blocosDaLoja(blocos, lj);
  // Prévia = o próprio PDF, página por página (mostra onde cada página quebra; nenhuma loja é cortada entre páginas).
  if (!vazio && window.jspdf && window.pdfjsLib) { $('sheet').className = 'sheet pdfprev'; $('sheet').style.zoom = 1; previaPdf(Object.assign({}, F, { blocos }), $('fOri').value); return; }
  $('sheet').className = 'sheet' + ($('fOri').value === 'l' ? ' l' : '') + (vazio ? ' vazia' : '');
  $('sheet').innerHTML = vazio ?'<h3>Nada para mostrar nesta folha ainda</h3><p>' + (FOLHAS[atual].vazio || (S.recs.length ? 'Complete a Triagem (e a Pesagem, para a memória de cálculo e o resumo).' : 'Esta folha sai do turno do dia: importe os pedidos na Triagem primeiro.')) + '</p>' + (S.recs.length || FOLHAS[atual].vazio ? '' : '<p><a class="bt pri" href="#triagem">Ir para a Triagem</a></p>') + '<p class="hint">Folhas que não dependem do turno: Inventário — folha em branco (escolha em “Folha”).</p>' :
    '<div class="hd">' + (F.semMarca ? '' : svgLogo(true).replace('width="192" height="192"', 'width="42" height="42"')) + '<div><h2>' + esc(F.titulo) + '</h2><div>' + esc(F.sub || '') + '</div></div><div class="meta">' + (F.semMarca ? '' : '<b>NOX P2</b><br>') + 'Turno ' + turnoBR() + ' · Entrega ' + br(entrega()) + '<br>Responsável: ' + esc(S.resp) + '</div></div>' +
    blocos.map((b, k) => (b.pag && k > 0 ? '<hr style="border:0;border-top:2px dashed #999;margin:18px 0">' : '') + (b.grande ? '<h2 style="text-align:center;font:700 16px Space Grotesk,Arial">' + esc(b.grande) + '</h2>' : '') + (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + (b.antes || []).map(t => '<p>' + esc(t) + '</p>').join('') +
      '<table><thead><tr>' + b.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + b.rows.map(r => '<tr class="' + (r.cls || '') + '">' + (r.cls === 'sub' ? '<td colspan="' + b.cols.length + '">' + esc(r.c[0]) + '</td>' : r.c.map((v, j) => '<td class="' + (b.num.indexOf(j) >= 0 ? 'n ' : '') + ((r.cel && r.cel[j]) || '') + '"' + (b.alto ? ' style="height:' + b.alto + 'px"' : '') + '>' + esc(v).replace(/\n/g, '<br>') + '</td>').join('')) + '</tr>').join('') + '</tbody></table>' +
      (b.depois || []).map(t => OBS_DESTAQUE.test(t) ? '<p style="margin:6px 0;padding:5px 8px;border:1px solid #3c3c3c;background:#e8e8e8;font-weight:700;font-size:15px">' + esc(t) + '</p>' : '<p style="margin:2px 0">' + esc(t) + '</p>').join('')).join('') + '<div class="ft"><span>' + (F.semMarca ? 'Prévia da folha' : 'NOX P2 · prévia da folha') + '</span><span>Assinatura: ______________________</span></div>';
  escalaFolha();
};
let _prevTok = 0, _prevW = 0;
/** Mostra um PDF (jsPDF) dentro de um elemento, página por página, com "Página n de N". */
async function pdfNaTela(box, doc, larguraMax) {
  const tok = (box._tok = (box._tok || 0) + 1);
  try {
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(doc.output('arraybuffer')) }).promise; if (tok !== box._tok) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), frag = document.createElement('div'); frag.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:18px';
    for (let n = 1; n <= pdf.numPages; n++) {
      const pg = await pdf.getPage(n); if (tok !== box._tok) return;
      const vp1 = pg.getViewport({ scale: 1 }), larg = Math.max(300, Math.min(larguraMax, vp1.width * 1.4)), vp = pg.getViewport({ scale: larg / vp1.width * dpr }), cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height; cv.style.width = (vp.width / dpr) + 'px';
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; if (tok !== box._tok) return;
      const fig = document.createElement('figure'); fig.className = 'pg'; fig.appendChild(cv); const cap = document.createElement('figcaption'); cap.textContent = 'Página ' + n + ' de ' + pdf.numPages; fig.appendChild(cap); frag.appendChild(fig);
    }
    box.innerHTML = ''; box.appendChild(frag);
  } catch (e) { console.error(e); if (tok === box._tok) box.innerHTML = '<p class="hint" style="padding:16px">Não consegui montar a prévia (' + esc(e.message) + '). O botão Baixar PDF continua funcionando.</p>'; }
}
/** Desenha o PDF da folha dentro da tela (pdf.js), com "Página n de N" em cada página. */
async function previaPdf(F, ori) {
  const tok = ++_prevTok, box = $('sheet');
  box.innerHTML = '<p class="hint" style="padding:16px">Montando a prévia…</p>';
  try {
    const doc = gerarPdf([F], ori); if (!doc) return;
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(doc.output('arraybuffer')) }).promise; if (tok !== _prevTok) return;
    const larg = Math.max(320, Math.min($('sheetwrap').clientWidth - 40, ori === 'l' ? 1123 : 820)), dpr = Math.min(2, window.devicePixelRatio || 1), frag = document.createElement('div');
    _prevW = $('sheetwrap').clientWidth;
    for (let n = 1; n <= pdf.numPages; n++) {
      const pg = await pdf.getPage(n); if (tok !== _prevTok) return;
      const vp1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: larg / vp1.width * dpr }), cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height; cv.style.width = (vp.width / dpr) + 'px'; cv.style.height = (vp.height / dpr) + 'px';
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; if (tok !== _prevTok) return;
      const fig = document.createElement('figure'); fig.className = 'pg'; fig.appendChild(cv); const cap = document.createElement('figcaption'); cap.textContent = 'Página ' + n + ' de ' + pdf.numPages; fig.appendChild(cap); frag.appendChild(fig);
    }
    box.innerHTML = ''; box.appendChild(frag);
  } catch (e) { console.error(e); if (tok === _prevTok) box.innerHTML = '<p class="hint" style="padding:16px">Não consegui montar a prévia (' + esc(e.message) + '). O botão Baixar PDF continua funcionando.</p>'; }
}
function escalaFolha() { if ($('sheet').classList.contains('pdfprev')) { if (Math.abs($('sheetwrap').clientWidth - _prevW) > 60 && !$('v-folhas').hidden) { clearTimeout(window._tPrev); window._tPrev = setTimeout(desenhar, 300); } return; } if ($('sheet').classList.contains('vazia')) { $('sheet').style.zoom = 1; return; } const W = $('fOri').value === 'l' ? 1123 : 794, w = $('sheetwrap').clientWidth - 48, s = Math.max(0.3, Math.min(1, w / W)); $('sheet').style.zoom = s; }
new ResizeObserver(() => { if (!$('v-folhas').hidden) escalaFolha(); }).observe($('sheetwrap'));
$('fTipo').addEventListener('change', () => { $('fLoja').value = ''; desenhar(); });
$('fLoja').addEventListener('change', desenhar);
$('fOri').addEventListener('change', () => { try { localStorage.setItem('noxp2-ori-' + $('fTipo').value, $('fOri').value); } catch (e) {} desenhar(); });
/* item 13 (dono, 25/12): Ctrl+P em Folhas e PDFs imprime a folha escolhida, não a tela do app */
function imprimirFolha() {
  const k = $('fTipo').value, F0 = FOLHAS[k].fazer(); if (!F0.blocos.length || F0.blocos.every(b => !b.rows.length)) { aviso('Nada para imprimir ainda.', 'bad'); return; }
  const lj = !FOLHAS[k].semFiltro && !$('fLojaL').hidden ? $('fLoja').value : '*', doc = gerarPdf([Object.assign({}, F0, { blocos: blocosDaLoja(F0.blocos, lj) })], $('fOri').value); if (!doc) return;
  // as páginas do PDF viram imagens e só elas vão para a impressora (a proteção do app não deixa abrir o PDF num quadro)
  const ir = async () => { try {
    const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(doc.output('arraybuffer')) }).promise; let box = $('impArea'); if (box) box.remove(); box = document.createElement('div'); box.id = 'impArea';
    let deitada = false;
    for (let n = 1; n <= pdf.numPages; n++) { const pg = await pdf.getPage(n), vp = pg.getViewport({ scale: 2.2 }), cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; if (n === 1) deitada = vp.width > vp.height;
      await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp, intent: 'print' }).promise; box.appendChild(cv); }
    const st = document.createElement('style'); st.textContent = '@page{size:A4 ' + (deitada ? 'landscape' : 'portrait') + ';margin:0}'; box.appendChild(st); document.body.appendChild(box);
    window.addEventListener('afterprint', () => box.remove(), { once: true }); window.print();
  } catch (e) { console.error(e); aviso('Não consegui abrir a impressão: use Baixar PDF.', 'bad'); } };
  if (k === 'mc' || (k === 'rn' && temNegativo())) mcConferir(pesoPreenchido(), ir); else if (k === 'rn') mcLembrar(ir); else ir();
}
window.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || (e.key || '').toLowerCase() !== 'p' || telaAtual !== 'folhas' || !$('modal').hidden || !window.jspdf) return; e.preventDefault(); imprimirFolha(); }, true);
function nomeArq(base) { return base + '_' + stamp() + '.pdf'; }
$('baixar').addEventListener('click', async () => {
  const k = $('fTipo').value, F0 = FOLHAS[k].fazer(); if (!F0.blocos.length || F0.blocos.every(b => !b.rows.length)) { aviso('Nada para gerar ainda.', 'bad'); return; }
  // loja escolhida em "Loja na tela": o PDF sai só com ela
  const lj = !FOLHAS[k].semFiltro && !$('fLojaL').hidden ? $('fLoja').value : '*', F = Object.assign({}, F0, { blocos: blocosDaLoja(F0.blocos, lj) });
  const doc = gerarPdf([F], $('fOri').value); if (!doc) return;
  const nomes = { nf: 'FOLHA_SEPARACAO_COM_NF', id: 'IDENTIFICACAO_TURNO_' + (S.turno || '').split('-').reverse().join('-'), sep: 'FOLHA_DE_SEPARACAO', bal: 'FOLHA_DA_BALANCA', tara: 'FOLHA_DE_TARA', emp: 'EMPILHADOR', ep: 'EMPILHADOR_PALLETS', res: 'RESUMO_DO_DIA', peso: 'PESAGEM', nao: 'NAO_SEPARAR', mc: 'MEMORIA_CALCULO', rn: 'RESUMO_PARA_NOTA' };
  const baixar = async () => { if (await baixarArquivo(nomeArq((nomes[k] || FOLHAS[k].nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\W+/g, '_').replace(/_+$/, '').toUpperCase()) + (lj !== '*' ? '_LOJA_' + lj : '') + ($('fOri').value === 'l' && FOLHAS[k].ori !== 'l' ? '_paisagem' : $('fOri').value === 'p' && FOLHAS[k].ori !== 'p' ? '_retrato' : '')), doc.output('arraybuffer')) && k === 'mc' && lj === '*') { marcarMemoria(); } };
  if (k === 'mc' || (k === 'rn' && temNegativo())) mcConferir(pesoPreenchido(), baixar); else if (k === 'rn') mcLembrar(baixar); else await baixar();
});
$('baixarId').addEventListener('click', async () => { const doc = gerarPdf([FOLHAS.id.fazer()], oriFolha('id')); if (doc) await baixarArquivo(nomeArq('IDENTIFICACAO_TURNO_' + (S.turno || '').split('-').reverse().join('-')), doc.output('arraybuffer')); });
$('baixarDia').addEventListener('click', async () => {
  if (!S.recs.length) { aviso('Nada para gerar ainda.', 'bad'); return; }
  const L = ['res', 'peso', 'emp', 'ep', 'nao'].map(k => FOLHAS[k].fazer()).filter(F => F.blocos.length && !F.blocos.every(b => !b.rows.length));
  const doc = gerarPdf(L, 'l'); if (!doc) return;
  const FO = ficouDeFora('emp'); if (await baixarArquivo(nomeArq('SEPARACAO_DO_DIA'), doc.output('arraybuffer')) && FO.length) aviso('PDF do dia salvo. Ficou de fora: ' + foraMotivos(FO) + '. Veja na Triagem.', 'bad');   // F-148
});
