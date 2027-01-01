/* NOX P2 — Memória de cálculo (por loja) e Resumo para nota, na tela, em PDF e em Word. */
'use strict';
// peso da embalagem com 4 casas (0,0125) sai inteiro, para a conta impressa fechar à mão
const fEmb = x => Math.abs(x * 1000 - Math.round(x * 1000)) < 1e-6 ? f3(x) : String(Math.round(x * 1e5) / 1e5).replace('.', ',');
const ROTULOS = ['Peso Bruto', 'Qtd. de Caixas', 'Peso da Caixa', 'Tara das Caixas', 'Qtd. de Peças na Caixa', 'Peso da Embalagem', 'Tara das Embalagens', 'Tara do Palete', 'TARA TOTAL', 'PESO LÍQUIDO'];
/** Fornecedor(es) do lote: com caixas de outro fornecedor junto (14/12), mostra os dois — na mesma ordem das contas ("6 + 4"). */
function mcForn(i) { const X = (i.ext || []).filter(e => e.cx > 0); return X.length ? [i.forn || '—'].concat(X.map(e => e.forn || 'outro fornecedor')).join(' + ') : (i.forn || '—'); }
function mcLegenda(i, k) { const X = (i.ext || []).filter(e => e.cx > 0); return 'Lote ' + (k + 1) + ': ' + i.prod + ' — Nº pré-transferência ' + i.pre + (i.cb ? ' — caixa branca (peso líquido informado)' : '') + (X.length ? ' — fornecedores (na ordem das contas): ' + [(i.forn || '—') + ' (' + i.cx + ' cx)'].concat(X.map(e => (e.forn || 'outro fornecedor') + ' (' + e.cx + ' cx)')).join(' + ') : ''); }
function fatias(l) { const o = []; for (let k = 0; k < l.length; k += MAXCOL) o.push(l.slice(k, k + MAXCOL)); return o; }
/** Linhas da tabela de cálculo de uma fatia de lotes (texto já formatado). */
function linhasCalculo(fat, fi) {
  const lin = [['']].concat(ROTULOS.map(t => [t]));
  fat.forEach((i, k) => { const v = calcVals(i), sem = v.sem;
    const X = i.ext || [], j = (a, f) => [a].concat(X.map(e => f(e))).join(' + ');   // outro fornecedor no mesmo lote: "15 + 8"
    lin[0].push('Lote ' + (fi * MAXCOL + k + 1)); if (i.cb) { for (let r = 1; r < 10; r++) lin[r].push('—'); lin[10].push(f3(v.liq)); return; }   // caixa branca: só o líquido
    lin[1].push(f3(i.bruto)); lin[2].push(sem ? '—' : j(String(i.cx), e => String(e.cx))); lin[3].push(sem ? '—' : j(f3(i.pcx), e => f3(e.pcx))); lin[4].push(f3(v.tc));
    lin[5].push(sem ? '—' : j(String(i.pcs), e => String(e.pcs))); lin[6].push(sem ? '—' : j(fEmb(i.emb), e => fEmb(e.emb))); lin[7].push(f3(v.te)); lin[8].push(f3(v.pal)); lin[9].push(f3(v.tt)); lin[10].push(f3(v.liq)); });
  return lin;
}
/** F-096/F-097 (25/12): lotes que não podem ir para a nota sem alguém olhar. */
function mcProblemas(D) { const out = []; D.lojas.forEach(l => l.itens.forEach(i => { const v = calcVals(i);
  if (v.liq <= 0) out.push('Loja ' + l.loja + ' · ' + i.prod + ': peso líquido ' + (v.liq < 0 ? 'negativo' : 'zero') + ' (' + f3(v.liq) + ' kg)');
  else if (!v.sem && !(v.tc > 0)) out.push('Loja ' + l.loja + ' · ' + i.prod + (i.cx > 0 ? ': sem tara de caixa (só o palete foi descontado)' : ': sem caixas, o peso bruto sai como líquido (só o palete é descontado)')); })); return out; }
/** item 9 (dono, 25/12): lotes suspeitos, cada um com o campo da Pesagem para ir direto. */
function mcSuspeitos() { const out = []; linhasPeso().forEach(g => g.linhas.forEach(x => { if (vaz(x.H)) return; const onde = 'Loja ' + g.loja + ' · ' + x.prod + ': ';
  const H = x.cb ? 'N' : 'H'; if (x.cxMudou) out.push({ k: x.k, col: 'I', t: onde + 'pesado com ' + nf(x.cxMudou) + ' caixas, agora são ' + nf(x.cxTot) }); else if (x.st === 'fora') out.push({ k: x.k, col: H, t: onde + 'peso fora do esperado' }); else if (x.longe === 1) out.push({ k: x.k, col: H, t: onde + 'peso longe do pedido (' + nf(x.N, 1) + ' kg de ' + nf(x.pedKg, 1) + ' pedidos)' }); else if (n_(x.N) <= 0) out.push({ k: x.k, col: H, t: onde + 'peso líquido ' + (n_(x.N) < 0 ? 'negativo' : 'zero') }); else if (!x.sem && n_(x.I) > 0 && !(n_(x.J) > 0)) out.push({ k: x.k, col: 'J', t: onde + 'sem tara de caixa' }); else if (!x.sem && !(n_(x.cxTot) > 0)) out.push({ k: x.k, col: 'I', t: onde + 'sem caixas: o bruto sai como líquido' }); })); return out; }
function mcIr(k, col) { fecharJanela(); location.hash = '#peso'; setTimeout(() => { const c = document.querySelector('#v-peso [data-pk="' + CSS.escape(k) + '"][data-col="' + col + '"]'); if (c) { c.scrollIntoView({ block: 'center' }); c.focus(); if (c.select) c.select(); } }, 300); }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-mcir]'); if (b) mcIr(b.dataset.mcir, b.dataset.col); });
/** F-490 (dono, 01/01/2027): lote pesado sem a tara do palete só lembra, não trava. Sem ela, o palete vai junto no peso líquido. */
function mcSemPalete() { return linhasPeso().flatMap(g => g.linhas.filter(x => !vaz(x.H) && !x.sem && !x.pal && vaz(x.M)).map(x => ({ k: x.k, t: 'Loja ' + g.loja + ' · ' + x.prod }))); }
function mcLembreteHtml(T) { const mp = mediasPal();
  return '<p id="mcSemPal"><b>' + (T.length > 1 ? T.length + ' lotes estão' : '1 lote está') + ' sem a tara do palete</b>: o palete vai junto no peso líquido (de ' + nf(Math.min(mp.a, mp.m), 0) + ' a ' + nf(Math.max(mp.a, mp.m), 0) + ' kg cada). Se foi sem palete, está certo.</p>' +
    T.slice(0, 6).map(q => '<p><button class="bt sm" data-mcir="' + esc(q.k) + '" data-col="M">' + esc(q.t) + '</button></p>').join('') + (T.length > 6 ? '<p>e mais ' + (T.length - 6) + '.</p>' : ''); }
/** Só o lembrete da tara: o cursor já abre em Gerar. */
function mcLembrar(fazer) { const T = mcSemPalete(); if (!T.length) return fazer();
  janela('Lembrete: tara do palete', mcLembreteHtml(T), [['Gerar', 'pri', () => { fazer(); }], ['Voltar e marcar a tara', '', () => { mcIr(T[0].k, 'M'); return false; }]], 0); }
function mcConferir(D, fazer) { const P = mcProblemas(D), Q = mcSuspeitos(), Qt = Q.map(q => q.t), extra = P.filter(p => !Qt.some(t => p.indexOf(t.split(':')[0]) === 0)); if (!P.length && !Q.length) return mcLembrar(fazer);
  const T = mcSemPalete(); janela('Conferir antes de gerar', '<p class="hint">Aperte Enter num lote para ir direto ao campo dele na Pesagem.</p>' + Q.slice(0, 12).map(q => '<p><button class="bt sm" data-mcir="' + esc(q.k) + '" data-col="' + q.col + '">' + esc(q.t) + '</button></p>').join('') + (Q.length > 12 ? '<p>e mais ' + (Q.length - 12) + '.</p>' : '') + (extra.length ? '<p>' + extra.slice(0, 6).map(esc).join('<br>') + '</p>' : '') + (T.length ? mcLembreteHtml(T) : ''), [['Gerar mesmo assim', 'dng', () => { fazer(); }], ['Cancelar', '', null]], 1); }
/** Refazer um dia já fechado não troca a memória guardada (de propósito); o erro era o silêncio (bateria às cegas, 25/12). */
function memoriaGuardadaDifere() {
  const h = (M.memHist || {})[S.turno]; if (!h || S.diaLiberado === S.turno || !diaFechado(S.turno)) return false;
  const g = {}; h.lojas.forEach(l => l.itens.forEach(i => { g[l.loja + '|' + i.pre + '|' + i.cod] = i.liq; }));
  return pesoPreenchido().lojas.some(l => l.itens.some(i => { const a = g[l.loja + '|' + i.pre + '|' + i.cod]; return a !== undefined && Math.abs(a - calcVals(i).liq) > 0.001; }));
}
TELAS.memoria = function () {
  const D = pesoPreenchido(), sp = Object.keys(D.semPeso);
  let h = topo('Memória de cálculo', 'Uma memória por loja (padrão antigo: Pedido, Memória de Cálculo do Peso Líquido por lote e Legenda) e o Resumo para emissão de nota.',
    '<div class="bar" style="margin:0"><button class="bt pri" data-mc="pdf">PDF das memórias (1 loja por página)</button><button class="bt" data-mc="nota">PDF do resumo para nota</button><button class="bt" data-mc="docx">Word (.docx)</button></div>');
  const ant = mcAnteriores();
  if (ant) h += ant;
  if (!D.lojas.length) { $('v-memoria').innerHTML = h + semDados(S.recs.length ? 'Nenhum peso bruto digitado ainda. Preencha a <a href="#peso">Pesagem</a> primeiro.' : undefined); return; }
  if (sp.length) h += '<p class="msg bad">Ainda falta pesar: ' + sp.map(l => 'Loja ' + esc(l) + ' (' + D.semPeso[l] + ')').join(', ') + '. ' + (typeof temNegativo === 'function' && temNegativo() ? 'As linhas sem peso ficam fora da memória; a de peso líquido zero ou negativo está nela, marcada para conferir.' : 'Essas linhas ficam fora da memória.') + '</p>';
  const P = mcProblemas(D); if (P.length) h += '<p class="msg bad">Confira antes de emitir a nota:<br>' + P.slice(0, 10).map(esc).join('<br>') + (P.length > 10 ? '<br>e mais ' + (P.length - 10) : '') + '</p>';
  if (memoriaGuardadaDifere()) h += '<p class="msg bad" id="mcGuardada">O dia ' + esc(turnoBR()) + ' já estava fechado: a memória guardada no Histórico continua com os pesos do fechamento. Para trocar, reabra o dia (senha do administrador).</p>';
  if (memoriaVelha()) h += '<p class="msg bad" id="mcVelha">A pesagem mudou depois da memória gerada em ' + esc(S.mcTs) + '. Gere a memória de novo.</p>';
  else if (S.mcTs) h += '<p class="hint">Memória marcada como gerada em ' + esc(S.mcTs) + '.</p>';
  h += '<h2>Resumo para emissão de nota — peso líquido</h2><div class="grid2">' + D.lojas.map(l => { const t = l.itens.reduce((a, i) => a + Math.max(0, calcVals(i).liq), 0);
    return '<div class="tw"><table class="lt"><thead><tr><th colspan="3">Loja destino ' + esc(l.loja) + '</th></tr><tr><th>Nº pré-transf.</th><th>Produto</th><th class="n">Peso líquido</th></tr></thead><tbody>' + l.itens.map(i => '<tr><td>' + esc(i.pre) + '</td><td class="w">' + esc(i.prod) + '</td><td class="n">' + (calcVals(i).liq > 0 ? '' : '<span class="st w">conferir</span> ') + f3(calcVals(i).liq) + '</td></tr>').join('') + '<tr class="tot"><td>Total da loja ' + esc(l.loja) + '</td><td></td><td class="n">' + f3(t) + '</td></tr></tbody></table></div>'; }).join('') + '</div>';
  D.lojas.forEach(l => {
    h += '<h2>Memória de cálculo — Loja destino ' + esc(l.loja) + '</h2><div class="tw"><table class="lt"><thead><tr><th>Nº pré-transf.</th><th>Produto</th><th>Cód. interno / GTIN</th><th>Fornecedor</th><th class="n">Qtde pedida</th></tr></thead><tbody>' + l.itens.map(i => '<tr><td>' + esc(i.pre) + '</td><td class="w">' + esc(i.prod) + '</td><td>' + esc(i.cod + ' / ' + (i.gtin || i.cod)) + '</td><td>' + esc(mcForn(i)) + '</td><td class="n">' + f2(i.ped) + '</td></tr>').join('') + '</tbody></table></div>';
    fatias(l.itens).forEach((fat, fi) => { const lin = linhasCalculo(fat, fi);
      h += '<div class="tw" style="margin-top:10px"><table class="lt"><thead><tr>' + lin[0].map(c => '<th class="n">' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + lin.slice(1).map((r, k) => '<tr' + (k >= 8 ? ' class="tot"' : '') + '>' + r.map((c, j) => j ? '<td class="n">' + esc(c) + '</td>' : '<td><b>' + esc(c) + '</b></td>').join('') + '</tr>').join('') + '</tbody></table></div>'; });
    h += '<p class="hint">' + l.itens.map((i, k) => esc(mcLegenda(i, k))).join('<br>') + '</p>';
  });
  $('v-memoria').innerHTML = h;
};
/** item 11 (dono, 25/12): a memória de um dia já encerrado pode ser impressa de novo, sem reabrir o turno. */
function mcAnteriores() {
  const H = (M && M.memHist) || {}, dias = Object.keys(H).filter(d => (d !== S.turno || !pesoPreenchido().lojas.length) && H[d].lojas && H[d].lojas.length).sort().reverse(); if (!dias.length) return '';
  return '<div class="bar" id="mcAnt"><label class="f">Reimprimir a memória de outro dia<select class="in" id="mcDia">' + dias.map(d => '<option value="' + esc(d) + '">' + esc(br(d)) + '</option>').join('') + '</select></label><button class="bt" data-mcant="pdf">PDF da memória</button><button class="bt" data-mcant="nota">PDF do resumo para nota</button></div>';
}
$('v-memoria').addEventListener('click', async e => {
  const b = e.target.closest('[data-mcant]'); if (!b) return; const d = $('mcDia').value, H = ((M && M.memHist) || {})[d]; if (!H) { aviso('Escolha o dia da memória.', 'bad'); $('mcDia').focus(); return; }
  const t0 = S.turno, r0 = S.resp; let doc = null; try { S.turno = d; S.resp = H.resp || ''; doc = b.dataset.mcant === 'pdf' ? pdfMemorias(H.lojas) : pdfResumoNota(H.lojas); } finally { S.turno = t0; S.resp = r0; }
  if (doc) await baixarArquivo((b.dataset.mcant === 'pdf' ? 'MEMORIA_CALCULO_' : 'RESUMO_PARA_NOTA_') + d.split('-').reverse().join('') + '.pdf', doc.output('arraybuffer'));
});
/* Pedido do dono (25/12): avisar quando a pesagem muda depois de gerada a memória. */
function mcAssinatura() { try { return JSON.stringify(pesoPreenchido().lojas.map(g => [g.loja, g.itens.map(i => [i.pre, i.cod, Math.round(calcVals(i).liq * 1000)])])); } catch (e) { return ''; } }
const memoriaVelha = () => !!(S.mcTs && S.mcAss && S.mcAss !== mcAssinatura());
function marcarMemoria() { S.mcAss = mcAssinatura(); const d = new Date(); if (typeof cpEnviar === 'function') { try { cpEnviar(); } catch (e) { console.error(e); } } S.mcTs = String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); mudou(); }
$('v-memoria').addEventListener('click', async e => {
  const b = e.target.closest('[data-mc]'); if (!b) return; const D = pesoPreenchido(); if (!D.lojas.length) { aviso('Nenhum peso bruto digitado.', 'bad'); return; }
  mcConferir(D, async () => {
  const dia = stamp().slice(6, 8) + stamp().slice(4, 6) + stamp().slice(0, 4);
  if (b.dataset.mc === 'pdf') { const doc = pdfMemorias(D.lojas); if (doc && await baixarArquivo('MEMORIA_CALCULO_' + dia + '.pdf', doc.output('arraybuffer'))) { marcarMemoria(); desenhar(); } }
  else if (b.dataset.mc === 'nota') { const doc = pdfResumoNota(D.lojas); if (doc) await baixarArquivo('RESUMO_PARA_NOTA_' + dia + '.pdf', doc.output('arraybuffer')); }
  else if (b.dataset.mc === 'docx') { if (!window.JSZip) { aviso(semLib('o gerador de Word'), 'bad'); return; } const blob = await montarDocx(montarDocxXml(D.lojas, turnoBR())); if (await baixarArquivo('MEMORIA_CALCULO_' + dia + '.docx', blob)) { marcarMemoria(); desenhar(); } }
  });
});
/* ---------- Word (.docx) montado em XML, igual à planilha: paisagem, uma loja por página ---------- */
function xe(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function wRun(t, o) { return '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + (o.b ? '<w:b/>' : '') + (o.cor ? '<w:color w:val="' + o.cor + '"/>' : '') + '<w:sz w:val="' + (o.sz || 20) + '"/></w:rPr><w:t xml:space="preserve">' + xe(t) + '</w:t></w:r>'; }
function wPar(t, o) { o = o || {}; return '<w:p><w:pPr>' + (o.pb ? '<w:pageBreakBefore/>' : '') + '<w:spacing w:before="0" w:after="' + (o.dep === undefined ? 40 : o.dep) + '"/>' + (o.c ? '<w:jc w:val="center"/>' : '') + '</w:pPr>' + (t === '' ? '' : wRun(t, o)) + '</w:p>'; }
function wCel(t, larg, o) { o = o || {}; return '<w:tc><w:tcPr><w:tcW w:w="' + larg + '" w:type="dxa"/>' + (o.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.fill + '"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:spacing w:before="20" w:after="20"/><w:jc w:val="' + (o.esq ? 'left' : 'center') + '"/></w:pPr>' + (t === '' ? '' : wRun(t, o)) + '</w:p></w:tc>'; }
function wTab(larguras, linhas, est) {
  const tot = larguras.reduce((a, b) => a + b, 0);
  let x = '<w:tbl><w:tblPr><w:tblW w:w="' + tot + '" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(b => '<w:' + b + ' w:val="single" w:sz="4" w:space="0" w:color="999999"/>').join('') + '</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>' + larguras.map(w => '<w:gridCol w:w="' + w + '"/>').join('') + '</w:tblGrid>';
  linhas.forEach((row, ri) => { x += '<w:tr><w:trPr><w:cantSplit/></w:trPr>' + row.map((t, ci) => wCel(t, larguras[ci], est(ri, ci))).join('') + '</w:tr>'; });
  return x + '</w:tbl>';
}
function montarDocxXml(lojas, data) {
  const corpo = [];
  lojas.forEach((l, li) => {
    corpo.push(wPar('MEMÓRIA DE CÁLCULO — LOJA DESTINO ' + l.loja, { b: 1, sz: 28, c: 1, pb: li > 0, dep: 20 }));
    corpo.push(wPar(data + ' · Responsável: ' + S.resp, { sz: 20, c: 1, dep: 60 }));
    corpo.push(wPar('Pedido', { b: 1, sz: 20, dep: 40 }));
    const pl = [['N° Pré-transf.', 'Produto', 'Cód. Interno / GTIN', 'Fornecedor', 'Qtde Pedida']].concat(l.itens.map(i => [i.pre, i.prod, i.cod + ' / ' + (i.gtin || i.cod), mcForn(i), f2(i.ped).replace(',', '.')]));
    corpo.push(wTab([1700, 6300, 2500, 1900, 1600], pl, (r, c) => ({ sz: 18, b: r === 0, cor: r === 0 ? 'FFFFFF' : '', fill: r === 0 ? '111111' : '', esq: r > 0 && c === 1 })));
    corpo.push(wPar('', { sz: 12, dep: 60 }));
    fatias(l.itens).forEach((fat, fi) => {
      if (fi === 0) corpo.push(wPar('Memória de Cálculo do Peso Líquido', { b: 1, sz: 20, dep: 40 }));
      const a0 = 2600, cw = Math.min(1800, Math.floor((14000 - a0) / fat.length)), lin = linhasCalculo(fat, fi).map(r => r.map(c => String(c).replace(/,/g, '.')));
      const larg = [a0]; fat.forEach(() => larg.push(cw));
      corpo.push(wTab(larg, lin, (r, c) => ({ sz: 16, b: r === 0 || c === 0 || r >= 9, cor: r === 0 ? 'FFFFFF' : '', fill: r === 0 ? '111111' : r >= 9 ? 'D9D9D9' : '', esq: c === 0 })));
      corpo.push(wPar('', { sz: 12, dep: 60 }));
    });
    corpo.push(wPar('Legenda:', { b: 1, sz: 20, dep: 40 }));
    l.itens.forEach((i, k) => corpo.push(wPar(mcLegenda(i, k), { sz: 16, dep: 20 })));
  });
  corpo.push(wPar('', { sz: 12, dep: 0 }));
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + corpo.join('') +
    '<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';
}
async function montarDocx(xml) {
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', z = new JSZip();
  z.file('[Content_Types].xml', H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  z.file('_rels/.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml', xml);
  return z.generateAsync({ type: 'blob' });
}
