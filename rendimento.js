/* NOX P2 — Rendimento da carne (vem da planilha RENDIMENTOCARNE NOVO.xls e do "Código de produtos do Açougue").
   Para cada peça (traseiro, dianteiro, porco, coxão, pá): peso total × custo/kg, quebra, % de cada corte e coeficiente
   → custo de cada corte; com o preço de venda (próprio ou da tabela da loja) → venda, margem por corte e MARGEM FINAL.
   Contas iguais às da planilha:
     kg do corte = peso total × %            custo/kg ajustado = custo/kg ÷ quebra
     custo/kg do corte = ajustado × coeficiente   custo do corte = kg × custo/kg do corte
     venda = kg × preço (só cortes com preço)     MARGEM FINAL = (1 − Σ custo ÷ Σ venda) × 100
   Fica em M.rend (modelos, tabelas de preço por loja e cálculos salvos). */
'use strict';
let rdDestravado = false;   // custo e aproveitamento ficam travados; destrava com o cadeado
const REND_MODELOS = {
  traseiro: { nome: 'Boi — traseiro', peso: 124.3, custo: 4.85, quebra: 76, cortes: [
    ['Contra filé', '7955', 13.36, 1.2, 8.99], ['Filé mignon', '7757', 3.58, 1.5, 11.9], ['Picanha', '7931', 2.54, 1.5, 11.9], ['Alcatra com maminha', '7997', 8.11, 1.2, 8.99],
    ['Capa de filé', '7965', 2.74, 0.68, 5.49], ['Fraldinha', '6974', 1, 0.68, 6.99], ['Coxão mole', '7690', 14.21, 1, 6.49], ['Coxão duro', '8244', 8.03, 0.95, 5.99],
    ['Lagarto', '7744', 4.6, 0.95, 7.99], ['Patinho', '7702', 8.85, 0.95, 6.29], ['Músculo', '7774', 6.51, 0.6, 5.99], ['Sebo', '', 6.43, 0, ''], ['Osso', '', 17.36, 0, ''], ['Retalho (carne de segunda)', '7760', 2.68, 0, '']] },
  dianteiro: { nome: 'Boi — dianteiro', peso: 397.5, custo: 3, quebra: 76, cortes: [
    ['Acém', '7575', 55, 1.0077, 4.99], ['Costela', '2806', 14, 0.77, 3.99], ['Patinho (dianteiro)', '2070', 7, 1.4, 5.99], ['Sebo', '', 5, 0, ''], ['Osso', '', 19, 0, ''], ['Retalho', '7760', 0, 0, '']] },
  porco: { nome: 'Porco', peso: 233, custo: 4.7, quebra: 95, cortes: [
    ['Toucinho', '4224', 14.5, 0.5, 3.49], ['Barriga', '6721', 7, 1, 7.49], ['Pernil', '7041', 42.5, 1, 5.99], ['Bisteca', '7070', 20.75, 1.1, 7.99], ['Costela suína', '7111', 14.05, 1.1, 7.99], ['Pés', '', 1.2, 0, '']] },
  coxao: { nome: 'Coxão (peça)', peso: 156, custo: 3.7, quebra: 76.14, cortes: [
    ['Coxão mole', '7690', 23.92, 1.17, 7.99], ['Carne picada', '', 1.147, 0.6, 3.99], ['Coxão duro', '8244', 15.43, 1, 6.99], ['Lagarto', '7744', 7.78, 1, 6.99],
    ['Músculo', '7774', 10.93, 0.671, 4.99], ['Patinho', '7702', 14.78, 1.1, 6.99], ['Osso', '', 18.14, 0, ''], ['Sebo', '', 5.72, 0, '']] },
  pa: { nome: 'Pá', peso: 125.2, custo: 2.025, quebra: 90, cortes: [['Pá', '', 90, 1, 3.39], ['Retalho', '7760', 10, 0, '']] }
};
// Tabelas de preço das lojas (abas LOJA 1, 2 e 3 da planilha), pelo nome do corte
const REND_PRECOS = {
  '1': { 'Contra filé': 10.99, 'Filé mignon': 14.99, 'Picanha': 13.99, 'Alcatra com maminha': 10.99, 'Capa de filé': 5.99, 'Fraldinha': 6.99, 'Coxão mole': 9.89, 'Coxão duro': 8.99, 'Lagarto': 8.99, 'Patinho': 8.99, 'Músculo': 6.29, 'Acém': 5.99, 'Costela': 4.69, 'Pernil': 5.99, 'Bisteca': 7.49, 'Costela suína': 7.99, 'Barriga': 4.99, 'Toucinho': 2.99 },
  '2': { 'Contra filé': 7.79, 'Filé mignon': 11.9, 'Picanha': 11.9, 'Alcatra com maminha': 7.79, 'Capa de filé': 4.69, 'Fraldinha': 4.69, 'Coxão mole': 8.89, 'Coxão duro': 7.99, 'Lagarto': 7.99, 'Patinho': 7.79, 'Músculo': 5.49, 'Acém': 4.69, 'Costela': 3.99, 'Pernil': 5.99, 'Bisteca': 6.99, 'Costela suína': 6.99, 'Barriga': 4.99, 'Toucinho': 2.49 },
  '3': { 'Contra filé': 7.99, 'Filé mignon': 12.9, 'Picanha': 10.9, 'Alcatra com maminha': 7.99, 'Capa de filé': 5.29, 'Fraldinha': 5.29, 'Coxão mole': 6.99, 'Coxão duro': 5.99, 'Lagarto': 6.99, 'Patinho': 5.99, 'Músculo': 5.49, 'Acém': 4.79, 'Costela': 3.99, 'Pernil': 5.99, 'Bisteca': 6.99, 'Costela suína': 6.99, 'Barriga': 5.69, 'Toucinho': 2.99 }
};
function rendM() {
  M.rend = M.rend || {};
  if (M.rend.atual && M.rend.atual.tabela !== 'propria') M.rend.atual.tabela = 'propria';   // tabelas das lojas saíram (pedido de 06/12)
  const R = M.rend; if (!R.precos) R.precos = JSON.parse(JSON.stringify(REND_PRECOS)); if (!R.hist) R.hist = [];
  if (!R.atual) R.atual = rendNovo('traseiro');
  return R;
}
function rendNovo(tipo) {
  const m = REND_MODELOS[tipo], fx = ((M.rend || {}).fixos || {})[tipo] || {};
  return { tipo, data: (S && S.turno) || isoHoje(), peso: m.peso, custo: vaz(fx.custo) ? m.custo : fx.custo, quebra: vaz(fx.quebra) ? m.quebra : fx.quebra, tabela: 'propria', obs: '', cortes: m.cortes.map(c => ({ n: c[0], cod: c[1], pct: c[2], coef: c[3], preco: c[4], loja: '', quem: '' })) };
}
const precoCorte = (A, c) => { if (A.tabela === 'propria' || !A.tabela) return n_(c.preco); const t = (rendM().precos[A.tabela] || {}); const k = c.n.replace(/ \(.*\)$/, ''); return vaz(t[c.n]) ? (vaz(t[k]) ? 0 : n_(t[k])) : n_(t[c.n]); };
/** Todas as contas de um cálculo. */
function rendCalc(A) {
  const q = n_(A.quebra) / 100 || 1, aj = n_(A.custo) / q;
  const L = A.cortes.map(c => { const kg = n_(A.peso) * n_(c.pct) / 100, ckg = aj * n_(c.coef), custo = kg * ckg, pv = precoCorte(A, c), venda = pv > 0 ? kg * pv : 0;
    return Object.assign({}, c, { loja: s_(c.loja) || s_(A.loja), quem: s_(c.quem) || s_(A.quem), kg, ckg, custo, pv, venda, margem: venda > 0 ? (1 - custo / venda) * 100 : null }); });
  const pct = L.reduce((a, x) => a + n_(x.pct), 0), custo = L.reduce((a, x) => a + x.custo, 0), venda = L.reduce((a, x) => a + x.venda, 0), kgV = L.filter(x => x.venda > 0).reduce((a, x) => a + x.kg, 0);
  return { L, pct, aj, custoNf: n_(A.peso) * n_(A.custo), custo, venda, kgV, margem: venda > 0 ? (1 - custo / venda) * 100 : null, lucro: venda - custo, pm: kgV > 0 ? venda / kgV : 0 };
}
/* ---------- lançar os cortes na Expedição (somam em PESOS, para quem separou, e no KG da loja) ---------- */
function rendLancado(A) { const d = A.lancado; return d && A.id && ((expDia(d) || {}).rend || {})[A.id] ? d : null; }
function rendTirar(A) { const d = rendLancado(A); if (!d) return false; delete expDia(d).rend[A.id]; if (!Object.keys(expDia(d).rend).length) delete expDia(d).rend; delete A.lancado; return true; }
/** Guarda (ou atualiza) o cálculo na lista de salvos — o vínculo com a Expedição não se perde ao trocar de peça. */
const rendId = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);   // F-502: dois PCs podem salvar no mesmo instante
function rendGuardar(A) { const R = rendM(); A.id = A.id || rendId(); const cp = Object.assign(JSON.parse(JSON.stringify(A)), { em: new Date().toISOString(), por: quemAgora() }), ix = R.hist.findIndex(h => h.id === A.id); if (ix >= 0) R.hist[ix] = cp; else R.hist.push(cp); if (R.hist.length > 300) R.hist.shift(); }
let rendFora = [];
function rendLancar(A) {
  const C = rendCalc(A), lojas = {}; let n = 0;
  const conhecidas = (typeof expM === 'function' ? expM().lojas : []).map(String); rendFora = [];   // F-224/F-225: dizer o que ficou de fora
  C.L.forEach(x => { const l = s_(x.loja), q = normE(x.quem); if (!(x.kg > 0) || (!l && !q)) return;
    if (!l || !q) { rendFora.push(x.n + ' (falta ' + (l ? 'quem separou' : 'a loja') + ')'); return; }
    if (conhecidas.length && !conhecidas.includes(l)) { rendFora.push(x.n + ' (a loja ' + l + ' não existe)'); return; }
    const o = lojas[l] = lojas[l] || { itens: {}, kg: 0 }; o.itens[q] = (o.itens[q] || 0) + 1; o.kg = Math.round((o.kg + x.kg) * 1000) / 1000; n++; });
  if (!n) return 0;
  rendTirar(A); delete A.zerado; A.id = A.id || rendId(); A.lancado = A.data;
  const dia = expDia(A.data, true); dia.rend = dia.rend || {};
  dia.rend[A.id] = { em: new Date().toISOString(), por: quemAgora(), tipo: A.tipo, lojas };
  return n;
}
/** O cálculo da tela já está guardado (ou nem foi mexido)? */
function rendSalvo(A) { const so = o => JSON.stringify(Object.assign({}, o, { em: 0, por: 0, lancado: 0, zerado: 0 })), pad = rendNovo(A.tipo);
  return (vaz(A.peso) && !A.loja && !A.quem && A.cortes.every(c => !c.loja && !c.quem)) || ['peso', 'custo', 'quebra', 'loja', 'quem', 'cortes'].every(k => JSON.stringify(A[k] || '') === JSON.stringify(pad[k] || '')) || rendM().hist.some(h => h.id === A.id && so(h) === so(A)); }
/** Depois de lançada, a tela recebeu outra peça? (F-386, 26/12) Pergunta quando o peso mudou, quando a loja e a data mudaram, ou quando a loja mudou depois do "Voltar ao padrão":
    sem perguntar, a segunda peça da mesma loja (ou da noite seguinte) apagava a primeira (F-412). */
function rendOutraPeca(A, segue) {
  const d = rendLancado(A), h = d && rendM().hist.find(x => x.id === A.id); if (!h) { segue(); return; }
  const lojas = X => [...new Set(rendCalc(X).L.filter(x => x.kg > 0).map(x => s_(x.loja)).filter(Boolean))].sort().join(', '), peso = n_(h.peso) !== n_(A.peso), loja = lojas(h) !== lojas(A), data = h.data !== A.data;
  if (!(peso || (loja && (data || A.zerado)))) { segue(); return; }
  const desc = X => '<b>' + nf(n_(X.peso), 3) + ' kg</b>' + (lojas(X) ? ' · loja ' + esc(lojas(X)) : '') + (data ? ' · ' + br(X.data) : '');
  janela('É outra peça?', '<p>Já está na Expedição de ' + br(d) + ': ' + desc(h) + '.<br>Agora na tela: ' + desc(A) + '.</p>',
    // só o peso mudou: o mais provável é correção, e o Enter corrige; no resto, e na peça de um dia já fechado (a tela ficou da noite anterior), o Enter guarda as duas
    ((duas, mesma) => (peso && !loja && !data && !A.zerado && !(diaFechado(d) && d !== S.turno) ? [mesma, duas] : [duas, mesma]).map((b, k) => [b[0], k ? '' : 'pri', b[1]]).concat([['Cancelar', '', null]]))(
      ['Outra peça: ficam as duas', () => { A.id = rendId(); delete A.lancado; delete A.zerado; return segue(); }], ['É a mesma: corrigir', () => { delete A.zerado; return segue(); }]));
}
/** A data da peça é de um dia já fechado (a tela ficou aberta da noite anterior)? Pergunta antes de lançar nele (F-409, 26/12). */
function rendDiaFechado(A, segue) {   // devolve false quando abriu a janela (a pergunta de antes não a fecha)
  if (!diaFechado(A.data) || A.data === S.turno || rendLancado(A) === A.data) { segue(); return; }
  janela('De que dia é esta peça?', '<p>A data na tela é <b>' + br(A.data) + '</b>, um dia já fechado. O turno de agora é <b>' + br(S.turno) + '</b>.</p>',
    [['Do turno de ' + br(S.turno), 'pri', () => { A.data = S.turno; segue(); }], ['De ' + br(A.data) + ' mesmo', '', segue], ['Cancelar', '', null]]);
  return false;
}
/** Data para uma peça nova: a da tela, a não ser que seja de um dia já fechado. */
const rendDataNova = A => !A.data || diaFechado(A.data) ? S.turno : A.data;
/** F-226: o que está na Expedição ainda é igual ao que um lançamento de agora faria? */
function rendDiferente(A) {
  const d = rendLancado(A); if (!d) return false; if (A.data !== d) return true;
  const agora = {}, C = rendCalc(A), conhecidas = (typeof expM === 'function' ? expM().lojas : []).map(String);
  C.L.forEach(x => { const l = s_(x.loja), q = normE(x.quem); if (!l || !q || !(x.kg > 0) || (conhecidas.length && !conhecidas.includes(l))) return; const o = agora[l] = agora[l] || { itens: {}, kg: 0 }; o.itens[q] = (o.itens[q] || 0) + 1; o.kg = Math.round((o.kg + x.kg) * 1000) / 1000; });
  const txt = L => Object.keys(L).sort().map(l => l + ':' + L[l].kg + ':' + Object.keys(L[l].itens).sort().map(q => q + '=' + L[l].itens[q]).join(',')).join(';');
  return txt(agora) !== txt(expDia(d).rend[A.id].lojas);
}
const rm = v => 'R$ ' + (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
TELAS.rendimento = function () {
  const R = rendM(), A = R.atual, C = rendCalc(A), lojas = Object.keys(R.precos).sort((a, b) => Number(a) - Number(b));
  let h = topo('Rendimento carne', 'Quanto rende cada peça, quanto custa cada corte e a margem final com o preço de venda da loja. Contas iguais às da planilha de rendimento.',
    '<div class="bar" style="margin:0">' + (rendLancado(A) ? (rendDiferente(A) ? '<span class="st w">Na Expedição de ' + br(rendLancado(A)) + ', mas DESATUALIZADO — aperte Atualizar</span>' : '<span class="st ok">Na Expedição de ' + br(rendLancado(A)) + '</span>') + '<button class="bt" id="rdLancar" title="Atualiza o que está na Expedição com os valores de agora">Atualizar na Expedição</button><button class="bt" id="rdTirarExp">Tirar da Expedição</button>' : '<button class="bt" id="rdLancar" title="Cada corte com Loja e Quem separou vira 1 item de PESOS para quem separou, e o kg entra no KG da loja, na Expedição do dia da Data">Lançar na Expedição</button>') + '<button class="bt" id="rdNova" title="Começa outro cálculo do mesmo tipo de peça, sem loja nem quem separou. O que já foi lançado ou salvo fica.">Nova peça</button><button class="bt pri" id="rdPdf">' + (typeof ICO !== 'undefined' ? ICO.pdf : '') + 'PDF do cálculo</button><button class="bt" id="rdSalvar">Salvar cálculo</button></div>');
  h += '<div class="card pad"><div class="flds">' +
    '<label class="f">Peça<select class="in" id="rdTipo" style="min-width:170px">' + Object.keys(REND_MODELOS).map(k => '<option value="' + k + '"' + (A.tipo === k ? ' selected' : '') + '>' + esc(REND_MODELOS[k].nome) + '</option>').join('') + '</select></label>' +
    '<label class="f">Data<input class="in" type="date" data-rd="data" value="' + esc(A.data) + '"></label>' +
    '<label class="f">Peso total (kg)<input class="in" inputmode="decimal" data-rd="peso" style="width:110px" value="' + (vaz(A.peso) ? '' : nf(A.peso, 3)) + '"></label>' +
    '<label class="f">Custo (R$/kg)<input class="in" inputmode="decimal" data-rd="custo" style="width:100px" value="' + nf(A.custo, 3) + '"' + (rdDestravado ? '' : ' readonly title="Travado — clique no cadeado para mudar"') + '></label>' +
    '<label class="f" title="Quanto sobra depois da quebra (perda de água, limpeza). 76 = 76%">Aproveitamento (%)<input class="in" inputmode="decimal" data-rd="quebra" style="width:90px" value="' + nf(A.quebra, 2) + '"' + (rdDestravado ? '' : ' readonly') + '></label>' +
    '<label class="f" title="A peça inteira vai para uma loja só: todos os cortes ficam com esta loja">Loja (peça inteira)<input class="in" inputmode="numeric" data-rd="loja" style="width:80px" placeholder="nº" value="' + esc(A.loja || '') + '"></label>' +
    '<label class="f" title="Quem separou todos os cortes">Quem separou (todos)<input class="in" list="dlRdEq" data-rd="quem" style="width:140px" placeholder="nome" value="' + esc(A.quem || '') + '"></label>' +
    '<label class="f">&nbsp;<button class="bt" id="rdTrava" title="Custo e aproveitamento ficam travados para não mudar sem querer">' + (rdDestravado ? '🔓 Travar custo e aproveitamento' : '🔒 Destravar custo e aproveitamento') + '</button></label></div>' +
    '<p class="hint" style="margin:6px 0 0">Nota: custo total da peça ' + rm(C.custoNf) + ' · custo/kg depois da quebra ' + rm(C.aj) + (Math.abs(C.pct - 100) > 0.05 ? ' · <span class="st w">soma dos % = ' + nf(C.pct, 2) + '% (o certo é 100%)</span>' : '') + '</p></div>';
  h += kpis([[C.margem === null ? '—' : nf(C.margem, 1) + '%', 'margem final', C.margem !== null && C.margem < 15], [rm(C.venda), 'venda total'], [rm(C.custo), 'custo dos cortes'], [rm(C.lucro), 'lucro bruto', C.lucro < 0], [nf(C.kgV, 1) + ' kg', 'kg de venda'], [rm(C.pm), 'preço médio de venda']]);
  h += '<div class="tw"><table class="lt rdTab"><thead><tr><th>Corte</th><th>Código</th><th class="n">% rendimento</th><th class="n">Kg</th><th class="n">Coeficiente</th><th class="n">Custo R$/kg</th><th class="n">Custo do corte</th><th class="n">Preço venda</th><th class="n">Venda</th><th class="n">Margem</th><th>Loja</th><th>Quem separou</th><th></th></tr></thead><tbody>' +
    C.L.map((x, k) => '<tr' + (x.venda ? '' : ' class="pz"') + '><td><input class="in" data-rc="' + k + '.n" value="' + esc(x.n) + '" title="' + esc(x.n) + '" style="width:150px"></td><td><input class="in" data-rc="' + k + '.cod" value="' + esc(x.cod) + '" style="width:80px"></td>' +
      '<td class="n"><input class="in" inputmode="decimal" data-rc="' + k + '.pct" value="' + nf(x.pct, 3) + '" style="width:80px"></td><td class="n">' + nf(x.kg, 3) + '</td>' +
      '<td class="n"><input class="in" inputmode="decimal" data-rc="' + k + '.coef" value="' + nf(x.coef, 4) + '" style="width:80px"></td><td class="n">' + rm(x.ckg) + '</td><td class="n">' + rm(x.custo) + '</td>' +
      '<td class="n">' + (A.tabela === 'propria' ? '<input class="in" inputmode="decimal" data-rc="' + k + '.preco" value="' + (vaz(x.preco) ? '' : nf(x.preco, 2)) + '" placeholder="—" style="width:80px">' : (x.pv ? rm(x.pv) : '—')) + '</td>' +
      '<td class="n">' + (x.venda ? rm(x.venda) : '—') + '</td><td class="n">' + (x.margem === null ? '—' : '<span class="' + (x.margem < 0 ? 'bd' : '') + '">' + nf(x.margem, 1) + '%</span>') + '</td><td><input class="in" inputmode="numeric" data-rc="' + k + '.loja" value="' + esc(s_(A.cortes[k].loja)) + '" placeholder="' + esc(A.loja || 'nº') + '" style="width:60px"></td><td><input class="in" list="dlRdEq" data-rc="' + k + '.quem" value="' + esc(s_(A.cortes[k].quem)) + '" placeholder="' + esc(A.quem || 'nome') + '" style="width:120px"></td><td><button class="ac" data-rcx="' + k + '" title="Tirar o corte">×</button></td></tr>').join('') +
    '<tr class="tot"><td>TOTAL</td><td></td><td class="n">' + nf(C.pct, 2) + '%</td><td class="n">' + nf(n_(A.peso), 3) + '</td><td></td><td></td><td class="n">' + rm(C.custo) + '</td><td></td><td class="n">' + rm(C.venda) + '</td><td class="n">' + (C.margem === null ? '—' : nf(C.margem, 1) + '%') + '</td><td></td><td></td><td></td></tr></tbody></table></div><datalist id="dlRdEq">' + (typeof expM === 'function' ? expM().equipe : []).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>' +
    '<div class="bar"><button class="bt sm" id="rdAdd">+ Corte</button><button class="bt sm" id="rdPadrao">Voltar ao padrão da planilha</button><span class="hint">Linha cinza = corte sem preço (sebo, osso…): entra no custo, não na venda. Campos de número aceitam conta (ex.: 120+4,3).</span></div>';
  // cálculos salvos
  if (R.hist.length) h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Cálculos salvos</h3></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Data</th><th>Peça</th><th class="n">Peso</th><th class="n">Custo/kg</th><th class="n">Venda</th><th class="n">Margem</th><th>Preço</th><th></th></tr></thead><tbody>' +
    R.hist.slice().reverse().map((x, k) => { const c = rendCalc(x), i = R.hist.length - 1 - k; return '<tr><td>' + br(x.data) + '</td><td>' + esc(REND_MODELOS[x.tipo] ? REND_MODELOS[x.tipo].nome : x.tipo) + '</td><td class="n">' + nf(n_(x.peso), 1) + ' kg</td><td class="n">' + rm(n_(x.custo)) + '</td><td class="n">' + rm(c.venda) + '</td><td class="n">' + (c.margem === null ? '—' : nf(c.margem, 1) + '%') + '</td><td>' + (x.tabela === 'propria' ? 'próprio' : 'loja ' + esc(x.tabela)) + '</td><td><button class="ac" data-rhab="' + i + '">Abrir</button> <button class="ac" data-rhx="' + i + '">Apagar</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
  $('v-rendimento').innerHTML = h;
};
/** F-433 (26/12): a data digitada pelo teclado só redesenha a tela ao sair do campo (com o botão do mouse apertado, espera soltar). */
let rdData = false;
function rdDataValer() { if (!rdData || (typeof ctApertado !== 'undefined' && ctApertado)) return; rdData = false; if (telaAtual === 'rendimento') desenhar(); }
$('v-rendimento').addEventListener('focusout', e => { if (e.target.dataset && e.target.dataset.rd === 'data') setTimeout(rdDataValer); });
document.addEventListener('pointerup', () => { if (rdData) setTimeout(rdDataValer); }, true);
$('v-rendimento').addEventListener('change', e => {
  const t = e.target, R = rendM(), A = R.atual;
  if (t.id === 'rdTipo') { const tipo = t.value, trocar = () => { const novo = rendNovo(tipo); novo.data = rendDataNova(A); novo.tabela = A.tabela; R.atual = novo; salvar(); desenhar(); };
    // F-222 (25/12): com peso digitado e não salvo, uma seta na lista Peça não descarta mais o cálculo sem perguntar
    const so = o => JSON.stringify(Object.assign({}, o, { em: 0, por: 0 })), salvo = R.hist.some(h => h.id === A.id && so(h) === so(A));
    const pad = rendNovo(A.tipo), intacto = ['peso', 'custo', 'quebra', 'loja', 'quem', 'cortes'].every(k => JSON.stringify(A[k] || '') === JSON.stringify(pad[k] || ''));   // F-231: o peso vem preenchido da planilha
    if (intacto || salvo) { trocar(); return; }
    t.value = A.tipo; janela('Trocar a peça?', '<p>O cálculo que está na tela não foi salvo e será descartado.</p>', [['Trocar', 'dng', trocar], ['Cancelar', '', null]], 1); return; }
  if (t.id === 'rdTab') { A.tabela = t.value; salvar(); desenhar(); return; }
  if (t.dataset.rd) { const k = t.dataset.rd; if ((k === 'custo' || k === 'quebra') && !rdDestravado) { desenhar(); return; } if (k === 'loja') { A.loja = String(Number(s_(t.value).replace(/\D/g, '')) || ''); A.cortes.forEach(c => { c.loja = ''; }); salvar(); desenhar(); return; }
    if (k === 'quem') { const v = normE(t.value), eq = typeof expM === 'function' ? expM().equipe : []; A.quem = eq.find(x => normE(x) === v) || eq.find(x => v && normE(x).indexOf(v) === 0) || (v ? t.value.trim().toUpperCase() : ''); A.cortes.forEach(c => { c.quem = ''; }); salvar(); desenhar(); return; }
    if (k === 'data') { if (t.value) A.data = t.value; rdData = true; salvar(); return; }   // redesenhar a cada número tirava o cursor no meio da data (F-433)
    else { const v = contaV(t.value); if (v === '' || v < 0 || (k === 'custo' && v <= 0) || (k === 'quebra' && (v <= 0 || v > 100))) { aviso(k === 'quebra' ? 'Aproveitamento: de 1 a 100%.' : k === 'custo' ? 'Custo: número maior que zero.' : 'Só número.', 'bad'); desenhar(); return; } A[k] = v; if (k === 'custo' || k === 'quebra') { R.fixos = R.fixos || {}; const fx = R.fixos[A.tipo] = R.fixos[A.tipo] || {}; fx[k] = v; } } salvar(); desenhar(); return; }
  if (t.dataset.rc) { const [k, f] = t.dataset.rc.split('.'), c = A.cortes[Number(k)]; if (f === 'n' || f === 'cod') c[f] = t.value.trim(); else if (f === 'loja') c.loja = String(Number(t.value) || ''); else if (f === 'quem') { const v = normE(t.value), eq = typeof expM === 'function' ? expM().equipe : []; c.quem = eq.find(x => normE(x) === v) || eq.find(x => v && normE(x).indexOf(v) === 0) || (v ? t.value.trim().toUpperCase() : ''); } else { const v = contaV(t.value); if (v === '' && f !== 'preco') { aviso('Só número.', 'bad'); desenhar(); return; }
      if (f === 'pct' && v !== '' && (v < 0 || v > 100)) { aviso('% de rendimento: de 0 a 100.', 'bad'); desenhar(); return; }   // F-221
      c[f] = v; } salvar(); desenhar(); return; }
  if (t.dataset.rp) { const [l, n] = t.dataset.rp.split('|'), v = contaV(t.value); if (v === '') delete R.precos[l][n]; else R.precos[l][n] = v; salvar(); desenhar(); return; }
});
$('v-rendimento').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const R = rendM(), A = R.atual;
  if (t.id === 'rdLancar') { rendOutraPeca(A, () => rendDiaFechado(A, () => { const n = rendLancar(A); if (!n) { aviso(rendFora.length ? 'Nada foi lançado: ' + rendFora.join(', ') + '.' : 'Preencha Loja e Quem separou nos cortes que foram para as lojas.', 'bad'); return; } rendGuardar(A); salvar(); desenhar(); aviso(n + ' corte(s) lançados em PESOS na Expedição de ' + br(A.data) + '.' + (rendFora.length ? ' FICARAM DE FORA: ' + rendFora.join(', ') + '.' : ''), rendFora.length ? 'bad' : ''); })); return; }
  if (t.id === 'rdTirarExp') { const d = rendLancado(A); if (rendTirar(A)) { rendGuardar(A); salvar(); desenhar(); aviso('Cortes tirados da Expedição de ' + br(d) + '.'); } return; }
  if (t.id === 'rdTrava') { rdDestravado = !rdDestravado; desenhar(); return; }
  if (t.id === 'rdAdd') { A.cortes.push({ n: 'Novo corte', cod: '', pct: 0, coef: 1, preco: '' }); salvar(); desenhar(); return; }
  if (t.dataset.rcx !== undefined) { const k = Number(t.dataset.rcx); janela('Apagar este corte?', '<p>' + esc((A.cortes[k] || {}).n || 'Corte') + '</p>', [['Apagar', 'dng', () => { A.cortes.splice(k, 1); salvar(); desenhar(); }], ['Cancelar', '', null]], 1); return; }   // F-223
  if (t.id === 'rdPadrao') { janela('Voltar ao padrão da planilha?', '<p>Os % e coeficientes de ' + esc(REND_MODELOS[A.tipo].nome) + ' voltam aos da planilha (o peso, o custo e a data ficam).</p>', [['Voltar', 'pri', () => { const n = rendNovo(A.tipo); ['data', 'peso', 'custo', 'tabela', 'id', 'lancado'].forEach(k => { if (A[k] !== undefined) n[k] = A[k]; }); if (rendLancado(A)) n.zerado = 1; R.atual = n; salvar(); desenhar(); }], ['Cancelar', '', null]]); return; }
  if (t.id === 'rdAddLj') { const l = String(Number($('rdNovaLj').value) || ''); if (!l || l === '0') { aviso('Informe o número da loja.', 'bad'); return; } if (!R.precos[l]) R.precos[l] = {}; salvar(); desenhar(); aviso('Tabela da loja ' + l + ' criada: preencha os preços.'); return; }
  if (t.id === 'rdSalvar') { rendOutraPeca(A, () => { A.id = A.id || rendId(); const ix = R.hist.findIndex(h => h.id === A.id); if (ix >= 0) R.hist.splice(ix, 1); R.hist.push(Object.assign(JSON.parse(JSON.stringify(A)), { em: new Date().toISOString(), por: quemAgora() })); if (R.hist.length > 300) R.hist.shift(); salvar(); desenhar(); aviso('Cálculo salvo.'); }); return; }
  if (t.id === 'rdNova') { const nova = () => { const n = rendNovo(A.tipo); ['custo', 'tabela'].forEach(k => { if (A[k] !== undefined) n[k] = A[k]; }); n.data = rendDataNova(A); n.peso = ''; R.atual = n; salvar(); desenhar(); const p = document.querySelector('#v-rendimento [data-rd="peso"]'); if (p) { p.focus(); p.select(); } aviso('Nova peça: digite o peso, as lojas e quem separou.'); };
    if (rendSalvo(A)) { nova(); return; } janela('Começar outra peça?', '<p>O cálculo que está na tela não foi salvo nem lançado e será descartado.</p>', [['Começar', 'dng', nova], ['Cancelar', '', null]], 1); return; }
  if (t.dataset.rhab !== undefined) { const abrir = () => { R.atual = JSON.parse(JSON.stringify(R.hist[Number(t.dataset.rhab)])); salvar(); desenhar(); window.scrollTo(0, 0); };
    if (rendSalvo(A)) { abrir(); return; }
    janela('Abrir outro cálculo?', '<p>O cálculo que está na tela não foi salvo e será descartado.</p>', [['Abrir', 'dng', abrir], ['Cancelar', '', null]], 1); return; }
  if (t.dataset.rhx !== undefined) { const h = R.hist[Number(t.dataset.rhx)]; janela('Apagar este cálculo salvo?', rendLancado(h) ? '<p>Os cortes dele também saem da Expedição de ' + br(rendLancado(h)) + '.</p>' : '', [['Apagar', 'dng', () => { rendTirar(h); if (R.atual.id === h.id) delete R.atual.lancado; const j = R.hist.indexOf(h); if (j >= 0) R.hist.splice(j, 1); salvar(); desenhar(); }], ['Cancelar', '', null]]); return; }
  if (t.id === 'rdPdf') { const doc = gerarPdf([folhaRendimento(A)], 'l'); if (doc) await baixarArquivo('RENDIMENTO_' + A.tipo.toUpperCase() + '_' + A.data.split('-').reverse().join('-') + '.pdf', doc.output('arraybuffer')); }
});
function folhaRendimento(A) {
  const C = rendCalc(A);
  return { titulo: 'Rendimento — ' + REND_MODELOS[A.tipo].nome, sub: br(A.data) + ' · ' + nf(n_(A.peso), 3) + ' kg × ' + rm(n_(A.custo)) + '/kg · aproveitamento ' + nf(n_(A.quebra), 2) + '% · preço ' + (A.tabela === 'propria' ? 'próprio' : 'da loja ' + A.tabela), blocos: [
    { cols: ['Corte', 'Código', '% rend.', 'Kg', 'Coef.', 'Custo R$/kg', 'Custo', 'Preço venda', 'Venda', 'Margem', 'Loja', 'Separou'], w: [0, 44, 44, 54, 40, 58, 62, 58, 66, 48, 34, 70], num: [2, 3, 4, 5, 6, 7, 8, 9], fonte: 8,
      rows: C.L.map(x => R([x.n, x.cod || '', nf(x.pct, 2) + '%', nf(x.kg, 3), nf(x.coef, 4), nf(x.ckg, 2), nf(x.custo, 2), x.pv ? nf(x.pv, 2) : '—', x.venda ? nf(x.venda, 2) : '—', x.margem === null ? '—' : nf(x.margem, 1) + '%', x.loja || '', x.quem || ''], x.venda ? '' : 'pz'))
        .concat([R(['TOTAL', '', nf(C.pct, 2) + '%', nf(n_(A.peso), 3), '', '', nf(C.custo, 2), '', nf(C.venda, 2), C.margem === null ? '—' : nf(C.margem, 1) + '%', '', ''], 'tot')]),
      depois: ['MARGEM FINAL: ' + (C.margem === null ? '—' : nf(C.margem, 2) + '%') + ' · Lucro bruto: ' + rm(C.lucro) + ' · Preço médio de venda: ' + rm(C.pm) + '/kg · Kg de venda: ' + nf(C.kgV, 3)] }] };
}
