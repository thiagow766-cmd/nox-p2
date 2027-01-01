/* NOX P2 — Cadastros: banco de tara, paletização, memória de produtos, backup; médias de caixa; histórico de dias. */
'use strict';
let cadAba = 'banco', cadBusca = ''; let cadPend = false, amAberto = true, amTodos = false;
const amVistos = new Set();   // F-009 (25/12): linhas completadas nesta visita ao Painel
window.addEventListener('hashchange', () => { if (location.hash !== '#painel' && location.hash !== '') amVistos.clear(); });
/** Amarração por fornecedor (13/12): cada linha do Banco de tara (produto + fornecedor) precisa de Cx/camada e Camadas.
    Pendente = falta um dos dois. Os produtos do pedido de hoje vêm primeiro. */
function amarrPend() {
  const hoje = {}; try { itens().forEach(i => { codigosDe(i).forEach(c => { hoje[cod_(c)] = 1; }); }); } catch (e) {}   // F-010: código, GTIN e código no nome, como a Triagem
  const L = []; Object.keys(M.banco || {}).forEach(c => (M.banco[c] || []).forEach((b, k) => { if (!s_(b.forn).trim()) return; L.push({ c, k, b, hoje: !!hoje[cod_(c)], ok: !vaz(b.lay) && !vaz(b.alt) }); }));
  L.sort((x, y) => (y.hoje - x.hoje) || s_(x.b.prod).localeCompare(s_(y.b.prod)));
  return { L, pend: L.filter(x => !x.ok || amVistos.has(x.c + '|' + x.k)), feitos: L.filter(x => x.ok).length };
}
function amarrPainelHtml() {
  const A = amarrPend(); if (!A.L.length) return '';
  const lim = amTodos ? A.pend.length : 8, P = A.pend.slice(0, lim), pct = Math.round(A.feitos / A.L.length * 100), nHoje = A.pend.filter(x => x.hoje && !x.ok).length;
  let h = '<details class="card pendS" id="amPainel"' + (amAberto ? ' open' : '') + '><summary id="amSum"><b>Amarração por fornecedor</b> <span class="' + (A.pend.length ? 'st w' : 'st ok') + '">' + A.feitos + ' de ' + A.L.length + ' preenchidas (' + pct + '%)</span>' + (nHoje ? ' <span class="st bad">' + nHoje + ' do pedido de hoje</span>' : '') + ' <span class="hint">vá preenchendo conforme confere no galpão — vale na Triagem para aquele fornecedor</span></summary>';
  if (!amAberto) return h + '</details>';
  h += '<div class="prog" style="margin:0 14px 8px"><i style="width:' + pct + '%"></i></div>';
  if (!A.pend.length) return h + '<p class="hint" style="padding:0 14px 12px">Tudo preenchido.</p></details>';
  h += '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Fornecedor</th><th>Cx/camada</th><th>Camadas</th><th class="n">Cx por pallet</th></tr></thead><tbody>' +
    P.map(x => { const a = 'data-amb="' + esc(x.c) + '|' + x.k + '|'; return '<tr><td>' + esc(x.c) + '</td><td class="w">' + esc(x.b.prod) + (x.hoje ? ' <span class="st bad">hoje</span>' : '') + '</td><td>' + esc(x.b.forn) + '</td><td>' + cIn(a + 'lay"', x.b.lay, 64) + '</td><td>' + cIn(a + 'alt"', x.b.alt, 64) + '</td><td class="n">' + (!vaz(x.b.lay) && !vaz(x.b.alt) ? nf(n_(x.b.lay) * n_(x.b.alt), 0) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<div class="bar" style="margin:8px 14px 12px">' + (A.pend.length > 8 ? '<button class="bt sm" id="amTodos">' + (amTodos ? 'Mostrar só 8' : 'Mostrar todas as ' + A.pend.length + ' linhas') + '</button>' : '') + '<a class="bt sm" href="#cadastros" id="amBanco">Abrir no Banco de tara</a></div></details>';
  return h;
}
document.addEventListener('change', e => { const t = e.target; if (!t.dataset || !t.dataset.amb) return; const [c, k, f] = t.dataset.amb.split('|'), b = ((M.banco || {})[c] || [])[Number(k)]; if (!b) return;
  const v = numV(t.value), erro = v !== '' && !(v > 0) ? 'Só número maior que zero.' : cadNumErro(f, v); if (erro) { aviso(erro, 'bad'); t.value = t.defaultValue; return; } amVistos.add(c + '|' + k); b[f] = v; mudou(); desenhar(); });   // F-036 (25/12): não muda a data da tara — senão este fornecedor virava a tara sugerida de hoje e mudava peso já lançado
document.addEventListener('click', e => { const t = e.target;
  if (t.closest && t.closest('#amPainel > summary')) { e.preventDefault(); amAberto = !amAberto; desenhar(); return; }
  if (t.id === 'amTodos') { amTodos = !amTodos; desenhar(); return; }
  if (t.id === 'amBanco') { cadAba = 'banco'; cadPend = true; } });
const CADABAS = [['banco', 'Banco de tara'], ['pal', 'Paletização (amarração)'], ['mem', 'Memória de produtos'], ['backup', 'Backup e importação']];
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function filtroCad(txt) { return !cadBusca || semAcento(txt).includes(semAcento(cadBusca)); }
/** F-007/F-234 (25/12): número impossível não entra no cadastro. Campo vazio continua valendo (apaga). */
function cadNumErro(campo, v) {
  if (v === '') return '';
  if (campo === 'lay' || campo === 'alt') { const m = campo === 'lay' ? 60 : 30; return Number.isInteger(v) && v >= 1 && v <= m ? '' : (campo === 'lay' ? 'Caixas por camada' : 'Camadas') + ': número inteiro de 1 a ' + m + '.'; }
  if (v < 0) return 'Não pode ser número negativo.';
  if (campo === 'cx' && v > 50) return 'Tara da caixa é em quilos: ' + String(v).replace('.', ',') + ' kg é demais. Confira.';
  return '';
}
/** Várias taras do mesmo produto e fornecedor: mostra quantas são e a média da tara da caixa. */
function mediaTaras(c, b) {
  const v = (M.banco[c] || []).filter(x => normForn(x.forn) === normForn(b.forn) && pos(x.cx)).map(x => n_(x.cx)); if (v.length < 2) return '';
  return '<div class="hint">' + v.length + ' taras · média ' + nf(v.reduce((s, x) => s + x, 0) / v.length, 3) + ' kg</div>';
}
function cIn(attr, v, w) { return '<input class="in" inputmode="decimal" ' + attr + ' value="' + esc(vaz(v) ? '' : String(v).replace(/^(-?\d+)\.(\d+)$/, '$1,$2')) + '" style="width:' + (w || 80) + 'px">'; }
TELAS.cadastros = function () {
  let h = topo('Cadastros', 'Ficam guardados de um dia para o outro. A Triagem usa: o que você digitou hoje → Paletização → Memória de produtos. A tara vem do Banco de tara.');
  if (cadAba === 'backup' && typeof segAdmin === 'function' && !segAdmin()) cadAba = 'banco';
  h += '<div class="tabs">' + CADABAS.filter(a => a[0] !== 'backup' || typeof segAdmin !== 'function' || segAdmin()).map(a => '<button data-ca="' + a[0] + '" class="' + (cadAba === a[0] ? 'on' : '') + '">' + a[1] + '</button>').join('') + (cadAba !== 'backup' ? '<input class="in" id="cadBusca" type="search" placeholder="Buscar" value="' + esc(cadBusca) + '">' : '') + '</div>';
  if (cadAba === 'banco') {
    const rows = []; Object.keys(M.banco).sort((a, b) => a.localeCompare(b, 'pt', { numeric: true })).forEach(c => M.banco[c].forEach((b, k) => { if (filtroCad(c + ' ' + b.prod + ' ' + b.forn) && (!cadPend || (s_(b.forn).trim() && (vaz(b.lay) || vaz(b.alt))))) rows.push([c, k, b]); }));
    h += '<div class="bar"><button class="bt" id="bNovo">Adicionar tara</button><label class="hint"><input type="checkbox" id="cadPend"' + (cadPend ? ' checked' : '') + '> só pendentes de amarração (falta Cx/camada ou Camadas)</label><span class="hint">' + rows.length + ' linhas · uma por produto + fornecedor. A Triagem sugere a mais recente.</span></div><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Fornecedor</th><th>Tara cx (kg)</th><th>Peças/cx</th><th>Tara emb (g/pç)</th><th>Atualizado</th><th>Cx/camada</th><th>Camadas</th><th>Kg médio/cx</th><th></th></tr></thead><tbody>' +
      rows.slice(0, 600).map(r => { const b = r[2], a = 'data-bc="' + esc(r[0]) + '" data-bk="' + r[1] + '"'; return '<tr><td>' + esc(r[0]) + '</td><td class="w">' + esc(b.prod) + '</td><td><input class="in t" list="dlForn" ' + a + ' data-bf="forn" value="' + esc(b.forn) + '">' + mediaTaras(r[0], b) + '</td><td>' + cIn(a + ' data-bf="cx"', b.cx) + '</td><td>' + cIn(a + ' data-bf="pcs"', b.pcs) + '</td><td>' + cIn(a + ' data-bf="te"', b.te) + '</td><td>' + esc(b.data) + '</td><td' + (vaz(b.lay) && s_(b.forn).trim() ? ' class="amVz"' : '') + '>' + cIn(a + ' data-bf="lay"', b.lay, 64) + '</td><td' + (vaz(b.alt) && s_(b.forn).trim() ? ' class="amVz"' : '') + '>' + cIn(a + ' data-bf="alt"', b.alt, 64) + '</td><td>' + cIn(a + ' data-bf="kgcx"', b.kgcx) + '</td><td><button class="ac" data-bdel="1" ' + a + '>Apagar</button></td></tr>'; }).join('') + '</tbody></table></div>';
  } else if (cadAba === 'pal') {
    const ped = {}; itens().forEach(i => { ped[cod_(i.cod)] = i; });
    const L = Object.values(M.pal).filter(x => !ehAtac(x.cod) && filtroCad(x.cod + ' ' + x.prod + ' ' + x.forn + ' ' + Object.values(x.f || {}).map(o => o.forn).join(' '))).sort((a, b) => (pos(b.lay) ? 1 : 0) - (pos(a.lay) ? 1 : 0) || s_(a.prod).localeCompare(s_(b.prod)));
    h += '<div class="bar"><button class="bt pri" id="pArq">Carregar amarração do arquivo (RMEDP)</button><button class="bt" id="pSync">Juntar Memória + Banco + dia</button><span class="hint">' + L.length + ' produtos</span></div><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Tipo</th><th>Fornecedor</th><th>Cx/camada</th><th>Camadas</th><th class="n">Cx/pallet</th><th>Kg médio/cx</th><th class="n">Kg/pallet</th><th>Un/cx</th><th class="n">Pedido hoje</th><th class="n">Caixas hoje</th><th class="n">Pallets hoje</th><th>Atualizado</th></tr></thead><tbody>' +
      L.map(x => { const a = 'data-pc="' + esc(x.cod) + '"', P = pos(x.lay) && pos(x.alt) ? x.lay * x.alt : '', i = ped[x.cod], cxH = i && i.calc.cx != null ? i.calc.cx : '';
        return '<tr><td>' + esc(x.cod) + '</td><td class="w">' + esc(x.prod) + '</td><td>' + esc(x.tipo === 'peso' ? 'Peso' : x.tipo === 'unidade' ? 'Unitário' : x.tipo) + '</td><td>' + esc(x.forn) + '</td><td>' + cIn(a + ' data-pf="lay"', x.lay, 64) + '</td><td>' + cIn(a + ' data-pf="alt"', x.alt, 64) + '</td><td class="n"><b>' + P + '</b></td><td>' + cIn(a + ' data-pf="kgcx"', x.kgcx) + '</td><td class="n">' + (P && pos(x.kgcx) ? nf(P * x.kgcx, 1) : '') + '</td><td>' + cIn(a + ' data-pf="uncx"', x.uncx, 64) + '</td><td class="n">' + (i ? nf(i.total) : '') + '</td><td class="n">' + (cxH === '' ? '' : nf(cxH)) + '</td><td class="n">' + (cxH !== '' && P ? Math.ceil(cxH / P) : '') + '</td><td>' + esc(x.data) + '</td></tr>' +
          Object.keys(x.f || {}).sort().map(n => { const o = x.f[n], b = a + ' data-pn="' + esc(n) + '"', Q = pos(o.lay) && pos(o.alt) ? o.lay * o.alt : ''; return '<tr class="f2l"><td>' + esc(x.cod) + '</td><td class="w">' + esc(x.prod) + ' <span class="hint">outro fornecedor</span></td><td></td><td>' + esc(o.forn) + '</td><td>' + cIn(b + ' data-pf="lay"', o.lay, 64) + '</td><td>' + cIn(b + ' data-pf="alt"', o.alt, 64) + '</td><td class="n"><b>' + Q + '</b></td><td>' + cIn(b + ' data-pf="kgcx"', o.kgcx) + '</td><td class="n">' + (Q && pos(o.kgcx) ? nf(Q * o.kgcx, 1) : '') + '</td><td>' + cIn(b + ' data-pf="uncx"', o.uncx, 64) + '</td><td colspan="3"><button class="ac" data-pdel="1" ' + b + '>Apagar este fornecedor</button></td><td>' + esc(o.data) + '</td></tr>'; }).join(''); }).join('') + '</tbody></table></div>';
  } else if (cadAba === 'mem') {
    const L = Object.keys(M.mem).filter(c => filtroCad(c + ' ' + M.mem[c].prod));
    h += '<p class="hint">O tipo (Unitário/Peso), o kg por pacote e os números de cada produto, aprendidos na Triagem. Na próxima importação o produto já vem classificado.</p><div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Tipo</th><th>Kg por pacote</th><th>Kg médio/cx</th><th>Cx/camada</th><th>Camadas</th><th>Un/cx</th><th></th></tr></thead><tbody>' +
      L.map(c => { const m = M.mem[c]; return '<tr><td>' + esc(codTela(c)) + '</td><td class="w">' + esc(m.prod) + '</td><td>' + esc(m.tipo === 'peso' ? 'Peso' : m.tipo === 'unidade' ? 'Unitário' : m.tipo) + '</td><td>' + esc(m.kg) + '</td><td>' + esc(m.kgcx) + '</td><td>' + esc(m.lay) + '</td><td>' + esc(m.alt) + '</td><td>' + esc(m.uncx) + '</td><td><button class="ac" data-mdel="' + esc(c) + '">Esquecer</button></td></tr>'; }).join('') + '</tbody></table></div>';
  } else {
    h += '<div class="grid2">' + (typeof bkCartao === 'function' ? bkCartao() : '') + (typeof driveCartao === 'function' ? '<div id="drvCard">' + driveCartao() + '</div>' : '') + '<div class="card pad"><h3>Backup em arquivo</h3><p class="hint">Os dados ficam só neste navegador. Use para levar os dados de um PC para outro (ex.: do PC pessoal para o do trabalho) ou para guardar uma cópia fora.</p><div class="bar"><button class="bt pri" id="bkBaixar">Baixar backup (.json)</button><label class="bt" for="bkArq">Restaurar backup</label><input type="file" id="bkArq" accept=".json,application/json" hidden></div></div>' +
      '<div class="card pad"><h3>Trazer os cadastros da planilha de Triagem</h3><p class="hint">No Google Planilhas: Arquivo → Fazer download → Microsoft Excel (.xlsx). Depois escolha o arquivo aqui. Leio as abas Banco de tara, Paletização, Memória, Médias de caixa e Histórico de médias.</p><div class="bar"><label class="bt pri" for="xlArq">Escolher a planilha (.xlsx)</label><input type="file" id="xlArq" accept=".xlsx" hidden></div></div>' +
      '<div class="card pad"><h3>Começar do zero</h3><p class="hint">Apaga banco de tara, paletização, memória, médias e histórico deste navegador (volta o banco de tara inicial). O dia atual não é apagado.</p><button class="bt dng" id="cadZerar">Zerar cadastros</button></div></div>';
  }
  $('v-cadastros').innerHTML = h;
  if (cadAba === 'backup' && typeof bkDesenharLista === 'function') bkDesenharLista();
};
function syncPal() {
  const add = (c, o) => { c = cod_(c); if (!c) return; const x = M.pal[c] = M.pal[c] || { cod: c, prod: '', tipo: '', forn: '', lay: '', alt: '', kgcx: '', uncx: '', data: '' }; ['prod', 'tipo', 'forn', 'lay', 'alt', 'kgcx', 'uncx'].forEach(k => { if (vaz(x[k]) && !vaz(o[k])) x[k] = o[k]; }); if (!x.data && pos(x.lay)) x.data = hojeBR(); };
  // o atacado fica de fora: 1 un por caixa e a amarração dele não valem para o produto da pré (F-408, 26/12)
  Object.keys(M.mem).filter(c => !ehAtac(c)).forEach(c => add(c, M.mem[c]));
  Object.keys(M.banco).forEach(c => M.banco[c].forEach(b => { if (!vaz(b.lay) || !vaz(b.kgcx)) add(c, { prod: b.prod, forn: b.forn, lay: b.lay, alt: b.alt, kgcx: b.kgcx }); }));
  itens().forEach(i => { if (!(i.d && i.d.atac) && (i.tipo === 'peso' || i.tipo === 'unidade')) add(i.cod, { prod: i.prod, tipo: i.tipo, lay: i.lay, alt: i.alt, kgcx: i.tipo === 'peso' ? i.kgcx : '', uncx: i.uncx }); });
}
function carregarArquivoAmarr(usarArq) {
  const hoje = hojeBR(); let n = 0;
  AMARR_ARQ.forEach(a => { const x = M.pal[a.cod] = M.pal[a.cod] || { cod: a.cod, prod: a.prod, tipo: a.tipo, forn: '', lay: '', alt: '', kgcx: '', uncx: '', data: '' }, antes = [x.lay, x.alt, x.uncx, x.kgcx].join('|');
    if (usarArq || vaz(x.lay) || vaz(x.alt)) { x.lay = a.lay; x.alt = a.alt; } if (a.uncx !== '' && (usarArq || vaz(x.uncx))) x.uncx = a.uncx; if (a.kgcx !== '' && (usarArq || vaz(x.kgcx))) x.kgcx = a.kgcx;
    if (!x.tipo) x.tipo = a.tipo; if (!x.prod) x.prod = a.prod; if ([x.lay, x.alt, x.uncx, x.kgcx].join('|') !== antes) { x.data = hoje; n++;
      const d = S.dec[a.cod], f = normForn(((d || {}).tara || {}).forn); if (d && !(f && normForn(x.forn) && f !== normForn(x.forn))) { if (!vaz(d.lay)) { d.lay = x.lay; d.alt = x.alt; } if (!vaz(d.uncx) && x.uncx !== '') d.uncx = x.uncx; }
      const m = M.mem[a.cod]; if (m) { m.lay = x.lay; m.alt = x.alt; if (x.uncx !== '') m.uncx = x.uncx; if (x.kgcx !== '') m.kgcx = x.kgcx; } } });
  mudou(); desenhar(); aviso(n ? n + ' produto(s) atualizados com a amarração do arquivo.' : 'Nada a mudar: a Paletização já está igual ao arquivo.');
}
/* F-238/F-252 (25/12): depois de apagar, o cursor para na LINHA seguinte, não no botão dela (30 Enter seguidos apagavam 30 linhas)
   nem num campo (o Ctrl+Z não desfazia) */
function cursorNaLinha(botao, k) {
  const L = document.querySelectorAll('#v-cadastros ' + botao), b = L[Math.min(k, L.length - 1)], n = b ? b.closest('tr') : $('bNovo');
  if (n) { if (n.tagName === 'TR') n.tabIndex = -1; n.focus(); }
}
$('v-cadastros').addEventListener('click', e => {
  const t = e.target, ca = t.closest('[data-ca]'); if (ca) { cadAba = ca.dataset.ca; desenhar(); return; }
  if (t.id === 'bNovo') { janela('Adicionar tara', '<div class="flds"><label class="f">Cód. interno<input class="in" id="nC"></label><label class="f">Produto<input class="in ww" id="nP"></label><label class="f">Fornecedor<input class="in w" id="nF" list="dlForn"></label><label class="f">Tara cx (kg)<input class="in" inputmode="decimal" id="nX"></label><label class="f">Peças/cx<input class="in" inputmode="decimal" id="nPc"></label><label class="f">Tara emb (g)<input class="in" inputmode="decimal" id="nT"></label></div>',
    [['Salvar', 'pri', () => { if (!cod_($('nC').value)) { aviso('Informe o código.', 'bad'); return false; } const n = { cod: $('nC').value, prod: $('nP').value, forn: $('nF').value, cx: $('nX').value, pcs: $('nPc').value, te: $('nT').value }, gravar = () => { bancar([n]); mudou(); desenhar(); };
      const ja = (M.banco[cod_(n.cod)] || []).filter(b => normForn(b.forn) === normForn(n.forn));
      if (ja.some(b => ['cx', 'pcs', 'te'].some(f => !vaz(numV(n[f])) && !vaz(numV(b[f])) && numV(n[f]) !== numV(b[f])))) {
        janela('Guardar mais uma tara?', '<p>Este produto já tem tara deste fornecedor:</p><p>' + ja.map(b => esc(taraTxt(b))).join('<br>') + '</p><p>Nova: <b>' + esc(taraTxt({ forn: n.forn, cx: numV(n.cx), pcs: numV(n.pcs), te: numV(n.te) })) + '</b></p><p class="hint">A antiga continua guardada.</p>', [['Guardar mais uma', 'pri', gravar], ['Cancelar', '', null]], 1); return false; }
      gravar(); }], ['Cancelar', '', null]]); $('nC').focus(); return; }   // F-239 (25/12): abre no código (Enter não salva de propósito: gravaria a linha pela metade)
  if (t.dataset.bdel) { const k = [...document.querySelectorAll('#v-cadastros [data-bdel]')].indexOf(t), l = M.banco[t.dataset.bc]; l.splice(Number(t.dataset.bk), 1); if (!l.length) delete M.banco[t.dataset.bc]; mudou(); desenhar();
    cursorNaLinha('[data-bdel]', k); aviso('Apagado. Ctrl+Z traz de volta.'); return; }
  if (t.dataset.pdel) { const k = [...document.querySelectorAll('#v-cadastros [data-pdel]')].indexOf(t), x = M.pal[t.dataset.pc]; if (x && x.f) { delete x.f[t.dataset.pn]; if (!Object.keys(x.f).length) delete x.f; } mudou(); desenhar(); cursorNaLinha('[data-pdel]', k); aviso('Apagado. Ctrl+Z traz de volta.'); return; }
  if (t.dataset.mdel) { const k = [...document.querySelectorAll('#v-cadastros [data-mdel]')].indexOf(t); delete M.mem[t.dataset.mdel]; mudou(); desenhar(); cursorNaLinha('[data-mdel]', k); aviso('Esquecido. Ctrl+Z traz de volta.'); return; }
  if (t.id === 'pSync') { syncPal(); mudou(); desenhar(); aviso('Paletização atualizada com Memória, Banco de tara e o dia.'); return; }
  if (t.id === 'pArq') {
    const conf = [], nv = v => vaz(v) ? '' : Number(v);
    AMARR_ARQ.forEach(a => { const x = M.pal[a.cod]; if (!x) return; const d = [];
      if (nv(x.lay) !== '' && nv(x.alt) !== '' && (nv(x.lay) !== a.lay || nv(x.alt) !== a.alt)) d.push('amarração ' + x.lay + '×' + x.alt + ' → ' + a.lay + '×' + a.alt);
      if (a.uncx !== '' && nv(x.uncx) !== '' && nv(x.uncx) !== a.uncx) d.push('Un/cx ' + x.uncx + ' → ' + a.uncx); if (a.kgcx !== '' && nv(x.kgcx) !== '' && Math.abs(nv(x.kgcx) - a.kgcx) > 0.01) d.push('kg/cx ' + x.kgcx + ' → ' + a.kgcx);
      if (d.length) conf.push(a.cod + ' ' + a.prod + ': ' + d.join('; ')); });
    if (!conf.length) { carregarArquivoAmarr(true); return; }
    janela('Carregar amarração do arquivo', '<p>' + conf.length + ' produto(s) já têm valor diferente (cadastro → arquivo):</p><ul>' + conf.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>',
      [['Usar o valor do arquivo', 'pri', () => carregarArquivoAmarr(true)], ['Manter o cadastro (arquivo só preenche o vazio)', '', () => carregarArquivoAmarr(false)], ['Cancelar', '', null]]); return; }
  if (t.id === 'bkBaixar') { (typeof escolherMesesBackup === 'function' ? escolherMesesBackup() : Promise.resolve([])).then(T => typeof segEnvelope === 'function' ? segEnvelope(S, M, T) : JSON.stringify({ app: 'NOX P2', versao: 1, em: new Date().toISOString(), dia: S, cad: M, turnos: T })).then(txt => baixarArquivo('NOX-P2_backup_' + isoHoje() + '.json', txt)); return; }
  if (t.id === 'cadZerar') { if (typeof nuvemAtiva === 'function' && nuvemAtiva()) { aviso('Com a nuvem ligada não dá para zerar: apagaria os cadastros de todos os PCs.', 'bad'); return; } janela('Zerar cadastros?', '<p>Apaga banco de tara, paletização, memória de produtos, médias e histórico deste navegador. Não tem volta (a não ser por um backup).</p>', [['Zerar', 'dng', () => lendo((async () => { if (typeof copiaAntes === 'function') await copiaAntes('zerar cadastros'); const r = M.resp; M = cadNovo(); M.resp = r; mudou(); desenhar(); aviso('Cadastros zerados.'); })())], ['Cancelar', '', null]]); return; }
});
$('v-cadastros').addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.bf && t.dataset.bf !== 'forn') { const erro = cadNumErro(t.dataset.bf, numV(t.value)); if (erro) { aviso(erro, 'bad'); t.value = t.defaultValue; return; } }
  if (t.dataset.pf) { const erro = cadNumErro(t.dataset.pf, numV(t.value)); if (erro) { aviso(erro, 'bad'); t.value = t.defaultValue; return; } }
  if (t.dataset.bf) { const b = M.banco[t.dataset.bc][Number(t.dataset.bk)]; const nv_ = t.dataset.bf === 'forn' ? s_(t.value).trim() : numV(t.value); if (String(nv_) === String(b[t.dataset.bf])) return; b[t.dataset.bf] = nv_; b.data = hojeBR(); mudou(); desenhar(); return; }
  if (t.dataset.pf) { const x = t.dataset.pn ? M.pal[t.dataset.pc].f[t.dataset.pn] : M.pal[t.dataset.pc]; if (String(numV(t.value)) === String(x[t.dataset.pf])) return; x[t.dataset.pf] = numV(t.value); x.data = hojeBR(); mudou(); desenhar(); return; }
  if (t.id === 'bkArq' && t.files[0]) { try { const j0 = JSON.parse(await lendo(t.files[0].text())); if (j0.app !== 'NOX P2' || !(j0.enc || (j0.cad && j0.dia))) throw new Error('arquivo não é um backup do NOX P2'); const j = typeof segAbrirBackup === 'function' ? await segAbrirBackup(j0) : j0; if (!j.cad || !j.dia) throw new Error('backup vazio');
      janela('Restaurar backup de ' + esc(new Date(j.em).toLocaleString('pt-BR')) + '?', '<p>Substitui o dia e os cadastros deste navegador pelo backup.</p>' + (typeof nuvemAtiva === 'function' && nuvemAtiva() ? '<p class="hint">A nuvem está ligada: o que os outros PCs têm e este backup não tem <b>continua</b>. Se já houver um turno mais novo aberto em outro PC, o turno do backup vai para o Histórico.</p>' : ''), [['Restaurar', 'pri', () => lendo((async () => { if (typeof segUsarLogin === 'function') await segUsarLogin(j); if (typeof copiaAntes === 'function') await copiaAntes('restaurar backup de arquivo'); if (typeof guardarTurno === 'function') await guardarTurno('antes de restaurar backup'); if (typeof nuvemSoltar === 'function') await nuvemSoltar('aqui'); S = j.dia; M = j.cad; M.bkIgnorar = new Date().toISOString(); const nt = typeof turnosJuntar === 'function' ? await turnosJuntar(j.turnos) : 0; mudou(); desenhar(); aviso('Backup restaurado.' + (nt ? ' ' + nt + ' turno(s) guardado(s) voltaram para o Histórico.' : '')); })())], ['Cancelar', '', null]], 1); }
    catch (err) { aviso('Não consegui ler o backup: ' + (err instanceof SyntaxError ? 'o arquivo está estragado ou incompleto. Escolha outro' : err.message) + '.', 'bad'); } t.value = ''; return; }
  if (t.id === 'xlArq' && t.files[0]) { try { importarPlanilha(XLSX.read(await lendo(t.files[0].arrayBuffer()), { type: 'array' })); } catch (err) { aviso('Não consegui ler a planilha: ' + err.message, 'bad'); } t.value = ''; }
});
$('v-cadastros').addEventListener('change', e => { if (e.target.id === 'cadPend') { cadPend = e.target.checked; desenhar(); } });
$('v-cadastros').addEventListener('input', e => { if (e.target.id !== 'cadBusca') return; cadBusca = e.target.value.toLowerCase(); const p = e.target.selectionStart; desenhar(); const b = $('cadBusca'); b.focus(); try { b.setSelectionRange(p, p); } catch (x) {} });
/** Lê as abas de cadastro da planilha de Triagem (.xlsx exportado do Google Planilhas). */
function importarPlanilha(wb) {
  const aba = n => { const k = wb.SheetNames.find(x => normForn(x) === normForn(n)); return k ? XLSX.utils.sheet_to_json(wb.Sheets[k], { header: 1, raw: true, defval: '' }) : null; };
  const dt = v => typeof v === 'number' ? (() => { const d = XLSX.SSF.parse_date_code(v); return String(d.d).padStart(2, '0') + '/' + String(d.m).padStart(2, '0') + '/' + d.y; })() : s_(v);
  const nv = v => vaz(v) ? '' : numV(v), res = [], trocas = [], por = (rot, campo, novo) => trocas.push({ rot, campo, novo, antes: Object.keys(M[campo] || {}).length, depois: Object.keys(novo).length });
  const bt = aba('Banco de tara'); if (bt) { const novo = {}; bt.slice(1).forEach(r => { const c = cod_(r[0]); if (!c) return; (novo[c] = novo[c] || []).push({ prod: s_(r[1]), forn: s_(r[2]), cx: nv(r[3]), pcs: nv(r[4]), te: nv(r[5]), data: dt(r[6]), lay: nv(r[7]), alt: nv(r[8]), kgcx: nv(r[9]) }); }); Object.keys(novo).forEach(c => novo[c].sort((a, b) => dnum(b.data) - dnum(a.data))); por('Banco de tara', 'banco', novo); res.push(Object.keys(novo).length + ' produtos no banco de tara'); }
  const pa = aba('Paletização'); if (pa) { const novo = {}; pa.slice(1).forEach(r => { const c = cod_(r[0]); if (!c) return; const x = { cod: c, prod: s_(r[1]), tipo: s_(r[2]), forn: s_(r[3]), lay: nv(r[4]), alt: nv(r[5]), kgcx: nv(r[7]), uncx: nv(r[9]), data: dt(r[13]) }, n = normForn(x.forn), p = novo[c];
      if (!p) { novo[c] = x; if ((M.pal[c] || {}).f) x.f = JSON.parse(JSON.stringify(M.pal[c].f)); }   // os outros fornecedores já guardados continuam: a planilha só tem um por produto
      else if (n && n !== normForn(p.forn)) { p.f = p.f || {}; p.f[n] = { forn: x.forn, uncx: x.uncx, lay: x.lay, alt: x.alt, kgcx: x.kgcx, data: x.data }; } }); por('Paletização', 'pal', novo); res.push(Object.keys(novo).length + ' na paletização'); }
  const me = aba('Memória'); if (me) { const novo = {}; me.slice(1).forEach(r => { const c = cod_(r[0]); if (!c) return; novo[c] = { prod: s_(r[1]), tipo: s_(r[2]), kg: nv(r[3]), kgcx: nv(r[4]), lay: nv(r[5]), alt: nv(r[6]), uncx: nv(r[7]) }; }); por('Memória', 'mem', novo); res.push(Object.keys(novo).length + ' na memória'); }
  const mb = aba('Médias de caixa'); if (mb) { const novo = {}; mb.slice(1).forEach(r => { const c = cod_(r[0]); if (!c || !(numV(r[2]) > 0)) return; novo[c] = { prod: s_(r[1]), cheia: nv(r[2]), final: nv(r[3]), cx: nv(r[4]), data: dt(r[5]) }; }); por('Médias de caixa', 'medias', novo); res.push(Object.keys(novo).length + ' médias de caixa'); }
  const hm = aba('Histórico de médias'); if (hm) { const novo = hm.slice(1).filter(r => s_(r[1])).map(r => [dt(r[0]), cod_(r[1]), s_(r[2]), s_(r[3]), nv(r[4]), nv(r[5]), nv(r[6]), nv(r[7]), nv(r[8]), nv(r[9]), nv(r[10]), s_(r[11])]); trocas.push({ rot: 'Histórico de médias', campo: 'hm', novo, antes: (M.hm || []).length, depois: novo.length }); res.push(novo.length + ' linhas no histórico de médias'); }
  const aplicar = () => { trocas.forEach(x => { M[x.campo] = x.novo; }); mudou(); desenhar();
    aviso(res.length ? 'Importado: ' + res.join(' · ') + '.' : 'Não achei as abas de cadastro nessa planilha.', res.length ? '' : 'bad'); };
  // F-235 (25/12): substituir um cadastro que já tem dados só depois de confirmar
  const perde = trocas.filter(x => x.antes);
  if (!perde.length) return aplicar();
  janela('Substituir cadastros?', '<p>A planilha <b>troca</b> estes cadastros inteiros:</p><p>' + perde.map(x => esc(x.rot) + ': ' + x.antes + ' → <b>' + x.depois + '</b>' + (x.depois < x.antes ? ' (' + (x.antes - x.depois) + ' a menos)' : '')).join('<br>') + '</p>', [['Substituir', 'dng', aplicar], ['Cancelar', '', null]], 1);
}

/* ---------- Médias de caixa ---------- */
let mediaSel = '';
TELAS.medias = function () {
  let h = topo('Médias de caixa', 'Duas médias por caixa, <b>separadas por fornecedor</b>: líquida (só o produto; usada para saber quantas caixas descer) e caixa cheia sem palete (usada no alerta de 10% da pesagem). Atualizam sozinhas no <b>Novo dia</b>; o botão atualiza na hora.',
    '<button class="bt pri" id="mAtual">Atualizar média de caixa (a partir da pesagem)</button>');
  const cods = [...new Set(M.hm.map(r => r[1]))], nomes = {}; M.hm.forEach(r => { nomes[r[1]] = r[2]; });
  if (!mediaSel || cods.indexOf(mediaSel) < 0) { const al = M.hm.slice().reverse().find(r => r[11]); mediaSel = al ? al[1] : (cods[0] || ''); }
  h += '<h2>Gráfico do produto</h2>' + (cods.length ? '<label class="f">Produto<select class="in" id="mSel" style="max-width:520px">' + cods.map(c => '<option value="' + esc(c) + '"' + (c === mediaSel ? ' selected' : '') + '>' + esc(c + ' — ' + nomes[c]) + '</option>').join('') + '</select></label><div class="card pad" style="margin-top:10px"><div class="chart" id="mChart"></div><p class="hint">Linha cheia: kg líquido por caixa · tracejada: kg da caixa cheia sem palete (valores do dia de cada pesagem).</p></div>' : '<p class="hint">O histórico começa na primeira vez que você atualizar a média de caixa.</p>');
  const L = Object.keys(M.medias);
  h += '<h2>Médias guardadas</h2>' + (L.length ? '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Fornecedor</th><th class="n">Kg caixa cheia (sem palete)</th><th class="n">Kg líquido/cx</th><th class="n">Caixas na última pesagem</th><th>Atualizado</th><th></th></tr></thead><tbody>' + L.map(c => { const m = M.medias[c], K = Object.keys(m.f || {}), F = Object.values(m.f || {}), bt = fk => '<td><button class="ac" data-mcor="' + esc(c + '|' + fk) + '">Corrigir</button> <button class="ac" data-mapa="' + esc(c + '|' + fk) + '">Apagar</button></td>'; return (F.length ? F.map((x, n) => '<tr><td>' + esc(c) + '</td><td class="w">' + esc(m.prod) + '</td><td>' + esc(x.nome) + '</td><td class="n">' + f3(x.cheia) + '</td><td class="n">' + f3(x.final) + '</td><td class="n">' + esc(x.cx) + '</td><td>' + esc(x.data) + '</td>' + bt(K[n]) + '</tr>').join('') : '') + (F.length ? '' : '<tr><td>' + esc(c) + '</td><td class="w">' + esc(m.prod) + '</td><td><span class="hint">geral</span></td><td class="n">' + f3(m.cheia) + '</td><td class="n">' + f3(m.final) + '</td><td class="n">' + esc(m.cx) + '</td><td>' + esc(m.data) + '</td>' + bt('') + '</tr>'); }).join('') + '</tbody></table></div>' : '<p class="hint">Nenhuma média ainda.</p>');
  h += '<h2>Histórico de médias</h2>' + (M.hm.length ? '<div class="tw" style="max-height:420px"><table class="lt"><thead><tr><th>Data</th><th>Cód.</th><th>Produto</th><th>Fornecedor</th><th class="n">Caixas</th><th class="n">Líquido/cx do dia</th><th class="n">Antes</th><th class="n">Var.</th><th class="n">Cx cheia do dia</th><th class="n">Antes</th><th class="n">Var.</th><th>Alerta</th></tr></thead><tbody>' +
    M.hm.slice(-300).reverse().map(r => { const pc = v => v === '' || v == null ? '' : (v > 0 ? '+' : '') + nf(v * 100, 1) + '%'; return '<tr' + (r[11] ? ' class="neg"' : '') + '><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td class="w">' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td><td class="n">' + esc(r[4]) + '</td><td class="n">' + (r[5] === '' ? '' : f3(r[5])) + '</td><td class="n">' + (r[6] === '' ? '' : f3(r[6])) + '</td><td class="n">' + pc(r[7]) + '</td><td class="n">' + (r[8] === '' ? '' : f3(r[8])) + '</td><td class="n">' + (r[9] === '' ? '' : f3(r[9])) + '</td><td class="n">' + pc(r[10]) + '</td><td>' + esc(r[11]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '');
  $('v-medias').innerHTML = h;
  if (cods.length) graficoMedias();
};
function graficoMedias() {
  const box = $('mChart'); if (!box) return; const pts = M.hm.filter(r => r[1] === mediaSel).map(r => ({ d: r[0], a: Number(r[5]) || null, b: Number(r[8]) || null }));
  const draw = () => { const W = box.clientWidth, H = box.clientHeight, pl = 52, pr = 16, pt = 14, pb = 34, vs = pts.flatMap(p => [p.a, p.b]).filter(v => v > 0);
    if (!vs.length || W < 50) { box.innerHTML = '<span class="hint">Sem dados.</span>'; return; }
    let lo = Math.min(...vs), hi = Math.max(...vs); if (hi - lo < 0.5) { lo -= 0.5; hi += 0.5; } const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
    const X = k => pl + (pts.length === 1 ? (W - pl - pr) / 2 : k * (W - pl - pr) / (pts.length - 1)), Y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Média de caixa ao longo dos dias">';
    for (let g = 0; g <= 4; g++) { const v = lo + (hi - lo) * g / 4, y = Y(v); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="var(--mute)">' + nf(v, 1) + '</text>'; }
    const step = Math.max(1, Math.ceil(pts.length / Math.max(2, Math.floor((W - pl) / 80))));
    pts.forEach((p, k) => { if (k % step === 0 || k === pts.length - 1) s += '<text x="' + X(k) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="var(--mute)">' + esc(p.d.slice(0, 5)) + '</text>'; });
    [['a', 'var(--amb)', ''], ['b', 'var(--ink)', '5 4']].forEach(q => { const ok = pts.map((p, k) => [k, p[q[0]]]).filter(x => x[1] > 0); if (!ok.length) return;
      s += '<polyline fill="none" stroke="' + q[1] + '" stroke-width="2.5" stroke-dasharray="' + q[2] + '" points="' + ok.map(x => X(x[0]) + ',' + Y(x[1])).join(' ') + '"/>' + ok.map(x => '<circle cx="' + X(x[0]) + '" cy="' + Y(x[1]) + '" r="4" fill="' + q[1] + '"><title>' + esc(pts[x[0]].d + ': ' + f3(x[1]) + ' kg') + '</title></circle>').join(''); });
    box.innerHTML = s + '</svg>'; };
  if (window._roM) window._roM.disconnect(); window._roM = new ResizeObserver(draw); window._roM.observe(box);
}
$('v-medias').addEventListener('change', e => { if (e.target.id === 'mSel') { mediaSel = e.target.value; graficoMedias(); } });
/* item 12 (dono, 25/12): corrigir ou apagar uma média errada */
function mediaCorrigir(c, fk) {
  const m = M.medias[c]; if (!m) return; const x = fk ? (m.f || {})[fk] : m; if (!x) return; const nome = m.prod + (fk ? ' · ' + x.nome : '');
  const txt = v => vaz(v) ? '' : String(v).replace('.', ',');
  janela('Corrigir a média', '<p><b>' + esc(nome) + '</b></p><label class="f">Kg da caixa cheia (sem palete)<input class="in" id="mcxCheia" inputmode="decimal" value="' + esc(txt(x.cheia)) + '"></label><label class="f">Kg líquido por caixa<input class="in" id="mcxFinal" inputmode="decimal" value="' + esc(txt(x.final)) + '"></label>', [['Guardar', 'pri', () => {
    const ch = numV($('mcxCheia').value), fi = numV($('mcxFinal').value); if (!(ch > 0) || !(fi > 0)) { aviso('Os dois valores precisam ser maiores que zero.', 'bad'); return false; }
    if (ch > 200) { aviso('Caixa de ' + nf(ch) + ' kg não existe: confira a vírgula.', 'bad'); return false; }
    if (fi > ch) { aviso('O líquido não pode ser maior que o peso da caixa cheia.', 'bad'); return false; }
    const antes = x.final, gCh = m.cheia, gFi = m.final, aCh = x.cheia; x.cheia = ch; x.final = fi; if (!fk) Object.values(m.f || {}).forEach(y => { y.cheia = ch; y.final = fi; });
    else if (Object.keys(m.f).length === 1 || (gCh === aCh && gFi === antes)) { m.cheia = ch; m.final = fi; }
    (M.banco[c] || []).forEach(b => { if (!fk || normForn(b.forn) === fk) b.kgcx = fi; }); if (M.mem[c] && (!fk || Object.keys(m.f).length === 1)) M.mem[c].kgcx = fi;
    mudou(); desenhar(); aviso('Média corrigida: ' + nome + '.'); }], ['Cancelar', '', null]]);
  const campos = ['mcxCheia', 'mcxFinal'].map($); campos.forEach(c => c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('mbox').querySelector('[data-mb="0"]').click(); } })); campos[0].focus(); campos[0].select();
}
function mediaApagar(c, fk) {
  const m = M.medias[c]; if (!m) return; const nome = m.prod + (fk ? ' · ' + ((m.f || {})[fk] || {}).nome : '');
  janela('Apagar esta média?', '<p><b>' + esc(nome) + '</b></p><p>Ela deixa de valer no alerta da Pesagem. O histórico continua guardado.</p>', [['Apagar a média', 'dng', () => {
    if (fk) { delete m.f[fk]; const r = Object.values(m.f)[0]; if (!r) delete M.medias[c]; else { m.cheia = r.cheia; m.final = r.final; } } else delete M.medias[c];
    const k = [...document.querySelectorAll('#v-medias [data-mapa]')].findIndex(b => b.dataset.mapa.split('|')[0] === String(c) && (!fk || b.dataset.mapa.split('|')[1] === fk));
    mudou(); desenhar(); aviso('Média apagada: ' + nome + '.'); setTimeout(() => { const L = document.querySelectorAll('#v-medias [data-mapa]'), p = L[Math.min(Math.max(k, 0), L.length - 1)] || $('mAtual'); if (p) p.focus(); }, 0); }], ['Cancelar', '', null]], 1);
}
$('v-medias').addEventListener('click', e => { const b = e.target.closest('[data-mcor],[data-mapa]'); if (!b) return; const [c, fk] = (b.dataset.mcor || b.dataset.mapa).split('|'); if (b.dataset.mcor !== undefined) mediaCorrigir(c, fk); else mediaApagar(c, fk); });
$('v-medias').addEventListener('click', e => {
  if (e.target.id !== 'mAtual') return; const L = propostaMedias();
  if (!L.length) { aviso('Nenhum item com peso bruto e quantidade de caixas na pesagem.', 'bad'); return; }
  const pc = v => v === '' ? '—' : (v > 0 ? '+' : '') + nf(v * 100, 1) + '%', al = L.filter(p => p.alerta);
  const html = (S.mediasEm ? '<p class="msg bad">As médias já foram atualizadas com a pesagem de hoje às ' + new Date(S.mediasEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '. Atualizar de novo conta o mesmo dia duas vezes.</p>' : '') + (al.length ? '<p class="msg bad"><b>Atenção:</b> ' + al.length + ' produto(s) com caixa mudando mais de ' + Math.round(HM_LIMITE * 100) + '% (o fornecedor pode ter trocado a caixa).</p>' : '') +
    '<div class="tw"><table class="lt"><thead><tr><th>Produto</th><th class="n">Caixas</th><th class="n">Líquido/cx hoje</th><th class="n">Guardada</th><th class="n">Var.</th><th class="n">Fica</th><th class="n">Cx cheia hoje</th><th class="n">Var.</th></tr></thead><tbody>' +
    L.map(p => '<tr' + (p.alerta ? ' class="neg"' : '') + '><td class="w">' + esc(p.cod + ' ' + p.prod) + (p.forn ? ' <span class="hint">(' + esc(p.forn) + ')</span>' : '') + '</td><td class="n">' + p.cx + '</td><td class="n">' + f3(p.novo) + '</td><td class="n">' + (p.ant > 0 ? f3(p.ant) : '—') + '</td><td class="n">' + pc(p.varL) + '</td><td class="n"><b>' + f3(p.final) + '</b></td><td class="n">' + f3(p.cheiaNova) + '</td><td class="n">' + pc(p.varC) + '</td></tr>').join('') + '</tbody></table></div>' +
    '<p class="hint">A nova média = média entre a guardada e a de hoje, <b>por fornecedor</b>. Lote com caixas de outro fornecedor junto fica fora da conta. Se você não clicar aqui, ela atualiza sozinha no Novo dia.</p>';
  const bts = [['Atualizar (média normal)', 'pri', () => { aplicarMedias(L, false); desenhar(); aviso('Média de caixa atualizada para ' + L.length + ' produto(s).'); }]];
  if (al.length) bts.push(['Atualizar e trocar pelos valores de hoje nos ' + al.length + ' que mudaram', '', () => { aplicarMedias(L, true); desenhar(); aviso('Médias atualizadas; ' + al.length + ' trocadas pelo valor do dia.'); }]);
  bts.push(['Cancelar', '', null]);
  janela('Atualizar a média de caixa?', html, bts, S.mediasEm ? bts.length - 1 : undefined);   // F-240 (25/12): já contado hoje, abre no Cancelar
});

/* ---------- Histórico de dias ---------- */
TELAS.historico = function () {
  let h = topo('Histórico de dias', 'Os turnos guardados por inteiro e um resumo de cada dia, guardados ao clicar em Novo dia.') + '<div id="hsTurnos"></div>';
  h += M.hist.length ? '<div class="tw"><table class="lt"><thead><tr><th>Turno</th><th>Guardado em</th><th class="n">Linhas de pedido</th><th class="n">Produtos</th><th class="n">Lojas</th><th class="n">Unitário</th><th class="n">Peso</th><th class="n">Não separar</th><th class="n">Sem classificar</th><th>Pesadas</th><th>Memória</th><th></th></tr></thead><tbody>' +
    M.hist.map((d, k) => ({ d, k })).reverse().map(x => { const d = x.d; return '<tr><td>' + esc(d.turno) + '</td><td>' + esc(d.data) + '</td><td class="n">' + nf(d.linhas) + '</td><td class="n">' + nf(d.produtos) + '</td><td class="n">' + esc(d.lojas) + '</td><td class="n">' + esc(d.uni) + '</td><td class="n">' + esc(d.peso) + '</td><td class="n">' + esc(d.nao) + '</td><td class="n">' + esc(d.sem) + '</td><td>' + esc(d.pesadas) + '</td><td>' + esc(d.mc || '—') + '</td><td><button class="ac" data-hv="' + x.k + '">Ver produtos</button></td></tr>'; }).join('') + '</tbody></table></div>' : semDados('Nenhum dia guardado ainda. O resumo entra aqui quando você clica em Novo dia.');
  $('v-historico').innerHTML = h;
  if (typeof desenharTurnosGuardados === 'function') desenharTurnosGuardados();
};
$('v-historico').addEventListener('click', e => { const b = e.target.closest('[data-hv]'); if (!b) return; const d = M.hist[Number(b.dataset.hv)], P = d.ped || {};
  janela('Turno ' + d.turno + ' — produtos', '<div class="tw"><table class="lt"><thead><tr><th>Cód.</th><th>Produto</th><th>Tipo</th><th class="n">Lojas</th><th class="n">Pedido</th><th class="n">Caixas</th></tr></thead><tbody>' + Object.keys(P).map(c => { const p = P[c], q = Object.values(p.lojas || {}).reduce((a, b) => a + b, 0); return '<tr><td>' + esc(c) + '</td><td class="w">' + esc(p.prod) + '</td><td>' + esc(p.tipo || '—') + '</td><td class="n">' + Object.keys(p.lojas || {}).length + '</td><td class="n">' + nf(q) + '</td><td class="n">' + (p.cx == null ? '—' : nf(p.cx)) + '</td></tr>'; }).join('') + '</tbody></table></div>'); });
