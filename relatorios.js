/* NOX P2 — Relatórios do dia, da semana e do mês para a gerência e os encarregados.
   Junta Expedição (itens, toneladas, lojas, conferências, colaboradores), Divergências e Atendimento dos pedidos
   (Controle de pedidos) do período, com comparação ao período anterior. Sai em PDF, texto para copiar e planilha. */
'use strict';
let relK = 'dia', relId = null, relPara = 'ger', relSec = { exp: true, div: true, cp: true };

/** Intervalo de datas do período (dia, semana seg–dom, mês). */
function relIntervalo(k, id) {
  if (k === 'dia') return [id, id];
  if (k === 'semana') return [id, isoD(new Date(new Date(id + 'T12:00:00').getTime() + 6 * 864e5))];
  const ds = diasDoMes(id); return [ds[0], ds[ds.length - 1]];
}
const dentro = (d, I) => d && d >= I[0] && d <= I[1];
const pct = (a, b) => b ? (a - b) / b * 100 : null;
const setaTxt = (a, b) => { const p = pct(a, b); return p === null ? '' : (p >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(p), 0) + '%'; };

/** Tudo o que o relatório mostra, para um período. */
function dadosRel(k, per) {
  const I = relIntervalo(k, per.id), A = agregarExp(per.datas), T = A.T;
  const ativos = A.C.filter(c => c.itens || c.totConf);
  const top = (key, n) => ativos.filter(c => c[key]).sort((x, y) => y[key] - x[key]).slice(0, n);
  // divergências do período (pela data do turno; sem turno, pela data da reclamação)
  const cpE = typeof cpEnvios === 'function' ? cpEnvios() : [];
  const DV = (M.div || []).filter(x => dentro(x.turno || x.dRec, I)).map(x => ({ x, c: calcDiv(x, cpE) }));
  const dv = { n: DV.length, nfs: new Set(DV.map(y => y.x.nf).filter(Boolean)).size, abertas: DV.filter(y => !divResolv(y.x.status)).length,
    proc: DV.filter(y => /PROCEDENTE/.test(normE(y.x.status)) && !/IMPROCEDENTE/.test(normE(y.x.status))).length, improc: DV.filter(y => /IMPROCEDENTE/.test(normE(y.x.status))).length,
    porTipo: {}, kg: DV.filter(y => y.x.tipo === 'Peso' && y.c.dif !== null).reduce((a, y) => a + y.c.dif, 0), foraTol: DV.filter(y => y.x.tipo === 'Peso' && y.c.tol && y.c.tol.ok === false).length,
    lojas: {} };
  DV.forEach(y => { dv.porTipo[y.x.tipo || '—'] = (dv.porTipo[y.x.tipo || '—'] || 0) + 1; if (y.x.loja) dv.lojas[y.x.loja] = (dv.lojas[y.x.loja] || 0) + 1; });
  // atendimento dos pedidos (Controle de pedidos)
  const CP = (M.cp || []).filter(r => dentro(isoDeBr(r[0]), I));
  const cp = { linhas: CP.length, completos: 0, parciais: 0, naoEnv: 0, fora: 0, pedUn: 0, envUn: 0, pedKg: 0, envKg: 0 };
  CP.forEach(r => { const st = normE(r[15]), un = normE(r[10]), ped = n_(r[11]), env = vaz(r[12]) ? 0 : n_(r[12]);
    if (/PARCIAL/.test(st)) cp.parciais++; else if (/NAO ENVIADO/.test(st)) cp.naoEnv++; else if (st && !/NAO SEPARADO/.test(st)) cp.completos++;
    if (s_(r[16]).trim()) cp.fora++;
    if (un === 'KG') { cp.pedKg += ped; cp.envKg += env; } else { cp.pedUn += ped; cp.envUn += env; } });
  cp.atendUn = cp.pedUn ? Math.min(100, cp.envUn / cp.pedUn * 100) : null; cp.atendKg = cp.pedKg ? cp.envKg / cp.pedKg * 100 : null;
  return { I, A, T, ativos, top, dv, cp, lojasKg: A.porLoja.slice().sort((a, b) => b.kg - a.kg) };
}
const tcase = s => s_(s).toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase());
function tituloRel(k, per) { return (k === 'dia' ? 'Relatório do dia — ' : k === 'semana' ? 'Relatório da semana — ' : 'Relatório do mês — ') + per.nome.replace(/^Semana de /, ''); }

/** Texto para copiar (WhatsApp / e-mail). */
function textoRel(k, per, ant) {
  const D = dadosRel(k, per), B = ant ? dadosRel(k, ant) : null, T = D.T, L = [];
  L.push('*' + tituloRel(k, per) + '*', 'Expedição noturna · CDP', '');
  if (relSec.exp) {
    L.push('*Expedição*');
    L.push('• Itens expedidos: ' + nf(T.itens, 0) + (B ? ' (' + setaTxt(T.itens, B.T.itens) + ' vs. ' + (k === 'dia' ? 'dia' : k === 'semana' ? 'semana' : 'mês') + ' anterior)' : ''));
    L.push('• Peso: ' + nf(T.kg / 1000, 2) + ' t' + (B ? ' (' + setaTxt(T.kg, B.T.kg) + ')' : ''));
    L.push('• Lojas separadas: ' + nf(T.lojas, 0) + (per.datas.length > 1 ? ' em ' + per.datas.length + ' dias' : ''));
    L.push('• Conferências: ' + nf(T.totConf, 0) + ' · Pendências: ' + (T.pend || 'nenhuma'));
    const ts = D.top('sep', 1)[0], tp = D.top('pesos', 1)[0], tc = D.top('totConf', 1)[0];
    if (ts || tp || tc) { L.push('', '*Destaques*'); if (ts) L.push('• Separação: ' + tcase(ts.nome) + ' (' + nf(ts.sep, 0) + ' itens)'); if (tp) L.push('• Pesos: ' + tcase(tp.nome) + ' (' + nf(tp.pesos, 0) + ' itens)'); if (tc) L.push('• Conferência: ' + tcase(tc.nome) + ' (' + nf(tc.totConf, 0) + ')'); }
    if (relPara === 'enc' && D.ativos.length) { L.push('', '*Por colaborador* (itens separados · conferências)'); D.ativos.slice().sort((a, b) => b.itens - a.itens || b.totConf - a.totConf).forEach(c => L.push('• ' + tcase(c.nome) + ': ' + nf(c.itens, 0) + ' · ' + nf(c.totConf, 0))); }
    L.push('');
  }
  if (relSec.div) {
    const d = D.dv; L.push('*Divergências*');
    if (!d.n) L.push('• Nenhuma divergência registrada no período.');
    else { L.push('• ' + d.n + ' registrada(s) em ' + d.nfs + ' NF(s): ' + Object.keys(d.porTipo).map(t => t + ' ' + d.porTipo[t]).join(', '));
      L.push('• Abertas: ' + d.abertas + ' · Procedentes: ' + d.proc + ' · Improcedentes: ' + d.improc);
      if (d.porTipo.Peso) L.push('• Peso: diferença ' + nf(d.kg, 1) + ' kg (loja − CD) · fora da tolerância: ' + d.foraTol); }
    L.push('');
  }
  if (relSec.cp && D.cp.linhas) {
    const c = D.cp; L.push('*Atendimento dos pedidos*');
    if (c.atendUn !== null) L.push('• Unidades/caixas: ' + nf(c.atendUn, 1) + '% atendido'); if (c.atendKg !== null) L.push('• Peso: ' + nf(c.envKg, 0) + ' kg enviados de ' + nf(c.pedKg, 0) + ' kg pedidos');
    L.push('• Não enviados: ' + c.naoEnv + ' · Parciais: ' + c.parciais + ' · Fora do padrão: ' + c.fora); L.push('');
  }
  L.push('Atenciosamente,', M.resp || 'Thiago');
  return L.join('\n');
}

/** Folha (PDF) do relatório. */
function folhaRel(k, per, ant) {
  const D = dadosRel(k, per), B = ant ? dadosRel(k, ant) : null, T = D.T, bl = [];
  const cmp = (a, b, f) => B ? f(b) + ' (' + (setaTxt(a, b) || '=') + ')' : '—';
  if (relSec.exp) {
    bl.push({ titulo: 'Expedição', cols: ['Indicador', 'Período', B ? 'Período anterior' : ''], w: [0, 120, 160], num: [1, 2], fonte: 10, rows: [
      R(['Itens expedidos', nf(T.itens, 0), cmp(T.itens, B && B.T.itens, v => nf(v, 0))]), R(['Peso (t)', nf(T.kg / 1000, 2), cmp(T.kg, B && B.T.kg, v => nf(v / 1000, 2))]),
      R(['Lojas separadas', nf(T.lojas, 0), cmp(T.lojas, B && B.T.lojas, v => nf(v, 0))]), R(['Conferências', nf(T.totConf, 0), cmp(T.totConf, B && B.T.totConf, v => nf(v, 0))]),
      R(['Dias com expedição', String(per.datas.length), B ? String(ant.datas.length) : '—']), R(['Pendências', String(T.pend || 0), B ? String(B.T.pend || 0) : '—'])] });
    const ts = D.top('sep', 3), tp = D.top('pesos', 3), tc = D.top('totConf', 3);
    if (ts.length || tp.length || tc.length) bl.push({ titulo: 'Destaques', cols: ['Separação (itens)', 'Pesos (itens)', 'Conferência'], w: [0, 0, 0], num: [], fonte: 10, rows: [0, 1, 2].filter(i => ts[i] || tp[i] || tc[i]).map(i => R([ts[i] ? (i + 1) + 'º ' + tcase(ts[i].nome) + ' — ' + nf(ts[i].sep, 0) : '', tp[i] ? (i + 1) + 'º ' + tcase(tp[i].nome) + ' — ' + nf(tp[i].pesos, 0) : '', tc[i] ? (i + 1) + 'º ' + tcase(tc[i].nome) + ' — ' + nf(tc[i].totConf, 0) : ''])) });
    if (relPara === 'enc') {
      bl.push({ titulo: 'Por colaborador', cols: ['Colaborador', 'Separador', 'Atacado', 'FIFO', 'Pesos', 'Conf. unid.', 'Conf. peso', 'Conf. total', 'Total conf.', 'Itens sep.'], w: [0, 55, 50, 40, 50, 55, 55, 55, 55, 55], num: [1, 2, 3, 4, 5, 6, 7, 8, 9], fonte: 8.5, rows: D.ativos.slice().sort((a, b) => b.itens - a.itens || b.totConf - a.totConf).map(c => R([c.nome, String(c.sep), String(c.atac), String(c.fifo), String(c.pesos), String(c.cUni), String(c.cPeso), String(c.cTot), String(c.totConf), String(c.itens)])) });
      if (per.datas.length > 1) bl.push({ titulo: 'Por dia', cols: ['Dia', 'Itens', 'Peso (kg)', 'Lojas', 'Conferências', 'Pendências'], w: [0, 60, 80, 60, 80, 70], num: [1, 2, 3, 4, 5], fonte: 9, rows: D.A.porDia.map(x => R([dataLonga(x.d), nf(x.itens, 0), nf(x.kg, 1), String(x.lojas), String(x.totConf), String(x.pend || '')])) });
      bl.push({ titulo: 'Lojas que mais receberam (peso)', cols: ['Loja', 'Itens', 'Itens de pesos', 'Peso (kg)', 'Dias'], w: [60, 0, 0, 0, 60], num: [1, 2, 3, 4], fonte: 9, rows: D.lojasKg.slice(0, 10).map(p => R(['Loja ' + p.loja, nf(p.itens, 0), nf(p.itP, 0), nf(p.kg, 1), String(p.dias)])) });
    }
  }
  if (relSec.div) { const d = D.dv;
    bl.push({ titulo: 'Divergências', cols: ['Indicador', 'Quantidade'], w: [0, 140], num: [1], fonte: 10, rows: d.n ? [R(['Registradas', d.n + ' em ' + d.nfs + ' NF(s)'])].concat(Object.keys(d.porTipo).map(t => R(['  ' + t, String(d.porTipo[t])])), [R(['Abertas', String(d.abertas)]), R(['Procedentes', String(d.proc)]), R(['Improcedentes', String(d.improc)])], d.porTipo.Peso ? [R(['Diferença de peso (loja − CD)', nf(d.kg, 1) + ' kg']), R(['Peso fora da tolerância', String(d.foraTol)])] : []) : [R(['Nenhuma divergência registrada no período', ''])] }); }
  if (relSec.cp && D.cp.linhas) { const c = D.cp;
    bl.push({ titulo: 'Atendimento dos pedidos', cols: ['Indicador', 'Valor'], w: [0, 160], num: [1], fonte: 10, rows: [R(['Linhas de pedido (loja × produto)', nf(c.linhas, 0)])].concat(c.atendUn !== null ? [R(['Atendimento em unidades/caixas', nf(c.atendUn, 1) + '%'])] : [], c.pedKg ? [R(['Peso enviado / pedido', nf(c.envKg, 0) + ' / ' + nf(c.pedKg, 0) + ' kg'])] : [], [R(['Não enviados', String(c.naoEnv)]), R(['Parciais', String(c.parciais)]), R(['Fora do padrão', String(c.fora)])]) }); }
  if (bl.length) bl[bl.length - 1].depois = (bl[bl.length - 1].depois || []).concat(['', 'Atenciosamente,', M.resp || 'Thiago']);
  return { titulo: tituloRel(k, per), sub: 'Expedição noturna · CDP · ' + (relPara === 'enc' ? 'versão para encarregados' : 'versão para a gerência') + ' · ' + br(D.I[0]) + (D.I[1] !== D.I[0] ? ' a ' + br(D.I[1]) : ''), blocos: bl };
}
function planilhaRel(k, per) {
  const D = dadosRel(k, per), wb = XLSX.utils.book_new(), T = D.T;
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[tituloRel(k, per)], [], ['Itens expedidos', T.itens], ['Peso (kg)', Math.round(T.kg * 1000) / 1000], ['Lojas separadas', T.lojas], ['Conferências', T.totConf], ['Pendências', T.pend], ['Dias', per.datas.length], [], ['Divergências', D.dv.n], ['Abertas', D.dv.abertas], ['Procedentes', D.dv.proc], ['Improcedentes', D.dv.improc], [], ['Linhas de pedido', D.cp.linhas], ['Não enviados', D.cp.naoEnv], ['Parciais', D.cp.parciais], ['Fora do padrão', D.cp.fora]]), 'RESUMO');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['COLABORADOR', 'SEPARADOR', 'ATACADO', 'FIFO', 'PESOS', 'CONF. UNIDADES', 'CONF. PESO', 'CONF. TOTAL', 'TOTAL CONFERÊNCIAS', 'ITENS SEPARADOS']].concat(D.ativos.map(c => [c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens]))), 'COLABORADORES');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['DIA', 'ITENS', 'KG', 'LOJAS', 'CONFERÊNCIAS', 'PENDÊNCIAS']].concat(D.A.porDia.map(x => [br(x.d), x.itens, Math.round(x.kg * 1000) / 1000, x.lojas, x.totConf, x.pend]))), 'POR DIA');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['LOJA', 'ITENS', 'ITENS DE PESOS', 'KG', 'DIAS']].concat(D.A.porLoja.map(p => [p.loja, p.itens, p.itP, Math.round(p.kg * 1000) / 1000, p.dias]))), 'POR LOJA');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}

/* ================= tela ================= */
TELAS.relatorios = function () {
  const O = opcoesPainel(relK);
  let h = topo('Relatórios', 'Relatório do dia, da semana ou do mês para mandar à gerência e aos encarregados: expedição, divergências e atendimento dos pedidos, com comparação ao período anterior.');
  h += '<div class="bar"><span class="seg" id="rlK">' + [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']].map(k => '<button data-rk="' + k[0] + '" class="' + (relK === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</span>' +
    (O.length ? '<select class="in" id="rlSel">' + O.map(o => '<option value="' + o.id + '"' + (o.id === relId ? ' selected' : '') + '>' + esc(o.nome) + '</option>').join('') + '</select>' : '') +
    '<span class="seg" id="rlPara"><button data-rp="ger" class="' + (relPara === 'ger' ? 'on' : '') + '">Gerência</button><button data-rp="enc" class="' + (relPara === 'enc' ? 'on' : '') + '">Encarregados</button></span>' +
    [['exp', 'Expedição'], ['div', 'Divergências'], ['cp', 'Atendimento dos pedidos']].map(s => '<label class="chk"><input type="checkbox" data-rs="' + s[0] + '"' + (relSec[s[0]] ? ' checked' : '') + '> ' + s[1] + '</label>').join('') + '</div>';
  if (!O.length) { $('v-relatorios').innerHTML = h + semDados('Ainda não há dias na Expedição. Lance os dias ou traga um mês da planilha em Expedição → Trazer mês da planilha.'); return; }
  let i = O.findIndex(o => o.id === relId); if (i < 0) { i = 0; relId = O[0].id; h = h.replace('value="' + relId + '"', 'value="' + relId + '" selected'); }
  const per = O[i], ant = O[i + 1] || null, F = folhaRel(relK, per, ant), txt = textoRel(relK, per, ant);
  h += '<div class="bar"><button class="bt pri" id="rlPdf">' + ICO.pdf + 'Baixar PDF</button><button class="bt" id="rlCopiar">Copiar texto (WhatsApp / e-mail)</button><button class="bt" id="rlXls">' + ICO.xls + 'Planilha (.xlsx)</button><span class="hint">' + (ant ? 'Comparando com: ' + esc(ant.nome.trim()) : 'Sem período anterior para comparar.') + '</span></div>';
  h += '<div class="relg"><div class="sheetwrap"><div class="sheet rel">' + folhaHtml(F) + '</div></div><div class="card"><div class="hd"><h3>Texto para copiar</h3></div><div class="bd"><textarea class="in" id="rlTxt" rows="24" style="width:100%;font:12.5px/1.45 ui-monospace,Consolas,monospace">' + esc(txt) + '</textarea></div></div></div>';
  $('v-relatorios').innerHTML = h;
};
/** Prévia da folha em HTML (mesmo conteúdo do PDF). */
function folhaHtml(F) {
  return '<div class="hd"><div><h2>' + esc(F.titulo) + '</h2><div>' + esc(F.sub || '') + '</div></div></div>' +
    F.blocos.map(b => (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + (b.rows.length ? '<table><thead><tr>' + b.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + b.rows.map(r => '<tr class="' + (r.cls || '') + '">' + r.c.map((v, j) => '<td' + (b.num.indexOf(j) >= 0 ? ' class="n"' : '') + '>' + esc(v) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' : '') + (b.depois || []).map(t => '<p style="margin:2px 0">' + (esc(t) || '&nbsp;') + '</p>').join('')).join('');
}
$('v-relatorios').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.rk) { relK = t.dataset.rk; relId = null; desenhar(); return; }
  if (t.dataset.rp) { relPara = t.dataset.rp; desenhar(); return; }
  const O = opcoesPainel(relK), i = O.findIndex(o => o.id === relId), per = O[i], ant = O[i + 1] || null; if (!per) return;
  if (t.id === 'rlPdf') { const doc = gerarPdf([folhaRel(relK, per, ant)], 'p'); if (doc) await baixarArquivo('RELATORIO_' + relK.toUpperCase() + '_' + s_(per.id).replace(/-/g, '') + (relPara === 'enc' ? '_ENCARREGADOS' : '_GERENCIA') + '.pdf', doc.output('arraybuffer')); return; }
  if (t.id === 'rlXls') { if (!window.XLSX) { aviso('Não consegui carregar o gerador de planilha.', 'bad'); return; } await baixarArquivo('RELATORIO_' + relK.toUpperCase() + '_' + s_(per.id).replace(/-/g, '') + '.xlsx', planilhaRel(relK, per)); return; }
  if (t.id === 'rlCopiar') { const v = $('rlTxt').value; try { await navigator.clipboard.writeText(v); aviso('Texto copiado. Cole no WhatsApp ou no e-mail.'); } catch (err) { $('rlTxt').select(); aviso('Selecionei o texto: aperte Ctrl+C para copiar.'); } return; }
});
$('v-relatorios').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'rlSel') { relId = t.value; desenhar(); return; }
  if (t.dataset.rs) { relSec[t.dataset.rs] = t.checked; desenhar(); }
});
