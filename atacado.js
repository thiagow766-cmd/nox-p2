/* NOX P2 — Pedido de compra de atacado (PDF por caixa, com as lojas definidas): leitura, conferência e ajuste das caixas por loja. */
'use strict';
const CD_LOJA = '960';
/** É o PDF de pedido de compra de atacado? (e não a pré-transferência do Bluesoft) */
function ehAtacado(pgs) { const t = pgs.slice(0, 2).map(p => p.map(i => i.s).join(' ')).join(' '); return /Pedido de Compra/i.test(t) && /Embalagem com/i.test(t); }
const numBR = s => Number(String(s).replace(/\./g, '').replace(',', '.'));
/** Lê o PDF: pedido, fornecedor e, para cada produto, as caixas por loja (pela posição de cada número embaixo do "LJ xx"). */
function extrairAtacado(pgs) {
  const it = []; pgs.forEach((p, pi) => p.forEach(i => { const s = String(i.s || '').trim(); if (s) it.push({ s, x: i.x, y: i.y, w: i.w || 0, p: pi, g: pi * 2000 + (1000 - i.y) }); }));
  it.sort((a, b) => a.g - b.g || a.x - b.x);
  const txt = it.map(i => i.s).join(' ');
  const pedido = ((/Pedido de Compra\s*-\s*N[°º]\s*(\d+)/i.exec(txt) || [])[1]) || ((/Pedido\s+(\d{5,})/.exec(txt) || [])[1]) || '';
  const iF = it.findIndex(i => /^Fornecedor\s*:?$/i.test(i.s)), forn = iF >= 0 && it[iF + 1] ? it[iF + 1].s.replace(/^:\s*/, '') : ((/Fornecedor\s*:\s*([^:]+?)\s+Endere/i.exec(txt) || [])[1] || '');
  const emissao = (/Data de emiss[ãa]o:\s*(\d{2}\/\d{2}\/\d{4})/i.exec(txt) || [])[1] || '';
  const prods = [], probl = [], nomes = {};
  const cab = it.map((i, k) => /Embalagem com/i.test(i.s) ? k : -1).filter(k => k >= 0);
  cab.forEach((k0, n) => {
    const h = it[k0], fimIdx = it.findIndex((i, k) => k > k0 && /^Total:\s*Qtd/i.test(i.s)), lim = n + 1 < cab.length ? cab[n + 1] : it.length, k1 = fimIdx > 0 && fimIdx < lim ? fimIdx : lim;
    const nome = h.s.split(/\s+-\s+Embalagem com/i)[0].trim(), emb = /Embalagem com\s*([\d.,]+)\s*(\w+)/i.exec(h.s), ref = (/Ref\.?\s*Fornecedor:\s*([^|*]+)/i.exec(h.s) || [])[1], plu = (/GTIN\/PLU[^:]*:\s*(\d+)/i.exec(h.s) || [])[1];
    const tot = fimIdx > 0 && fimIdx < lim ? numBR((/Qtd\s*([\d.]+,\d+|[\d.]+)/i.exec(it[fimIdx].s) || [])[1]) : null;
    const bloco = it.slice(k0 + 1, k1), labels = bloco.filter(i => /^LJ\s*\d+/i.test(i.s)).map(i => ({ l: String(Number(/^LJ\s*(\d+)/i.exec(i.s)[1])), cx: i.x + i.w / 2, g: i.g, i }));
    const g0 = labels.length ? Math.min(...labels.map(l => l.g)) : Infinity, lojas = {};
    labels.forEach(L => { const resto = L.i.s.replace(/^LJ\s*\d+\s*/i, ''), extra = bloco.filter(i => i.g > L.g && i.g <= L.g + 16 && Math.abs(i.x + i.w / 2 - L.cx) < 22 && !/^\d/.test(i.s) && !/^LJ/i.test(i.s)).map(i => i.s);
      if (!nomes[L.l]) nomes[L.l] = (resto + ' ' + extra.join(' ')).replace(/\s+/g, ' ').trim(); });
    bloco.forEach(i => {
      if (i.g <= g0 || !/^\d{1,3}(\.\d{3})*(,\d+)?$/.test(i.s)) return;
      const cx = i.x + i.w / 2, acima = labels.filter(L => L.g < i.g && Math.abs(L.cx - cx) < 14).sort((a, b) => b.g - a.g)[0];
      if (!acima) { probl.push('Número "' + i.s + '" de ' + nome + ' sem loja em cima — confira'); return; }
      lojas[acima.l] = (lojas[acima.l] || 0) + numBR(i.s);
    });
    const soma = Object.values(lojas).reduce((a, b) => a + b, 0);
    if (tot !== null && Math.abs(soma - tot) > 0.001) probl.push(nome + ': somei ' + nf(soma) + ' cx, o PDF diz ' + nf(tot));
    prods.push({ prod: nome, emb: emb ? numBR(emb[1].replace('.', ',')) + ' ' + emb[2] : '', ref: ref ? ref.trim() : '', plu: plu || '', totalPdf: tot, pdf: lojas });
  });
  return { pedido, forn: forn.trim(), emissao, prods, nomes, problemas: probl, ok: prods.length > 0 && !probl.length };
}
/* ---------- guardar no dia ---------- */
function atacImportar(r, arquivo) {
  S.atac = S.atac || {}; S.lojasNome = Object.assign(S.lojasNome || {}, r.nomes);
  const ja = !!S.atac[r.pedido];
  // F-089 (20/12): importar de novo um pedido que foi tirado desfaz o "tirado do dia" dele (ele volta para a separação)
  const daqui = x => x.ped === r.pedido || s_(x.motivo).indexOf('pedido ' + r.pedido + ' tirado do dia') >= 0 || s_(x.motivo).indexOf('desmarcada (pedido ' + r.pedido + ')') >= 0;
  if ((S.excl || []).some(daqui)) S.excl = S.excl.filter(x => !daqui(x));
  S.atac[r.pedido] = { subst: ja ? new Date().toISOString() : '', pedido: r.pedido, forn: r.forn, emissao: r.emissao, arquivo, cd: false, itens: r.prods.map(p => ({ cod: p.plu || p.ref || ('AT' + r.pedido), prod: p.prod, emb: p.emb, ref: p.ref, plu: p.plu, totalPdf: p.totalPdf, pdf: p.pdf, cx: Object.assign({}, p.pdf), fora: {} })) };
  datarTurno(); atacAplicar(r.pedido); return ja;
}
/** Refaz as linhas de pedido do dia a partir do que está na tela de atacado (caixas, lojas marcadas, CD). */
function atacAplicar(ped) {
  const A = S.atac[ped]; S.recs = S.recs.filter(r => !(r.atac && r.pre === ped));
  const daPre = codsDaPre();
  A.itens.forEach(p => {
    const d = dec(codDoAtac(p.cod, daPre)); if (!d.tipo) d.tipo = 'unidade'; if (vaz(d.uncx)) d.uncx = 1; d.atac = 1;
    ordL(p.cx).forEach(l => { const q = n_(p.cx[l]); if (!(q > 0) || p.fora[l]) return;
      S.recs.push({ pre: ped, orig: 'AT', dest: l, cod: p.cod, gtin: p.plu || '', prod: p.prod, qPed: q, atac: 1 }); });
  });
  mudou();
}
/** Produto da pré-transferência de hoje com este código (F-061: o do atacado fica separado e a tela avisa). */
const naPre = c => (S.recs.find(r => !r.atac && r.cod === c && n_(r.qPed) > 0) || {}).prod || '';
/* ---------- tela ---------- */
TELAS.atacado = function () {
  const L = Object.values(S.atac || {});
  let h = topo('Pedidos de atacado', 'PDF de pedido de compra que vem por caixa, com as lojas definidas. O app lê as caixas de cada loja; aqui você confere, corrige e escolhe o que separar.',
    '<div class="bar" style="margin:0"><label class="bt pri" for="atArq">Importar PDF de atacado</label><input type="file" id="atArq" accept="application/pdf" multiple hidden></div>');
  h += '<p class="hint">O botão "Importar PDFs do Bluesoft" da Triagem também reconhece este PDF sozinho. Os produtos entram na Triagem como <b>Unitário</b> com 1 caixa = 1 do pedido.</p>';
  if (!L.length) { $('v-atacado').innerHTML = h + semDados('Nenhum pedido de atacado importado hoje.'); return; }
  L.forEach(A => {
    h += '<div class="card pad" style="margin-bottom:14px"><div class="dvh" style="justify-content:space-between"><div><h2 style="margin:0">Pedido ' + esc(A.pedido) + '</h2><span class="hint">' + esc(A.forn) + (A.emissao ? ' · emissão ' + esc(A.emissao) : '') + (A.arquivo ? ' · ' + esc(A.arquivo) : '') + '</span></div>' +
      '<div class="dvh"><button class="bt sm dng" data-at="del" data-p="' + esc(A.pedido) + '">Tirar este pedido do dia</button></div></div>' +
      (A.subst ? '<div class="al"><span class="dot bad"></span><span>Este PDF foi importado de novo às ' + esc(new Date(A.subst).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })) + ' e substituiu o pedido: as correções de antes (caixas, lojas desmarcadas, Cód. interno) voltaram ao que está no PDF. Confira de novo.</span></div>' : '');
    A.itens.forEach((p, k) => {
      const ls = [...new Set(Object.keys(p.pdf).concat(Object.keys(p.cx)))].sort((a, b) => Number(a) - Number(b));
      const cT = codDoAtac(p.cod, codsDaPre()), dT = S.dec[cT] || {}, nsT = dT.ns || [], nada = dT.tipo === 'nao_separar' || !!(M.nunca || {})[cT];
      const somaPdf = Object.values(p.pdf).reduce((a, b) => a + b, 0), somaSep = nada ? 0 : ls.reduce((t, l) => t + (p.fora[l] || nsT.indexOf(l) >= 0 ? 0 : n_(p.cx[l])), 0), somaTela = ls.reduce((t, l) => t + n_(p.cx[l]), 0);
      const okPdf = p.totalPdf == null || Math.abs(somaPdf - p.totalPdf) < 0.001, mud = ls.some(l => n_(p.cx[l]) !== n_(p.pdf[l]));
      const a = 'data-p="' + esc(A.pedido) + '" data-k="' + k + '"';
      h += '<h3>' + esc(p.prod) + '</h3><div class="flds"><label class="f">Cód. interno<input class="in" style="width:17ch" ' + a + ' data-af="cod" value="' + esc(p.cod) + '"></label>' + (naPre(p.cod) ? '<span class="st w">Mesmo código de ' + esc(naPre(p.cod)) + ' (pré de hoje): fica separado — confira</span>' : '') + '<span class="hint">Embalagem: ' + esc(p.emb || '—') + (p.ref ? ' · ref. fornecedor ' + esc(p.ref) : '') + (p.plu ? ' · PLU ' + esc(p.plu) : '') + '</span></div>' +
        '<p>' + (okPdf ? '<span class="st ok">Leitura confere com o total do PDF: ' + nf(somaPdf) + ' cx</span>' : '<span class="st bad">Li ' + nf(somaPdf) + ' cx, o PDF diz ' + nf(p.totalPdf) + ' — confira loja por loja</span>') +
        (mud ? ' <span class="st w">alterado: ' + nf(somaTela) + ' cx na tela</span>' : '') + ' <b>Vai separar: ' + nf(somaSep) + ' cx</b>' + (nada ? ' <span class="st w">está em “Não separar” na Triagem</span>' : '') + '</p>' +
        '<div class="tw"><table class="lt"><thead><tr><th>Separar</th><th>Loja</th><th>Nome</th><th class="n">No PDF</th><th>Caixas</th><th></th></tr></thead><tbody>' +
        ls.map(l => { const fora = !!p.fora[l], dif = n_(p.cx[l]) !== n_(p.pdf[l]), el = esc(l), rot = el + (nsT.indexOf(l) >= 0 ? ' <span class="st w">fora hoje</span>' : '');   // o selo é só do texto: dentro do data-al ele quebrava a linha (F-352, 26/12)
          return '<tr class="' + (dif ? 'mx' : '') + '"' + (fora ? ' style="opacity:.5"' : '') + '><td><input type="checkbox" ' + a + ' data-al="' + el + '" data-af="sel"' + (fora ? '' : ' checked') + ' aria-label="Separar para a loja ' + el + '"></td><td>Loja ' + rot + '</td><td>' + esc((S.lojasNome || {})[l] || '') + '</td><td class="n">' + (p.pdf[l] === undefined ? '—' : nf(p.pdf[l])) + '</td>' +
            '<td><button class="pm" ' + a + ' data-al="' + el + '" data-at="m">−</button> <input class="in" inputmode="decimal" ' + a + ' data-al="' + el + '" data-af="cx" value="' + esc(cxTxt(p.cx[l])) + '"> <button class="pm" ' + a + ' data-al="' + el + '" data-at="p">+</button></td><td>' + (dif ? '<button class="ac" ' + a + ' data-al="' + el + '" data-at="volta">Voltar ao PDF (' + nf(p.pdf[l] || 0) + ')</button>' : '') + '</td></tr>'; }).join('') +
        '</tbody></table></div><div class="flds" style="margin-top:8px"><label class="f">Adicionar loja<input class="in" id="nl_' + esc(A.pedido) + '_' + k + '" inputmode="numeric" placeholder="nº" list="atLojasDl" autocomplete="off"></label><label class="f">Caixas<input class="in" id="nq_' + esc(A.pedido) + '_' + k + '" inputmode="numeric"></label><button class="bt sm" ' + a + ' data-at="add">Adicionar</button><button class="bt sm" ' + a + ' data-at="tudoPdf">Voltar tudo ao PDF</button></div>';
    });
    h += '</div>';
  });
  h += '<datalist id="atLojasDl">' + atLojasDia().map(l => '<option value="' + esc(l) + '">' + esc((S.lojasNome || {})[l] || ('Loja ' + l)) + '</option>').join('') + '</datalist>';
  $('v-atacado').innerHTML = h;
};
// Enter nas Caixas do "Adicionar loja" adiciona (antes não fazia nada) e o cursor volta ao nº da loja, para a próxima (F-064, 19/12)
$('v-atacado').addEventListener('keydown', e => {
  const t = e.target; if (e.key !== 'Enter' || e.ctrlKey || e.altKey || e.shiftKey || !t.id || t.id.indexOf('nq_') !== 0) return;
  const b = t.closest('.flds') && t.closest('.flds').querySelector('[data-at="add"]'); if (!b) return;
  e.preventDefault(); const nl = 'nl_' + t.id.slice(3); b.click(); const n = $(nl); if (n && !n.value) n.focus();
});
/** Lojas com pedido hoje (pré-transferência e atacado), para a lista do 'Adicionar loja' (F-065). */
function atLojasDia() { return ordL(Object.fromEntries((S.recs || []).map(r => [String(r.dest), 1]))); }
function atacItem(t) { const A = S.atac[t.dataset.p]; return { A, p: A && A.itens[Number(t.dataset.k)] }; }
$('v-atacado').addEventListener('click', e => {
  const t = e.target.closest('[data-at]'); if (!t) return; const at = t.dataset.at, { A, p } = atacItem(t);
  if (at === 'del') { janela('Tirar o pedido ' + A.pedido + ' do dia?', '<p>As caixas deste pedido saem da Triagem e das folhas de hoje.</p>', [['Tirar', 'dng', () => { const q = { por: quemAgora(), em: new Date().toISOString() }; S.excl = S.excl || [];
    A.itens.forEach((p, k) => ordL(p.cx).forEach(l => { if (!(n_(p.cx[l]) > 0)) return;
      // F-088 (20/12): a loja que já estava desmarcada continua registrada como desmarcada (com quem e quando), não some
      if (p.fora[l]) { const qd = (S.quem || {})['af|' + A.pedido + '|' + k + '|' + l] || q; S.excl.push({ loja: l, cod: p.cod, prod: p.prod, q: nf(n_(p.cx[l])) + ' cx', motivo: 'Atacado: loja desmarcada (pedido ' + A.pedido + ')', por: qd.por, em: qd.em, ped: A.pedido }); return; }
      S.excl.push({ loja: l, cod: p.cod, prod: p.prod, q: nf(n_(p.cx[l])) + ' cx', motivo: 'Atacado: pedido ' + A.pedido + ' tirado do dia', por: q.por, em: q.em, ped: A.pedido }); }));
    S.recs = S.recs.filter(r => !(r.atac && r.pre === A.pedido)); delete S.atac[A.pedido]; mudou(); desenhar(); }], ['Cancelar', '', null]]); return; }
  const l = t.dataset.al;
  if (at === 'm' || at === 'p') p.cx[l] = Math.max(0, n_(p.cx[l]) + (at === 'p' ? 1 : -1));
  else if (at === 'volta') p.cx[l] = p.pdf[l] || 0;
  else if (at === 'tudoPdf') { p.cx = Object.assign({}, p.pdf); p.fora = {}; }
  else if (at === 'add') { const nl = String(Number($('nl_' + A.pedido + '_' + t.dataset.k).value)), q = numQ($('nq_' + A.pedido + '_' + t.dataset.k).value);
    if (!(Number(nl) > 0) || !(q > 0)) { aviso('Informe o número da loja e as caixas.', 'bad'); return; }
    if (!Number.isInteger(q * 2)) { aviso('Caixas: número inteiro ou meia caixa (ex.: 12 ou 1,5).', 'bad'); return; }   // a mesma regra do campo Caixas (F-358, 26/12)
    const dNs = S.dec[codDoAtac(p.cod, codsDaPre())], foraHoje = dNs && (dNs.ns || []).indexOf(nl) >= 0, volta = () => { if (foraHoje) dNs.ns = dNs.ns.filter(x => x !== nl); };
    const poe = () => { p.cx[nl] = (n_(p.cx[nl]) || 0) + q; delete p.fora[nl]; volta(); atacAplicar(A.pedido); desenhar(); };
    // F-065 (20/12): loja que não tem pedido hoje pede confirmação (ex.: 122 no lugar de 12)
    if ((p.fora[nl] || foraHoje) && n_(p.cx[nl]) > 0) { janela('A loja ' + nl + (foraHoje ? ' está fora hoje' : ' está desmarcada'), '<p>' + (foraHoje ? 'Ela foi tirada deste produto na Triagem e volta para a separação. ' : '') + 'Ela já tem ' + nf(n_(p.cx[nl])) + ' cx neste pedido, sem separar. Qual é a quantidade certa?</p>', [['Ficar com ' + nf(q), 'pri', () => { p.cx[nl] = q; delete p.fora[nl]; volta(); atacAplicar(A.pedido); desenhar(); }], ['Somar: ' + nf(n_(p.cx[nl]) + q), '', poe], ['Cancelar', '', null]]); return; }
    if (atLojasDia().indexOf(nl) < 0) { janela('A loja ' + nl + ' não tem pedido hoje', '<p>Nenhum pedido de hoje vai para a loja ' + esc(nl) + '. Confira o número: é ela mesmo?</p>', [['Adicionar a loja ' + nl, 'dng', poe], ['Cancelar', '', null]]); return; }
    poe(); return; }
  atacAplicar(A.pedido); desenhar();
});
$('v-atacado').addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'atArq') { await importarArquivos([...t.files]); t.value = ''; return; }
  if (!t.dataset.af || !t.dataset.p) return; const { A, p } = atacItem(t), l = t.dataset.al;
  if (t.dataset.af === 'cx') { const v = numQ(t.value); if (!vaz(s_(t.value).trim()) && !(v !== '' && v >= 0 && Number.isInteger(v * 2))) { aviso('Caixas: número inteiro ou meia caixa (ex.: 12 ou 1,5). O número de antes continua.', 'bad'); desenhar(); return; } p.cx[l] = v === '' ? 0 : v; }   // F-062 (20/12)
  else if (t.dataset.af === 'sel') { if (t.checked) delete p.fora[l]; else p.fora[l] = 1; marcarQuem('af|' + t.dataset.p + '|' + t.dataset.k + '|' + l, !t.checked); }
  else if (t.dataset.af === 'cod') { const novo = cod_(t.value); if (!novo) { desenhar(); return; } const daPre = codsDaPre(), vel = S.dec[codDoAtac(p.cod, daPre)], k = codDoAtac(novo, daPre); if (vel && !S.dec[k]) S.dec[k] = JSON.parse(JSON.stringify(vel));   // cópia: no mesmo objeto, mudar um código mudava o outro (F-584)
    p.cod = novo;
    if (daPre.has(novo)) aviso('Já existe um produto com o código ' + novo + ' na pré de hoje (' + naPre(novo) + '). O do atacado fica separado: confira se o código está certo.', 'bad'); }
  atacAplicar(A.pedido); desenhar();
});
