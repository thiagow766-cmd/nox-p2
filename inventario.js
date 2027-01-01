/* NOX P2 — Inventário do açougue (portado das abas Inventário, Inventário — resumo e Folha de inventário da planilha de Triagem).
   Uma linha por pallet: digita Cód., Fornecedor, Peso bruto, Caixas e Tara do palete. Tara da caixa, Peças/cx e Tara da embalagem
   vêm do Banco de tara (código + fornecedor) e podem ser trocadas à mão.
   Peso líquido = bruto − caixas × tara da caixa − caixas × peças/cx × tara emb (g) ÷ 1000 − tara do palete.  Kg líquido/cx = líquido ÷ caixas. */
'use strict';
const INV_CAMPOS = ['cod', 'prod', 'forn', 'bruto', 'cx', 'taraCx', 'pcs', 'te', 'taraPal', 'obs'];
const INV_AUTO = ['prod', 'taraCx', 'pcs', 'te'];   // preenchidos pelo app enquanto não forem mexidos à mão
const INV_NUM = ['bruto', 'cx', 'taraCx', 'pcs', 'te', 'taraPal'];
let invAba = 'lanc';

function invM() {
  if (!M.inv) M.inv = {};
  const I = M.inv;
  if (!I.atual) I.atual = { data: isoHoje(), resp: M.resp || RESP_PADRAO, linhas: [] };
  if (!I.hist) I.hist = [];
  return I;
}
const invAtual = () => invM().atual;
/** Número digitado no jeito brasileiro: "1.068,5" → 1068.5; "1068.5" → 1068.5; vazio → ''. */
function numInv(v) {
  let t = s_(v).trim().replace(/\s/g, ''); if (!t) return '';
  if (t.indexOf(',') >= 0 || /^[1-9]\d{0,2}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');   // "1.068" escrito como texto é mil e sessenta e oito
  const x = Number(t); return isNaN(x) ? '' : x;
}
const fmtN = (v, d) => vaz(v) || v === '' ? '' : String(Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).replace('.', ',');
/** Nome do produto pelos cadastros (Paletização, Memória, Banco de tara). */
function prodDeCod(c) { c = cod_(c); if (!c) return ''; return (M.pal[c] && M.pal[c].prod) || (M.mem[c] && M.mem[c].prod) || ((M.banco[c] || [])[0] || {}).prod || ''; }
/** Tara do banco para código + fornecedor (se o produto só tem um fornecedor no banco, usa ele). */
function taraInv(c, forn) {
  const l = M.banco[cod_(c)] || []; if (!l.length) return null;
  const nfo = normForn(forn); const rec = L => L.slice().sort((a, b) => dnum(b.data) - dnum(a.data))[0];   // a tara mais recente
  let b = nfo ? rec(l.filter(x => normForn(x.forn) === nfo)) : null;
  if (!b && !nfo && new Set(l.map(x => normForn(x.forn))).size === 1) b = rec(l);
  return b || null;
}
/** Preenche o que é automático (sem passar por cima do que foi digitado à mão). */
function autoInv(r) {
  r.man = r.man || {};
  if (!r.man.prod) r.prod = prodDeCod(r.cod) || r.prod || '';
  if (r.cod && !r.forn) { const l = M.banco[cod_(r.cod)] || []; if (l.length && new Set(l.map(x => normForn(x.forn))).size === 1 && l[0].forn) { r.forn = l[0].forn; r.fornAuto = 1; } }
  const b = taraInv(r.cod, r.forn);
  if (!r.man.taraCx) r.taraCx = b && !vaz(b.cx) ? n_(b.cx) : '';
  if (!r.man.pcs) r.pcs = b && !vaz(b.pcs) ? n_(b.pcs) : '';
  if (!r.man.te) r.te = b && !vaz(b.te) ? n_(b.te) : '';
}
/** O código da linha mudou para c. O nome que o app pôs sai com o código velho; o digitado à mão fica se o app não conhece o código novo (F-395, 27/12).
    nomeMao guarda o digitado: enquanto se digita, o código passa por outros que podem existir. */
function nomeInv(r, c) {
  r.man = r.man || {}; if (r.nomeCopia) { delete r.nomeCopia; delete r.nomeMao; }   // o nome veio com o pallet copiado: é do produto de antes (F-480, 27/12)
  else if (r.man.prod && r.prod && r.prod !== prodDeCod(r.cod)) r.nomeMao = r.prod;
  const n = prodDeCod(c); r.prod = n || r.nomeMao || ''; if (!n && r.nomeMao) r.man.prod = true; else delete r.man.prod;
}
/** Conta de uma linha. */
function calcInv(r) {
  const cx = n_(r.cx), bruto = r.bruto === '' || vaz(r.bruto) ? null : n_(r.bruto);
  const tCx = cx * n_(r.taraCx), tEmb = cx * n_(r.pcs) * n_(r.te) / 1000, tPal = n_(r.taraPal);
  const liq = bruto === null ? null : Math.round((bruto - tCx - tEmb - tPal) * 1000) / 1000;
  return { cx, bruto, tCx, tEmb, tPal, liq, kgcx: liq !== null && cx > 0 ? Math.round(liq / cx * 1000) / 1000 : null };
}
const linhaUsada = r => INV_CAMPOS.some(k => k !== 'prod' && !vaz(r[k]) && r[k] !== '');
/** Resumo por código + fornecedor (aba "Inventário — resumo"). */
function resumoInv(linhas) {
  const g = {}, ord = [];
  linhas.filter(r => r.cod).forEach(r => { const k = cod_(r.cod) + '|' + normForn(r.forn), c = calcInv(r);
    if (!g[k]) { g[k] = { cod: cod_(r.cod), prod: r.prod || prodDeCod(r.cod), forn: r.forn || '', pal: 0, cx: 0, bruto: 0, taraCE: 0, taraPal: 0, liq: 0, falta: 0, cxP: 0 }; ord.push(k); }
    const o = g[k]; o.pal++; o.cx += c.cx; o.taraPal += c.tPal; o.taraCE += c.tCx + c.tEmb;
    if (c.bruto === null || !(c.liq > 0)) o.falta++;   // líquido zero ou negativo é erro de digitação: falta pesar, não desconta (F-419)
    else { o.bruto += c.bruto; o.liq += c.liq; o.cxP += c.cx; } });
  const L = ord.map(k => g[k]).sort((a, b) => (a.prod || '').localeCompare(b.prod || '') || a.forn.localeCompare(b.forn));
  L.forEach(o => { o.kgcx = o.cxP > 0 && o.liq ? o.liq / o.cxP : null; });
  const T = L.reduce((t, o) => { ['pal', 'cx', 'bruto', 'taraCE', 'taraPal', 'liq', 'falta', 'cxP'].forEach(k => { t[k] += o[k]; }); return t; }, { pal: 0, cx: 0, bruto: 0, taraCE: 0, taraPal: 0, liq: 0, falta: 0, cxP: 0 });
  return { L, T };
}

/* ================= tela ================= */
TELAS.inventario = function () {
  const I = invM(), A = I.atual, Rs = resumoInv(A.linhas);
  let h = topo('Inventário do açougue', 'Uma linha por pallet: digite Cód., Fornecedor, Peso bruto, Caixas e Tara do palete. Colunas cinza são automáticas (vêm do Banco de tara e podem ser trocadas à mão).',
    '<div class="bar" style="margin:0"><button class="bt" id="ivBranco">' + ICO.doc + 'Folha em branco (PDF)</button><button class="bt" id="ivPdf"' + (A.linhas.length ? '' : ' disabled') + '>' + ICO.doc + 'PDF do inventário</button><button class="bt" id="ivXls"' + (A.linhas.length ? '' : ' disabled') + '>' + ICO.xls + 'Planilha (.xlsx)</button><label class="bt" for="ivXl">' + ICO.xls + 'Trazer da planilha</label><input type="file" id="ivXl" accept=".xlsx" hidden></div>');
  h += '<div class="bar"><label class="f">Data<input class="in" type="date" id="ivData" value="' + esc(A.data || '') + '"></label><label class="f">Responsável<input class="in" id="ivResp" value="' + esc(A.resp || '') + '" style="width:180px"></label>' +
    '<span class="sp" style="flex:1"></span><button class="bt" id="ivArq"' + (A.linhas.length ? '' : ' disabled') + '>Guardar e começar outro</button></div>';
  h += kpisInv();
  h += '<div class="tabs">' + [['lanc', 'Lançamento'], ['res', 'Resumo'], ['hist', 'Inventários guardados' + (I.hist.length ? ' · ' + I.hist.length : '')]].map(a => '<button data-ia="' + a[0] + '" class="' + (invAba === a[0] ? 'on' : '') + '">' + a[1] + '</button>').join('') + '</div>';
  if (invAba === 'res') h += tabelaResumoInv(Rs);
  else if (invAba === 'hist') h += histInv();
  else h += tabelaLancInv(A);
  $('v-inventario').innerHTML = h;
};
function tabelaLancInv(A) {
  const cods = Object.keys(M.pal).concat(Object.keys(M.mem), Object.keys(M.banco)).filter((c, k, a) => !ehAtac(c) && a.indexOf(c) === k).slice(0, 1500);
  const inp = (k, i, v, cls, extra) => '<input class="in ' + (cls || '') + '" data-ik="' + k + '" data-ii="' + i + '"' + (INV_NUM.indexOf(k) >= 0 ? ' inputmode="decimal"' : '') + ' value="' + esc(v === '' || vaz(v) ? '' : (INV_NUM.indexOf(k) >= 0 ? fmtN(v, 3) : v)) + '"' + (extra || '') + '>';
  let h = '<datalist id="ivCods">' + cods.map(c => '<option value="' + esc(c) + '">' + esc(prodDeCod(c)) + '</option>').join('') + '</datalist><datalist id="ivForns">' + fornecedores().map(f => '<option value="' + esc(f) + '">').join('') + '</datalist>';
  h += '<div class="tw"><table class="lt inv"><thead><tr><th class="n">Pallet</th><th>Cód. interno</th><th>Produto</th><th>Fornecedor</th><th class="n">Peso bruto (kg)</th><th class="n">Caixas</th><th class="n au">Tara caixa (kg)</th><th class="n au">Peças/cx</th><th class="n au">Tara emb (g/peça)</th><th class="n">Tara do palete (kg)</th><th class="n">Peso líquido (kg)</th><th class="n">Kg líquido/cx</th><th>Observação</th><th></th></tr></thead><tbody>' +
    A.linhas.map((r, i) => { const c = calcInv(r), m = r.man || {};
      return '<tr data-ir="' + i + '"><td class="n">' + (i + 1) + '</td><td>' + inp('cod', i, r.cod, 'w', ' list="ivCods" inputmode="numeric" style="width:86px"') + '</td><td>' + inp('prod', i, r.prod, 'ww' + (m.prod ? '' : ' auto'), ' style="width:190px" title="' + esc(r.prod || '') + '"') + '</td><td>' + inp('forn', i, r.forn, '', ' list="ivForns" style="width:96px"') + '</td>' +
        '<td class="n">' + inp('bruto', i, r.bruto, 'nm', ' inputmode="decimal" style="width:78px"') + '</td><td class="n">' + inp('cx', i, r.cx, 'nm', ' inputmode="numeric" style="width:48px"') + '</td>' +
        '<td class="n">' + inp('taraCx', i, r.taraCx, 'nm' + (m.taraCx ? '' : ' auto'), ' inputmode="decimal" style="width:54px"') + '</td><td class="n">' + inp('pcs', i, r.pcs, 'nm' + (m.pcs ? '' : ' auto'), ' inputmode="numeric" style="width:48px"') + '</td><td class="n">' + inp('te', i, r.te, 'nm' + (m.te ? '' : ' auto'), ' inputmode="decimal" style="width:54px"') + '</td>' +
        '<td class="n">' + inp('taraPal', i, r.taraPal, 'nm', ' inputmode="decimal" style="width:54px"') + '</td><td class="n" data-iliq="' + i + '"><b>' + (c.liq === null ? '—' : nf(c.liq, 3)) + '</b></td><td class="n" data-ikg="' + i + '">' + (c.kgcx === null ? '—' : nf(c.kgcx, 3)) + '</td>' +
        '<td>' + inp('obs', i, r.obs, '', ' style="width:110px"') + '</td><td style="white-space:nowrap"><button class="ac" data-idup="' + i + '" title="Novo pallet igual a este (mesmo produto, fornecedor e taras)">Repetir</button> <button class="ac" data-idel="' + i + '" title="Apagar este pallet">✕</button></td></tr>'; }).join('') +
    '</tbody></table></div><div class="bar"><button class="bt pri" id="ivNovo">+ Adicionar pallet</button><button class="bt" id="ivNovo5">+ 5 linhas</button><span class="hint">Enter desce para a mesma coluna do próximo pallet. Na última linha, Enter cria um pallet novo.</span></div>';
  return h;
}
function tabelaResumoInv(Rs) {
  if (!Rs.L.length) return '<div class="empty">Nenhum pallet lançado ainda.</div>';
  return '<div class="tw"><table class="lt"><thead><tr><th>Cód. interno</th><th>Produto</th><th>Fornecedor</th><th class="n">Pallets</th><th class="n">Caixas</th><th class="n">Peso bruto (kg)</th><th class="n">Tara caixas + emb. (kg)</th><th class="n">Tara paletes (kg)</th><th class="n">Peso líquido (kg)</th><th class="n">Kg líquido/cx</th><th class="n">Falta pesar</th></tr></thead><tbody>' +
    Rs.L.map(o => '<tr><td>' + esc(o.cod) + '</td><td class="w">' + esc(o.prod) + '</td><td>' + esc(o.forn) + '</td><td class="n">' + o.pal + '</td><td class="n">' + nf(o.cx, 0) + '</td><td class="n">' + nf(o.bruto, 3) + '</td><td class="n">' + nf(o.taraCE, 3) + '</td><td class="n">' + nf(o.taraPal, 3) + '</td><td class="n"><b>' + nf(o.liq, 3) + '</b></td><td class="n">' + (o.kgcx === null ? '—' : nf(o.kgcx, 3)) + '</td><td class="n">' + (o.falta ? '<span class="st w">' + o.falta + '</span>' : '') + '</td></tr>').join('') +
    '<tr class="tot"><td colspan="3"><b>TOTAL</b></td><td class="n"><b>' + Rs.T.pal + '</b></td><td class="n"><b>' + nf(Rs.T.cx, 0) + '</b></td><td class="n"><b>' + nf(Rs.T.bruto, 3) + '</b></td><td class="n"><b>' + nf(Rs.T.taraCE, 3) + '</b></td><td class="n"><b>' + nf(Rs.T.taraPal, 3) + '</b></td><td class="n"><b>' + nf(Rs.T.liq, 3) + '</b></td><td class="n">' + (Rs.T.cxP ? nf(Rs.T.liq / Rs.T.cxP, 3) : '') + '</td><td class="n">' + (Rs.T.falta || '') + '</td></tr></tbody></table></div>';
}
function histInv() {
  const H = invM().hist;
  if (!H.length) return '<div class="empty">Nenhum inventário guardado. Use “Guardar e começar outro” quando terminar um inventário.</div>';
  return '<div class="tw"><table class="lt"><thead><tr><th>Data</th><th>Responsável</th><th class="n">Pallets</th><th class="n">Caixas</th><th class="n">Peso líquido (kg)</th><th></th></tr></thead><tbody>' +
    H.map((x, k) => { const R0 = resumoInv(x.linhas); return '<tr><td>' + esc(br(x.data)) + '</td><td>' + esc(x.resp || '') + '</td><td class="n">' + R0.T.pal + '</td><td class="n">' + nf(R0.T.cx, 0) + '</td><td class="n">' + nf(R0.T.liq, 3) + '</td><td style="white-space:nowrap"><button class="ac" data-ihab="' + k + '">Abrir</button> <button class="ac" data-ihpdf="' + k + '">PDF</button> <button class="ac" data-ihxls="' + k + '">Planilha</button> <button class="ac" data-ihdel="' + k + '">Excluir</button></td></tr>'; }).join('') + '</tbody></table></div>';
}
/** Atualiza só a linha mexida (sem redesenhar a tabela, para não perder o cursor). */
function atualizarLinhaInv(i) {
  const r = invAtual().linhas[i], c = calcInv(r), tr = document.querySelector('#v-inventario tr[data-ir="' + i + '"]'); if (!tr) return;
  INV_AUTO.concat(['forn']).forEach(k => { const el = tr.querySelector('[data-ik="' + k + '"]'); if (el && document.activeElement !== el) { el.value = r[k] === '' || vaz(r[k]) ? '' : (INV_NUM.indexOf(k) >= 0 ? fmtN(r[k], 3) : r[k]); el.classList.toggle('auto', INV_AUTO.indexOf(k) >= 0 && !(r.man || {})[k]); } });
  tr.querySelector('[data-iliq="' + i + '"]').innerHTML = '<b>' + (c.liq === null ? '—' : nf(c.liq, 3)) + '</b>';
  tr.querySelector('[data-ikg="' + i + '"]').textContent = c.kgcx === null ? '—' : nf(c.kgcx, 3);
}
const invId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);   // F-503: cada pallet é um
function novaLinhaInv(base) {
  const A = invAtual(), r = base ? { cod: base.cod, prod: base.prod, forn: base.forn, bruto: '', cx: base.cx, taraCx: base.taraCx, pcs: base.pcs, te: base.te, taraPal: base.taraPal, obs: '', fornAuto: base.fornAuto || 0, man: Object.assign({}, base.man || {}) } : { cod: '', prod: '', forn: '', bruto: '', cx: '', taraCx: '', pcs: '', te: '', taraPal: '', obs: '', man: {} };
  r.id = invId(); if (r.man.prod) r.nomeCopia = 1;
  A.linhas.push(r); salvar(); return A.linhas.length - 1;
}
function focoInv(i, k) { setTimeout(() => { const el = document.querySelector('#v-inventario [data-ii="' + i + '"][data-ik="' + k + '"]'); if (el) { el.focus(); el.select && el.select(); } }, 20); }

$('v-inventario').addEventListener('input', e => {
  const t = e.target, k = t.dataset.ik; if (!k) return; const i = Number(t.dataset.ii), r = invAtual().linhas[i]; if (!r) return;
  r.man = r.man || {};
  if (INV_NUM.indexOf(k) >= 0) r[k] = numInv(t.value); else if (k === 'cod') { const c = cod_(t.value.replace(/\D/g, '')); if (c !== r[k]) { if (r.fornAuto) { r.forn = ''; delete r.fornAuto; } nomeInv(r, c); } r[k] = c; } else { r[k] = s_(t.value).trim(); if (k === 'forn') delete r.fornAuto; if (k === 'prod') { delete r.nomeCopia; if (r.prod) r.nomeMao = r.prod; else delete r.nomeMao; } }
  if (INV_AUTO.indexOf(k) >= 0) r.man[k] = t.value.trim() !== '';   // apagar o campo devolve para o automático
  if (k === 'cod' || k === 'forn' || INV_AUTO.indexOf(k) >= 0) autoInv(r);
  atualizarLinhaInv(i); salvar();
});
$('v-inventario').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'ivData') { invAtual().data = t.value; salvar(); return; }
  if (t.id === 'ivResp') { invAtual().resp = s_(t.value).trim(); salvar(); return; }
  if (t.id === 'ivXl' && t.files[0]) { const f = t.files[0]; t.value = ''; lendo(f.arrayBuffer().then(b => importarInvXlsx(b))).catch(err => aviso('Não consegui ler a planilha: ' + err.message, 'bad')); return; }
  if (t.dataset.ik) { const r = invAtual().linhas[Number(t.dataset.ii)], er = r && invErro(r); if (er) aviso('Linha ' + (Number(t.dataset.ii) + 1) + ': ' + er + '.', 'bad'); desenharKpisInv(); }
});
/** Depois de sair de um campo, atualiza só os indicadores (a tabela fica como está, o cursor não sai do lugar). */
function desenharKpisInv() { const k = document.querySelector('#v-inventario .kpis'); if (!k) return; const d = document.createElement('div'); d.innerHTML = kpisInv(); k.replaceWith(d.firstElementChild); }
/** F-141 (25/12): pallet com peso mas sem código não entra no total; a tela e o download avisam. */
const invSemCod = A => A.linhas.filter(r => !r.cod && !vaz(r.bruto)).length;
/** F-218: líquido zero ou negativo, ou caixas demais num pallet, é erro de digitação: avisa. */
const invErro = r => { const c = calcInv(r); return c.liq !== null && c.liq <= 0 ? 'peso líquido ' + nf(c.liq, 3) + ' kg (confira bruto, caixas e taras)' : c.cx > 500 ? nf(c.cx, 0) + ' caixas num pallet só' : c.bruto > 2000 ? nf(c.bruto, 0) + ' kg num pallet só' : c.bruto !== null && c.cx > 0 && vaz(r.taraCx) ? 'sem tara de caixa: as caixas não foram descontadas (digite a tara, ou 0 se não houver)' : ''; };
function kpisInv() { const A = invAtual(), Rs = resumoInv(A.linhas);
  const sc = invSemCod(A);
  return kpiStrip([['Pallets', A.linhas.filter(r => r.cod).length, sc ? '<b class="bad">' + sc + ' com peso e sem código (fora do total)</b>' : A.linhas.some(invErro) ? '<b class="bad">' + A.linhas.filter(invErro).length + ' com peso, caixas ou tara para conferir</b>' : Rs.L.length + ' produto(s)/fornecedor(es)'], ['Caixas', nf(Rs.T.cx, 0), ''], ['Peso bruto', nf(Rs.T.bruto, 1) + ' kg', ''], ['Taras', nf(Rs.T.taraCE + Rs.T.taraPal, 1) + ' kg', 'caixas + emb. + paletes'], ['Peso líquido', nf(Rs.T.liq, 1) + ' kg', Rs.T.cxP ? nf(Rs.T.liq / Rs.T.cxP, 3) + ' kg/cx' : ''], ['Falta pesar', Rs.T.falta, Rs.T.falta ? 'pallet(s) sem peso bruto' : 'tudo pesado', Rs.T.falta ? 'warn' : '']]); }
$('v-inventario').addEventListener('keydown', e => {
  const t = e.target; if (e.key !== 'Enter' || !t.dataset.ik) return; e.preventDefault();
  const i = Number(t.dataset.ii), k = t.dataset.ik, A = invAtual();
  if (i + 1 >= A.linhas.length) { const base = A.linhas[i];
    if (base && vaz(base.bruto)) { if (k === 'bruto') aviso('Digite o peso deste pallet antes de abrir o próximo.', 'bad'); else focoInv(i, 'bruto'); return; } novaLinhaInv(base && base.cod ? base : null); desenhar(); focoInv(i + 1, base && base.cod ? (k === 'cod' ? 'bruto' : k) : 'cod'); return; }
  focoInv(i + 1, k);
});
$('v-inventario').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return; const A = invAtual();
  if (t.dataset.ia) { invAba = t.dataset.ia; desenhar(); return; }
  if (t.id === 'ivNovo') { const i = novaLinhaInv(); invAba = 'lanc'; desenhar(); focoInv(i, 'cod'); return; }
  if (t.id === 'ivNovo5') { for (let k = 0; k < 5; k++) novaLinhaInv(); desenhar(); return; }
  if (t.dataset.idup !== undefined) { const i = Number(t.dataset.idup), n = novaLinhaInv(A.linhas[i]); A.linhas.splice(i + 1, 0, A.linhas.pop()); salvar(); desenhar(); focoInv(i + 1, 'bruto'); return; }
  if (t.dataset.idel !== undefined) { const i = Number(t.dataset.idel), r = A.linhas[i];
    if (!linhaUsada(r)) { A.linhas.splice(i, 1); salvar(); desenhar(); return; }
    janela('Apagar o pallet ' + (i + 1) + '?', '<p>' + esc((r.prod || r.cod || '') + (r.bruto !== '' ? ' · ' + fmtN(r.bruto, 3) + ' kg' : '')) + '</p>', [['Apagar', 'dng', () => { const k = A.linhas.indexOf(r); if (k >= 0) A.linhas.splice(k, 1); salvar(); desenhar(); }], ['Cancelar', '', null]]); return; }
  if (t.id === 'ivBranco') { escolherFolhaBranco(); return; }
  if ((t.id === 'ivPdf' || t.id === 'ivXls') && invSemCod(A)) aviso(invSemCod(A) + ' pallet(s) com peso e sem código ficaram FORA deste arquivo.', 'bad');
  if (t.id === 'ivPdf' || t.id === 'ivXls') { const ng = A.linhas.filter(r => r.cod && calcInv(r).liq !== null && !(calcInv(r).liq > 0)).length; if (ng) aviso(ng + ' pallet(s) com peso líquido zero ou negativo ficaram FORA do total deste arquivo. Confira o peso bruto.', 'bad'); }
  if (t.id === 'ivPdf') { const doc = gerarPdf([folhaInv(A), folhaInvResumo(A)], 'l'); if (doc) await baixarArquivo('INVENTARIO_' + s_(A.data).replace(/-/g, '') + '.pdf', doc.output('arraybuffer')); return; }
  if (t.id === 'ivXls') { if (!window.XLSX) { aviso(semLib('o gerador de planilha'), 'bad'); return; } await baixarArquivo('INVENTARIO_' + s_(A.data).replace(/-/g, '') + '.xlsx', planilhaInv(A)); return; }
  if (t.id === 'ivArq') { const n = A.linhas.filter(r => r.cod).length;
    janela('Guardar este inventário e começar outro?', '<p>O inventário de ' + esc(br(A.data)) + ' (' + n + ' pallets) vai para “Inventários guardados” e a tela fica vazia para o próximo.</p>',
      [['Guardar e começar outro', 'pri', async () => { if (typeof copiaAntes === 'function') await copiaAntes('guardar inventário de ' + br(A.data)); const I = invM(); I.hist.unshift(JSON.parse(JSON.stringify(Object.assign({}, A, { linhas: A.linhas.filter(linhaUsada) })))); I.atual = { data: isoHoje(), resp: A.resp, linhas: [] }; invAba = 'lanc'; salvar(); desenhar(); aviso('Inventário guardado.'); }], ['Cancelar', '', null]]); return; }
  const H = invM().hist;
  if (t.dataset.ihab !== undefined) { const x = H[Number(t.dataset.ihab)];
    janela('Abrir o inventário de ' + esc(br(x.data)) + '?', '<p>Ele volta para a tela de lançamento para conferir ou corrigir.' + (A.linhas.some(linhaUsada) ? ' O inventário que está na tela agora é guardado antes.' : '') + '</p>',
      [['Abrir', 'pri', () => { const I = invM(), k = I.hist.indexOf(x); if (k < 0) { aviso('Este inventário já foi aberto ou tirado em outro PC.', 'bad'); return; } const atual = I.atual; I.atual = JSON.parse(JSON.stringify(I.hist[k])); I.hist.splice(k, 1); if (atual.linhas.some(linhaUsada)) I.hist.unshift(Object.assign({}, atual, { linhas: atual.linhas.filter(linhaUsada) })); invAba = 'lanc'; salvar(); desenhar(); }], ['Cancelar', '', null]]); return; }
  if (t.dataset.ihpdf !== undefined) { const x = H[Number(t.dataset.ihpdf)], doc = gerarPdf([folhaInv(x), folhaInvResumo(x)], 'l'); if (doc) await baixarArquivo('INVENTARIO_' + s_(x.data).replace(/-/g, '') + '.pdf', doc.output('arraybuffer')); return; }
  if (t.dataset.ihxls !== undefined) { const x = H[Number(t.dataset.ihxls)]; await baixarArquivo('INVENTARIO_' + s_(x.data).replace(/-/g, '') + '.xlsx', planilhaInv(x)); return; }
  if (t.dataset.ihdel !== undefined) { const x = H[Number(t.dataset.ihdel)];
    janela('Excluir o inventário de ' + esc(br(x.data)) + '?', '<p>Não tem volta (a não ser por um backup).</p>', [['Excluir', 'dng', () => { const j = H.indexOf(x); if (j >= 0) H.splice(j, 1); salvar(); desenhar(); }], ['Cancelar', '', null]]); return; }
});

/* ================= folhas, planilha e importação ================= */
function folhaInvBranco(nFolhas, porFolha) {
  const blocos = [];
  for (let f = 0; f < nFolhas; f++) {
    const rows = []; for (let k = 1; k <= porFolha; k++) rows.push(R([String(f * porFolha + k), '', '', '', '', '', '', '']));
    blocos.push({ pag: f > 0, titulo: 'Data: ____/____/______      Responsável: ______________________      Folha ' + (f + 1) + ' de ' + nFolhas, cols: ['Pallet', 'Cód. interno', 'Produto', 'Fornecedor', 'Peso bruto (kg)', 'Caixas', 'Tara do palete (kg)', 'Observação'], w: [34, 62, 0, 80, 66, 44, 66, 90], num: [], fonte: 10, alto: 18, rows });
  }
  return { titulo: 'Inventário do açougue', sub: 'Folha para anotar na câmara · depois lance no NOX P2 → Inventário', blocos };
}
function escolherFolhaBranco() {
  janela('Folha de inventário em branco', '<div class="flds"><label class="f">Quantas folhas<input class="in" id="ivNF" type="number" min="1" max="20" value="2" style="width:90px"></label><label class="f">Linhas por folha<input class="in" id="ivNL" type="number" min="10" max="40" value="30" style="width:90px"></label></div><p class="hint">Os pallets seguem numerados de uma folha para a outra.</p>',
    [['Baixar PDF', 'pri', async () => { const nF = Math.max(1, Math.min(20, Number($('ivNF').value) || 1)), nL = Math.max(10, Math.min(40, Number($('ivNL').value) || 30)), doc = gerarPdf([folhaInvBranco(nF, nL)], 'l'); if (doc) await baixarArquivo('FOLHA_INVENTARIO_EM_BRANCO.pdf', doc.output('arraybuffer')); }], ['Cancelar', '', null]]);
}
function folhaInv(A) {
  const L = A.linhas.filter(r => r.cod);
  return { titulo: 'Inventário do açougue', sub: 'Data: ' + br(A.data) + ' · Responsável: ' + (A.resp || '—') + ' · ' + L.length + ' pallet(s)', blocos: [{
    cols: ['Pallet', 'Cód.', 'Produto', 'Fornecedor', 'Bruto (kg)', 'Cx', 'Tara cx', 'Pç/cx', 'TE (g)', 'Tara pal.', 'Líquido (kg)', 'Kg/cx', 'Obs.'], w: [32, 46, 0, 64, 54, 28, 36, 30, 32, 40, 58, 40, 70], num: [4, 5, 6, 7, 8, 9, 10, 11], fonte: 7.5,
    rows: L.map((r, i) => { const c = calcInv(r); return R([String(i + 1), r.cod, r.prod || '', r.forn || '', c.bruto === null ? '' : nf(c.bruto, 3), nf(c.cx, 0), fmtN(r.taraCx, 3), fmtN(r.pcs, 0), fmtN(r.te, 1), nf(c.tPal, 3), c.liq === null ? 'falta pesar' : nf(c.liq, 3), c.kgcx === null ? '' : nf(c.kgcx, 3), r.obs || ''], c.bruto === null ? 'pz' : ''); }) }] };
}
function folhaInvResumo(A) {
  const Rs = resumoInv(A.linhas);
  return { titulo: 'Resumo do inventário do açougue', sub: 'Data: ' + br(A.data) + ' · Responsável: ' + (A.resp || '—') + ' · ' + Rs.L.length + ' produto(s)/fornecedor(es)', blocos: [{
    cols: ['Cód.', 'Produto', 'Fornecedor', 'Pallets', 'Caixas', 'Bruto (kg)', 'Tara cx+emb (kg)', 'Tara paletes (kg)', 'Líquido (kg)', 'Kg/cx', 'Falta pesar'], w: [50, 0, 80, 44, 44, 64, 72, 70, 70, 46, 50], num: [3, 4, 5, 6, 7, 8, 9, 10], fonte: 8.5,
    rows: Rs.L.map(o => R([o.cod, o.prod, o.forn, String(o.pal), nf(o.cx, 0), nf(o.bruto, 3), nf(o.taraCE, 3), nf(o.taraPal, 3), nf(o.liq, 3), o.kgcx === null ? '' : nf(o.kgcx, 3), o.falta ? String(o.falta) : ''])).concat([R(['TOTAL', '', '', String(Rs.T.pal), nf(Rs.T.cx, 0), nf(Rs.T.bruto, 3), nf(Rs.T.taraCE, 3), nf(Rs.T.taraPal, 3), nf(Rs.T.liq, 3), Rs.T.cxP ? nf(Rs.T.liq / Rs.T.cxP, 3) : '', Rs.T.falta ? String(Rs.T.falta) : ''], 'tot')]) }] };
}
function planilhaInv(A) {
  const wb = XLSX.utils.book_new(), L = A.linhas.filter(r => r.cod), Rs = resumoInv(A.linhas), r3 = v => v === null || v === '' ? '' : Math.round(v * 1000) / 1000;
  const v1 = [['📦 INVENTÁRIO DO AÇOUGUE'], ['Data:', br(A.data), 'Responsável: ' + (A.resp || '')], ['Pallet', 'Cód. interno', 'Produto', 'Fornecedor', 'Peso bruto (kg)', 'Caixas', 'Tara caixa (kg)', 'Peças/cx', 'Tara emb (g/peça)', 'Tara do palete (kg)', 'Peso líquido (kg)', 'Kg líquido/cx', 'Observação']]
    .concat(L.map((r, i) => { const c = calcInv(r); return [i + 1, r.cod, r.prod || '', r.forn || '', c.bruto === null ? '' : c.bruto, c.cx, r.taraCx === '' ? '' : r.taraCx, r.pcs === '' ? '' : r.pcs, r.te === '' ? '' : r.te, c.tPal, r3(c.liq), r3(c.kgcx), r.obs || '']; }));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(v1), 'Inventário');
  const v2 = [['📦 RESUMO DO INVENTÁRIO DO AÇOUGUE'], ['Data: ' + br(A.data) + '   ·   Responsável: ' + (A.resp || '—') + '   ·   ' + Rs.L.length + ' produto(s)/fornecedor(es)'], ['Cód. interno', 'Produto', 'Fornecedor', 'Pallets', 'Caixas', 'Peso bruto (kg)', 'Tara caixas + emb. (kg)', 'Tara paletes (kg)', 'Peso líquido (kg)', 'Kg líquido/cx', 'Falta pesar']]
    .concat(Rs.L.map(o => [o.cod, o.prod, o.forn, o.pal, o.cx, r3(o.bruto), r3(o.taraCE), r3(o.taraPal), r3(o.liq), r3(o.kgcx), o.falta || ''])).concat([['TOTAL', '', '', Rs.T.pal, Rs.T.cx, r3(Rs.T.bruto), r3(Rs.T.taraCE), r3(Rs.T.taraPal), r3(Rs.T.liq), Rs.T.cxP ? r3(Rs.T.liq / Rs.T.cxP) : '', Rs.T.falta || '']]);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(v2), 'Inventário — resumo');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}
/** Lê a aba "Inventário" da planilha de Triagem (ou de uma planilha baixada daqui). */
function importarInvXlsx(buf) {
  if (!window.XLSX) { aviso(semLib('o leitor de planilha'), 'bad'); return; }
  const wb = XLSX.read(buf, { type: 'array', cellDates: true }), nome = wb.SheetNames.find(n => normForn(n) === 'inventario');
  if (!nome) { aviso('A planilha não tem a aba “Inventário”.', 'bad'); return; }
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, raw: true, defval: '' });
  const ic = rows.findIndex(r => normForn(r[0]) === 'pallet'); if (ic < 0) { aviso('Não achei o cabeçalho “Pallet” na aba Inventário.', 'bad'); return; }
  let data = ''; const d0 = (rows[1] || [])[1]; if (d0 instanceof Date) data = d0.getFullYear() + '-' + String(d0.getMonth() + 1).padStart(2, '0') + '-' + String(d0.getDate()).padStart(2, '0'); else { const m = s_(d0).match(/(\d{2})\/(\d{2})\/(\d{4})/); if (m) data = m[3] + '-' + m[2] + '-' + m[1]; }
  const resp = s_((rows[1] || [])[2]).replace(/^Respons[aá]vel:\s*/i, '').trim() || s_((rows[1] || [])[3]).trim();
  const num = v => v === '' || v === null ? '' : (typeof v === 'number' ? v : numInv(v));
  const linhas = rows.slice(ic + 1).filter(r => s_(r[1]).trim() || s_(r[4]).trim()).map(r => {
    const x = { id: invId(), cod: cod_(s_(r[1]).replace(/\.0$/, '')), prod: s_(r[2]).trim(), forn: s_(r[3]).trim(), bruto: num(r[4]), cx: num(r[5]), taraCx: num(r[6]), pcs: num(r[7]), te: num(r[8]), taraPal: num(r[9]), obs: s_(r[12]).trim(), man: {} };
    // valores que vieram da planilha ficam como digitados (não são trocados pelo banco)
    INV_AUTO.forEach(k => { if (x[k] !== '') x.man[k] = true; });
    return x; });
  if (!linhas.length) { aviso('A aba Inventário está vazia.', 'bad'); return; }
  const A = invAtual(), tem = A.linhas.some(linhaUsada);
  const fazer = () => { const I = invM(); if (tem) I.hist.unshift(Object.assign({}, A, { linhas: A.linhas.filter(linhaUsada) })); I.atual = { data: data || isoHoje(), resp: resp || A.resp, linhas }; invAba = 'lanc'; salvar(); desenhar(); aviso(linhas.length + ' pallet(s) trazidos da planilha' + (data ? ' (inventário de ' + br(data) + ')' : '') + '.'); };
  if (tem) janela('Trazer o inventário da planilha?', '<p>' + linhas.length + ' pallet(s)' + (data ? ' de ' + esc(br(data)) : '') + '. O inventário que está na tela agora vai para “Inventários guardados”.</p>', [['Trazer', 'pri', fazer], ['Cancelar', '', null]]);
  else fazer();
}
/* Folhas também na tela "Folhas e PDFs". */
FOLHAS.invBranco = { nome: 'Inventário — folha em branco', ori: 'l', semFiltro: true, nota: 'Para anotar na câmara: Pallet, Cód., Produto, Fornecedor, Peso bruto, Caixas e Tara do palete. Para escolher quantas folhas, use o botão na tela Inventário.', fazer() { return folhaInvBranco(1, 30); } };
FOLHAS.inv = { nome: 'Inventário — lançado', ori: 'l', semFiltro: true, vazio: 'Lance os pallets na tela Inventário (menu Controle) primeiro.', nota: 'O inventário que está na tela Inventário, pallet por pallet.', fazer() { return folhaInv(invAtual()); } };
FOLHAS.invRes = { nome: 'Inventário — resumo', ori: 'l', semFiltro: true, vazio: 'Lance os pallets na tela Inventário (menu Controle) primeiro.', nota: 'Por produto e fornecedor: pallets, caixas, bruto, taras, líquido e kg/cx.', fazer() { return folhaInvResumo(invAtual()); } };
