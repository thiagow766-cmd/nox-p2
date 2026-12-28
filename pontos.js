/* NOX P2 — pontos de pallets e da conferência (decisões do dono, 06/12/2026).
   Pallets da loja = contagem real (Contagem de paletes); se a loja não foi contada, o calculado pela amarração do turno.
   GANHA (1 ponto = 1 pallet):
     - quem separou a loja: os pallets da loja divididos pela equipe (Separador, Atacado e Pesos daquela loja);
     - quem desceu (Empilhador, por produto): caixas a descer ÷ caixas por pallet (amarração × camadas), divididos entre quem desceu —
       o pallet incompleto conta só a fração (ex.: 2 cx de um pallet de 60 = 0,03), não um pallet inteiro (correção de 07/12);
       RESSUPRIMENTO (botão + no Empilhador): "CARLOS desceu mais 5 pallets" — os 5 vão para quem ressupriu e saem
       da conta de quem começou a descer (que fica com o resto, nunca menos que zero);
     - rebater o frigorífico, contar o frigorífico e o pallet de transferência, puxar pallets de peso: 0,2 por pallet
       (Contagem de paletes, quadro "Frigorífico, transferência e peso" — decisão do dono, 07/12; antes era 0,5);
     - conferente da saída (Conf. total): os pallets da loja; conferente do peso (Conf. peso): os lotes pesados.
   PERDE (só o conferente do dia, automático — Conf. total, ou Conf. peso se a divergência é de peso):
     - divergência aceita ("Aceita — erro do CD", antes "procedente"): −3 (de peso DENTRO da tolerância de 5 kg: não tira ponto); no peso, mais −1 a cada 5 kg além da tolerância;
     - divergência aberta há mais de 48 h: −1 (some quando ela é recusada);
     - peso autorizado fora da média na Pesagem: NÃO tira ponto (decisão do dono, 11/12; antes −0,5 por lote);
     - quem separou o item da divergência aceita: −1.
   SEQUÊNCIA LIMPA: +2 a cada 10 turnos seguidos conferindo sem divergência aceita.
   ÍNDICE DE ACERTO do conferente = lojas conferidas sem divergência aceita ÷ lojas conferidas. Só o administrador vê. */
'use strict';
const PTS = { pal: 1, fech: 0.2, aceita: 3, kgPasso: 5, aberta: 1, aut: 0, sep: 1, seqDias: 10, seqBonus: 2, metaEq: 1, constBonus: 3, constMin: 80, constDias: 10, funcao: 1,
  // peso de cada função (16/12, pedido do dono: “cada um tem seu peso”): pontos por pallet e desconto da divergência aceita
  palSep: 1, palPux: 1, palCUni: 1, palCTot: 1, aceitaUni: 3, aceitaPeso: 3, aceitaTot: 3, ajPal: 1, ajOrg: 1 };
/** Valor de uma regra por função (se a chave nova não existir, usa a antiga). */
const ptsF = (k, velho) => PTS[k] !== undefined ? PTS[k] : PTS[velho] !== undefined ? PTS[velho] : 1;   // funcao 1 = regras por função de 15/12 (FIFO, conf. unidades, divisão pelos itens); 0 = como era até 14/12
/* Meta da equipe e constância (14/12): valem só a partir deste dia (não mexem nos pontos dos dias anteriores).
   Meta da equipe: turno fechado sem divergência aceita (erro do CD, fora da tolerância) → todos que trabalharam nele ganham PTS.metaEq.
   Constância: no fim de cada mês, quem trabalhou pelo menos PTS.constDias dias com pontos parecidos todo dia
   (constância = 100 × (1 − desvio ÷ média dos pontos do dia) ≥ PTS.constMin %) ganha PTS.constBonus. */
const META_INICIO = '2026-12-15';
/* ---------- o que fica guardado por dia (o turno some no Novo dia) ---------- */
/** Pallets por loja pelo cálculo da amarração: Σ caixas da loja ÷ caixas por pallet de cada produto, arredondado para cima. */
function palCalcLojas() {
  const out = {};
  itensCaixa().forEach(i => { if (i.tipo !== 'unidade' && i.tipo !== 'peso') return; const c = i.calc; if (!c || !c.P || !c.porLoja) return;
    Object.keys(c.porLoja).forEach(l => { const cx = n_(c.porLoja[l]); if (cx > 0) out[l] = (out[l] || 0) + cx / c.P; }); });
  Object.keys(out).forEach(l => { out[l] = Math.ceil(out[l] - 1e-9); });
  return out;
}
/** Ressuprimento de um produto: [{ n: nome, p: pallets }] (só as linhas com nome e pallets). */
const desceuMais = cod => (((S.desceuMais || {})[cod]) || []).filter(x => normE(x.n) && n_(x.p) > 0);
/** Divisão dos pallets descidos de um produto: quem ressupriu fica com o que declarou; quem desceu divide o resto. */
function divisaoDesceu(i) {
  const c = i.calc || {}, q = nomesSep((S.desceu || {})[i.cod]), X = desceuMais(i.cod), out = {};
  const tot = c.P && c.cx > 0 ? c.cx / c.P : 0, extra = X.reduce((a, x) => a + n_(x.p), 0), base = Math.max(0, tot - extra);
  q.forEach(nm => { out[nm] = (out[nm] || 0) + base / q.length; });
  X.forEach(x => { const nm = normE(x.n); out[nm] = (out[nm] || 0) + n_(x.p); });
  return { tot, extra, base, por: out };
}
/** Pallets descidos por pessoa (Empilhador → "Quem desceu" e ressuprimento). */
function puxTurno() {
  const out = {};
  // fração do pallet: 1 ou 2 caixas não valem um pallet inteiro; ressuprimento vai para quem ressupriu
  itensCaixa().forEach(i => { const D = divisaoDesceu(i).por; Object.keys(D).forEach(nm => { if (D[nm] > 0) out[nm] = Math.round(((out[nm] || 0) + D[nm]) * 100) / 100; }); });
  return out;
}
/** Lotes de peso aceitos fora da média (autorizados) por loja. */
function autTurno() { const out = {}; linhasPeso().forEach(g => { const n = g.linhas.filter(x => x.st === 'aceito').length; if (n) out[g.loja] = n; }); return out; }
/** Refaz (uma vez) os pallets descidos dos dias já lançados com a conta nova, a partir dos turnos guardados por inteiro.
    Usa o último turno guardado de cada dia. Devolve quantos dias mudaram. */
async function recalcularDescidos() {
  if (!M || M.migPux2 || typeof turnosLer !== 'function' || typeof expDia !== 'function') return 0;
  const L = await turnosLer(), ult = {}; L.forEach(t => { if (t && t.S && t.turno && (!ult[t.turno] || s_(t.em) > s_(ult[t.turno].em))) ult[t.turno] = t; });
  const S0 = S; let n = 0;
  try { Object.keys(ult).forEach(d => { const dia = expDia(d); if (!dia || !dia.pts || !dia.pts.pux) return; S = JSON.parse(JSON.stringify(ult[d].S)); _cache = null;
      const p = puxTurno(); if (JSON.stringify(p) !== JSON.stringify(dia.pts.pux)) { dia.pts.pux = p; n++; } }); }
  finally { S = S0; _cache = null; }
  M.migPux2 = 1; return n;
}
/* Ajudante do empilhador (pedido do dono, 25/12): quem ajudou a puxar pallets ou a organizar o setor. Conta à parte de "Quem desceu". */
function ajudaTurno() { const out = {}; (S.ajuda || []).forEach(a => { const n = normE(a.n); if (!n) return; const p = n_(a.p), o = a.org ? 1 : 0; if (!(p > 0) && !o) return; const x = out[n] = out[n] || { p: 0, org: 0 }; x.p += p; x.org = Math.max(x.org, o); }); return out; }
function ptsTurno() { const o = { pal: palCalcLojas(), pux: puxTurno(), aut: autTurno() }, aj = ajudaTurno(); if (Object.keys(aj).length) o.aju = aj; return Object.keys(o.pal).length || Object.keys(o.pux).length || Object.keys(o.aut).length || o.aju ? o : null; }
/* ---------- conta do período ---------- */
function pallLoja(d, l) { const c = ((M.contagem || {})[d] || { lojas: {} }).lojas[l] || {}, real = n_(c.pal); if (real > 0 || (c.pal !== undefined && c.pal !== '' && c.pal !== null)) return { n: real, real: true }; const calc = n_((((expDia(d) || {}).pts || {}).pal || {})[l]); return { n: calc, real: false }; }
function pontosPeriodo(datas, opt) {
  opt = opt || {}; const gd = {}, gD = (n, d, v) => { if (!(v > 0)) return; const o = gd[n] = gd[n] || {}; o[d] = (o[d] || 0) + v; }, diaRuim = {};
  const P = {}, pes = n => P[n] = P[n] || { nome: n, nSep: 0, meta: 0, cons: 0, constancia: null, sepPal: 0, puxPal: 0, ajPal: 0, ajOrg: 0, reb: 0, contF: 0, puxPeso: 0, confPal: 0, confUniPal: 0, confTotPal: 0, confLotes: 0, dAceita: 0, dGrav: 0, dAberta: 0, dSep: 0, dAut: 0, seq: 0, conf: new Set(), err: new Set(), dias: {}, det: [], dg: [] };
  const eq = new Set((expM().equipe || []).concat(expM().saiu || []).map(normE)), ok = n => eq.has(n);   // quem saiu continua contando no que já fez
  const lojasPal = {}, perdidos = [];   // perdidos: pallets que não contaram para ninguém (controle pedido pelo dono, 09/12)
  datas.forEach(d => {
    const dia = expDia(d) || { L: {} }, pt = dia.pts || {}, cont = (M.contagem || {})[d] || { lojas: {} };
    const lojas = new Set(Object.keys(dia.L || {}).concat(Object.keys(cont.lojas || {}), Object.keys(pt.pal || {})));
    lojas.forEach(l => {
      const r = (dia.L || {})[l] || {}, pl = pallLoja(d, l), pal = pl.n;
      if (pal) { const o = lojasPal[l] = lojasPal[l] || { loja: l, pal: 0, real: 0, calc: 0, dias: 0 }; o.pal += pal; o.dias++; if (pl.real) o.real += pal; else o.calc += pal; }
      // separação (separador, atacado, FIFO e pesos): os pallets da loja são divididos pelos itens que cada um lançou (15/12; antes era em partes iguais e sem o FIFO)
      const fn = PTS.funcao !== 0, cred = {}; (fn ? ['sep', 'atac', 'fifo', 'pesos'] : ['sep', 'atac', 'pesos']).forEach(k => { const c = lerCelula(r[k]); c.nomes.forEach(n => { cred[n] = (cred[n] || 0) + (fn ? c.creditos[n] || 0 : 0); }); });
      const todos = Object.keys(cred), seps = todos.filter(ok), fora = todos.filter(n => !ok(n)), totCred = seps.reduce((a, n) => a + cred[n], 0);
      const parte = n => totCred > 0 ? cred[n] / totCred : 1 / seps.length;
      if (pal && seps.length) seps.forEach(n => { const v = pal * parte(n); pes(n).sepPal += v; gD(n, d, ptsF('palSep', 'pal') * v); pes(n).dg.push({ c: 'sep', d, t: 'Loja ' + l + ': ' + nf(pal, 0) + ' pallet(s) ' + (pl.real ? 'contados' : 'pela amarração') + (seps.length > 1 ? (totCred > 0 ? ' × ' + nf(cred[n], 0) + ' de ' + nf(totCred, 0) + ' itens da loja' : ' ÷ ' + seps.length + ' pessoas') + ' (' + seps.map(x => x + (totCred > 0 ? ' ' + nf(cred[x], 0) : '')).join(', ') + ')' : ''), v }); });
      if (pal && !seps.length) perdidos.push({ d, l, pal, o: 'Separação', m: fora.length ? 'nome(s) fora da lista da equipe: ' + fora.join(', ') : 'nenhum separador lançado na Expedição' });
      else if (pal && fora.length) perdidos.push({ d, l, pal: 0, o: 'Separação', m: 'não contou para ' + fora.join(', ') + ' (fora da lista da equipe); os pallets ficaram com ' + seps.join(', ') });
      // conferência da saída: conferente de unidades e conferente total dividem os pallets da loja (15/12; antes o de unidades ficava sem nada)
      // conferência: cada função com os seus pallets e o seu peso (conf. unidades e conf. total contam separados; 16/12)
      const cu = PTS.funcao !== 0 ? lerConf(r.cUni).filter(ok) : [], ct = lerConf(r.cTot).filter(ok);
      [[cu, 'u', 'confUniPal', 'palCUni', 'as unidades'], [ct, 't', 'confTotPal', 'palCTot', 'a saída (total)']].forEach(([G, q, campo, kp, txt]) => G.forEach(n => { const p = pes(n), v = pal / G.length;
        p[campo] += v; p.confPal += v; gD(n, d, ptsF(kp, 'pal') * v); if (pal) p.dg.push({ c: 'conf', d, t: 'Loja ' + l + ': conferiu ' + txt + ' de ' + nf(pal, 0) + ' pallet(s)' + (G.length > 1 ? ' ÷ ' + G.length + ' conferentes' : ''), v }); p.conf.add(d + '|' + l + '|t'); p.dias[d] = 1; }));
      const cp = lerConf(r.cPeso).filter(ok), lotes = n_(r.lotes) || lerCelula(r.pesos).total, aut = n_((pt.aut || {})[l]);
      cp.forEach(n => { const p = pes(n); if (lotes) { p.confLotes += lotes / cp.length; gD(n, d, (PTS.lote !== undefined ? PTS.lote : 1) * lotes / cp.length); p.dg.push({ c: 'lotes', d, t: 'Loja ' + l + ': conferiu ' + nf(lotes, 0) + ' lote(s) de peso' + (cp.length > 1 ? ' ÷ ' + cp.length + ' conferentes' : ''), v: lotes / cp.length }); } p.conf.add(d + '|' + l + '|p'); p.dias[d] = 1; if (aut && PTS.aut) { p.dAut += PTS.aut * aut; p.det.push({ d, t: 'Loja ' + l + ': ' + aut + ' lote(s) de peso autorizado(s) fora da média na Pesagem (−' + nf(PTS.aut, 1) + ' cada)', v: PTS.aut * aut }); } });
    });
    Object.keys(pt.pux || {}).forEach(n => { if (ok(n)) { pes(n).puxPal += n_(pt.pux[n]); gD(n, d, ptsF('palPux', 'pal') * n_(pt.pux[n])); pes(n).dg.push({ c: 'pux', d, t: 'Pallets descidos no Empilhador (caixas ÷ caixas por pallet, com ressuprimento)', v: n_(pt.pux[n]) }); } else if (n_(pt.pux[n]) > 0) perdidos.push({ d, l: '—', pal: n_(pt.pux[n]), o: 'Quem desceu', m: n + ' não está na lista da equipe' }); });
    Object.keys(pt.aju || {}).forEach(n => { const a = pt.aju[n], v = PTS.ajPal * n_(a.p) + PTS.ajOrg * n_(a.org); if (!ok(n)) { perdidos.push({ d, l: '—', pal: n_(a.p), o: 'Ajudante do empilhador', m: n + ' não está na lista da equipe' }); return; }
      const P1 = pes(n); P1.ajPal += n_(a.p); P1.ajOrg += n_(a.org); gD(n, d, v); P1.dg.push({ c: 'aju', d, t: 'Ajudou o empilhador: ' + nf(n_(a.p), 0) + ' pallet(s) puxados' + (a.org ? ' e organização do setor' : ''), v }); });
    (cont.fech || []).forEach(f => { const n = normE(f.nome); if (!n) return; pes(n).reb += n_(f.reb); pes(n).contF += n_(f.cont); pes(n).puxPeso += n_(f.pux); const q = n_(f.reb) + n_(f.cont) + n_(f.pux); gD(n, d, PTS.fech * q); if (q) pes(n).dg.push({ c: 'frig', d, t: 'Rebateu ' + nf(n_(f.reb), 0) + ' · contou frig./transf. ' + nf(n_(f.cont), 0) + ' · puxou peso ' + nf(n_(f.pux), 0) + ' pallet(s) × ' + nf(PTS.fech, 1), v: PTS.fech * q }); });
  });
  // divergências dos turnos do período
  const cpE = typeof cpEnvios === 'function' ? cpEnvios() : [], ds = new Set(datas), ruins = {};
  (M.div || []).filter(x => x.turno && ds.has(x.turno) && x.loja).forEach(x => {
    const st = typeof stDiv === 'function' ? stDiv(x.status) : '', r = expLinha(expDia(x.turno), String(x.loja)), peso = x.tipo === 'Peso', cu = PTS.funcao !== 0 ? lerConf(r.cUni).filter(ok) : [], conf = peso ? lerConf(r.cPeso).filter(ok) : (cu.length ? cu : lerConf(r.cTot).filter(ok)), qd = peso ? 'p' : cu.length ? 'u' : 't';
    const c0 = st === 'proc' && peso ? calcDiv(x, cpE) : null;
    if (c0 && c0.tol && c0.tol.ok) return;   // peso dentro da tolerância (até 5 kg): não tira ponto de ninguém, mesmo aceita (decisão do dono, 09/12)
    if (st === 'proc') {
      diaRuim[x.turno] = 1;
      const c = c0 || calcDiv(x, cpE), falta = c.dif !== null && c.dif < 0 ? -c.dif : 0, extra = peso ? Math.floor(Math.max(0, falta - DIV_TOL_KG) / PTS.kgPasso) : 0;
      const qual = 'Loja ' + x.loja + ' · ' + (x.prod || x.cod || x.gtin || '') + ' · NF ' + (x.nf || '—') + ' (' + x.tipo + (c.dif !== null ? ', diferença ' + nf(c.dif, peso ? 1 : 0) + (peso ? ' kg' : ' un') : '') + (peso && c.tol && c.tol.ok ? ', DENTRO da tolerância' : '') + ')';
      const kAc = peso ? 'aceitaPeso' : qd === 'u' ? 'aceitaUni' : 'aceitaTot', vAc = ptsF(kAc, 'aceita');
      conf.forEach(n => { const p = pes(n); p.dAceita += vAc; p.dGrav += extra; p.err.add(x.turno + '|' + x.loja + '|' + (peso ? 'p' : 't')); (ruins[n] = ruins[n] || {})[x.turno] = 1;
        p.det.push({ d: x.turno, t: 'Divergência aceita como erro do CD, como conferente ' + (peso ? 'do peso' : qd === 'u' ? 'das unidades' : 'da saída') + ': ' + qual, v: vAc });
        if (extra) p.det.push({ d: x.turno, t: 'Gravidade: faltaram ' + nf(falta, 1) + ' kg, ' + nf(falta - DIV_TOL_KG, 1) + ' além da tolerância (−1 a cada ' + PTS.kgPasso + ' kg): ' + qual, v: extra }); });
      nomesSep(x.sep).filter(ok).forEach(n => { pes(n).dSep += PTS.sep; pes(n).nSep++; pes(n).det.push({ d: x.turno, t: 'Separou o item da divergência aceita: ' + qual, v: PTS.sep }); });
    } else if (st !== 'improc' && st !== 'resol' && st !== 'forn' && x.dRec && diasEntre(x.dRec, isoHoje()) > 2) conf.forEach(n => { pes(n).dAberta += PTS.aberta; pes(n).det.push({ d: x.turno, t: 'Divergência aberta há mais de 48 h (some quando for respondida): Loja ' + x.loja + ' · ' + (x.prod || x.cod || '') + ' · NF ' + (x.nf || '—'), v: PTS.aberta }); });
  });
  // sequência limpa: a cada 10 turnos seguidos conferindo sem divergência aceita, +2
  Object.values(P).forEach(p => { let s = 0; Object.keys(p.dias).sort().forEach(d => { if ((ruins[p.nome] || {})[d]) s = 0; else { s++; if (s % PTS.seqDias === 0) { p.seq += PTS.seqBonus; p.dg.push({ c: 'seq', d, t: PTS.seqDias + ' turnos seguidos conferindo sem divergência aceita', v: PTS.seqBonus }); } } }); });
  // constância do período (para mostrar): dias com pontos, pelo menos 3
  const cv = o => { const v = Object.values(o || {}).filter(x => x > 0); if (v.length < 3) return null; const m = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) * (b - m), 0) / v.length); return { n: v.length, c: m > 0 ? Math.max(0, (1 - sd / m) * 100) : null }; };
  Object.values(P).forEach(p => { const c = cv(gd[p.nome]); p.constancia = c ? c.c : null; });
  if (!opt.semBonus) {
    // meta da equipe: turno fechado sem divergência aceita
    datas.filter(d => d >= META_INICIO && !(S && S.turno === d && S.recs && S.recs.length) && !diaRuim[d]).forEach(d => {
      Object.keys(gd).filter(n => gd[n][d] > 0).forEach(n => { const p = pes(n); p.meta += PTS.metaEq; if (PTS.metaEq) p.dg.push({ c: 'meta', d, t: 'Meta da equipe: o turno fechou sem divergência aceita', v: PTS.metaEq }); }); });
    // constância: bônus no último dia lançado de cada mês já encerrado
    const mesAt = isoHoje().slice(0, 7), todas = typeof datasExp === 'function' ? datasExp() : datas, ds2 = new Set(datas);
    [...new Set(datas.map(d => d.slice(0, 7)))].filter(m => m >= META_INICIO.slice(0, 7) && m < mesAt).forEach(m => {
      const dm = todas.filter(d => d.slice(0, 7) === m && d >= META_INICIO), ult = dm.slice().sort().pop(); if (!ult || !ds2.has(ult)) return;
      const R2 = pontosPeriodo(dm, { semBonus: true, soGd: true });
      Object.keys(R2.gd).forEach(n => { const c = cv(R2.gd[n]); if (!c || c.n < PTS.constDias || c.c === null || c.c < PTS.constMin) return; const p = pes(n); p.cons += PTS.constBonus;
        p.dg.push({ c: 'cons', d: ult, t: 'Constância em ' + m.slice(5) + '/' + m.slice(0, 4) + ': ' + nf(c.c, 0) + '% em ' + c.n + ' dias', v: PTS.constBonus }); }); });
  }
  if (opt.soGd) return { gd };
  const L = Object.values(P).map(p => { const ganho = ptsF('palSep', 'pal') * p.sepPal + ptsF('palPux', 'pal') * p.puxPal + PTS.ajPal * p.ajPal + PTS.ajOrg * p.ajOrg + ptsF('palCUni', 'pal') * p.confUniPal + ptsF('palCTot', 'pal') * p.confTotPal + (PTS.lote !== undefined ? PTS.lote : 1) * p.confLotes + PTS.fech * (p.reb + p.contF + p.puxPeso) + p.seq + p.meta + p.cons, desc = p.dAceita + p.dGrav + p.dAberta + p.dSep + p.dAut;
    return Object.assign(p, { ganho, desc, pontos: Math.round((ganho - desc) * 10) / 10, lojasConf: p.conf.size, lojasErr: p.err.size, indice: p.conf.size ? (1 - p.err.size / p.conf.size) * 100 : null }); })
    .filter(p => p.ganho || p.desc).sort((a, b) => b.pontos - a.pontos);
  return { L, lojas: Object.values(lojasPal).sort((a, b) => Number(a.loja) - Number(b.loja)), perdidos };
}
/* ---------- quadros (Painel e Relatórios) ---------- */
const f1 = v => nf(Math.round(v * 10) / 10, 1);
let _ptsUlt = null;   // último quadro desenhado (para abrir o detalhe dos descontos)
function quadroPontosHtml(R) {
  if (!R.L.length) return ''; _ptsUlt = R;
  const confs = R.L.filter(p => p.lojasConf);
  return '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Pontos de pallets e conferência</h3><span class="sub">1 pallet = 1 ponto · frigorífico, transferência e peso = 0,2 por pallet · descontos só do conferente do dia · só o administrador vê</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Colaborador</th><th class="n">Pallets separados</th><th class="n">Pallets descidos</th><th class="n" title="pallets puxados / turnos em que organizou o setor">Ajuda ao empilhador</th><th class="n" title="rebateu o frigorífico / contou frigorífico e transferência / puxou pallets de peso">Frig. / transf. / peso</th><th class="n">Pallets conferidos</th><th class="n">Lotes de peso conferidos</th><th class="n" title="Sequência limpa + meta da equipe + constância">Bônus</th><th class="n">Descontos</th><th class="n">Pontos</th><th class="n">Acerto</th></tr></thead><tbody>' +
    R.L.map(p => '<tr><td><b>' + esc(p.nome) + '</b></td><td class="n">' + ptBt(p, 'sep', f1(p.sepPal), p.sepPal) + '</td><td class="n">' + ptBt(p, 'pux', f1(p.puxPal), p.puxPal) + '</td><td class="n">' + ptBt(p, 'aju', nf(p.ajPal, 0) + ' / ' + nf(p.ajOrg, 0), p.ajPal || p.ajOrg) + '</td><td class="n">' + ptBt(p, 'frig', nf(p.reb, 0) + ' / ' + nf(p.contF, 0) + ' / ' + nf(p.puxPeso, 0), p.reb || p.contF || p.puxPeso) + '</td><td class="n">' + ptBt(p, 'conf', f1(p.confPal), p.confPal) + '</td><td class="n">' + ptBt(p, 'lotes', f1(p.confLotes), p.confLotes) + '</td><td class="n">' + ptBt(p, 'bon', '+' + f1(p.seq + p.meta + p.cons), p.seq + p.meta + p.cons) + '</td>' +
      '<td class="n"' + (p.desc ? ' title="' + esc(['aceitas −' + p.dAceita, p.dGrav ? 'gravidade −' + p.dGrav : '', p.dAberta ? 'abertas −' + p.dAberta : '', p.dAut ? 'peso autorizado −' + f1(p.dAut) : '', p.dSep ? 'separou item com divergência −' + p.dSep : ''].filter(x => x && !/−0$/.test(x)).join(' · ')) + '"' : '') + '>' + (p.desc ? '<button class="ac ptDesc" data-pdesc="' + esc(p.nome) + '" title="Ver de onde vem cada desconto">−' + f1(p.desc) + '</button>' : '—') + '</td><td class="n"><b>' + f1(p.pontos) + '</b></td>' +
      '<td class="n">' + (p.indice === null ? '—' : '<span class="st ' + (p.indice >= 99 ? 'ok' : p.indice >= 95 ? 'w' : 'bad') + '">' + nf(p.indice, 1) + '%</span> <span class="hint">' + p.lojasConf + ' lojas</span>') + '</td></tr>').join('') +
    '</tbody></table></div>' + (confs.length ? '<div class="bd hint">Acerto = lojas conferidas sem divergência aceita. Passe o mouse nos descontos para ver de onde vêm.</div>' : '') + '</div>';
}
/** Pallets que não contaram para ninguém no período (sem separador, ou nome fora da lista da equipe). */
function quadroPerdidosHtml(R) {
  const L = (R.perdidos || []); if (!L.length) return '';
  const tot = L.reduce((a, x) => a + x.pal, 0);
  return '<div class="card" style="margin-bottom:16px" id="ptPerd"><div class="hd"><h3>Pallets que não contaram para ninguém</h3><span class="sub"><b class="rgFt">' + f1(tot) + ' pallet(s)</b> · confira o lançamento na Expedição (ou o nome em Expedição → Equipe e lojas)</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt ptDet"><thead><tr><th>Turno</th><th>Loja</th><th>Onde</th><th class="n">Pallets</th><th>Por quê</th></tr></thead><tbody>' +
    L.slice().sort((a, b) => s_(a.d).localeCompare(s_(b.d))).map(x => '<tr><td>' + esc(br(x.d)) + '</td><td>' + esc(x.l) + '</td><td>' + esc(x.o) + '</td><td class="n">' + (x.pal ? f1(x.pal) : '—') + '</td><td>' + esc(x.m) + '</td></tr>').join('') + '</tbody></table></div></div>';
}
function quadroPalLojasHtml(R) {
  if (!R.lojas.length) return '';
  const tot = R.lojas.reduce((a, o) => a + o.pal, 0);
  return '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Pallets por loja</h3><span class="sub">contagem real; sem contagem, o calculado pela amarração</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Loja</th><th class="n">Pallets</th><th class="n">Contados</th><th class="n">Pela amarração</th><th class="n">Dias</th><th class="n">Por dia</th></tr></thead><tbody>' +
    R.lojas.map(o => '<tr><td><b>' + esc(o.loja) + '</b></td><td class="n"><b>' + nf(o.pal, 0) + '</b></td><td class="n">' + nf(o.real, 0) + '</td><td class="n">' + nf(o.calc, 0) + '</td><td class="n">' + o.dias + '</td><td class="n">' + f1(o.pal / o.dias) + '</td></tr>').join('') +
    '<tr class="tot"><td>TOTAL</td><td class="n">' + nf(tot, 0) + '</td><td></td><td></td><td></td><td></td></tr></tbody></table></div></div>';
}
function blocosPontos(R) {
  const b = [];
  if (R.L.length) b.push({ titulo: 'Pontos de pallets e conferência (1 pallet = 1 ponto; descontos do conferente do dia)', cols: ['Colaborador', 'Pallets separados', 'Pallets descidos', 'Ajuda (pal./org.)', 'Frig. / transf. / peso', 'Pallets conferidos', 'Lotes de peso', 'Bônus', 'Descontos', 'Pontos', 'Acerto'], w: [92, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], num: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], fonte: 8.5,
    rows: R.L.map(p => R_([p.nome, f1(p.sepPal), f1(p.puxPal), p.ajPal || p.ajOrg ? nf(p.ajPal, 0) + '/' + nf(p.ajOrg, 0) : '', p.reb || p.contF || p.puxPeso ? nf(p.reb, 0) + '/' + nf(p.contF, 0) + '/' + nf(p.puxPeso, 0) : '', f1(p.confPal), f1(p.confLotes), p.seq + p.meta + p.cons ? '+' + f1(p.seq + p.meta + p.cons) : '', p.desc ? '−' + f1(p.desc) : '', f1(p.pontos), p.indice === null ? '' : nf(p.indice, 1) + '% (' + p.lojasConf + ')'])) });
  if ((R.perdidos || []).length) b.push({ titulo: 'Pallets que não contaram para ninguém (conferir o lançamento)', cols: ['Turno', 'Loja', 'Onde', 'Pallets', 'Por quê'], w: [48, 40, 66, 50, 0], num: [1, 3], fonte: 9,
    rows: R.perdidos.map(x => R_([br(x.d).slice(0, 5), x.l, x.o, x.pal ? f1(x.pal) : '—', x.m], x.pal ? 'pz' : '')) });
  if (R.lojas.length) b.push({ titulo: 'Pallets por loja (contados; sem contagem, pela amarração)', cols: ['Loja', 'Pallets', 'Contados', 'Pela amarração', 'Dias', 'Por dia'], w: [70, 0, 0, 0, 0, 0], num: [1, 2, 3, 4, 5], fonte: 9,
    rows: R.lojas.map(o => R_([o.loja, nf(o.pal, 0), nf(o.real, 0), nf(o.calc, 0), String(o.dias), f1(o.pal / o.dias)])) });
  return b;
}
const R_ = (c, cls) => R(c, cls);
/* detalhe de cada coluna dos pontos (pedido do dono, 11/12: igual ao dos descontos) */
const PT_COL = { sep: 'Pallets separados', pux: 'Pallets descidos', aju: 'Ajuda ao empilhador', frig: 'Frigorífico, transferência e peso', conf: 'Pallets conferidos', lotes: 'Lotes de peso conferidos', seq: 'Sequência limpa', bon: 'Bônus (sequência limpa, meta da equipe e constância)' };
const ptBt = (p, c, txt, tem) => tem ? '<button class="ac ptCol" data-pcol="' + esc(p.nome + '|' + c) + '" title="Ver de onde vem">' + txt + '</button>' : '—';
function detalheColuna(nome, c) {
  const p = ((_ptsUlt || {}).L || []).find(x => x.nome === nome); if (!p) return;
  const L = (p.dg || []).filter(x => c === 'bon' ? ['seq', 'meta', 'cons'].indexOf(x.c) >= 0 : x.c === c).sort((a, b) => s_(a.d).localeCompare(s_(b.d)));
  janela(PT_COL[c] + ' — ' + nome, '<div class="tw"><table class="lt ptDet"><thead><tr><th>Turno</th><th>De onde vem</th><th class="n">Pontos</th></tr></thead><tbody>' +
    L.map(x => '<tr><td>' + esc(br(x.d)) + '</td><td>' + esc(x.t) + '</td><td class="n"><b>' + f1(x.v) + '</b></td></tr>').join('') +
    '<tr class="tot"><td>TOTAL</td><td></td><td class="n">' + f1(L.reduce((a, x) => a + x.v, 0)) + '</td></tr></tbody></table></div>');
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pcol]'); if (!b) return; const [n, c] = b.dataset.pcol.split('|'); detalheColuna(n, c); });
/** Janela com cada desconto de uma pessoa no período (dia, motivo e pontos). */
function detalheDescontos(nome) {
  const p = ((_ptsUlt || {}).L || []).find(x => x.nome === nome); if (!p) return;
  const L = (p.det || []).slice().sort((a, b) => s_(a.d).localeCompare(s_(b.d)));
  janela('Descontos de ' + nome, '<div class="tw"><table class="lt ptDet"><thead><tr><th>Turno</th><th>Por quê</th><th class="n">Pontos</th></tr></thead><tbody>' +
    L.map(x => '<tr><td>' + esc(br(x.d)) + '</td><td>' + esc(x.t) + '</td><td class="n"><b>−' + f1(x.v) + '</b></td></tr>').join('') +
    '<tr class="tot"><td>TOTAL</td><td></td><td class="n">−' + f1(L.reduce((a, x) => a + x.v, 0)) + '</td></tr></tbody></table></div>' +
    '<p class="hint">Regras: divergência aceita −3 para o conferente do dia (de peso dentro da tolerância de ' + DIV_TOL_KG + ' kg não tira ponto) (do peso, se for de peso; da saída nos outros tipos) e −1 para quem separou o item; no peso, mais −1 a cada 5 kg além da tolerância; aberta há mais de 48 h −1. Autorizar o peso fora da média não tira ponto.</p>');
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pdesc]'); if (b) detalheDescontos(b.dataset.pdesc); });
/* ---------- Empilhador: quem desceu cada produto ---------- */
function desceuTd(cod) {
  const v = (S.desceu || {})[cod] || '', X = (S.desceuMais || {})[cod] || [], ec = esc(cod), i = itensCaixa().find(x => x.cod === cod);
  let h = '<td class="desc"><div class="dmL"><input class="in" list="dlDesceu" data-desc="' + ec + '" value="' + esc(v) + '" placeholder="nome" style="width:max(128px,' + Math.ceil((s_(v).length + 2) * 1.25) + 'ch)" title="Quem desceu os pallets deste produto (vírgula para mais de um)">' +
    '<button class="ac dmAdd" data-dmadd="' + ec + '" title="Ressuprimento: outra pessoa desceu mais pallets deste produto para completar a demanda">+</button></div>';
  X.forEach((x, k) => { const a = ec + '|' + k;
    h += '<div class="dmX"><div class="dmL"><input class="in" list="dlDesceu" data-dmn="' + a + '" value="' + esc(x.n || '') + '" placeholder="quem ressupriu" style="width:128px"></div>' +
      '<div class="dmL"><span class="hint">desceu mais</span><input class="in" inputmode="decimal" data-dmp="' + a + '" value="' + esc(vaz(x.p) ? '' : String(x.p).replace('.', ',')) + '" placeholder="0" style="width:48px"><span class="hint">pallets</span>' +
      // o × fica no fim da linha: o Tab do nome vai direto aos pallets (antes caía no × e "nome, Tab, 5, Enter" apagava a linha — F-058, 19/12)
      '<button class="ac" data-dmx="' + a + '" title="Tirar esta linha">×</button></div></div>'; });
  // F-057 (D-021, 20/12): os pallets de cada nome ficam escritos embaixo do campo ("EDUARDO 3 · CARLOS 2")
  if (i) { const D = divisaoDesceu(i), nm = Object.keys(D.por), mais = desceuMais(cod).length, lista = nm.map(n => esc(n) + (D.tot || D.por[n] ? ' ' + nf(D.por[n], 2) : '')).join(' · ');
    if (mais) h += '<div class="hint dmConta">' + (D.tot ? nf(D.tot, 2) + ' pallet(s) pela amarração' : 'sem amarração') + (nm.length ? ' → ' + lista : '') + (D.extra > D.tot && D.tot ? ' <b>(ressuprimento maior que a conta: confira)</b>' : '') + '</div>';
    else if (nm.length) h += '<div class="hint dmConta">' + lista + '</div>'; }
  return h + '</td>';
}
function dlDesceu() { return '<datalist id="dlDesceu">' + (expM().equipe || []).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>'; }
/** Nomes de "Quem desceu" (20/12): o começo do nome completa só quando serve para UM nome da equipe (F-084: "c" não vira GUSTAVO
    se também pode ser NELSON); nome escrito errado (WELINGTON) vai para a pessoa da equipe mais parecida, com aviso (F-056);
    "wel cle" (espaço no lugar da vírgula) vira os dois. normNomes.av = avisos; normNomes.amb = começo que serve para mais de um nome. */
function distNome(a, b) { const m = a.length, n = b.length, d = []; for (let x = 0; x <= m; x++) { d[x] = [x]; } for (let y = 1; y <= n; y++) d[0][y] = y;
  for (let x = 1; x <= m; x++) for (let y = 1; y <= n; y++) d[x][y] = Math.min(d[x - 1][y] + 1, d[x][y - 1] + 1, d[x - 1][y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1)); return d[m][n]; }
function acharNome(v, eq) {
  const ex = eq.find(x => normE(x) === v); if (ex) return { n: normE(ex) };
  const pre = eq.filter(x => normE(x).indexOf(v) === 0); if (pre.length === 1) return { n: normE(pre[0]) }; if (pre.length > 1) return { amb: pre.map(normE) };
  const pri = eq.filter(x => normE(x).split(' ')[0] === v); if (pri.length === 1) return { n: normE(pri[0]) };
  let mel = null, dm = 99, emp = false; eq.forEach(x => { const nx = normE(x), dd = Math.min(distNome(v, nx), distNome(v, nx.split(' ')[0])); if (dd < dm) { dm = dd; mel = nx; emp = false; } else if (dd === dm) emp = true; });
  if (mel && !emp && dm <= Math.max(1, Math.floor(v.length / 4))) return { n: mel, perto: 1 };
  return null;
}
function normNomes(txt) {
  const eq = expM().equipe || [], av = [], out = []; normNomes.av = av; normNomes.amb = null;
  s_(txt).split(/[,+;/]/).map(t => normE(t)).filter(Boolean).forEach(v => {
    let r = eq.length ? acharNome(v, eq) : { n: v };
    if (!r && / /.test(v)) { const ps = v.split(' ').map(w => acharNome(w, eq)); if (ps.every(p => p && p.n)) { ps.forEach(p => out.push(p.n)); av.push('"' + v + '" virou ' + ps.map(p => p.n).join(', ') + ' (use vírgula entre os nomes).'); return; } }
    if (r && r.amb) { normNomes.amb = v; av.push(v + ': ' + r.amb.join(' ou ') + '? Digite mais letras.'); return; }
    if (r && r.perto) av.push('"' + v + '" não é da equipe: contei para ' + r.n + '. Se não for, corrija.');
    if (!r) { av.push(v + ' não é da equipe: os pallets não contam para ninguém. Confira o nome.'); out.push(v); return; }
    out.push(r.n);
  });
  return out.filter((v, i, a) => a.indexOf(v) === i).join(', ');
}
// ressuprimento: + adiciona a linha "NOME desceu mais N pallets"; × tira
$('v-empilhador').addEventListener('click', e => {
  const a = e.target.closest('[data-dmadd]'), x = e.target.closest('[data-dmx]');
  if (a) { S.desceuMais = S.desceuMais || {}; (S.desceuMais[a.dataset.dmadd] = S.desceuMais[a.dataset.dmadd] || []).push({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), n: '', p: '' }); mudou(); desenhar();
    const L = document.querySelectorAll('[data-dmn^="' + CSS.escape(a.dataset.dmadd) + '|"]'); if (L.length) L[L.length - 1].focus(); return; }
  if (x) { const [c, k] = x.dataset.dmx.split('|'), L = (S.desceuMais || {})[c], o = L && L[Number(k)]; if (!o) return;
    // depois de tirar, o cursor vai para o nome de quem desceu o mesmo produto: Enter a mais ali só desce de linha (antes caía no Conferido e marcava)
    const tira = () => { L.splice(L.indexOf(o), 1); if (!L.length) delete S.desceuMais[c]; mudou(); desenhar();
      // F-109 (24/12): o cursor vai para o + do mesmo produto — ali o que se digita não troca o nome de quem começou
      const n = document.querySelector('#v-empilhador [data-dmadd="' + CSS.escape(c) + '"]'); if (n) n.focus(); };
    // linha com nome ou pallets pergunta antes, com o cursor no Cancelar: Enter a mais não apaga o que foi anotado (F-058, 19/12)
    if (!o.n && vaz(o.p)) { tira(); return; }
    const it = itensCaixa().find(i => i.cod === c);
    janela('Tirar esta linha do ressuprimento?', '<p>' + (o.n ? '<b>' + esc(o.n) + '</b>' : 'Sem nome') + ' · desceu mais <b>' + (vaz(o.p) ? '—' : nf(o.p, 2)) + '</b> pallet(s)' + (it ? ' de ' + esc(it.prod) : '') + '. A linha sai e os pontos do produto voltam a ser divididos sem ela.</p>', [['Tirar', 'dng', tira], ['Cancelar', '', null]]); }
});
$('v-empilhador').addEventListener('change', e => {
  const t = e.target, an = t.dataset && (t.dataset.dmn || t.dataset.dmp); if (!an) return; const [c, k] = an.split('|'), o = ((S.desceuMais || {})[c] || [])[Number(k)]; if (!o) return;
  if (t.dataset.dmn) { const nv = normNomes(t.value).split(',')[0].trim(); if (normNomes.amb) { aviso(normNomes.av.join(' '), 'bad'); const txt = t.value; desenhar(); const f = document.querySelector('[data-dmn="' + CSS.escape(an) + '"]'); if (f) { f.value = txt; f.focus(); try { f.select(); } catch (er) {} } return; } o.n = nv; if (normNomes.av.length) aviso(normNomes.av.join(' '), 'bad'); }
  else { const v = numV(t.value); if (v !== '' && !(v > 0)) { aviso('Pallets do ressuprimento: só número maior que zero.', 'bad'); desenhar(); return; } o.p = v; }
  mudou(); desenhar();
});
$('v-empilhador').addEventListener('change', e => { const c = e.target.dataset && e.target.dataset.desc; if (c === undefined) return; S.desceu = S.desceu || {}; const v = normNomes(e.target.value), av = normNomes.av;
  if (normNomes.amb) { aviso(av.join(' '), 'bad'); const txt = e.target.value; desenhar(); const f = document.querySelector('#v-empilhador input[data-desc="' + CSS.escape(c) + '"]'); if (f) { f.value = txt; f.focus(); try { f.select(); } catch (er) {} } return; }   // F-084: não escolhe sozinho
  if (v) S.desceu[c] = v; else delete S.desceu[c]; mudou(); desenhar(); if (av.length) aviso(av.join(' '), 'bad'); });
