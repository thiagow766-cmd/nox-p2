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
   ÍNDICE DE ACERTO do conferente = lojas conferidas sem divergência aceita ÷ lojas conferidas. Só o administrador vê.
   REGRA POR ITEM (decisão do dono, 31/12/2026; o texto acima é a regra antiga, que continua valendo nos dias anteriores a M.ptsItem.desde):
     - separador (separador, atacado, FIFO e pesos): 0,1 por item (10 itens = 1 ponto) + 0,1 por pallet da loja (Contagem de paletes);
       item feito por duas pessoas juntas é dividido. Item tirado na Separação ou na Pesagem pede o motivo: decisão do coordenador,
       falta no estoque e produto com problema não tiram o ponto nem a parte dele nos pallets da loja; "o colaborador não pegou" tira;
     - empilhador: 0,1 por produto que desceu + 0,1 por pallet (o que já desceu vale mesmo que uma loja saia depois); conferente: 0,05 por item das lojas que conferiu; conferente do peso: 0,2 por lote pesado (01/01/2027, dono: vale mais pela responsabilidade, e a divergência de peso tira na mesma proporção);
     - Conf. total vazio na Expedição: vale quem está em "Conferiu a saída" na Contagem de paletes. */
'use strict';
const PTS = { pal: 1, fech: 0.2, aceita: 3, kgPasso: 5, aberta: 1, aut: 0, sep: 1, seqDias: 10, seqBonus: 2, metaEq: 1, constBonus: 3, constMin: 80, constDias: 10, funcao: 1,
  // peso de cada função (16/12, pedido do dono: “cada um tem seu peso”): pontos por pallet e desconto da divergência aceita
  palSep: 1, palPux: 1, palCUni: 1, palCTot: 1, aceitaUni: 3, aceitaPeso: 3, aceitaTot: 3, ajPal: 1, ajOrg: 1,
  itSep: 0, itPux: 0, itCUni: 0, itCTot: 0, grav: 1 };
/** Valores da regra por item (31/12/2026). Mesmas chaves da antiga: a conta é uma só e troca de tabela conforme o dia. */
const PTN = { itSep: 0.1, palSep: 0.1, sep: 0.3, itPux: 0.1, palPux: 0.1, ajPal: 0.1, ajOrg: 0.3, itCUni: 0.05, palCUni: 0, aceitaUni: 1, lote: 0.2, aceitaPeso: 2, grav: 0.6, kgPasso: 5, aut: 0,
  itCTot: 0.05, palCTot: 0, aceitaTot: 1, fech: 0.02, aberta: 0.3, seqBonus: 0.5, seqDias: 10, metaEq: 0.3, constBonus: 1, constMin: 80, constDias: 10, funcao: 1 };
const ptsNova = d => !!(M && M.ptsItem && M.ptsItem.desde && d >= M.ptsItem.desde);
const ptsDe = d => ptsNova(d) ? PTN : PTS;
/** A regra por item começa sozinha no primeiro turno aberto com esta versão. Dia fechado não muda, e turno velho esquecido aberto
    num PC (mais de 2 dias) não conta: senão a regra nova valeria para dias que já foram pagos com a antiga. */
function ptsIniciar() {
  if (!M || !S || !S.turno || (M.ptsItem && M.ptsItem.desde)) return false;
  const ha = diasEntre(S.turno, isoHoje()); if (!(ha >= -1 && ha <= 2) || diaFechado(S.turno)) return false;
  M.ptsItem = Object.assign({}, M.ptsItem, { desde: S.turno, em: new Date().toISOString() }); return true;   // a hora separa quem marcou primeiro (F-623)
}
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
  const k = i.chave || i.cod, c = i.calc || {}, q = nomesSep((S.desceu || {})[k]), X = desceuMais(k), out = {};   // chave = item fora da pré
  // pedido que aumentou depois de descer: até alguém dizer que desceu o resto, vale o que já tinha descido (F-525, 31/12)
  const ja = empFalta(i), antes = ja ? null : empAntes(i), tot = antes ? antes.pal : (c.P && c.cx > 0 ? c.cx / c.P : 0) * (ja ? ja / empQtd(i) : 1), extra = X.reduce((a, x) => a + n_(x.p), 0), base = Math.max(0, tot - extra);
  q.forEach(nm => { out[nm] = (out[nm] || 0) + base / q.length; });
  X.forEach(x => { const nm = normE(x.n); out[nm] = (out[nm] || 0) + n_(x.p); });
  return { tot, extra, base, por: out, antes };
}
/** Pallets descidos por pessoa (Empilhador → "Quem desceu" e ressuprimento). */
function puxTurno() {
  const out = {};
  // fração do pallet: 1 ou 2 caixas não valem um pallet inteiro; ressuprimento vai para quem ressupriu
  itensCaixa().concat(empFora(), empSairam()).forEach(i => { const D = divisaoDesceu(i).por; Object.keys(D).forEach(nm => { if (D[nm] > 0) out[nm] = Math.round(((out[nm] || 0) + D[nm]) * 100) / 100; }); });
  return out;
}
/** Produtos que cada um desceu (31/12): o produto é de quem está em "Quem desceu", dividido entre eles; o ressuprimento conta só os pallets. */
function puxItens() {
  const out = {};
  itensCaixa().concat(empFora(), empSairam()).forEach(i => { const k = i.chave || i.cod, q = nomesSep((S.desceu || {})[k]); q.forEach(n => { out[n] = Math.round(((out[n] || 0) + 1 / q.length) * 1000) / 1000; }); });
  return out;
}
/** Itens de cada loja no pedido do turno: { loja: [unidades + atacado + fora da pré, peso] }. */
function itensLojas(D) { const o = {}; D.forEach(g => { const u = g.U.length + g.A.length + g.F.length; if (u || g.nP) o[g.loja] = [u, g.nP]; }); return o; }
/** Itens tirados na Separação ou na Pesagem com o motivo, para os pontos: { 'loja|cod': { l, p, m, q: quem separa, por } }. */
function nsTurno() {
  const Q = S.quem || {}, o = {};
  itens(true).forEach(i => { if (i.tipo !== 'peso' && i.tipo !== 'unidade') return; Object.keys(i.lojasExcl || {}).forEach(l => { const x = Q['ns|' + i.cod + '|' + l]; if (!x || !x.m) return;
    const q = quemItem(l, i.cod, i.tipo === 'peso' ? 'p' : 'u'); if (q.length) o[l + '|' + i.cod] = Object.assign({ l, p: i.prod, m: x.m, q: q.join(', '), por: x.por }, i.tipo === 'peso' ? { t: 'p' } : {}); }); });
  return o;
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
function ptsTurno() { const o = { pal: palCalcLojas(), pux: puxTurno(), aut: autTurno() }, aj = ajudaTurno(), tem = (k, x) => { if (Object.keys(x).length) o[k] = x; };
  if (Object.keys(aj).length) o.aju = aj; tem('puxIt', puxItens()); tem('ns', nsTurno()); const vale = Object.keys(o.pal).length || Object.keys(o.pux).length || Object.keys(o.aut).length || o.aju || o.puxIt || o.ns;
  if (vale) tem('it', itensLojas(dadosSeparacao())); return vale ? o : null; }
/* ---------- conta do período ---------- */
function pallLoja(d, l) { const c = ((M.contagem || {})[d] || { lojas: {} }).lojas[l] || {}, real = n_(c.pal); if (real > 0 || (c.pal !== undefined && c.pal !== '' && c.pal !== null)) return { n: real, real: true }; const calc = n_((((expDia(d) || {}).pts || {}).pal || {})[l]); return { n: calc, real: false }; }
/** Itens de cada pessoa numa célula da Expedição: feitos juntos (vírgula) dividem o item; grupos diferentes (+) somam. */
function itensDaCelula(txt, out) {
  s_(txt).split('+').forEach(g => { const c = lerCelula(g), t = Object.values(c.creditos).reduce((a, v) => a + v, 0); if (t > 0) Object.keys(c.creditos).forEach(n => { out[n] = (out[n] || 0) + c.total * c.creditos[n] / t; }); }); return out;
}
/** Quantos dos `tot` itens da loja ninguém anotou nessas colunas. Um item com nome não vale pela loja toda (F-595). Nome sem número: não dá para saber quantos são dele, e conta como tudo anotado. */
function itensSemNome(r, K, tot) {
  const C = K.map(k => lerCelula(r[k])); if (!C.some(c => c.nomes.length)) return n_(tot); if (C.some(c => c.nomes.some(n => c.creditos[n] === undefined))) return 0;
  return Math.max(0, n_(tot) - C.reduce((a, c) => a + c.total, 0));
}
/** Conf. total da loja no dia. Na regra por item, com a coluna vazia vale quem está em "Conferiu a saída" na Contagem de paletes. */
function confTotal(d, l) { const L = lerConf(expLinha(expDia(d), l).cTot); return L.length || !ptsNova(d) ? L : lerConf((((M.contagem || {})[d] || { lojas: {} }).lojas[l] || {}).conf); }
const vF = (V, k, velho) => V === PTS ? ptsF(k, velho) : V[k];
const vPor = (v, o) => v === 1 ? '' : ' × ' + nf(v, 2) + (o ? ' ' + o : '');
function pontosPeriodo(datas, opt) {
  opt = opt || {}; const gd = {}, gD = (n, d, v) => { if (!(v > 0)) return; const o = gd[n] = gd[n] || {}; o[d] = (o[d] || 0) + v; pes(n).gan += v; }, diaRuim = {};
  const P = {}, pes = n => P[n] = P[n] || { nome: n, nSep: 0, meta: 0, cons: 0, constancia: null, gan: 0, sepIt: 0, puxIt: 0, confIt: 0, sepPal: 0, puxPal: 0, ajPal: 0, ajOrg: 0, reb: 0, contF: 0, puxPeso: 0, confPal: 0, confUniPal: 0, confTotPal: 0, confLotes: 0, dAceita: 0, dGrav: 0, dAberta: 0, dSep: 0, dAut: 0, seq: 0, conf: new Set(), err: new Set(), dias: {}, det: [], dg: [] };
  const eq = new Set((expM().equipe || []).concat(expM().saiu || []).map(normE)), ok = n => eq.has(n);   // quem saiu continua contando no que já fez
  const lojasPal = {}, perdidos = [];   // perdidos: pallets que não contaram para ninguém (controle pedido pelo dono, 09/12)
  datas.forEach(d => {
    const V = ptsDe(d), nova = V === PTN, dia = expDia(d) || { L: {} }, pt = dia.pts || {}, cont = (M.contagem || {})[d] || { lojas: {} };
    const lojas = new Set(Object.keys(dia.L || {}).concat(Object.keys(cont.lojas || {}), Object.keys(pt.pal || {})));
    lojas.forEach(l => {
      const r = (dia.L || {})[l] || {}, pl = pallLoja(d, l), pal = pl.n;
      if (pal) { const o = lojasPal[l] = lojasPal[l] || { loja: l, pal: 0, real: 0, calc: 0, dias: 0 }; o.pal += pal; o.dias++; if (pl.real) o.real += pal; else o.calc += pal; }
      // separação (separador, atacado, FIFO e pesos): os pallets da loja são divididos pelos itens que cada um lançou (15/12; antes era em partes iguais e sem o FIFO)
      const fn = nova || PTS.funcao !== 0, cred = {}; (fn ? ['sep', 'atac', 'fifo', 'pesos'] : ['sep', 'atac', 'pesos']).forEach(k => { const c = lerCelula(r[k]); if (nova) { c.nomes.forEach(n => { cred[n] = cred[n] || 0; }); itensDaCelula(r[k], cred); return; }   // a mesma conta dos itens: quem estava em 3 grupos da loja contava 3 vezes (F-524, 31/12; os dias da regra antiga ficam como estão)
        c.nomes.forEach(n => { cred[n] = (cred[n] || 0) + (fn ? c.creditos[n] || 0 : 0); }); });
      // número digitado à mão na Expedição não acompanha a Separação: vale ele, sem somar o item de novo (F-526)
      const nsL = nova ? Object.values(pt.ns || {}).filter(x => String(x.l) === l) : [], nsMao = x => { const c = x.t === 'p' ? 'pesos' : 'sep'; return !!r[c] && !celAuto(d, l, c); };
      // dono, 01/01/2027 (F-531): o item que saiu por motivo justo conta também na parte dos pallets da loja de quem ia separar
      const justos = Object.values(cred).every(v => v > 0) ? nsL.filter(x => x.m !== 'c' && !nsMao(x)) : []; justos.forEach(x => { const q = nomesSep(x.q); q.forEach(n => { cred[n] = (cred[n] || 0) + 1 / q.length; }); });
      const todos = Object.keys(cred), seps = todos.filter(ok), fora = todos.filter(n => !ok(n)), totCred = seps.reduce((a, n) => a + cred[n], 0);
      // dono, 01/01/2027 (F-521): a parte de quem não foi anotado (unidades ou peso) ou está fora da equipe não vai para quem sobrou: fica sem dono, à vista
      const itP = (pt.it || {})[l] || [0, 0], semU = nova ? itensSemNome(r, ['sep', 'atac', 'fifo'], itP[0]) : 0, semP = nova ? itensSemNome(r, ['pesos'], itP[1]) : 0;
      const credFora = nova ? fora.reduce((a, n) => a + cred[n], 0) : 0, totIt = totCred + credFora + semU + semP;
      const nc = v => nf(v, nova ? 2 : 0), parte = n => totCred > 0 ? cred[n] / totIt : (semU + semP ? 1 - (semU + semP) / (n_(itP[0]) + n_(itP[1])) : 1) / seps.length, semDono = seps.length ? 1 - seps.reduce((a, n) => a + parte(n), 0) : 0;
      // regra por item (31/12): cada item separado vale; o tirado com motivo justo continua valendo, o que a pessoa não pegou não
      if (V.itSep) { const it = {}; ['sep', 'atac', 'fifo', 'pesos'].forEach(k => itensDaCelula(r[k], it));
        Object.keys(it).filter(ok).forEach(n => { const q = it[n]; pes(n).sepIt += q; gD(n, d, V.itSep * q); pes(n).dg.push({ c: 'sep', d, t: 'Loja ' + l + ': ' + nf(q, 2) + ' item(ns) separados' + vPor(V.itSep), v: V.itSep * q, it: q }); });
        nsL.forEach(x => { const q = nomesSep(x.q), m = (NS_MOT[x.m] || [''])[0].toLowerCase(), por = x.por ? ' (marcado por ' + x.por + ')' : '', mao = nsMao(x), fica = v => mao ? ': vale o número digitado na Expedição' : v ? ': o item continua valendo' : ': sem o ponto do item';
          q.filter(ok).forEach(n => { const v = x.m === 'c' || mao ? 0 : V.itSep / q.length; gD(n, d, v);
          pes(n).dg.push({ c: 'sep', d, t: 'Loja ' + l + ': ' + x.p + ' saiu da loja, ' + m + por + fica(v), eu: por ? 'Loja ' + l + ': ' + x.p + ' saiu da loja, ' + m + fica(v) : undefined, v }); }); }); }
      const vSep = vF(V, 'palSep', 'pal');
      if (pal && seps.length) seps.forEach(n => { const v = pal * parte(n); pes(n).sepPal += v; gD(n, d, vSep * v); const divide = seps.length > 1 || semDono > 1e-9, t1 = 'Loja ' + l + ': ' + nf(pal, 0) + ' pallet(s) ' + (pl.real ? 'contados' : 'pela amarração') + (divide ? (totCred > 0 ? ' × ' + nc(cred[n]) + ' de ' + nc(totIt) + ' itens da loja' + (justos.length ? ', contando ' + justos.length + ' que saiu por motivo justo' : '') : ' ÷ ' + seps.length + ' pessoas') : ''), t2 = vPor(vSep, 'por pallet');
        pes(n).dg.push({ c: 'sep', d, t: t1 + (divide ? ' (' + seps.map(x => x + (totCred > 0 ? ' ' + nc(cred[x]) : '')).join(', ') + ')' : '') + t2, eu: divide ? t1 + t2 : undefined, v: vSep * v, pal: v }); });   // eu = o mesmo texto sem o nome dos outros, para a tela Meus pontos
      if (pal && !seps.length) perdidos.push({ d, l, pal, o: 'Separação', m: fora.length ? 'nome(s) fora da lista da equipe: ' + fora.join(', ') : 'nenhum separador lançado na Expedição' });
      else if (pal && nova && semDono > 1e-9) perdidos.push({ d, l, pal: pal * semDono, o: 'Separação', m: [semU ? 'unidades sem separador anotado (' + nf(semU, 0) + ' itens)' : '', semP ? 'peso sem separador anotado (' + nf(semP, 0) + ' itens)' : '', fora.length ? 'fora da lista da equipe: ' + fora.join(', ') : ''].filter(Boolean).join(' · ') });
      else if (pal && fora.length) perdidos.push({ d, l, pal: 0, o: 'Separação', m: 'não contou para ' + fora.join(', ') + ' (fora da lista da equipe); os pallets ficaram com ' + seps.join(', ') });
      // conferência da saída: conferente de unidades e conferente total dividem os pallets da loja (15/12; antes o de unidades ficava sem nada)
      // conferência: cada função com os seus pallets e o seu peso (conf. unidades e conf. total contam separados; 16/12)
      const cu = fn ? lerConf(r.cUni).filter(ok) : [], ct = confTotal(d, l).filter(ok);
      // itens da loja para o conferente: o maior entre o que foi lançado e o que o pedido tinha. Ele confere a loja toda, mesmo que só parte tenha separador anotado (dono, 01/01/2027, F-600)
      const itU = Math.max(['sep', 'atac', 'fifo'].reduce((a, k) => a + lerCelula(r[k]).total, 0), n_(itP[0])), itT = itU + Math.max(lerCelula(r.pesos).total, n_(itP[1]));
      [[cu, 'u', 'confUniPal', 'palCUni', 'as unidades', 'itCUni', itU], [ct, 't', 'confTotPal', 'palCTot', 'a saída (total)', 'itCTot', itT]].forEach(([G, q, campo, kp, txt, ki, nIt]) => G.forEach(n => { const p = pes(n), v = pal / G.length, vp = vF(V, kp, 'pal'), qi = nIt / G.length, div = G.length > 1 ? ' ÷ ' + G.length + ' conferentes' : '';
        p[campo] += v; p.confPal += v; gD(n, d, vp * v); if (pal && vp) p.dg.push({ c: 'conf', d, t: 'Loja ' + l + ': conferiu ' + txt + ' de ' + nf(pal, 0) + ' pallet(s)' + div + vPor(vp, 'por pallet'), v: vp * v });
        if (V[ki] && nIt) { p.confIt += qi; gD(n, d, V[ki] * qi); p.dg.push({ c: 'conf', d, t: 'Loja ' + l + ': conferiu ' + txt + ', ' + nf(nIt, 0) + ' item(ns)' + div + vPor(V[ki]), v: V[ki] * qi }); } p.conf.add(d + '|' + l + '|t'); p.dias[d] = 1; }));
      const cp = lerConf(r.cPeso).filter(ok), lotes = n_(r.lotes) || (nova && (pt.it || {})[l] && !(n_(r.kg) > 0) ? 0 : lerCelula(r.pesos).total), aut = n_((pt.aut || {})[l]);   // dono, 01/01/2027 (F-509): só o que foi pesado; com o KG digitado à mão ou o dia feito fora do app, os itens de Pesos
      if (lotes || !nova) cp.forEach(n => { const p = pes(n); if (lotes) { const vl = V.lote !== undefined ? V.lote : 1; p.confLotes += lotes / cp.length; gD(n, d, vl * lotes / cp.length); p.dg.push({ c: 'lotes', d, t: 'Loja ' + l + ': conferiu ' + nf(lotes, 0) + ' lote(s) de peso' + (cp.length > 1 ? ' ÷ ' + cp.length + ' conferentes' : '') + vPor(vl), v: vl * lotes / cp.length }); } p.conf.add(d + '|' + l + '|p'); p.dias[d] = 1; if (aut && V.aut) { p.dAut += V.aut * aut; p.det.push({ d, t: 'Loja ' + l + ': ' + aut + ' lote(s) de peso autorizado(s) fora da média na Pesagem (−' + nf(V.aut, 1) + ' cada)', v: V.aut * aut }); } });
    });
    Object.keys(pt.pux || {}).forEach(n => { if (ok(n)) { pes(n).puxPal += n_(pt.pux[n]); const vp = vF(V, 'palPux', 'pal'); gD(n, d, vp * n_(pt.pux[n])); pes(n).dg.push({ c: 'pux', d, t: 'Pallets descidos no Empilhador (caixas ÷ caixas por pallet, com ressuprimento)' + (vp === 1 ? '' : ': ' + nf(n_(pt.pux[n]), 2) + vPor(vp)), v: vp * n_(pt.pux[n]) }); } else if (n_(pt.pux[n]) > 0) perdidos.push({ d, l: '—', pal: n_(pt.pux[n]), o: 'Quem desceu', m: n + ' não está na lista da equipe' }); });
    if (V.itPux) Object.keys(pt.puxIt || {}).filter(ok).forEach(n => { const q = n_(pt.puxIt[n]); pes(n).puxIt += q; gD(n, d, V.itPux * q); pes(n).dg.push({ c: 'pux', d, t: 'Produtos que desceu no Empilhador: ' + nf(q, 2) + vPor(V.itPux), v: V.itPux * q }); });
    Object.keys(pt.aju || {}).forEach(n => { const a = pt.aju[n], v = V.ajPal * n_(a.p) + V.ajOrg * n_(a.org); if (!ok(n)) { perdidos.push({ d, l: '—', pal: n_(a.p), o: 'Ajudante do empilhador', m: n + ' não está na lista da equipe' }); return; }
      const P1 = pes(n); P1.ajPal += n_(a.p); P1.ajOrg += n_(a.org); gD(n, d, v); P1.dg.push({ c: 'aju', d, t: 'Ajudou o empilhador: ' + nf(n_(a.p), 0) + ' pallet(s) puxados' + (a.org ? ' e organização do setor' : ''), v }); });
    (cont.fech || []).forEach(f => { const n = normE(f.nome); if (!n) return; pes(n).reb += n_(f.reb); pes(n).contF += n_(f.cont); pes(n).puxPeso += n_(f.pux); const q = n_(f.reb) + n_(f.cont) + n_(f.pux); gD(n, d, V.fech * q); if (q) pes(n).dg.push({ c: 'frig', d, t: 'Rebateu ' + nf(n_(f.reb), 0) + ' · contou frig./transf. ' + nf(n_(f.cont), 0) + ' · puxou peso ' + nf(n_(f.pux), 0) + ' pallet(s) × ' + nf(V.fech, 2), v: V.fech * q }); });
  });
  // divergências dos turnos do período
  const cpE = typeof cpEnvios === 'function' ? cpEnvios() : [], ds = new Set(datas), ruins = {};
  (M.div || []).filter(x => x.turno && ds.has(x.turno) && x.loja).forEach(x => {
    const V = ptsDe(x.turno), st = typeof stDiv === 'function' ? stDiv(x.status) : '', r = expLinha(expDia(x.turno), String(x.loja)), peso = x.tipo === 'Peso', cu = V === PTN || PTS.funcao !== 0 ? lerConf(r.cUni).filter(ok) : [], conf = peso ? lerConf(r.cPeso).filter(ok) : (cu.length ? cu : confTotal(x.turno, String(x.loja)).filter(ok)), qd = peso ? 'p' : cu.length ? 'u' : 't';
    const c0 = st === 'proc' && peso ? calcDiv(x, cpE) : null;
    if (c0 && c0.tol && c0.tol.ok) return;   // peso dentro da tolerância (até 5 kg): não tira ponto de ninguém, mesmo aceita (decisão do dono, 09/12)
    if (st === 'proc') {
      diaRuim[x.turno] = 1;
      const c = c0 || calcDiv(x, cpE), falta = c.dif !== null && c.dif < 0 ? -c.dif : 0, extra = peso ? Math.floor(Math.max(0, falta - DIV_TOL_KG) / V.kgPasso) * V.grav : 0;
      const qual = 'Loja ' + x.loja + ' · ' + (x.prod || x.cod || x.gtin || '') + ' · NF ' + (x.nf || '—') + ' (' + x.tipo + (c.dif !== null ? ', diferença ' + nf(c.dif, peso ? 1 : 0) + (peso ? ' kg' : ' un') : '') + (peso && c.tol && c.tol.ok ? ', DENTRO da tolerância' : '') + ')';
      const kAc = peso ? 'aceitaPeso' : qd === 'u' ? 'aceitaUni' : 'aceitaTot', vAc = vF(V, kAc, 'aceita');
      conf.forEach(n => { const p = pes(n); p.dAceita += vAc; p.dGrav += extra; p.err.add(x.turno + '|' + x.loja + '|' + (peso ? 'p' : 't')); (ruins[n] = ruins[n] || {})[x.turno] = 1;
        p.det.push({ d: x.turno, t: 'Divergência aceita como erro do CD, como conferente ' + (peso ? 'do peso' : qd === 'u' ? 'das unidades' : 'da saída') + ': ' + qual, v: vAc });
        if (extra) p.det.push({ d: x.turno, t: 'Gravidade: faltaram ' + nf(falta, 1) + ' kg, ' + nf(falta - DIV_TOL_KG, 1) + ' além da tolerância (−' + nf(V.grav, 2) + ' a cada ' + V.kgPasso + ' kg): ' + qual, v: extra }); });
      nomesSep(x.sep).filter(ok).forEach(n => { pes(n).dSep += V.sep; pes(n).nSep++; pes(n).det.push({ d: x.turno, t: 'Separou o item da divergência aceita: ' + qual, v: V.sep }); });
    } else if (st !== 'improc' && st !== 'resol' && st !== 'forn' && x.dRec && diasEntre(x.dRec, isoHoje()) > 2) conf.forEach(n => { pes(n).dAberta += V.aberta; pes(n).det.push({ d: x.turno, t: 'Divergência aberta há mais de 48 h (some quando for respondida): Loja ' + x.loja + ' · ' + (x.prod || x.cod || '') + ' · NF ' + (x.nf || '—'), v: V.aberta }); });
  });
  // sequência limpa: a cada 10 turnos seguidos conferindo sem divergência aceita, +2
  Object.values(P).forEach(p => { let s = 0; Object.keys(p.dias).sort().forEach(d => { if ((ruins[p.nome] || {})[d]) s = 0; else { const V = ptsDe(d); s++; if (s % V.seqDias === 0) { p.seq += V.seqBonus; p.dg.push({ c: 'seq', d, t: V.seqDias + ' turnos seguidos conferindo sem divergência aceita', v: V.seqBonus }); } } }); });
  // constância do período (para mostrar): dias com pontos, pelo menos 3
  // (mês com as duas regras: compara só os dias da que tem mais dias, porque o tamanho do ponto mudou)
  const cv = o => { const ds = Object.keys(o || {}).filter(d => o[d] > 0), nv = ds.filter(ptsNova), v = (nv.length * 2 >= ds.length ? nv : ds.filter(d => !ptsNova(d))).map(d => o[d]); if (v.length < 3) return null; const m = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) * (b - m), 0) / v.length); return { n: v.length, c: m > 0 ? Math.max(0, (1 - sd / m) * 100) : null }; };
  Object.values(P).forEach(p => { const c = cv(gd[p.nome]); p.constancia = c ? c.c : null; });
  if (!opt.semBonus) {
    // meta da equipe: turno fechado sem divergência aceita
    datas.filter(d => d >= META_INICIO && !(S && S.turno === d && S.recs && S.recs.length) && !diaRuim[d]).forEach(d => {
      Object.keys(gd).filter(n => gd[n][d] > 0).forEach(n => { const p = pes(n), v = ptsDe(d).metaEq; p.meta += v; if (v) p.dg.push({ c: 'meta', d, t: 'Meta da equipe: o turno fechou sem divergência aceita', v }); }); });
    // constância: bônus no último dia lançado de cada mês já encerrado
    const mesAt = isoHoje().slice(0, 7), todas = typeof datasExp === 'function' ? datasExp() : datas, ds2 = new Set(datas);
    [...new Set(datas.map(d => d.slice(0, 7)))].filter(m => m >= META_INICIO.slice(0, 7) && m < mesAt).forEach(m => {
      const dm = todas.filter(d => d.slice(0, 7) === m && d >= META_INICIO), ult = dm.slice().sort().pop(); if (!ult || !ds2.has(ult)) return;
      const R2 = pontosPeriodo(dm, { semBonus: true, soGd: true }), V = ptsDe(ult);
      Object.keys(R2.gd).forEach(n => { const c = cv(R2.gd[n]); if (!c || c.n < V.constDias || c.c === null || c.c < V.constMin) return; const p = pes(n); p.cons += V.constBonus;
        p.dg.push({ c: 'cons', d: ult, t: 'Constância em ' + m.slice(5) + '/' + m.slice(0, 4) + ': ' + nf(c.c, 0) + '% em ' + c.n + ' dias', v: V.constBonus }); }); });
  }
  if (opt.soGd) return { gd };
  const novas = datas.filter(ptsNova).length, casa = novas ? 100 : 10;   // pontos menores: duas casas
  const L = Object.values(P).map(p => { const ganho = p.gan + p.seq + p.meta + p.cons, desc = p.dAceita + p.dGrav + p.dAberta + p.dSep + p.dAut;
    return Object.assign(p, { ganho, desc, pontos: Math.round((ganho - desc) * casa) / casa, lojasConf: p.conf.size, lojasErr: p.err.size, indice: p.conf.size ? (1 - p.err.size / p.conf.size) * 100 : null }); })
    .filter(p => p.ganho || p.desc).sort((a, b) => b.pontos - a.pontos);
  return { L, lojas: Object.values(lojasPal).sort((a, b) => Number(a.loja) - Number(b.loja)), perdidos, nova: novas > 0, mista: novas > 0 && novas < datas.length };
}
/* ---------- quadros (Painel e Relatórios) ---------- */
const diaAntes = iso => { const x = new Date(iso + 'T12:00:00'); x.setDate(x.getDate() - 1); return isoD(x); };
const ptsResumo = () => 'separador ' + fPt(PTN.itSep) + ' por item + ' + fPt(PTN.palSep) + ' por pallet · quem desceu ' + fPt(PTN.itPux) + ' por produto + ' + fPt(PTN.palPux) + ' por pallet · conferente ' + fPt(PTN.itCTot) + ' por item · peso ' + fPt(PTN.lote) + ' por lote';
const f1 = v => nf(Math.round(v * 10) / 10, 1), fPt = v => nf(Math.round(v * 100) / 100, 2);   // na regra por item os pontos são menores: duas casas
let _ptsUlt = null;   // último quadro desenhado (para abrir o detalhe dos descontos)
function quadroPontosHtml(R) {
  if (!R.L.length) return ''; _ptsUlt = R;
  const confs = R.L.filter(p => p.lojasConf), N = R.nova, fp = N ? fPt : f1, duas = (it, pal) => N ? nf(it, 1) + ' / ' + f1(pal) : f1(pal);
  return '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>' + (N ? 'Pontos por item e pallet' : 'Pontos de pallets e conferência') + '</h3><span class="sub">' + (N ? ptsResumo() + (R.mista ? ' · até ' + br(diaAntes(M.ptsItem.desde)).slice(0, 5) + ' vale a regra antiga (1 pallet = 1 ponto)' : '') : '1 pallet = 1 ponto · frigorífico, transferência e peso = 0,2 por pallet · descontos só do conferente do dia') + ' · só o administrador vê</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Colaborador</th><th class="n">' + (N ? 'Separou<br>(itens / pallets)' : 'Pallets separados') + '</th><th class="n">' + (N ? 'Desceu<br>(produtos / pallets)' : 'Pallets descidos') + '</th><th class="n" title="pallets puxados / turnos em que organizou o setor">Ajuda ao<br>empilhador</th><th class="n" title="rebateu o frigorífico / contou frigorífico e transferência / puxou pallets de peso">Frig. / transf.<br>/ peso</th><th class="n">' + (N ? 'Conferiu<br>(itens / pallets)' : 'Pallets conferidos') + '</th><th class="n">Lotes de peso<br>conferidos</th><th class="n" title="Sequência limpa + meta da equipe + constância">Bônus</th><th class="n">Descontos</th><th class="n">Pontos</th><th class="n">Acerto</th></tr></thead><tbody>' +
    R.L.map(p => '<tr><td><b>' + esc(p.nome) + '</b></td><td class="n">' + ptBt(p, 'sep', duas(p.sepIt, p.sepPal), p.sepPal || p.sepIt || p.dg.some(x => x.c === 'sep')) + '</td><td class="n">' + ptBt(p, 'pux', duas(p.puxIt, p.puxPal), p.puxPal || p.puxIt) + '</td><td class="n">' + ptBt(p, 'aju', nf(p.ajPal, 0) + ' / ' + nf(p.ajOrg, 0), p.ajPal || p.ajOrg) + '</td><td class="n">' + ptBt(p, 'frig', nf(p.reb, 0) + ' / ' + nf(p.contF, 0) + ' / ' + nf(p.puxPeso, 0), p.reb || p.contF || p.puxPeso) + '</td><td class="n">' + ptBt(p, 'conf', duas(p.confIt, p.confPal), p.confPal || p.confIt) + '</td><td class="n">' + ptBt(p, 'lotes', f1(p.confLotes), p.confLotes) + '</td><td class="n">' + ptBt(p, 'bon', '+' + fp(p.seq + p.meta + p.cons), p.seq + p.meta + p.cons) + '</td>' +
      '<td class="n"' + (p.desc ? ' title="' + esc(['aceitas −' + fPt(p.dAceita), p.dGrav ? 'gravidade −' + fPt(p.dGrav) : '', p.dAberta ? 'abertas −' + fPt(p.dAberta) : '', p.dAut ? 'peso autorizado −' + fPt(p.dAut) : '', p.dSep ? 'separou item com divergência −' + fPt(p.dSep) : ''].filter(x => x && !/−0$/.test(x)).join(' · ')) + '"' : '') + '>' + (p.desc ? '<button class="ac ptDesc" data-pdesc="' + esc(p.nome) + '" title="Ver de onde vem cada desconto">−' + fp(p.desc) + '</button>' : '—') + '</td><td class="n"><b>' + fp(p.pontos) + '</b></td>' +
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
  const b = [], N = R.nova, fp = N ? fPt : f1, duas = (it, pal) => N ? nf(it, 1) + ' / ' + f1(pal) : f1(pal);
  if (R.L.length) b.push({ titulo: N ? 'Pontos por item e pallet (' + ptsResumo() + (R.mista ? '; até ' + br(diaAntes(M.ptsItem.desde)).slice(0, 5) + ', a regra antiga' : '') + ')' : 'Pontos de pallets e conferência (1 pallet = 1 ponto; descontos do conferente do dia)', cols: ['Colaborador', N ? 'Separou (itens / pal.)' : 'Pallets separados', N ? 'Desceu (prod. / pal.)' : 'Pallets descidos', 'Ajuda (pal./org.)', 'Frig. / transf. / peso', N ? 'Conferiu (itens / pal.)' : 'Pallets conferidos', 'Lotes de peso', 'Bônus', 'Descontos', 'Pontos', 'Acerto'], w: [92, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], num: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], fonte: 8.5,
    rows: R.L.map(p => R_([p.nome, duas(p.sepIt, p.sepPal), duas(p.puxIt, p.puxPal), p.ajPal || p.ajOrg ? nf(p.ajPal, 0) + '/' + nf(p.ajOrg, 0) : '', p.reb || p.contF || p.puxPeso ? nf(p.reb, 0) + '/' + nf(p.contF, 0) + '/' + nf(p.puxPeso, 0) : '', duas(p.confIt, p.confPal), f1(p.confLotes), p.seq + p.meta + p.cons ? '+' + fp(p.seq + p.meta + p.cons) : '', p.desc ? '−' + fp(p.desc) : '', fp(p.pontos), p.indice === null ? '' : nf(p.indice, 1) + '% (' + p.lojasConf + ')'])) });
  if ((R.perdidos || []).length) b.push({ titulo: 'Pallets que não contaram para ninguém (conferir o lançamento)', cols: ['Turno', 'Loja', 'Onde', 'Pallets', 'Por quê'], w: [48, 40, 66, 50, 0], num: [1, 3], fonte: 9,
    rows: R.perdidos.map(x => R_([br(x.d).slice(0, 5), x.l, x.o, x.pal ? f1(x.pal) : '—', x.m], x.pal ? 'pz' : '')) });
  if (R.lojas.length) b.push({ titulo: 'Pallets por loja (contados; sem contagem, pela amarração)', cols: ['Loja', 'Pallets', 'Contados', 'Pela amarração', 'Dias', 'Por dia'], w: [70, 0, 0, 0, 0, 0], num: [1, 2, 3, 4, 5], fonte: 9,
    rows: R.lojas.map(o => R_([o.loja, nf(o.pal, 0), nf(o.real, 0), nf(o.calc, 0), String(o.dias), f1(o.pal / o.dias)])) });
  return b;
}
const R_ = (c, cls) => R(c, cls);
/* detalhe de cada coluna dos pontos (pedido do dono, 11/12: igual ao dos descontos) */
const PT_COL = { sep: 'Separação', pux: 'Descida dos pallets', aju: 'Ajuda ao empilhador', frig: 'Frigorífico, transferência e peso', conf: 'Conferência', lotes: 'Lotes de peso conferidos', seq: 'Sequência limpa', bon: 'Bônus (sequência limpa, meta da equipe e constância)' };
const ptBt = (p, c, txt, tem) => tem ? '<button class="ac ptCol" data-pcol="' + esc(p.nome + '|' + c) + '" title="Ver de onde vem">' + txt + '</button>' : '—';
function detalheColuna(nome, c) {
  const p = ((_ptsUlt || {}).L || []).find(x => x.nome === nome); if (!p) return;
  const L = (p.dg || []).filter(x => c === 'bon' ? ['seq', 'meta', 'cons'].indexOf(x.c) >= 0 : x.c === c).sort((a, b) => s_(a.d).localeCompare(s_(b.d)));
  janela(PT_COL[c] + ' — ' + nome, '<div class="tw"><table class="lt ptDet"><thead><tr><th>Turno</th><th>De onde vem</th><th class="n">Pontos</th></tr></thead><tbody>' +
    L.map(x => '<tr><td>' + esc(br(x.d)) + '</td><td>' + esc(x.t) + '</td><td class="n"><b>' + (_ptsUlt.nova ? fPt : f1)(x.v) + '</b></td></tr>').join('') +
    '<tr class="tot"><td>TOTAL</td><td></td><td class="n">' + (_ptsUlt.nova ? fPt : f1)(L.reduce((a, x) => a + x.v, 0)) + '</td></tr></tbody></table></div>');
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pcol]'); if (!b) return; const [n, c] = b.dataset.pcol.split('|'); detalheColuna(n, c); });
/** Janela com cada desconto de uma pessoa no período (dia, motivo e pontos). */
function detalheDescontos(nome) {
  const p = ((_ptsUlt || {}).L || []).find(x => x.nome === nome); if (!p) return;
  const V = _ptsUlt.nova ? PTN : PTS, L = (p.det || []).slice().sort((a, b) => s_(a.d).localeCompare(s_(b.d)));
  janela('Descontos de ' + nome, '<div class="tw"><table class="lt ptDet"><thead><tr><th>Turno</th><th>Por quê</th><th class="n">Pontos</th></tr></thead><tbody>' +
    L.map(x => '<tr><td>' + esc(br(x.d)) + '</td><td>' + esc(x.t) + '</td><td class="n"><b>−' + (_ptsUlt.nova ? fPt : f1)(x.v) + '</b></td></tr>').join('') +
    '<tr class="tot"><td>TOTAL</td><td></td><td class="n">−' + (_ptsUlt.nova ? fPt : f1)(L.reduce((a, x) => a + x.v, 0)) + '</td></tr></tbody></table></div>' +
    '<p class="hint">Regras' + (_ptsUlt.mista ? ' desde ' + br(M.ptsItem.desde).slice(0, 5) : '') + ': divergência aceita −' + fPt(vF(V, 'aceitaUni', 'aceita')) + ' para o conferente do dia (do peso, se for de peso; das unidades ou da saída nos outros tipos) e −' + fPt(V.sep) + ' para quem separou o item; no peso, dentro da tolerância de ' + DIV_TOL_KG + ' kg não tira ponto, e além dela mais −' + fPt(V.grav) + ' a cada ' + fPt(V.kgPasso) + ' kg; aberta há mais de 48 h −' + fPt(V.aberta) + '.' + (V.aut ? ' Peso autorizado fora da média: −' + fPt(V.aut) + ' por lote.' : ' Autorizar o peso fora da média não tira ponto.') + '</p>');
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pdesc]'); if (b) detalheDescontos(b.dataset.pdesc); });
/* ---------- Empilhador: quem desceu cada produto ---------- */
function desceuTd(cod) {   // cod = produto, ou a chave do item fora da pré
  const v = (S.desceu || {})[cod] || '', X = (S.desceuMais || {})[cod] || [], ec = esc(cod), i = empItem(cod);
  let h = '<td class="desc"><div class="dmL"><input class="in t" list="dlDesceu" data-desc="' + ec + '" value="' + esc(v) + '" placeholder="nome" style="width:max(128px,' + Math.ceil((s_(v).length + 2) * 1.25) + 'ch)" title="Quem desceu os pallets deste produto (vírgula para mais de um)">' +
    '<button class="ac dmAdd" data-dmadd="' + ec + '" title="Ressuprimento: outra pessoa desceu mais pallets deste produto para completar a demanda">+</button></div>';
  X.forEach((x, k) => { const a = ec + '|' + k;
    h += '<div class="dmX"><div class="dmL"><input class="in t" list="dlDesceu" data-dmn="' + a + '" value="' + esc(x.n || '') + '" placeholder="quem ressupriu" style="width:128px"></div>' +
      '<div class="dmL"><span class="hint">desceu mais</span><input class="in" inputmode="decimal" data-dmp="' + a + '" value="' + esc(vaz(x.p) ? '' : String(x.p).replace('.', ',')) + '" placeholder="0" style="width:48px"><span class="hint">pallets</span>' +
      // o × fica no fim da linha: o Tab do nome vai direto aos pallets (antes caía no × e "nome, Tab, 5, Enter" apagava a linha — F-058, 19/12)
      '<button class="ac" data-dmx="' + a + '" title="Tirar esta linha">×</button></div></div>'; });
  // F-057 (D-021, 20/12): os pallets de cada nome ficam escritos embaixo do campo ("EDUARDO 3 · CARLOS 2")
  if (i) { const D = divisaoDesceu(i), nm = Object.keys(D.por), mais = desceuMais(cod).length, lista = nm.map(n => esc(n) + (D.tot || D.por[n] ? ' ' + nf(D.por[n], 2) : '')).join(' · ');
    if (mais) h += '<div class="hint dmConta">' + (D.tot ? nf(D.tot, 2) + ' pallet(s) pela amarração' : 'sem amarração') + (nm.length ? ' → ' + lista : '') + (D.extra > D.tot && D.tot ? ' <b>(ressuprimento maior que a conta: confira)</b>' : '') + '</div>';
    else if (nm.length) h += '<div class="hint dmConta">' + lista + '</div>';
    // o pedido aumentou depois que o produto desceu (dono, 31/12): fica pendente até alguém dizer que desceu o resto
    if (D.antes) h += '<div class="hint dmConta">já tinha descido ' + nf(D.antes.q) + ' ' + empUn(i) + ' antes de sair loja: continua valendo</div>';
    const q = empFalta(i); if (q) h += '<div class="dmL"><span class="st w">desceu ' + nf(q) + ' ' + empUn(i) + ', agora são ' + nf(empQtd(i)) + '</span><button class="ac" data-dmok="' + ec + '" title="O que faltava já desceu">Já desceu</button></div>'; }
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
  const a = e.target.closest('[data-dmadd]'), x = e.target.closest('[data-dmx]'), ok = e.target.closest('[data-dmok]');
  if (ok) { const k = ok.dataset.dmok; empAnotar(k); mudou(); desenhar(); const n = document.querySelector('#v-empilhador [data-dmadd="' + CSS.escape(k) + '"]'); if (n) n.focus(); return; }
  if (a) { S.desceuMais = S.desceuMais || {}; (S.desceuMais[a.dataset.dmadd] = S.desceuMais[a.dataset.dmadd] || []).push({ id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), n: '', p: '' }); mudou(); desenhar();
    const L = document.querySelectorAll('[data-dmn^="' + CSS.escape(a.dataset.dmadd) + '|"]'); if (L.length) L[L.length - 1].focus(); return; }
  if (x) { const [c, k] = x.dataset.dmx.split('|'), L = (S.desceuMais || {})[c], o = L && L[Number(k)]; if (!o) return;
    // depois de tirar, o cursor vai para o nome de quem desceu o mesmo produto: Enter a mais ali só desce de linha (antes caía na caixinha ao lado e marcava)
    const tira = () => { const j = L.indexOf(o); if (j >= 0) L.splice(j, 1); if (!L.length) delete S.desceuMais[c]; if (!empNomes({ cod: c })) delete (S.desceuQ || {})[c]; mudou(); desenhar();
      // F-109 (24/12): o cursor vai para o + do mesmo produto — ali o que se digita não troca o nome de quem começou
      const n = document.querySelector('#v-empilhador [data-dmadd="' + CSS.escape(c) + '"]'); if (n) n.focus(); };
    // linha com nome ou pallets pergunta antes, com o cursor no Cancelar: Enter a mais não apaga o que foi anotado (F-058, 19/12)
    if (!o.n && vaz(o.p)) { tira(); return; }
    const it = empItem(c);
    janela('Tirar esta linha do ressuprimento?', '<p>' + (o.n ? '<b>' + esc(o.n) + '</b>' : 'Sem nome') + ' · desceu mais <b>' + (vaz(o.p) ? '—' : nf(o.p, 2)) + '</b> pallet(s)' + (it ? ' de ' + esc(it.prod) : '') + '. A linha sai e os pontos do produto voltam a ser divididos sem ela.</p>', [['Tirar', 'dng', tira], ['Cancelar', '', null]]); }
});
$('v-empilhador').addEventListener('change', e => {
  const t = e.target, an = t.dataset && (t.dataset.dmn || t.dataset.dmp); if (!an) return; const [c, k] = an.split('|'), o = ((S.desceuMais || {})[c] || [])[Number(k)]; if (!o) return;
  if (t.dataset.dmn) { const nv = normNomes(t.value).split(',')[0].trim(); if (normNomes.amb) { aviso(normNomes.av.join(' '), 'bad'); const txt = t.value; desenhar(); const f = document.querySelector('[data-dmn="' + CSS.escape(an) + '"]'); if (f) { f.value = txt; f.focus(); try { f.select(); } catch (er) {} } return; } o.n = nv; if (normNomes.av.length) aviso(normNomes.av.join(' '), 'bad'); }
  else { const v = numV(t.value); if (v !== '' && !(v > 0)) { aviso('Pallets do ressuprimento: só número maior que zero.', 'bad'); desenhar(); return; }
    // dono, 01/01/2027 (F-528): acima do que o produto tem, pergunta antes de gravar. Pallet incompleto conta como um no chão: 2,57 são 3
    const it = empItem(c), tot = it ? divisaoDesceu(it).tot : 0, soma = desceuMais(c).filter(x => x !== o).reduce((a, x) => a + n_(x.p), 0) + n_(v), era = o.p;
    if (tot > 0 && soma > Math.ceil(tot - 1e-9) && n_(v) > n_(era)) { const volta = () => { const f = document.querySelector('#v-empilhador [data-dmp="' + CSS.escape(an) + '"]'); if (f) { f.focus(); try { f.select(); } catch (er) {} } }; desenhar();
      janela('Foram mesmo ' + nf(v, 2) + ' pallets?', '<p><b>' + esc(it.prod) + '</b> tem <b>' + nf(tot, 2) + '</b> pallet(s) hoje pela amarração' + (soma > n_(v) ? ', e o ressuprimento somaria <b>' + nf(soma, 2) + '</b>' : '') + '. Cada pallet vale ponto para quem desceu.</p>', [
        ['Gravar ' + nf(v, 2), 'dng', () => { const L = (S.desceuMais || {})[c] || [], x = L.indexOf(o) >= 0 ? o : L.find(y => y.id && y.id === o.id); if (!x) { aviso('Esta linha saiu em outro PC: nada foi gravado.', 'bad'); return; } x.p = v; empAnotar(c); mudou(); desenhar(); setTimeout(volta, 0); }],
        ['Cancelar', '', () => { setTimeout(volta, 0); }]], 1); escCancela(); return; }
    o.p = v; }
  empAnotar(c); mudou(); desenhar();
});
$('v-empilhador').addEventListener('change', e => { const c = e.target.dataset && e.target.dataset.desc; if (c === undefined) return; S.desceu = S.desceu || {}; const v = normNomes(e.target.value), av = normNomes.av;
  if (normNomes.amb) { aviso(av.join(' '), 'bad'); const txt = e.target.value; desenhar(); const f = document.querySelector('#v-empilhador input[data-desc="' + CSS.escape(c) + '"]'); if (f) { f.value = txt; f.focus(); try { f.select(); } catch (er) {} } return; }   // F-084: não escolhe sozinho
  if (v) S.desceu[c] = v; else delete S.desceu[c]; empAnotar(c); mudou(); desenhar(); if (av.length) aviso(av.join(' '), 'bad'); });
