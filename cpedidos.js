/* NOX P2 — Controle de Pedidos (pedido × enviado), portado da planilha "CONTROLE DE PEDIDOS — PEDIDO x ENVIADO" (v23.1).
 * Uma linha por turno × loja × produto. Enviar de novo o mesmo turno SUBSTITUI as linhas daquele turno.
 * Envio: botão, ao baixar a memória de cálculo e no Novo dia. As análises são recalculadas na hora. */
'use strict';
const CP_CAB = ['Data do turno', 'Dia da semana', 'Data de entrega', 'Reclamar até', 'Loja', 'N° pré', 'Cód. interno', 'Produto', 'Tipo', 'Fornecedor', 'Unidade', 'Pedido', 'Enviado', 'Diferença', '% atendido', 'Situação', 'Fora do padrão', 'Enviado em'];
const CP_TOL_PESO = 0.10, CP_DIAS = 56, CP_FORA = { alto: 1.5, baixo: 0.5, min: 3, ult: 4 };
const DIAS_SEM = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const r3 = x => Math.round(x * 1000) / 1000;
const txtData = t => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(s_(t)); return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12) : null; };
const dataTxt = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
const somaDias = (t, n) => { const d = txtData(t); d.setDate(d.getDate() + n); return dataTxt(d); };
const ymd = d => Number(d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'));
function situacaoCP(ped, env, tol) { if (env === '' || env === null) return ''; if (!(env > 0)) return 'Não enviado'; if (env < ped - tol) return 'Parcial'; if (env > ped + tol) return 'Acima do pedido'; return 'Atendido'; }
function fornCP(i, l) { const ok = v => { v = s_(v).trim(); return v && v !== '0' ? v.toUpperCase() : ''; }, D = i.calc && i.calc.dois, um = () => ok(i.porLoja && i.porLoja[l] && i.porLoja[l].forn) || ok(i.taraEf && i.taraEf.forn);
  return !D || !(D.b[l] > 0) ? um() : [D.a[l] > 0 ? um() : '', ok(i.f2.forn)].filter(Boolean).join(' + '); }   // dois fornecedores: quem de fato foi para a loja
/** Linhas do turno atual (o "Fora do padrão" é calculado no envio, com o histórico). */
function linhasControleDia() {
  const t = turnoBR(), ent = somaDias(t, 1), rec = somaDias(t, 3), dia = DIAS_SEM[txtData(t).getDay()], agora = new Date().toLocaleString('pt-BR').slice(0, 16).replace(',', ''), out = [];
  const peso = {}; linhasPeso().forEach(g => g.linhas.forEach(x => { const k = g.loja + '|' + x.cod, o = peso[k] = peso[k] || { liq: 0, n: 0, pesados: 0 }; o.n++; if (lotePesado(x)) { o.pesados++; o.liq += x.N; } }));
  itens(true).forEach(i => {
    if (i.tipo !== 'peso' && i.tipo !== 'unidade') return;
    const tipo = i.tipo === 'peso' ? 'Peso' : i.d.atac ? 'Atacado (caixa)' : pesoFixo(i) ? 'Unitário · peso fixo' : 'Unitário';
    Object.keys(i.lojas).forEach(l => {
      let ped = n_(i.lojas[l]), env = '', sit = '', tol = 0, un;
      if (i.tipo === 'peso') { un = 'kg'; if (n_(i.kg) > 0) ped *= n_(i.kg); tol = Math.max(ped * CP_TOL_PESO, n_(i.kgcx)); const p = peso[l + '|' + i.cod]; if (p && p.pesados) env = r3(p.liq); if (!p || p.pesados < p.n) sit = 'Falta pesar'; }
      else { un = unid(i); const cx = caixasUnit(i, l); if (cx === null) sit = 'Sem Un/cx'; else { const D = i.calc.dois; env = qtdFinal(i, l); tol = (D ? Math.max(D.a[l] > 0 ? D.uA : 0, D.b[l] > 0 ? D.uB : 0) : n_(i.uncx)) - 1e-9; } }
      if (!sit) sit = situacaoCP(ped, env, tol);
      out.push([t, dia, ent, rec, l, (i.pres[l] || []).join(' + '), i.cod, i.prod, tipo, fornCP(i, l), un, r3(ped), env, env === '' ? '' : r3(env - ped), env === '' || !(ped > 0) ? '' : Math.round(env / ped * 1000) / 1000, sit, '', agora]);
    });
    Object.keys(i.lojasExcl).forEach(l => {   // loja que o CD decidiu não separar hoje: fica registrada (não conta como ruptura)
      let ped = n_(i.lojasExcl[l]); if (i.tipo === 'peso' && n_(i.kg) > 0) ped *= n_(i.kg);
      out.push([t, dia, ent, rec, l, ((i.presT || {})[l] || []).join(' + '), i.cod, i.prod, tipo, fornCP(i, l), i.tipo === 'peso' ? 'kg' : unid(i), r3(ped), 0, r3(-ped), 0, 'Não separado (decisão)', '', agora]);
    });
  });
  // item forçado "fora da pré" (F-268, aprovado 25/12): linha própria, sem pedido do sistema e sem somar com o produto
  dadosSeparacao().forEach(g => (g.F || []).forEach(x => { const emUn = x.fin !== '' && x.fin != null;
    out.push([t, dia, ent, rec, g.loja, 'sem pré', x.cod, x.prod, CP_FORA_PRE, '', emUn ? 'un' : 'cx', '', r3(n_(emUn ? x.fin : x.cx)), '', '', CP_FORA_PRE, '', agora]); }));
  return out;
}
const CP_FORA_PRE = 'Fora da pré';
/** Produto + unidade: a caixa do atacado, a unidade e o quilo do mesmo código não se somam nem se comparam (F-423, 26/12). */
const cpChave = r => s_(r[6]).replace(/-AT$/, '') + '|' + s_(r[10]) + (s_(r[8]) === 'Atacado (caixa)' ? '|A' : '');
const cpCod = k => { const p = k.split('|'); return p[0] + (p[2] ? ' (atacado)' : ''); };
/** As linhas que estão no Controle nesse dia são deste turno? Cada dia guarda um envio só: basta ver se a maior parte bate em loja, código e pedido.
    O turno reaberto não sabe que já foi enviado: a cópia dele é guardada antes do envio do Novo dia (F-398, 26/12). */
function cpDoTurno(t, novas) {
  const la = (M.cp || []).filter(r => r[0] === t); if (!la.length) return false;
  const k = r => [r[4], r[6], r[11]].join('|'), N = new Set(novas.map(k)); return la.filter(r => N.has(k(r))).length * 2 >= la.length;
}
/** Envia o turno atual: substitui as linhas do mesmo turno e marca os pedidos fora do padrão. */
function cpEnviar() {
  const novas = linhasControleDia(); if (!novas.length) return { msg: 'Nada para enviar (nenhum produto de Peso ou Unitário).', n: 0 };
  const t = novas[0][0], dn = dnum(t), velhas = (M.cp || []).filter(r => s_(r[0]) && r[0] !== t), hist = {};
  velhas.forEach(r => { if (r[8] !== CP_FORA_PRE && dnum(r[0]) < dn) (hist[r[4] + '|' + cpChave(r)] = hist[r[4] + '|' + cpChave(r)] || []).push([dnum(r[0]), n_(r[11])]); });
  if (!(S.cpAntes && S.cpAntes.t === t)) { const la = S.cpEnviado || (S.reaberto === S.turno && cpDoTurno(t, novas)) ? [] : (M.cp || []).filter(r => r[0] === t); if (la.length) S.cpAntes = { t, linhas: la }; else delete S.cpAntes; }   // o que já estava nesse dia, de outro turno
  let nFora = 0;
  novas.forEach(r => { if (r[8] === CP_FORA_PRE) return; const h = (hist[r[4] + '|' + cpChave(r)] || []).sort((a, b) => b[0] - a[0]).slice(0, CP_FORA.ult); if (h.length < CP_FORA.min) return;
    const med = h.reduce((a, x) => a + x[1], 0) / h.length; if (!(med > 0)) return; const q = r[11] / med;
    if (q >= CP_FORA.alto || q <= CP_FORA.baixo) { r[16] = (q >= 1 ? '▲ +' : '▼ ') + Math.round((q - 1) * 100) + '% (média ' + nf(r3(med)) + ' ' + r[10] + ')'; nFora++; } });
  M.cp = velhas.concat(novas).sort((a, b) => dnum(a[0]) - dnum(b[0]) || Number(a[4]) - Number(b[4]) || s_(a[7]).localeCompare(s_(b[7])));
  S.cpEnviado = new Date().toLocaleString('pt-BR'); mudou();
  const sem = novas.filter(r => r[15] === 'Falta pesar' || r[15] === 'Sem Un/cx').length;
  return { msg: 'Turno ' + t + ' enviado ao Controle de Pedidos (' + novas.length + ' linhas' + (sem ? '; ' + sem + ' ainda sem o enviado — falta pesar ou Un/cx' : '') + (nFora ? '; ' + nFora + ' fora do padrão' : '') + ').', n: novas.length };
}
/** Um turno já fechado voltou com lote pesado a mais (o PC estava sem internet): completa as linhas "Falta pesar" daquele dia (F-505, 27/12).
    Devolve quantas mudaram, ou null se o dia ainda não chegou ao Controle deste PC. Não toca em linha que já tinha o enviado. */
function cpCompletar(s) {
  const t = br(s.turno), L = (M.cp || []).filter(r => r[0] === t); if (!L.length) return null; if (!L.some(r => r[15] === 'Falta pesar')) return 0;
  const antes = S; let N = [], n = 0; try { S = JSON.parse(JSON.stringify(s)); _cache = null; N = linhasControleDia(); } finally { S = antes; _cache = null; }
  const k = r => [r[4], r[5], r[6], r[7], r[8]].join('|'), novo = new Map(N.filter(r => r[15] !== 'Falta pesar').map(r => [k(r), r]));
  M.cp = M.cp.map(r => { const x = r[0] === t && r[15] === 'Falta pesar' && novo.get(k(r)); if (!x) return r; n++; return x; }); return n;
}
/** A data do turno foi corrigida: as linhas dele saem do dia antigo, e o que outro turno tinha enviado para lá volta (F-381, 26/12). */
function cpTirarTurno(iso) {
  const t = br(iso), X = S.cpAntes && S.cpAntes.t === t ? S.cpAntes.linhas : []; delete S.cpAntes; S.cpEnviado = '';
  M.cp = (M.cp || []).filter(r => r[0] !== t).concat(X).sort((a, b) => dnum(a[0]) - dnum(b[0]) || Number(a[4]) - Number(b[4]) || s_(a[7]).localeCompare(s_(b[7])));
}
/* Bateria às cegas (25/12): depois de corrigir um peso, o Controle ficava com o número velho e a Divergência vinha
   preenchida errada. Se o turno já foi enviado pelo app e os números mudaram, reenvia ao abrir essas telas. */
function cpAtualizar() {
  if (!S.cpEnviado || !S.recs.length) return false;
  const novas = linhasControleDia(); if (!novas.length) return false;
  const chave = r => [r[4], r[6], r[11], r[12], r[15]].join('|'), t = novas[0][0];
  const eram = (M.cp || []).filter(r => r[0] === t).map(chave).sort().join('\n');
  if (eram === novas.map(chave).sort().join('\n')) return false;
  cpEnviar(); return true;
}
/* ---------- análises ---------- */
function cpAnalises(todas) {
  const lin = todas.filter(r => r[8] !== CP_FORA_PRE).map(r => ({ t: s_(r[0]), dn: dnum(r[0]), dia: s_(r[1]), loja: s_(r[4]), cod: cpChave(r), prod: s_(r[7]), un: s_(r[10]), ped: n_(r[11]), env: r[12] === '' || r[12] == null ? null : n_(r[12]), sit: s_(r[15]), fora: s_(r[16]) }));
  if (!lin.length) return null;
  const ult = lin.reduce((a, x) => x.dn > a.dn ? x : a, lin[0]).t, dUlt = txtData(ult), lim = new Date(dUlt.getTime() - (CP_DIAS - 1) * 86400000), limN = ymd(lim), jan = lin.filter(x => x.dn >= limN);
  const periodo = 'Período: ' + dataTxt(lim) + ' a ' + ult + ' (últimas ' + (CP_DIAS / 7) + ' semanas).';
  const falta = x => x.sit === 'Parcial' || x.sit === 'Não enviado', kg = x => x.un === 'kg';
  const sabe = x => x.sit !== 'Falta pesar' && x.sit !== 'Sem Un/cx' && x.sit !== 'Não separado (decisão)';   // F-195: o que não se sabe, ou foi decidido não separar, fica fora do %
  const nomeP = {}; lin.forEach(x => { nomeP[x.cod] = x.prod; });
  const numLoja = (a, b) => Number(a) - Number(b) || (a < b ? -1 : a > b ? 1 : 0), pct = (a, b) => b > 0 ? Math.round(a / b * 1000) / 1000 : '';
  const R = {};
  // 1) Ranking de lojas
  const L = {}; jan.forEach(x => { const o = L[x.loja] = L[x.loja] || { t: {}, pk: 0, ek: 0, pu: 0, eu: 0, n: 0, f: 0, sk: 0, se: 0, tk: 0, te: 0 }; o.t[x.t] = 1; o.n++; if (falta(x)) o.f++; if (kg(x)) { o.pk += x.ped; o.ek += x.env || 0; } else { o.pu += x.ped; o.eu += x.env || 0; } if (sabe(x)) { if (kg(x)) { o.sk += x.ped; o.se += x.env || 0; } else { o.tk += x.ped; o.te += Math.min(x.env || 0, x.ped); } } });   // un/cx: a sobra de um produto não cobre a falta de outro (F-414, 26/12)
  const rk = Object.keys(L).map(l => { const o = L[l]; return [l, Object.keys(o.t).length, r3(o.pk), r3(o.ek), pct(o.se, o.sk), o.pu, o.eu, pct(o.te, o.tk), o.n, o.f, pct(o.f, o.n)]; }).sort((a, b) => b[2] - a[2] || b[5] - a[5]);
  rk.forEach((r, k) => r.unshift(k + 1));
  R.rank = { titulo: 'Ranking de lojas — quem mais pede', nota: periodo + ' Ordem: kg pedido; depois unidades e caixas. O que ainda falta pesar fica fora do %. No % de un/cx cada linha conta no máximo o que foi pedido.', blocos: [{ cab: ['Posição', 'Loja', 'Turnos com pedido', 'Pedido (kg)', 'Enviado (kg)', '% kg', 'Pedido (un/cx)', 'Enviado (un/cx)', '% un/cx', 'Linhas', 'Linhas com falta', '% com falta'], linhas: rk, fmt: { 3: 'n0', 4: 'n0', 5: 'p', 6: 'n0', 7: 'n0', 8: 'p', 11: 'p' } }] };
  // 2) Dia da semana
  const turnosDia = {}; jan.forEach(x => { (turnosDia[x.dia] = turnosDia[x.dia] || {})[x.t] = 1; });
  const diasP = DIAS_SEM.filter(d => turnosDia[d]), nT = {}; diasP.forEach(d => { nT[d] = Object.keys(turnosDia[d]).length; });
  const media = (chave, filtro) => { const m = {}; jan.forEach(x => { if (!filtro(x)) return; const k = chave(x), o = m[k] = m[k] || {}; o[x.dia] = (o[x.dia] || 0) + x.ped; });
    return Object.keys(m).map(k => { let tot = 0; const l = diasP.map(d => { const v = m[k][d] ? r3(m[k][d] / nT[d]) : 0; tot += v; return v; }); return { k, l, tot }; }); };
  const cabD = diasP.map(d => d + ' (' + nT[d] + ' turno' + (nT[d] > 1 ? 's' : '') + ')'), fD = {}, fD2 = {}; diasP.forEach((d, k) => { fD[k + 1] = 'n1'; fD2[k + 3] = 'n1'; });
  const unOf = {}; lin.forEach(x => { unOf[x.cod] = x.un; });
  R.dia = { titulo: 'Média pedida por dia da semana', nota: periodo + ' Média = total pedido naquele dia da semana ÷ nº de turnos daquele dia.', blocos: [
    { titulo: 'Por loja — kg (Peso)', cab: ['Loja'].concat(cabD), linhas: media(x => x.loja, kg).sort((a, b) => numLoja(a.k, b.k)).map(o => [o.k].concat(o.l)), fmt: fD },
    { titulo: 'Por loja — unidades e caixas', cab: ['Loja'].concat(cabD), linhas: media(x => x.loja, x => !kg(x)).sort((a, b) => numLoja(a.k, b.k)).map(o => [o.k].concat(o.l)), fmt: fD },
    { titulo: 'Por produto (todas as lojas)', cab: ['Cód.', 'Produto', 'Unid.'].concat(cabD), linhas: media(x => x.cod, () => true).sort((a, b) => (unOf[a.k] === 'kg' ? 0 : 1) - (unOf[b.k] === 'kg' ? 0 : 1) || b.tot - a.tot).map(o => [cpCod(o.k), nomeP[o.k], unOf[o.k]].concat(o.l)), fmt: fD2 }] };
  // 3) Atendimento
  const P = {}; jan.forEach(x => { const o = P[x.cod] = P[x.cod] || { un: x.un, n: 0, ped: 0, env: 0, f: 0, lf: {}, sp: 0, se: 0 }; o.n++; o.ped += x.ped; o.env += x.env || 0; if (sabe(x)) { o.sp += x.ped; o.se += kg(x) ? x.env || 0 : Math.min(x.env || 0, x.ped); } if (falta(x)) { o.f++; o.lf[x.loja] = (o.lf[x.loja] || 0) + 1; } });
  R.at = { titulo: '% atendido e ruptura por produto', nota: periodo + ' Ruptura = linha "Parcial" ou "Não enviado". O que ainda falta pesar fica fora do %. Em un/cx cada loja conta no máximo o que pediu: a sobra de uma não cobre a falta de outra. Primeiro os produtos com mais rupturas.', blocos: [{ cab: ['Cód.', 'Produto', 'Unid.', 'Vezes pedido (loja × turno)', 'Pedido', 'Enviado', '% atendido', 'Rupturas', 'Lojas com mais ruptura'],
    linhas: Object.keys(P).map(c => { const o = P[c], top = Object.keys(o.lf).sort((a, b) => o.lf[b] - o.lf[a] || numLoja(a, b)).slice(0, 3).map(l => 'loja ' + l + ' (' + o.lf[l] + 'x)').join(', '); return [cpCod(c), nomeP[c], o.un, o.n, r3(o.ped), r3(o.env), pct(o.se, o.sp), o.f, top]; })
      .sort((a, b) => b[7] - a[7] || (a[6] === '' ? 9 : a[6]) - (b[6] === '' ? 9 : b[6])), fmt: { 4: 'n1', 5: 'n1', 6: 'p' } }] };
  // 4) Fora do padrão
  const turnos = [...new Set(lin.map(x => x.dn))].sort((a, b) => b - a), ult5 = turnos.slice(0, 5);
  R.fora = { titulo: 'Pedidos fora do padrão', nota: 'Últimos 5 turnos. Fora do padrão = pedido ≥ 150% ou ≤ 50% da média das últimas 4 vezes da mesma loja e produto (precisa de pelo menos 3 vezes antes).', blocos: [{ cab: ['Turno', 'Loja', 'Cód.', 'Produto', 'Unid.', 'Pedido', 'Comparação'],
    linhas: lin.filter(x => x.fora && ult5.indexOf(x.dn) >= 0).sort((a, b) => b.dn - a.dn || numLoja(a.loja, b.loja)).map(x => [x.t, x.loja, cpCod(x.cod), x.prod, x.un, x.ped, x.fora]), fmt: { 5: 'n3' } }] };
  // 5) Previsão
  const prox = new Date(dUlt.getTime()); do { prox.setDate(prox.getDate() + 1); } while (prox.getDay() === 0 || prox.getDay() === 6);
  const proxT = dataTxt(prox), proxDia = DIAS_SEM[prox.getDay()], mesmos = [...new Set(lin.filter(x => x.dia === proxDia).map(x => x.dn))].sort((a, b) => b - a).slice(0, 4), nm = mesmos.length, pv = {}, pp = {};
  lin.forEach(x => { if (mesmos.indexOf(x.dn) < 0) return; const k = x.loja + '|' + x.cod, o = pv[k] = pv[k] || { loja: x.loja, cod: x.cod, un: x.un, s: 0, v: {} }; o.s += x.ped; o.v[x.dn] = 1; const q = pp[x.cod] = pp[x.cod] || { un: x.un, s: 0, lj: {} }; q.s += x.ped; q.lj[x.loja] = 1; });
  const base = mesmos.map(d => { const s = String(d); return s.substr(6, 2) + '/' + s.substr(4, 2); }).join(', ');
  R.prev = { titulo: 'Previsão — próximo turno ' + proxT + ' (' + proxDia + ')', nota: nm ? 'Média dos últimos ' + nm + ' turno(s) de ' + proxDia + ' (' + base + '). Loja que não pediu num desses turnos conta como 0. Estimativa para planejar, não é pedido.' : 'Ainda não há turnos de ' + proxDia + ' no histórico.', blocos: [
    { titulo: 'Total por produto (todas as lojas)', cab: ['Cód.', 'Produto', 'Unid.', 'Previsão', 'Lojas que pediram'], linhas: nm ? Object.keys(pp).map(c => [cpCod(c), nomeP[c], pp[c].un, r3(pp[c].s / nm), Object.keys(pp[c].lj).length]).sort((a, b) => a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : b[3] - a[3]) : [], fmt: { 3: 'n1' } },
    { titulo: 'Por loja (loja × produto pedido em pelo menos 2 desses turnos)', cab: ['Loja', 'Cód.', 'Produto', 'Unid.', 'Previsão', 'Pediu em'], linhas: nm ? Object.keys(pv).filter(k => Object.keys(pv[k].v).length >= Math.min(2, nm)).map(k => { const o = pv[k]; return [o.loja, cpCod(o.cod), nomeP[o.cod], o.un, r3(o.s / nm), Object.keys(o.v).length + ' de ' + nm]; }).sort((a, b) => numLoja(a[0], b[0]) || (a[2] < b[2] ? -1 : 1)) : [], fmt: { 4: 'n1' } }] };
  // 6) Curva ABC
  const abc = f => { const m = {}; jan.forEach(x => { if (f(x)) m[x.cod] = (m[x.cod] || 0) + x.ped; }); const l = Object.keys(m).sort((a, b) => m[b] - m[a]), tot = l.reduce((a, c) => a + m[c], 0); let ac = 0;
    return l.map((c, k) => { ac += m[c]; const pa = tot > 0 ? ac / tot : 0, ant = tot > 0 ? (ac - m[c]) / tot : 0; return [k + 1, cpCod(c), nomeP[c], r3(m[c]), pct(m[c], tot), Math.round(pa * 1000) / 1000, ant < 0.8 ? 'A' : ant < 0.95 ? 'B' : 'C']; }); };
  const fA = { 3: 'n1', 4: 'p', 5: 'p' };
  R.abc = { titulo: 'Curva ABC — produtos que concentram o volume', nota: periodo + ' A = produtos que somam os primeiros 80% do volume; B = até 95%; C = o resto.', blocos: [
    { titulo: 'Peso (kg)', cab: ['Posição', 'Cód.', 'Produto', 'Pedido (kg)', '% do total', '% acumulado', 'Classe'], linhas: abc(kg), fmt: fA },
    { titulo: 'Unitário e atacado (un/cx)', cab: ['Posição', 'Cód.', 'Produto', 'Pedido', '% do total', '% acumulado', 'Classe'], linhas: abc(x => !kg(x)), fmt: fA }] };
  // 7) Tendência
  const seg = t => { const d = txtData(t); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); }, sU = seg(ult), sems = [];
  for (let k = 7; k >= 0; k--) { const s = String(sU), d0 = new Date(Number(s.substr(0, 4)), Number(s.substr(4, 2)) - 1, Number(s.substr(6, 2)), 12); d0.setDate(d0.getDate() - 7 * k); sems.push(ymd(d0)); }
  const T = {}; lin.forEach(x => { const i = sems.indexOf(seg(x.t)); if (i < 0) return; const o = T[x.cod] = T[x.cod] || { un: x.un, v: [0, 0, 0, 0, 0, 0, 0, 0] }; o.v[i] += x.ped; });
  const fT = {}; for (let j = 3; j <= 12; j++) fT[j] = 'n1'; fT[13] = 'p';
  R.tend = { titulo: 'Tendência — total pedido por semana', nota: 'Semanas começando na segunda-feira. Variação = últimas 4 semanas × 4 semanas anteriores (acima de 10% = subindo; abaixo de −10% = caindo). A semana atual pode estar incompleta.', blocos: [{ cab: ['Cód.', 'Produto', 'Unid.'].concat(sems.map(s => { s = String(s); return 'Sem. ' + s.substr(6, 2) + '/' + s.substr(4, 2); })).concat(['Últimas 4 sem.', '4 sem. anteriores', 'Variação', 'Tendência']),
    linhas: Object.keys(T).map(c => { const v = T[c].v.map(r3), a = v[0] + v[1] + v[2] + v[3], b = v[4] + v[5] + v[6] + v[7], vr = a > 0 ? Math.round((b - a) / a * 1000) / 1000 : ''; return [cpCod(c), nomeP[c], T[c].un].concat(v).concat([r3(b), r3(a), vr, vr === '' ? (b > 0 ? '▲ novo' : '') : vr > 0.1 ? '▲ subindo' : vr < -0.1 ? '▼ caindo' : '= estável']); })
      .sort((a, b) => a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : b[11] - a[11]), fmt: fT }] };
  return { R, ult, periodo, jan };
}
/* ---------- tela ---------- */
const CP_ABAS = [['dados', 'Pedido × Enviado'], ['rank', 'Ranking de lojas'], ['dia', 'Dia da semana'], ['at', 'Atendimento'], ['fora', 'Fora do padrão'], ['prev', 'Previsão'], ['cx', 'Caixas por loja'], ['abc', 'Curva ABC'], ['tend', 'Tendência']];
let cpAba = 'dados', cpTurno = '', cpLoja = '*', cpSit = '*', cpBusca = '';
function fmtCel(v, f) { if (v === '' || v == null) return ''; if (typeof v !== 'number') return esc(v); return f === 'p' ? nf(v * 100, 1) + '%' : f === 'n0' ? nf(v, 0) : f === 'n1' ? nf(v, 1) : nf(v, 3); }
function tabelaCP(b) { return (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + '<div class="tw" style="max-height:560px"><table class="lt"><thead><tr>' + b.cab.map((c, k) => '<th' + (b.fmt && b.fmt[k] ? ' class="n"' : '') + '>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
  (b.linhas.length ? b.linhas.map(l => '<tr>' + l.map((v, k) => '<td' + (b.fmt && b.fmt[k] ? ' class="n"' : (k === 1 || k === 2) && String(v).length > 22 ? ' class="w"' : '') + '>' + fmtCel(v, b.fmt && b.fmt[k]) + '</td>').join('') + '</tr>').join('') : '<tr><td colspan="' + b.cab.length + '" class="hint">(sem dados no período)</td></tr>') + '</tbody></table></div>'; }
/* ---------- Caixas por loja × dia da semana (14/12) ----------
   Do Histórico de dias (M.hist: caixas a descer de cada produto por loja, guardadas no Novo dia), últimas 8 semanas.
   Média = caixas da loja naquele dia da semana ÷ nº de turnos daquele dia (loja que não pediu conta como 0). */
function prevCaixas() {
  const dt = t => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(s_(t)); return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12) : null; };
  const H = (M.hist || []).map(h => ({ h, d: dt(h.turno) })).filter(x => x.d && x.h.ped), ult = H.reduce((a, x) => Math.max(a, x.d.getTime()), 0);
  const nT = [0, 0, 0, 0, 0, 0, 0], soma = {}, vistos = {};
  H.filter(x => ult - x.d.getTime() <= 56 * 864e5).forEach(x => { const k = x.d.toDateString(); if (vistos[k]) return; vistos[k] = 1; const w = x.d.getDay(); nT[w]++;
    Object.values(x.h.ped).forEach(p => Object.keys(p.porLoja || {}).forEach(l => { const v = Number(p.porLoja[l]); if (!(v > 0)) return; const o = soma[l] = soma[l] || [0, 0, 0, 0, 0, 0, 0]; o[w] += v; })); });
  const lojas = Object.keys(soma).sort((a, b) => Number(a) - Number(b));
  return { nT, lojas, media: l => soma[l].map((v, w) => nT[w] ? Math.round(v / nT[w]) : null), dias: [1, 2, 3, 4, 5, 6, 0].filter(w => nT[w]) };
}
function prevCaixasHtml() {
  const P = prevCaixas(); if (!P.lojas.length) return '<p class="hint">Ainda não há dias no Histórico com as caixas por loja. Elas entram a cada Novo dia.</p>';
  const hoje = (() => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(S.turno || ''); return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).getDay() : -1; })();
  let tot = P.dias.map(() => 0);
  const lin = P.lojas.map(l => { const m = P.media(l); return '<tr><td><b>Loja ' + esc(l) + '</b></td>' + P.dias.map((w, k) => { tot[k] += m[w] || 0; return '<td class="n' + (w === hoje ? ' prvHj' : '') + '">' + (m[w] == null ? '—' : nf(m[w])) + '</td>'; }).join('') + '</tr>'; }).join('');
  return '<div class="tw"><table class="lt"><thead><tr><th>Loja</th>' + P.dias.map(w => '<th class="n' + (w === hoje ? ' prvHj' : '') + '">' + DIAS_SEM[w] + '<br><small class="hint">' + P.nT[w] + ' turno(s)</small></th>').join('') + '</tr></thead><tbody>' + lin +
    '<tr class="tot"><td>Total</td>' + tot.map((v, k) => '<td class="n">' + nf(v) + '</td>').join('') + '</tr></tbody></table></div><p class="hint">Média de caixas a descer por loja em cada dia da semana do turno (últimas 8 semanas do Histórico de dias). Em destaque: o dia do turno atual. Estimativa para planejar, não é pedido.</p>';
}
/** Cartão do Painel: previsão de caixas para o dia da semana deste turno × o que veio hoje. */
function prevCaixasPainel() {
  const P = prevCaixas(), m = /^(\d{4})-(\d{2})-(\d{2})/.exec(S.turno || ''); if (!P.lojas.length || !m) return '';
  const w = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12).getDay(); if (!P.nT[w]) return '';
  const hoje = {}; try { itens().forEach(i => Object.keys((i.calc && i.calc.porLoja) || {}).forEach(l => { const v = Number(i.calc.porLoja[l]); if (v > 0) hoje[l] = (hoje[l] || 0) + v; })); } catch (e) {}
  const L = P.lojas.map(l => ({ l, p: P.media(l)[w] || 0, h: hoje[l] || 0 })).filter(x => x.p || x.h), tp = L.reduce((a, x) => a + x.p, 0), th = L.reduce((a, x) => a + x.h, 0);
  return '<details class="card pendS"><summary><b>Previsão de caixas — ' + DIAS_SEM[w] + '</b> <span class="st">~' + nf(tp) + ' cx previstas' + (S.recs.length ? ' · hoje ' + nf(th) + ' cx' : '') + '</span></summary><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Loja</th><th class="n">Previsto (média de ' + DIAS_SEM[w].toLowerCase() + ')</th>' + (S.recs.length ? '<th class="n">Hoje</th><th class="n">Dif.</th>' : '') + '</tr></thead><tbody>' +
    L.map(x => { const d = x.h - x.p, fora = S.recs.length && x.p > 0 && Math.abs(d) > x.p * 0.3; return '<tr' + (fora ? ' class="neg"' : '') + '><td>Loja ' + esc(x.l) + '</td><td class="n">' + nf(x.p) + '</td>' + (S.recs.length ? '<td class="n">' + nf(x.h) + '</td><td class="n">' + (d > 0 ? '+' : '') + nf(d) + '</td>' : '') + '</tr>'; }).join('') +
    '</tbody></table></div><p class="hint" style="padding:0 12px 10px">Média dos últimos ' + P.nT[w] + ' turno(s) de ' + DIAS_SEM[w].toLowerCase() + '. Em vermelho: loja com mais de 30% de diferença. Tabela completa em Controle de pedidos → Caixas por loja.</p></details>';
}
TELAS.cpedidos = function () {
  cpAtualizar();
  const D = M.cp || [], A = D.length ? cpAnalises(D) : null, turnos = [...new Set(D.map(r => r[0]))].sort((a, b) => dnum(b) - dnum(a));
  let h = topo('Controle de pedidos', 'Pedido × enviado por loja e produto, guardado turno a turno. ' + (S.cpEnviado ? 'Último envio deste dia: ' + esc(S.cpEnviado) + '.' : 'O dia é enviado ao baixar a memória de cálculo, no Novo dia ou pelo botão.'),
    '<div class="bar" style="margin:0"><button class="bt pri" id="cpEnviar"' + (S.recs.length ? '' : ' disabled') + '>Enviar o dia de hoje (' + turnoBR() + ')</button><label class="bt" for="cpXl">Trazer histórico da planilha (.xlsx)</label><input type="file" id="cpXl" accept=".xlsx" hidden><button class="bt" id="cpBaixar"' + (D.length ? '' : ' disabled') + '>Baixar planilha (.xlsx)</button></div>');
  if (!D.length) { $('v-cpedidos').innerHTML = h + semDados('Ainda não há turnos no controle. Envie o dia de hoje ou traga o histórico da planilha "CONTROLE DE PEDIDOS — PEDIDO x ENVIADO" (Arquivo → Fazer download → .xlsx).'); return; }
  const jan = A.jan, at = jan.filter(x => x.sit && x.sit !== 'Falta pesar' && x.sit !== 'Sem Un/cx' && x.sit !== 'Não separado (decisão)'), rup = jan.filter(x => x.sit === 'Parcial' || x.sit === 'Não enviado').length;
  h += kpis([[turnos.length, 'turnos guardados'], [nf(D.length, 0), 'linhas'], [A.ult, 'último turno'], [at.length ? nf(at.filter(x => x.sit === 'Atendido' || x.sit === 'Acima do pedido').length / at.length * 100, 1) + '%' : '—', 'linhas atendidas (8 sem.)'], [rup, 'rupturas (8 sem.)', rup > 0], [A.R.fora.blocos[0].linhas.length, 'fora do padrão (5 turnos)', A.R.fora.blocos[0].linhas.length > 0]]);
  h += '<div class="tabs">' + CP_ABAS.map(a => '<button data-cpa="' + a[0] + '" class="' + (cpAba === a[0] ? 'on' : '') + '">' + a[1] + '</button>').join('') + '</div>';
  if (cpAba === 'dados') {
    if (!cpTurno || turnos.indexOf(cpTurno) < 0) cpTurno = turnos[0];
    const L = D.filter(r => (cpTurno === '*' || r[0] === cpTurno) && (cpLoja === '*' || r[4] === cpLoja) && (cpSit === '*' || r[15] === cpSit) && (!cpBusca || semAcento(cpBusca).split(/\s+/).every(p => semAcento(r[6] + ' ' + r[7]).includes(p))));
    const lojas = [...new Set(D.map(r => r[4]))].sort((a, b) => Number(a) - Number(b)), sits = [...new Set(D.map(r => r[15]).filter(Boolean))].sort();
    h += '<div class="flds" style="margin-bottom:10px"><label class="f">Turno<select class="in" id="cpT" style="min-width:150px"><option value="*">Todos</option>' + turnos.map(t => '<option' + (t === cpTurno ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>' +
      '<label class="f">Loja<select class="in" id="cpL"><option value="*">Todas</option>' + lojas.map(l => '<option value="' + esc(l) + '"' + (l === cpLoja ? ' selected' : '') + '>Loja ' + esc(l) + '</option>').join('') + '</select></label>' +
      '<label class="f">Situação<select class="in" id="cpS"><option value="*">Todas</option>' + sits.map(s => '<option' + (s === cpSit ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></label>' +
      '<label class="f">Buscar<input class="in w" id="cpB" type="search" value="' + esc(cpBusca) + '" placeholder="produto ou código"></label><span class="hint">' + nf(L.length, 0) + ' linhas' + (L.length > 800 ? ' (mostrando 800)' : '') + '</span></div>';
    const cor = s => s === 'Atendido' ? 'ok' : s === 'Parcial' || s === 'Não enviado' ? 'bd' : '';
    h += '<div class="tw" style="max-height:620px"><table class="lt"><thead><tr><th>Turno</th><th>Loja</th><th>Nº pré</th><th>Cód.</th><th>Produto</th><th>Tipo</th><th>Fornecedor</th><th class="n">Pedido</th><th class="n">Enviado</th><th class="n">Diferença</th><th class="n">% atendido</th><th>Situação</th><th>Fora do padrão</th></tr></thead><tbody>' +
      L.slice(0, 800).map(r => '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[4]) + '</td><td>' + esc(r[5]) + '</td><td>' + esc(codTela(r[6])) + '</td><td class="w">' + esc(r[7]) + '</td><td>' + esc(r[8]) + '</td><td>' + esc(r[9]) + '</td><td class="n">' + fmtCel(n_(r[11]), 'n3') + ' ' + esc(r[10]) + '</td><td class="n">' + (r[12] === '' ? '' : fmtCel(n_(r[12]), 'n3')) + '</td><td class="n">' + (r[13] === '' ? '' : fmtCel(n_(r[13]), 'n3')) + '</td><td class="n">' + (r[14] === '' ? '' : fmtCel(n_(r[14]), 'p')) + '</td><td class="' + cor(r[15]) + '">' + esc(r[15]) + '</td><td>' + esc(r[16]) + '</td></tr>').join('') + '</tbody></table></div>';
  } else if (cpAba === 'cx') { h += '<h2 style="margin-top:6px">Caixas por loja × dia da semana</h2>' + prevCaixasHtml();
  } else { const x = A.R[cpAba]; h += '<h2 style="margin-top:6px">' + esc(x.titulo) + '</h2><p class="hint">' + esc(x.nota) + '</p>' + x.blocos.map(tabelaCP).join(''); }
  $('v-cpedidos').innerHTML = h;
};
$('v-cpedidos').addEventListener('click', async e => {
  const t = e.target, a = t.closest('[data-cpa]'); if (a) { cpAba = a.dataset.cpa; desenhar(); return; }
  if (t.id === 'cpEnviar') { const r = cpEnviar(); if (r.n) cpTurno = linhasControleDia()[0][0]; desenhar(); aviso(r.msg, r.n ? '' : 'bad'); return; }
  if (t.id === 'cpBaixar') { if (!window.XLSX) { aviso(semLib('o gerador de planilha'), 'bad'); return; }
    await baixarArquivo('CONTROLE_DE_PEDIDOS_' + stamp() + '.xlsx', planilhaCp()); }
});
/** Planilha do Controle de pedidos (.xlsx): Pedido x Enviado + as abas de análise. Também vai para o Google Drive. */
function planilhaCp() {
  const wb = XLSX.utils.book_new(), A = cpAnalises(M.cp || []);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([CP_CAB].concat((M.cp || []).map(r => ehAtac(r[6]) ? r.map((v, k) => k === 6 ? codTela(v) : v) : r))), 'Pedido x Enviado');
  CP_ABAS.slice(1).forEach(ab => { const x = A && A.R[ab[0]]; if (!x) return; const v = [[x.titulo], [x.nota], []]; x.blocos.forEach(b => { if (b.titulo) v.push([b.titulo]); v.push(b.cab); b.linhas.forEach(l => v.push(l)); v.push([]); }); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(v), ab[1].slice(0, 31)); });
  // aba "Caixas por loja" (não vem de cpAnalises: é a média do Histórico de dias)
  const P = prevCaixas(); if (P.lojas.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Caixas por loja — média por dia da semana (últimas 8 semanas do Histórico de dias)'], [], ['Loja'].concat(P.dias.map(w => DIAS_SEM[w] + ' (' + P.nT[w] + ' turnos)'))].concat(P.lojas.map(l => { const m = P.media(l); return ['Loja ' + l].concat(P.dias.map(w => m[w] == null ? '' : m[w])); }))), 'Caixas por loja');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}
$('v-cpedidos').addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'cpT') cpTurno = t.value; else if (t.id === 'cpL') cpLoja = t.value; else if (t.id === 'cpS') cpSit = t.value;
  else if (t.id === 'cpXl' && t.files[0]) { try { const wb = XLSX.read(await lendo(t.files[0].arrayBuffer()), { type: 'array' }), nome = wb.SheetNames.find(n => normForn(n) === normForn('Pedido x Enviado'));
      if (!nome) throw new Error('não achei a aba "Pedido x Enviado"');
      const dt = v => typeof v === 'number' ? (() => { const d = XLSX.SSF.parse_date_code(v); return String(d.d).padStart(2, '0') + '/' + String(d.m).padStart(2, '0') + '/' + d.y; })() : s_(v);
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, raw: true, defval: '' }).slice(1).filter(r => dnum(dt(r[0]))).map(r => { const x = r.slice(0, 18); while (x.length < 18) x.push(''); x[0] = dt(x[0]); x[2] = dt(x[2]); x[3] = dt(x[3]); [4, 5, 6].forEach(k => { x[k] = s_(x[k]); }); x[6] = x[6].replace(/ \(atacado\)$/, '-AT');
        // F-193 (25/12): número escrito como texto na planilha ("1.068,5") não pode virar 0
        [11, 12, 13, 14].forEach(k => { if (typeof x[k] !== 'string' || !x[k].trim()) return; let v = x[k].trim().replace(/\s|%/g, ''); v = /,/.test(v) ? v.replace(/\./g, '').replace(',', '.') : /^-?\d{1,3}(\.\d{3})+$/.test(v) ? v.replace(/\./g, '') : v; if (v !== '' && !isNaN(Number(v))) x[k] = Number(v); }); return x; });
      const turnosNovos = new Set(rows.map(r => r[0])), mant = (M.cp || []).filter(r => !turnosNovos.has(r[0]));
      const gravar = () => { S.cpEnviado = ''; M.cp = mant.concat(rows).sort((a, b) => dnum(a[0]) - dnum(b[0]) || Number(a[4]) - Number(b[4]) || s_(a[7]).localeCompare(s_(b[7]))); mudou(); aviso(rows.length + ' linhas de ' + turnosNovos.size + ' turnos trazidas da planilha.'); desenhar(); };
      // F-192 (25/12): turno que já está no controle só é trocado depois de confirmar
      const antes = (M.cp || []).filter(r => turnosNovos.has(r[0])), dos = [...new Set(antes.map(r => r[0]))];
      if (!dos.length) gravar(); else janela('Trocar turno(s) já guardado(s)?', '<p>A planilha substitui estes turnos:</p><p>' + dos.slice(0, 12).map(d => '<b>' + esc(d) + '</b>: ' + antes.filter(r => r[0] === d).length + ' linha(s) guardada(s), a planilha traz ' + rows.filter(r => r[0] === d).length).join('<br>') + (dos.length > 12 ? '<br>e mais ' + (dos.length - 12) + ' turno(s).' : '') + '</p>', [['Trocar', 'dng', gravar], ['Cancelar', '', null]], 1);
    } catch (err) { aviso('Não consegui ler a planilha: ' + err.message, 'bad'); } t.value = ''; }
  else return;
  desenhar();
});
$('v-cpedidos').addEventListener('input', e => { if (e.target.id !== 'cpB') return; cpBusca = e.target.value; const p = e.target.selectionStart; desenhar(); const b = $('cpB'); b.focus(); try { b.setSelectionRange(p, p); } catch (x) {} });
