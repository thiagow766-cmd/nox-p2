/* NOX P2 — Relatórios do dia, da semana e do mês para a gerência e os encarregados.
   Junta Expedição (itens, toneladas, lojas, conferências, colaboradores), Divergências e Atendimento dos pedidos
   (Controle de pedidos) do período, com comparação ao período anterior. Sai em PDF, texto para copiar e planilha. */
'use strict';
let relK = 'dia', relId = null, relPara = 'enc', relSec = { exp: true, div: true, cp: true };

/** Intervalo de datas do período (dia, semana seg–dom cortada no fim/início do mês, mês). */
function relIntervalo(k, id) {
  if (k === 'dia') return [id, id];
  if (k === 'semana') return [id, fimSemanaMes(id)];   // a semana não atravessa o mês
  const ds = diasDoMes(id); return [ds[0], ds[ds.length - 1]];
}
const dentro = (d, I) => d && d >= I[0] && d <= I[1];
const pct = (a, b) => b ? (a - b) / b * 100 : null;
const setaTxt = (a, b) => { const p = pct(a, b); return p === null ? '' : (p >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(p), 0) + '%'; };

const REL_SEM = 'Sem o enviado (falta pesar ou Un/cx)';   // a mesma linha no texto, no PDF e na planilha (F-421, 26/12)
/** Tudo o que o relatório mostra, para um período. */
function dadosRel(k, per) {
  const I = relIntervalo(k, per.id), A = agregarExp(per.datas), T = A.T;
  const ativos = A.C.filter(c => c.itens || c.totConf);
  const top = (key, n) => ativos.filter(c => c[key]).sort((x, y) => y[key] - x[key]).slice(0, n);
  const dv = divRel(I);
  // atendimento dos pedidos (Controle de pedidos)
  const CP = (M.cp || []).filter(r => dentro(isoDeBr(r[0]), I));
  const cp = { linhas: CP.length, completos: 0, parciais: 0, naoEnv: 0, semSaber: 0, semKg: 0, fora: 0, pedUn: 0, envUn: 0, pedKg: 0, envKg: 0, fixPed: 0, fixEnv: 0 };
  CP.forEach(r => { const st = normE(r[15]), un = normE(r[10]), ped = n_(r[11]), env = vaz(r[12]) ? 0 : n_(r[12]);
    if (st === 'FALTA PESAR' || st === 'SEM UN/CX') { cp.semSaber++; if (un === 'KG') cp.semKg++; if (s_(r[16]).trim()) cp.fora++; return; }
    if (/PARCIAL/.test(st)) cp.parciais++; else if (/NAO ENVIADO/.test(st)) cp.naoEnv++; else if (st && !/NAO SEPARADO/.test(st)) cp.completos++;
    if (s_(r[16]).trim()) cp.fora++;
    if (!(ped > 0) || /NAO SEPARADO/.test(st)) return;   // como no Controle de pedidos: fora da pré e "não separar" não entram no %
    if (un === 'KG') { cp.pedKg += ped; cp.envKg += env; if (/^(UNITARIO|ATACADO)/.test(normE(r[8]))) { cp.fixPed += ped; cp.fixEnv += env; } }   // peso fixo: caixas × kg da caixa, não passa na balança (F-425, 27/12)
    else { cp.pedUn += ped; cp.envUn += Math.min(env, ped); } });   // a sobra da caixa fechada de um produto não cobre a falta de outro (F-414, 26/12)
  // faltas por loja: linhas parciais ou não enviadas e os produtos que mais faltaram
  const fl = {}; CP.forEach(r => { const st = normE(r[15]); if (!/PARCIAL|NAO ENVIADO/.test(st)) return; const l = s_(r[4]).trim(), p = s_(r[7]).trim(); const o = fl[l] = fl[l] || { loja: l, parc: 0, nao: 0, prods: {} }; if (/PARCIAL/.test(st)) o.parc++; else o.nao++; o.prods[p] = (o.prods[p] || 0) + 1; });
  cp.faltas = Object.values(fl).map(o => Object.assign(o, { tot: o.parc + o.nao, top: Object.keys(o.prods).sort((a, b) => o.prods[b] - o.prods[a]).slice(0, 3).map(p => p + (o.prods[p] > 1 ? ' (' + o.prods[p] + 'x)' : '')) })).sort((a, b) => b.tot - a.tot);
  cp.atendUn = cp.pedUn ? cp.envUn / cp.pedUn * 100 : null; cp.atendKg = cp.pedKg ? cp.envKg / cp.pedKg * 100 : null;
  // qualidade da separação: divergências a cada 100 itens separados, por quem separou
  const itensDe = {}; A.C.forEach(c => { itensDe[normE(c.nome)] = c.itens; });
  const qual = (dv.sep || []).filter(g => g.nome !== '(sem informação)').map(g => { const it = itensDe[normE(g.nome)] || 0; return { nome: g.nome, div: g.n, proc: g.proc, itens: it, taxa: it ? g.n / it * 100 : null }; }).sort((a, b) => (b.taxa || 0) - (a.taxa || 0));
  return { I, A, T, ativos, top, dv, cp, qual, tara: taraRel(per.datas), naoSep: per.datas.flatMap(d => ((expDia(d) || {}).naoSep || []).map(x => Object.assign({ d }, x))), lojasKg: A.porLoja.slice().sort((a, b) => b.kg - a.kg) };
}
/* ---------- tara dos pallets de peso: conferente × média × balança do CD (vem da Pesagem de cada dia) ---------- */
function taraRel(datas) {
  const T = { envios: 0, soConf: 0, media: 0, pesei: 0, semMarca: 0, c: 0, a: 0, m: 0, p: 0, s: 0, dias: 0 }, porLoja = {};
  datas.forEach(d => { const tr = (expDia(d) || {}).tara; if (!tr || !Object.keys(tr).length) return; T.dias++;
    Object.keys(tr).forEach(l => { const o = tr[l], L = porLoja[l] = porLoja[l] || { loja: l, envios: 0, media: 0, c: 0, a: 0, m: 0, p: 0, s: 0 };
      T.envios++; L.envios++; ['c', 'a', 'm', 'p', 's'].forEach(k => { T[k] += o[k] || 0; L[k] += o[k] || 0; });
      if (o.a || o.m) { T.media++; L.media++; } else if (o.c && !o.p && !o.s) T.soConf++;
      if (o.p) T.pesei++; if (o.s) T.semMarca++; }); });
  return { T, lojas: ordL(porLoja).map(l => porLoja[l]) };
}
/** Blocos do relatório (PDF) para a tara dos pallets. */
function blocosTara(D) {
  const t = D.tara, T = t.T; if (!T.envios) return [];
  const un = D.I[0] === D.I[1] ? 'lojas' : 'envios (loja × dia)';
  return [{ titulo: 'Tara dos pallets de peso', cols: ['Indicador', 'Valor'], w: [0, 160], num: [1], fonte: 10, rows: [
      R(['Lojas com peso pesado' + (T.dias > 1 ? ' (' + un + ')' : ''), String(T.envios)]),
      R(['Só com a tara do conferente', String(T.soConf)]), R(['Com pelo menos um pallet por média', String(T.media)]),
      R(['Com pallet pesado na balança do CD', String(T.pesei)])].concat(T.semMarca ? [R(['Com tara sem marca de origem', String(T.semMarca)])] : [],
      [R(['Pallets: tara do conferente (•)', String(T.c)]), R(['Pallets: média azul (' + nf(mediasPal().a, 0) + ' kg)', String(T.a)]), R(['Pallets: média marrom (' + nf(mediasPal().m, 0) + ' kg)', String(T.m)]), R(['Pallets: pesado na balança do CD (B)', String(T.p)])]) },
    T.dias > 1
      ? { titulo: 'Tara dos pallets por loja', cols: ['Loja', 'Dias', '• Conferente', 'Az média azul', 'Mr média marrom', 'B balança do CD', 'Sem marca', 'Dias com média'], w: [60, 50, 0, 0, 0, 0, 0, 80], num: [1, 2, 3, 4, 5, 6, 7], fonte: 9,
        rows: t.lojas.map(L => R(['Loja ' + L.loja, String(L.envios), String(L.c), String(L.a), String(L.m), String(L.p), L.s ? String(L.s) : '', String(L.media)], L.media ? 'pz' : '')) }
      : { titulo: 'Tara dos pallets por loja', cols: ['Loja', '• Conferente', 'Az média azul', 'Mr média marrom', 'B balança do CD', 'Sem marca', 'Usou média'], w: [60, 0, 0, 0, 0, 0, 80], num: [1, 2, 3, 4, 5], fonte: 9,
        rows: t.lojas.map(L => R(['Loja ' + L.loja, String(L.c), String(L.a), String(L.m), String(L.p), L.s ? String(L.s) : '', L.media ? 'sim' : 'não'], L.media ? 'pz' : '')) }];
}
/* ---------- divergências do período (pela data do turno; sem turno, pela data da reclamação) ---------- */
const stDiv = st => { const t = normE(st || 'Aberta'); return /FORNECEDOR/.test(t) ? 'forn' : /IMPROCEDENTE|^RECUSADA/.test(t) ? 'improc' : /PROCEDENTE|^ACEITA/.test(t) ? 'proc' : /^RESOLVID/.test(t) ? 'resol' : /ANALISE/.test(t) ? 'analise' : /AGUARDANDO/.test(t) ? 'aguard' : t === 'ABERTA' ? 'aberta' : 'outro'; };
/** Uma linha de contagem (para loja, produto, tipo, fornecedor, pessoa…). */
const novoGrupo = nome => ({ nome, n: 0, nfs: new Set(), aberta: 0, resp: 0, resol: 0, proc: 0, improc: 0, foraPrazo: 0, kgRecl: 0, kgAceito: 0, kgTol: 0, unRecl: 0, unAceito: 0, dias: [], tipos: {} });
function somaGrupo(g, y) {
  const s = stDiv(y.x.status), d = y.c.dif, peso = y.x.tipo === 'Peso', falta = d !== null && d < 0 ? -d : 0;
  g.n++; if (y.x.nf) g.nfs.add(y.x.nf); g.tipos[y.x.tipo || '—'] = (g.tipos[y.x.tipo || '—'] || 0) + 1;
  if (s === 'aberta') g.aberta++; else g.resp++;
  if (s === 'proc' || s === 'improc' || s === 'resol' || s === 'forn') { g.resol++; if (y.x.resolvido && y.x.dRec) g.dias.push(Math.max(0, diasEntre(y.x.dRec, y.x.resolvido))); }
  if (s === 'proc') g.proc++; if (s === 'improc') g.improc++; if (s === 'forn') g.forn = (g.forn || 0) + 1;
  if (y.c.prazo && y.c.prazo.ok === false) g.foraPrazo++;
  if (peso) { g.kgRecl += falta; if (s === 'proc') g.kgAceito += falta; if (falta && falta <= DIV_TOL_KG) g.kgTol += falta; }
  else { const u = d === null ? 0 : Math.abs(d); g.unRecl += u; if (s === 'proc') g.unAceito += u; }
}
function divRel(I) {
  const cpE = typeof cpEnvios === 'function' ? cpEnvios() : [];
  const DV = (M.div || []).filter(x => dentro(x.turno || x.dRec, I)).map(x => ({ x, c: calcDiv(x, cpE) }));
  const T = novoGrupo('TOTAL'), por = { loja: {}, prod: {}, tipo: {}, forn: {}, sep: {}, conf: {}, bal: {} };
  const add = (mapa, chave, y) => { const k = s_(chave).trim() || '(sem informação)'; somaGrupo(mapa[k] = mapa[k] || novoGrupo(k), y); };
  DV.forEach(y => { somaGrupo(T, y); add(por.loja, y.x.loja ? 'Loja ' + y.x.loja : '', y); add(por.prod, y.x.prod || y.x.cod, y); add(por.tipo, y.x.tipo, y); add(por.forn, y.x.forn, y);
    if (y.x.tipo === 'Peso') add(por.bal, (y.x.bal || 'balança ?') + ' · pesou certo: ' + (y.x.pesou || '?'), y);
    nomesSep(y.x.sep).forEach(n => add(por.sep, n, y)); nomesSep(y.x.conf).forEach(n => add(por.conf, n, y)); });
  const lista = m => Object.values(m).sort((a, b) => b.n - a.n || b.kgAceito - a.kgAceito || a.nome.localeCompare(b.nome));
  const media = g => g.dias.length ? g.dias.reduce((a, v) => a + v, 0) / g.dias.length : null;
  return { DV, T, media: media(T), loja: lista(por.loja), prod: lista(por.prod), tipo: lista(por.tipo), forn: lista(por.forn), sep: lista(por.sep), conf: lista(por.conf), bal: lista(por.bal),
    // compatível com o resto do relatório
    n: T.n, nfs: T.nfs.size, abertas: T.aberta, proc: T.proc, improc: T.improc, porTipo: T.tipos, kg: -T.kgRecl, foraTol: DV.filter(y => y.x.tipo === 'Peso' && y.c.tol && y.c.tol.ok === false).length };
}
/** Colunas padrão de uma tabela de divergências agrupadas. */
const DIVG_COLS = ['', 'Total', 'Abertas', 'Respondidas', 'Resolvidas', 'Aceitas', 'Recusadas', 'Fora 48 h', 'Kg reclamados', 'Kg aceitos', 'Kg na tolerância', 'Un aceitas'];
const linhaDivG = g => [g.nome, String(g.n), String(g.aberta), String(g.resp), String(g.resol), String(g.proc), String(g.improc), String(g.foraPrazo), g.kgRecl ? nf(g.kgRecl, 1) : '', g.kgAceito ? nf(g.kgAceito, 1) : '', g.kgTol ? nf(g.kgTol, 1) : '', g.unAceito ? nf(g.unAceito, 0) : ''];
function blocoDivG(titulo, primeira, L, max) {
  const rows = L.slice(0, max || 999).map(g => R(linhaDivG(g)));
  return { titulo, cols: [primeira].concat(DIVG_COLS.slice(1)), w: [0, 34, 40, 52, 48, 42, 46, 40, 52, 46, 52, 40], num: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], fonte: 7.5, rows };
}
const tcase = s => s_(s).toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase());
function tituloRel(k, per) { return (k === 'dia' ? 'Relatório do dia — ' : k === 'semana' ? 'Relatório da semana — ' : 'Relatório do mês — ') + per.nome.replace(/^Semana de /, ''); }

/** Texto para copiar (WhatsApp / e-mail). */
function textoRel(k, per, ant) {
  const D = dadosRel(k, per), B = ant ? dadosRel(k, ant) : null, T = D.T, L = [];
  L.push('*' + tituloRel(k, per) + '*', 'Expedição noturna · CDP', '');
  if (relSec.exp) {
    L.push('*Expedição*');
    L.push('• Itens expedidos: ' + nf(T.itens, 0) + (B && setaTxt(T.itens, B.T.itens) ? ' (' + setaTxt(T.itens, B.T.itens) + ' vs. ' + (k === 'dia' ? 'dia' : k === 'semana' ? 'semana' : 'mês') + ' anterior)' : ''));
    L.push('• Peso' + (D.cp.fixEnv ? ' na balança' : '') + ': ' + nf(T.kg / 1000, 2) + ' t' + (B && setaTxt(T.kg, B.T.kg) ? ' (' + setaTxt(T.kg, B.T.kg) + ')' : ''));
    if (D.cp.fixEnv) L.push('• Peso fixo, fora da balança: ' + nf(D.cp.fixEnv / 1000, 2) + ' t');
    L.push('• Lojas separadas: ' + nf(T.lojas, 0) + (per.datas.length > 1 ? ' em ' + per.datas.length + ' dias' : ''));
    L.push('• Conferências: ' + nf(T.totConf, 0) + ' · Pendências: ' + (T.pend || 'nenhuma'));
    const ts = D.top('sep', 1)[0], tp = D.top('pesos', 1)[0], tc = D.top('totConf', 1)[0];
    const rfT = typeof segVePontos !== 'function' || segVePontos() ? rankingFuncoes(D.A.C) : [], poli = rfT.slice().sort((a, b) => b.nFunc - a.nFunc || b.pontos - a.pontos)[0];
    if (rfT.length) { L.push('', '*Quem mais fez* (itens separados + lojas conferidas)'); rfT.slice(0, 5).forEach((c, k) => L.push((k + 1) + 'º ' + tcase(c.nome) + ' — ' + nf(c.pontos, 0) + ' itens e conferências · ' + c.nFunc + '/7 funções')); if (poli) L.push('• Mais polivalente: ' + tcase(poli.nome) + ' (' + poli.nFunc + ' de 7 funções)'); }
    if (ts || tp || tc) { L.push('', '*Destaques*'); if (ts) L.push('• Separação: ' + tcase(ts.nome) + ' (' + nf(ts.sep, 0) + ' itens)'); if (tp) L.push('• Pesos: ' + tcase(tp.nome) + ' (' + nf(tp.pesos, 0) + ' itens)'); if (tc) L.push('• Conferência: ' + tcase(tc.nome) + ' (' + nf(tc.totConf, 0) + ')'); }
    const tt = D.tara.T;
    if (tt.envios) { L.push('', '*Tara dos pallets de peso*'); L.push('• ' + (tt.dias > 1 ? 'Envios de peso (loja × dia): ' : 'Lojas com peso: ') + tt.envios + ' · só tara do conferente: ' + tt.soConf + ' · com média: ' + tt.media + (tt.pesei ? ' · balança do CD: ' + tt.pesei : '') + (tt.semMarca ? ' · sem marca: ' + tt.semMarca : ''));
      L.push('• Pallets: ' + tt.c + ' do conferente · ' + tt.a + ' média azul · ' + tt.m + ' média marrom' + (tt.p ? ' · ' + tt.p + ' pesados na balança do CD' : ''));
      const lm = D.tara.lojas.filter(x => x.media); if (lm.length) L.push('• Lojas com média: ' + lm.map(x => 'L' + x.loja + (tt.dias > 1 ? ' (' + x.media + ')' : '')).join(' · ')); }
    if (D.naoSep.length) { L.push('', '*Pedido que não foi separado* (' + D.naoSep.length + ')'); D.naoSep.slice(0, 30).forEach(x => L.push('• ' + (per.datas.length > 1 ? br(x.d).slice(0, 5) + ' · ' : '') + 'L' + x.loja + ' · ' + x.prod + ' · ' + x.q + ' — ' + x.motivo + ' (por ' + x.por + ')')); if (D.naoSep.length > 30) L.push('• … e mais ' + (D.naoSep.length - 30) + ' (ver PDF)'); }
    if (relPara === 'enc' && D.ativos.length) { L.push('', '*Por colaborador* (itens separados · conferências)'); D.ativos.slice().sort((a, b) => b.itens - a.itens || b.totConf - a.totConf).forEach(c => L.push('• ' + tcase(c.nome) + ': ' + nf(c.itens, 0) + ' · ' + nf(c.totConf, 0))); }
    L.push('');
  }
  if (relSec.div) {
    const d = D.dv; L.push('*Divergências*');
    if (!d.n) L.push('• Nenhuma divergência registrada no período.');
    else { const G = d.T;
      L.push('• ' + d.n + ' registrada(s) em ' + d.nfs + ' NF(s): ' + Object.keys(d.porTipo).map(t => t + ' ' + d.porTipo[t]).join(', '));
      L.push('• Respondidas: ' + G.resp + ' · Abertas: ' + G.aberta + ' · Resolvidas: ' + G.resol + (d.media !== null ? ' (média ' + nf(d.media, 1) + ' dia(s))' : ''));
      L.push('• Aceitas: ' + G.proc + ' · Recusadas: ' + G.improc + ' · Fora das 48 h: ' + G.foraPrazo);
      if (d.porTipo.Peso) L.push('• Peso: ' + nf(G.kgRecl, 1) + ' kg reclamados · ' + nf(G.kgAceito, 1) + ' kg aceitos de quebra · ' + nf(G.kgTol, 1) + ' kg dentro da tolerância · fora da tolerância: ' + d.foraTol);
      if (G.unAceito) L.push('• Unidades aceitas (quantidade/avaria/não recebido): ' + nf(G.unAceito, 0));
      const tl = d.loja.slice(0, relPara === 'enc' ? 99 : 5); if (tl.length) { L.push('• Por loja: ' + tl.map(g => g.nome.replace('Loja ', 'L') + ' ' + g.n + (g.kgAceito ? ' (' + nf(g.kgAceito, 1) + ' kg aceitos)' : '')).join(' · ')); }
      const tp = d.prod.slice(0, relPara === 'enc' ? 10 : 3); if (tp.length) L.push('• Produtos com mais divergência: ' + tp.map(g => tcase(g.nome) + ' ' + g.n).join(' · '));
      if (relPara === 'enc' && d.forn.length) L.push('• Por fornecedor: ' + d.forn.slice(0, 8).map(g => g.nome + ' ' + g.n).join(' · ')); }
    L.push('');
  }
  if (relSec.cp && D.cp.linhas) {
    const c = D.cp; L.push('*Atendimento dos pedidos*');
    if (c.atendUn !== null) L.push('• Unidades/caixas: ' + nf(c.atendUn, 1) + '% atendido'); if (c.atendKg !== null) L.push('• Peso: ' + nf(c.envKg, 0) + ' kg enviados de ' + nf(c.pedKg, 0) + ' kg pedidos' + (c.semKg ? ' (só do que foi pesado)' : ''));
    if (c.fixPed) L.push('   na balança: ' + nf(c.envKg - c.fixEnv, 0) + ' de ' + nf(c.pedKg - c.fixPed, 0) + ' kg · peso fixo (caixas × kg da caixa): ' + nf(c.fixEnv, 0) + ' de ' + nf(c.fixPed, 0) + ' kg');
    L.push('• Não enviados: ' + c.naoEnv + ' · Parciais: ' + c.parciais + (c.semSaber ? ' · ' + REL_SEM + ': ' + c.semSaber : '') + ' · Fora do padrão: ' + c.fora);
    if (c.faltas && c.faltas.length) L.push('• Lojas com mais faltas: ' + c.faltas.slice(0, 5).map(o => 'L' + o.loja + ' (' + o.tot + ')').join(' · '));
    L.push('');
  }
  L.push('Atenciosamente,', M.resp || RESP_PADRAO);
  return L.join('\n');
}

/** Folha (PDF) do relatório. */
/** Texto editado à mão no "Texto para copiar" (por período); vira uma tabela de texto no começo do PDF. */
const relChave = (k, per) => k + '|' + per.id;
function relTxtEditado(k, per) { return ((M.relTxt || {})[relChave(k, per)]) || null; }
function folhaRel(k, per, ant) {
  const D = dadosRel(k, per), B = ant ? dadosRel(k, ant) : null, T = D.T, bl = [], ed = relTxtEditado(k, per);
  if (ed) bl.push({ titulo: 'Resumo do relatório', cols: ['Texto'], w: [0], num: [], fonte: 10, alto: 14,
    rows: ed.replace(/\r/g, '').split('\n').reduce((a, l, i, arr) => { if (!l.trim() && (!a.length || !arr[i - 1].trim())) return a; a.push(R([l.replace(/\*/g, '')], /^\*.*\*$/.test(l.trim()) ? 'tot' : '')); return a; }, []) });
  const cmp = (a, b, f) => B ? f(b) + ' (' + (setaTxt(a, b) || '=') + ')' : '—';
  if (relSec.exp) {
    bl.push({ titulo: 'Expedição', cols: ['Indicador', 'Período', B ? 'Período anterior' : ''], w: [0, 120, 160], num: [1, 2], fonte: 10, rows: [
      R(['Itens expedidos', nf(T.itens, 0), cmp(T.itens, B && B.T.itens, v => nf(v, 0))]), R(['Peso' + (D.cp.fixEnv ? ' na balança' : '') + ' (t)', nf(T.kg / 1000, 2), cmp(T.kg, B && B.T.kg, v => nf(v / 1000, 2))])].concat(D.cp.fixEnv ? [R(['Peso fixo, fora da balança (t)', nf(D.cp.fixEnv / 1000, 2), cmp(D.cp.fixEnv, B && B.cp.fixEnv, v => nf(v / 1000, 2))])] : [], [
      R(['Lojas separadas', nf(T.lojas, 0), cmp(T.lojas, B && B.T.lojas, v => nf(v, 0))]), R(['Conferências', nf(T.totConf, 0), cmp(T.totConf, B && B.T.totConf, v => nf(v, 0))]),
      R(['Dias com expedição', String(per.datas.length), B ? String(ant.datas.length) : '—']), R(['Pendências', String(T.pend || 0), B ? String(B.T.pend || 0) : '—'])]) });
    if (!B) { const e = bl[bl.length - 1]; e.cols = e.cols.slice(0, 2); e.w = [0, 140]; e.num = [1]; e.rows = e.rows.map(r => R(r.c.slice(0, 2), r.cls)); } // sem período anterior, sem a coluna de comparação
    const vePts = typeof segVePontos !== 'function' || segVePontos();
    if (typeof pontosPeriodo === 'function' && vePts) blocosPontos(pontosPeriodo(per.datas)).forEach(b => bl.push(b));
    if (typeof blocosRegistros === 'function') blocosRegistros(per.datas).forEach(b => bl.push(b));   // dias sem registro e as justificativas
    const rfR = vePts ? rankingFuncoes(D.A.C) : [];
    if (rfR.length) bl.push({ titulo: 'Quem mais fez (itens separados + lojas conferidas)', cols: ['#', 'Colaborador', 'Total', 'Itens', 'Conferências', 'Funções (de 7)', 'Quais'], w: [26, 110, 55, 50, 75, 80, 0], num: [2, 3, 4, 5], fonte: 8.5,
      rows: rfR.map((c, k) => R([(k + 1) + 'º', c.nome, nf(c.pontos, 0), nf(c.itens, 0), nf(c.totConf, 0), String(c.nFunc), c.funcoes.join(', ')], k === 0 ? 'tot' : '')) });
    const ts = D.top('sep', 3), tp = D.top('pesos', 3), tc = D.top('totConf', 3);
    if (ts.length || tp.length || tc.length) bl.push({ titulo: 'Destaques', cols: ['Separação (itens)', 'Pesos (itens)', 'Conferência'], w: [0, 0, 0], num: [], fonte: 10, rows: [0, 1, 2].filter(i => ts[i] || tp[i] || tc[i]).map(i => R([ts[i] ? (i + 1) + 'º ' + tcase(ts[i].nome) + ' — ' + nf(ts[i].sep, 0) : '', tp[i] ? (i + 1) + 'º ' + tcase(tp[i].nome) + ' — ' + nf(tp[i].pesos, 0) : '', tc[i] ? (i + 1) + 'º ' + tcase(tc[i].nome) + ' — ' + nf(tc[i].totConf, 0) : ''])) });
    if (relPara === 'enc') {
      bl.push({ titulo: 'Por colaborador', cols: ['Colaborador', 'Separador', 'Atacado', 'FIFO', 'Pesos', 'Conf. unid.', 'Conf. peso', 'Conf. total', 'Total conf.', 'Itens sep.'], w: [0, 55, 50, 40, 50, 55, 55, 55, 55, 55], num: [1, 2, 3, 4, 5, 6, 7, 8, 9], fonte: 8.5, rows: D.ativos.slice().sort((a, b) => b.itens - a.itens || b.totConf - a.totConf).map(c => R([c.nome, String(c.sep), String(c.atac), String(c.fifo), String(c.pesos), String(c.cUni), String(c.cPeso), String(c.cTot), String(c.totConf), String(c.itens)])) });
      if (per.datas.length > 1) bl.push({ titulo: 'Por dia', cols: ['Dia', 'Itens', 'Peso (kg)', 'Lojas', 'Conferências', 'Pendências'], w: [0, 60, 80, 60, 80, 70], num: [1, 2, 3, 4, 5], fonte: 9, rows: D.A.porDia.map(x => R([dataLonga(x.d), nf(x.itens, 0), nf(x.kg, 1), String(x.lojas), String(x.totConf), String(x.pend || '')])) });
      bl.push({ titulo: 'Lojas que mais receberam (peso)', cols: ['Loja', 'Itens', 'Itens de pesos', 'Peso (kg)', 'Dias'], w: [60, 0, 0, 0, 60], num: [1, 2, 3, 4], fonte: 9, rows: D.lojasKg.slice(0, 10).map(p => R(['Loja ' + p.loja, nf(p.itens, 0), nf(p.itP, 0), nf(p.kg, 1), String(p.dias)])) });
    }
    blocosTara(D).forEach(b => bl.push(b));
    blocoNaoSep(D.naoSep, per.datas.length > 1).forEach(b => bl.push(b));
  }
  if (relSec.div) { const d = D.dv, G = d.T;
    if (!d.n) bl.push({ titulo: 'Divergências', cols: ['Indicador', 'Quantidade'], w: [0, 140], num: [1], fonte: 10, rows: [R(['Nenhuma divergência registrada no período', ''])] });
    else {
      bl.push({ pag: bl.length > 0, titulo: 'Divergências — resumo', cols: ['Indicador', 'Valor'], w: [0, 160], num: [1], fonte: 10, rows: [
        R(['Divergências registradas', nf(G.n, 0) + ' em ' + G.nfs.size + ' NF(s)']), R(['Respondidas (saíram de “Aberta”)', String(G.resp)]), R(['Ainda abertas', String(G.aberta)]),
        R(['Resolvidas', String(G.resol) + (d.media !== null ? ' · média de ' + nf(d.media, 1) + ' dia(s) até resolver' : '')]), R(['Aceitas (erro do CD)', String(G.proc) + (G.resol ? ' · ' + nf(G.proc / G.resol * 100, 0) + '% das resolvidas' : '')]), R(['Erro do fornecedor (não tira ponto)', String(G.forn || 0)]), R(['Recusadas (CD correto)', String(G.improc)]),
        R(['Reclamadas fora das 48 h', String(G.foraPrazo)]), R(['Kg reclamados (peso)', nf(G.kgRecl, 1) + ' kg']), R(['Kg aceitos de quebra (erro do CD)', nf(G.kgAceito, 1) + ' kg']), R(['Kg dentro da tolerância (até ' + DIV_TOL_KG + ' kg por produto/loja)', nf(G.kgTol, 1) + ' kg']),
        R(['Peso fora da tolerância', String(d.foraTol)]), R(['Unidades aceitas (quantidade, avaria, não recebido)', nf(G.unAceito, 0)])] });
      bl.push(blocoDivG('Divergências por tipo', 'Tipo', d.tipo));
      bl.push(blocoDivG('Divergências por loja', 'Loja', d.loja));
      bl.push(blocoDivG('Divergências por produto' + (relPara === 'ger' && d.prod.length > 15 ? ' (15 mais)' : ''), 'Produto', d.prod, relPara === 'ger' ? 15 : 999));
      bl.push(blocoDivG('Divergências por fornecedor', 'Fornecedor', d.forn));
      if (d.bal.length) bl.push(blocoDivG('Peso: balança da loja e repesagem', 'Balança · pesou certo', d.bal));
      if (relPara === 'enc') {
        if (d.sep.length) bl.push(blocoDivG('Divergências por quem separou', 'Separou', d.sep));
        if (d.conf.length) bl.push(blocoDivG('Divergências por quem conferiu', 'Conferiu', d.conf));
        bl.push({ pag: true, titulo: 'Lista das divergências do período', cols: ['Reclam.', 'NF', 'Loja', 'Produto', 'Tipo', 'Enviado', 'Recebido', 'Dif.', 'Prazo', 'Status', 'Separou / conferiu'], w: [44, 44, 28, 0, 52, 46, 46, 40, 40, 70, 90], num: [5, 6, 7], fonte: 7,
          rows: d.DV.slice().sort((a, b) => s_(a.x.dRec).localeCompare(s_(b.x.dRec))).map(y => R([br(y.x.dRec).slice(0, 5), y.x.nf || '', y.x.loja || '', (y.x.prod || y.x.cod || '') + (y.x.forn ? ' (' + y.x.forn + ')' : ''), y.x.tipo || '', vaz(y.x.env) ? '' : nf(y.x.env) + ' ' + y.c.un, vaz(y.x.rec) ? '' : nf(y.x.rec), y.c.dif === null ? '' : nf(y.c.dif), y.c.prazo.ok === false ? 'fora' : y.c.prazo.ok ? 'ok' : '—', y.x.status || 'Aberta', [y.x.sep, y.x.conf].filter(Boolean).join(' / ')], stDiv(y.x.status) === 'aberta' ? 'pz' : '')) });
      }
    } }
  if (relSec.div && D.qual.length) bl.push({ titulo: 'Qualidade da separação — divergências a cada 100 itens separados', cols: ['Quem separou', 'Itens separados', 'Divergências', 'Aceitas', 'A cada 100 itens'], w: [0, 90, 80, 70, 100], num: [1, 2, 3, 4], fonte: 9,
    rows: D.qual.map(q => R([q.nome, nf(q.itens, 0), String(q.div), String(q.proc), q.taxa === null ? '—' : nf(q.taxa, 2)], q.taxa !== null && q.taxa >= 1 ? 'pz' : '')) });
  if (relSec.cp && D.cp.faltas && D.cp.faltas.length) bl.push({ titulo: 'Faltas por loja — pedidos parciais ou não enviados', cols: ['Loja', 'Parciais', 'Não enviados', 'Total', 'O que mais faltou'], w: [50, 60, 75, 50, 0], num: [1, 2, 3], fonte: 8.5,
    rows: D.cp.faltas.slice(0, 15).map(o => R(['Loja ' + o.loja, String(o.parc), String(o.nao), String(o.tot), o.top.join(' · ')])) });
  if (relSec.cp && D.cp.linhas) { const c = D.cp;
    bl.push({ titulo: 'Atendimento dos pedidos', cols: ['Indicador', 'Valor'], w: [0, 160], num: [1], fonte: 10, rows: [R(['Linhas de pedido (loja × produto)', nf(c.linhas, 0)])].concat(c.atendUn !== null ? [R(['Atendimento em unidades/caixas', nf(c.atendUn, 1) + '%'])] : [], c.pedKg ? [R(['Peso enviado / pedido' + (c.semKg ? ' (só do que foi pesado)' : ''), nf(c.envKg, 0) + ' / ' + nf(c.pedKg, 0) + ' kg'])] : [], c.fixPed ? [R(['   Passou na balança', nf(c.envKg - c.fixEnv, 0) + ' / ' + nf(c.pedKg - c.fixPed, 0) + ' kg']), R(['   Peso fixo (caixas × kg da caixa, fora da balança)', nf(c.fixEnv, 0) + ' / ' + nf(c.fixPed, 0) + ' kg'])] : [], [R(['Não enviados', String(c.naoEnv)]), R(['Parciais', String(c.parciais)])].concat(c.semSaber ? [R([REL_SEM, String(c.semSaber)])] : [], [R(['Fora do padrão', String(c.fora)])])) }); }
  if (bl.length) bl[bl.length - 1].depois = (bl[bl.length - 1].depois || []).concat(['', 'Atenciosamente,', M.resp || RESP_PADRAO]);
  return { titulo: tituloRel(k, per), sub: 'Expedição noturna · CDP · ' + br(D.I[0]) + (D.I[1] !== D.I[0] ? ' a ' + br(D.I[1]) : ''), blocos: bl };
}
function planilhaRel(k, per) {
  const D = dadosRel(k, per), wb = XLSX.utils.book_new(), T = D.T;
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[tituloRel(k, per)], [], ['Itens expedidos', T.itens], ['Peso (kg)', Math.round(T.kg * 1000) / 1000], ['Lojas separadas', T.lojas], ['Conferências', T.totConf], ['Pendências', T.pend], ['Dias', per.datas.length], [], ['Divergências', D.dv.n], ['Abertas', D.dv.abertas], ['Procedentes', D.dv.proc], ['Improcedentes', D.dv.improc], [], ['Linhas de pedido', D.cp.linhas], ['Não enviados', D.cp.naoEnv], ['Parciais', D.cp.parciais], [REL_SEM, D.cp.semSaber], ['Fora do padrão', D.cp.fora], ['Atendimento em unidades/caixas (%)', D.cp.atendUn === null ? '' : Math.round(D.cp.atendUn * 10) / 10], ['Peso enviado (kg)' + (D.cp.semKg ? ', só do que foi pesado' : ''), D.cp.pedKg ? r3(D.cp.envKg) : ''], ['Peso pedido (kg)' + (D.cp.semKg ? ', só do que foi pesado' : ''), D.cp.pedKg ? r3(D.cp.pedKg) : ''], ['Peso enviado na balança (kg)', D.cp.pedKg ? r3(D.cp.envKg - D.cp.fixEnv) : ''], ['Peso enviado de peso fixo, fora da balança (kg)', D.cp.pedKg ? r3(D.cp.fixEnv) : '']]), 'RESUMO');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['COLABORADOR', 'SEPARADOR', 'ATACADO', 'FIFO', 'PESOS', 'CONF. UNIDADES', 'CONF. PESO', 'CONF. TOTAL', 'TOTAL CONFERÊNCIAS', 'ITENS SEPARADOS']].concat(D.ativos.map(c => [c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens]))), 'COLABORADORES');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['DIA', 'ITENS', 'KG', 'LOJAS', 'CONFERÊNCIAS', 'PENDÊNCIAS']].concat(D.A.porDia.map(x => [br(x.d), x.itens, Math.round(x.kg * 1000) / 1000, x.lojas, x.totConf, x.pend]))), 'POR DIA');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['LOJA', 'ITENS', 'ITENS DE PESOS', 'KG', 'DIAS']].concat(D.A.porLoja.map(p => [p.loja, p.itens, p.itP, Math.round(p.kg * 1000) / 1000, p.dias]))), 'POR LOJA');
  const ta = D.tara;
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['TARA DOS PALLETS DE PESO'], [], ['Lojas / envios com peso', ta.T.envios], ['Só tara do conferente', ta.T.soConf], ['Com pelo menos um pallet por média', ta.T.media], ['Com pallet pesado na balança do CD', ta.T.pesei], ['Com tara sem marca', ta.T.semMarca], ['Pallets do conferente', ta.T.c], ['Pallets média azul', ta.T.a], ['Pallets média marrom', ta.T.m], ['Pallets pesados na balança do CD', ta.T.p], [],
    ['LOJA', 'DIAS', 'CONFERENTE', 'MÉDIA AZUL', 'MÉDIA MARROM', 'BALANÇA DO CD', 'SEM MARCA', 'DIAS COM MÉDIA']].concat(ta.lojas.map(x => [x.loja, x.envios, x.c, x.a, x.m, x.p, x.s, x.media]))), 'TARA PALLETS');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['DIA', 'LOJA', 'CÓD.', 'PRODUTO', 'PEDIDO', 'O QUE ACONTECEU', 'POR', 'QUANDO']].concat(D.naoSep.map(x => [br(x.d), x.loja, x.cod, x.prod, x.q, x.motivo, x.por, x.em ? new Date(x.em).toLocaleString('pt-BR') : '']))), 'NÃO SEPARADOS');
  // divergências: uma aba com os quadros agrupados e outra com a lista
  const d = D.dv, cab = DIVG_COLS.map(c => c.toUpperCase()), num = v => v === '' ? '' : n_(String(v).replace(/\./g, '').replace(',', '.'));
  const quadro = (tit, L) => [[tit]].concat([cab.map((c, k) => k ? c : tit.replace('POR ', ''))], L.map(g => linhaDivG(g).map((v, k) => k ? num(v) : v)), [[]]);
  const vd = [['DIVERGÊNCIAS — ' + tituloRel(k, per).toUpperCase()], [], ['Registradas', d.T.n], ['NFs', d.T.nfs.size], ['Respondidas', d.T.resp], ['Abertas', d.T.aberta], ['Resolvidas', d.T.resol], ['Dias médios até resolver', d.media === null ? '' : Math.round(d.media * 10) / 10], ['Aceitas (procedentes)', d.T.proc], ['Recusadas (improcedentes)', d.T.improc], ['Fora das 48 h', d.T.foraPrazo], ['Kg reclamados', Math.round(d.T.kgRecl * 1000) / 1000], ['Kg aceitos de quebra', Math.round(d.T.kgAceito * 1000) / 1000], ['Kg dentro da tolerância', Math.round(d.T.kgTol * 1000) / 1000], ['Unidades aceitas', d.T.unAceito], []]
    .concat(quadro('POR TIPO', d.tipo), quadro('POR LOJA', d.loja), quadro('POR PRODUTO', d.prod), quadro('POR FORNECEDOR', d.forn), quadro('POR QUEM SEPAROU', d.sep), quadro('POR QUEM CONFERIU', d.conf), quadro('PESO: BALANÇA E REPESAGEM', d.bal));
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(vd), 'DIVERGÊNCIAS');
  const cpE = typeof cpEnvios === 'function' ? cpEnvios() : [];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([DIV_CAB].concat(d.DV.map(y => linhaPlanDiv(y.x, cpE)))), 'LISTA DE DIVERGÊNCIAS');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}

/* ================= tela ================= */
TELAS.relatorios = function () {
  if (typeof cpAtualizar === 'function') cpAtualizar();
  const O = opcoesPainel(relK);
  let h = topo('Relatórios', 'Relatório do dia, da semana ou do mês para mandar à gerência e aos encarregados: expedição, divergências e atendimento dos pedidos, com comparação ao período anterior.');
  h += '<div class="bar"><span class="seg" id="rlK">' + [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']].map(k => '<button data-rk="' + k[0] + '" class="' + (relK === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</span>' +
    (O.length ? '<select class="in" id="rlSel">' + O.map(o => '<option value="' + o.id + '"' + (o.id === relId ? ' selected' : '') + '>' + esc(o.nome) + '</option>').join('') + '</select>' : '') +
    [['exp', 'Expedição'], ['div', 'Divergências'], ['cp', 'Atendimento dos pedidos']].map(s => '<label class="chk"><input type="checkbox" data-rs="' + s[0] + '"' + (relSec[s[0]] ? ' checked' : '') + '> ' + s[1] + '</label>').join('') + '</div>';
  if (!O.length) { $('v-relatorios').innerHTML = h + semDados('Ainda não há dias na Expedição. Lance os dias ou traga um mês da planilha em Expedição → Trazer mês da planilha.'); return; }
  let i = O.findIndex(o => o.id === relId); if (i < 0) { i = 0; relId = O[0].id; h = h.replace('value="' + relId + '"', 'value="' + relId + '" selected'); }
  const per = O[i], ant = O[i + 1] || null, F = folhaRel(relK, per, ant), ed = relTxtEditado(relK, per), txt = ed || textoRel(relK, per, ant);
  h += '<div class="bar"><button class="bt pri" id="rlPdf">' + ICO.pdf + 'Baixar PDF</button><button class="bt" id="rlCopiar">Copiar texto (WhatsApp / e-mail)</button><button class="bt" id="rlXls">' + ICO.xls + 'Planilha (.xlsx)</button><span class="hint">' + (ant ? 'Comparando com: ' + esc(ant.nome.trim()) : 'Sem período anterior para comparar.') + '</span></div>';
  h += '<div class="relg"><div class="sheetwrap" id="rlWrap"><div class="sheet pdfprev" id="rlPrev"><p class="hint" style="padding:16px">Montando o relatório…</p></div></div><div class="card"><div class="hd"><h3>Texto para copiar</h3><span class="sub">O que você mudar aqui vai para o PDF (tabela de texto no começo)</span><div class="r"><span class="st w" id="rlEdTag"' + (ed ? '' : ' hidden') + '>editado</span> <button class="bt sm" id="rlTxtAuto">Voltar ao texto automático</button></div></div><div class="bd"><textarea class="in" id="rlTxt" rows="24" style="width:100%;font:12.5px/1.45 ui-monospace,Consolas,monospace">' + esc(txt) + '</textarea></div></div></div>';
  const base = ((M.relBase || {})[relChave(relK, per)]);
  if (ed && base && base !== textoRel(relK, per, ant)) h = h.replace('<div class="relg">', '<p class="msg bad" id="rlVelho">Os números mudaram depois que você escreveu este texto: o PDF sai com o texto antigo. Confira, ou use “Voltar ao texto automático”. <button class="bt sm" id="rlConferi">Já conferi</button></p><div class="relg">');   // item 14 (dono, 25/12)
  $('v-relatorios').innerHTML = h;
  const doc = relatorioPdf(relK, per, ant); if (doc) pdfNaTela($('rlPrev'), doc, $('rlWrap').clientWidth - 40);
};
/** Prévia da folha em HTML (mesmo conteúdo do PDF). */
function folhaHtml(F) {
  return '<div class="hd"><div><h2>' + esc(F.titulo) + '</h2><div>' + esc(F.sub || '') + '</div></div></div>' +
    F.blocos.map(b => (b.titulo ? '<h3>' + esc(b.titulo) + '</h3>' : '') + (b.rows.length ? '<table><thead><tr>' + b.cols.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' + b.rows.map(r => '<tr class="' + (r.cls || '') + '">' + r.c.map((v, j) => '<td' + (b.num.indexOf(j) >= 0 ? ' class="n"' : '') + '>' + esc(v) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' : '') + (b.depois || []).map(t => '<p style="margin:2px 0">' + (esc(t) || '&nbsp;') + '</p>').join('')).join('');
}
$('v-relatorios').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.rk) { relK = t.dataset.rk; relId = null; desenhar(); return; }
  const O = opcoesPainel(relK), i = O.findIndex(o => o.id === relId), per = O[i], ant = O[i + 1] || null; if (!per) return;
  if (t.id === 'rlPdf') { const doc = relatorioPdf(relK, per, ant); if (doc) await baixarArquivo('RELATORIO_' + relK.toUpperCase() + '_' + s_(per.id).replace(/-/g, '') + '.pdf', doc.output('arraybuffer')); return; }
  if (t.id === 'rlXls') { if (!window.XLSX) { aviso(semLib('o gerador de planilha'), 'bad'); return; } await baixarArquivo('RELATORIO_' + relK.toUpperCase() + '_' + s_(per.id).replace(/-/g, '') + '.xlsx', planilhaRel(relK, per)); return; }
  if (t.id === 'rlConferi') { M.relBase = M.relBase || {}; M.relBase[relChave(relK, per)] = textoRel(relK, per, ant); mudou(); desenhar(); const x = $('rlTxt'); if (x) x.focus(); aviso('Conferido: o PDF sai com o seu texto.'); return; }
  if (t.id === 'rlTxtAuto') { const volta = () => { if (M.relTxt) delete M.relTxt[relChave(relK, per)]; if (M.relBase) delete M.relBase[relChave(relK, per)]; mudou(); desenhar(); aviso('Texto e PDF voltaram ao automático.'); };   // F-249: apagar o texto escrito à mão só confirmando
    if (!relTxtEditado(relK, per)) { volta(); return; }
    janela('Apagar o texto escrito à mão?', '<p>Volta ao texto automático deste período.</p>', [['Apagar o meu texto', 'dng', volta], ['Cancelar', '', null]], 1); return; }
  if (t.id === 'rlCopiar') { const v = $('rlTxt').value; try { await navigator.clipboard.writeText(v); aviso('Texto copiado. Cole no WhatsApp ou no e-mail.'); } catch (err) { $('rlTxt').select(); aviso('Selecionei o texto: aperte Ctrl+C para copiar.'); } return; }
});
$('v-relatorios').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'rlSel') { relId = t.value; desenhar(); return; }
  if (t.dataset.rs) { relSec[t.dataset.rs] = t.checked; desenhar(); }
});
// editar o texto atualiza o PDF sozinho (tabela de texto no começo)
let _tRelTxt = null;
$('v-relatorios').addEventListener('input', e => {
  if (e.target.id !== 'rlTxt') return;
  const O = opcoesPainel(relK), i = O.findIndex(o => o.id === relId), per = O[i], ant = O[i + 1] || null; if (!per) return;
  M.relTxt = M.relTxt || {}; const auto = textoRel(relK, per, ant), v = e.target.value;
  M.relBase = M.relBase || {};
  if (v.trim() === auto.trim()) { delete M.relTxt[relChave(relK, per)]; delete M.relBase[relChave(relK, per)]; } else { M.relTxt[relChave(relK, per)] = v; if (!M.relBase[relChave(relK, per)]) M.relBase[relChave(relK, per)] = auto; }
  salvar(); const lb = $('rlEdTag'); if (lb) lb.hidden = !relTxtEditado(relK, per);
  clearTimeout(_tRelTxt); _tRelTxt = setTimeout(() => { const doc = relatorioPdf(relK, per, ant); if (doc && $('rlPrev')) pdfNaTela($('rlPrev'), doc, $('rlWrap').clientWidth - 40); }, 700);
});

/* ================= PDF colorido do relatório ================= */
const RC = { navy: [15, 27, 51], azul: [31, 78, 140], ambar: [217, 149, 42], cinza: [107, 114, 128], linha: [227, 230, 235], zebra: [246, 247, 249], verde: [21, 128, 61], vermelho: [180, 35, 24], tinta: [17, 24, 39], azulClaro: [232, 239, 248] };
/** Relatório em A4 retrato: faixa do cabeçalho, quadros de números, seções com tabelas coloridas e páginas numeradas. */
function relatorioPdf(k, per, ant) {
  if (!window.jspdf) { aviso(semLib('o gerador de PDF'), 'bad'); return null; }
  const D = dadosRel(k, per), B = ant ? dadosRel(k, ant) : null, F = folhaRel(k, per, ant), T = D.T;
  const doc = novoPdf('p'), PW = doc.internal.pageSize.getWidth(), PH = doc.internal.pageSize.getHeight(), ML = 36, MR = 36, W = PW - ML - MR;
  const cor = (c, tipo) => tipo === 'f' ? doc.setFillColor(c[0], c[1], c[2]) : tipo === 'd' ? doc.setDrawColor(c[0], c[1], c[2]) : doc.setTextColor(c[0], c[1], c[2]);
  // cabeçalho (1ª página): faixa azul-escura com o nome e o período
  cor(RC.navy, 'f'); doc.rect(0, 0, PW, 86, 'F'); cor(RC.ambar, 'f'); doc.rect(0, 86, PW, 3, 'F');
  cor([255, 255, 255]); doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.text('NOX P2  ·  EXPEDIÇÃO NOTURNA  ·  CDP', ML, 26);
  doc.setFontSize(18); doc.text(tituloRel(k, per), ML, 52);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); cor([201, 210, 227]);
  doc.text('Período: ' + br(D.I[0]) + (D.I[1] !== D.I[0] ? ' a ' + br(D.I[1]) : '') + (ant ? '   ·   comparado com ' + ant.nome.trim().replace(/^Semana de /, 'a semana de ') : '') + '   ·   ' + per.datas.length + ' dia(s) com expedição', ML, 72);
  doc.text('Responsável: ' + (M.resp || RESP_PADRAO), PW - MR, 26, { align: 'right' });
  let y = 108;
  // quadros de números
  const kp = [['Itens expedidos', nf(T.itens, 0), B ? [T.itens, B.T.itens] : null], ['Peso expedido', nf(T.kg / 1000, 2) + ' t', B ? [T.kg, B.T.kg] : null], ['Lojas separadas', nf(T.lojas, 0), B ? [T.lojas, B.T.lojas] : null], ['Conferências', nf(T.totConf, 0), B ? [T.totConf, B.T.totConf] : null]];
  if (relSec.div) kp.push(['Divergências', String(D.dv.n), null, D.dv.n ? D.dv.T.proc + ' aceita(s) · ' + nf(D.dv.T.kgAceito, 1) + ' kg' : 'nenhuma']);
  if (relSec.cp && D.cp.atendUn !== null) kp.push(['Atendimento', nf(D.cp.atendUn, 1) + '%', null, D.cp.naoEnv + ' não enviado(s) · ' + D.cp.parciais + ' parcial(is)' + (D.cp.semSaber ? ' · ' + D.cp.semSaber + ' sem o enviado' : '')]);
  const gap = 8, cw = (W - gap * (kp.length - 1)) / kp.length;
  kp.forEach((q, i) => { const x = ML + i * (cw + gap);
    cor(RC.zebra, 'f'); cor(RC.linha, 'd'); doc.setLineWidth(0.6); doc.roundedRect(x, y, cw, 58, 4, 4, 'FD'); cor(RC.azul, 'f'); doc.rect(x, y, 3, 58, 'F');
    cor(RC.cinza); doc.setFont('helvetica', 'bold'); doc.setFontSize(kp.length > 5 ? 6.2 : 7); doc.text(doc.splitTextToSize(q[0].toUpperCase(), cw - 14)[0], x + 10, y + 14);
    cor(RC.tinta); doc.setFontSize(15); doc.text(q[1], x + 10, y + 34);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
    if (q[2]) { const p = pct(q[2][0], q[2][1]); if (p !== null) { cor(p >= 0 ? RC.verde : RC.vermelho); doc.text((p >= 0 ? '+' : '-') + nf(Math.abs(p), 0) + '% vs. anterior', x + 10, y + 49); } }
    else if (q[3]) { cor(RC.cinza); doc.text(doc.splitTextToSize(q[3], cw - 16)[0], x + 10, y + 49); } });
  y += 76;
  // seções: os mesmos quadros do relatório, com cabeçalho colorido e linhas alternadas
  const secao = titulo => { if (y > PH - 120) { doc.addPage(); y = 48; } cor(RC.ambar, 'f'); doc.rect(ML, y, 4, 15, 'F'); cor(RC.navy); doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(titulo, ML + 11, y + 12); y += 22; };
  F.blocos.forEach(b => {
    if (!b.titulo && !b.rows.length) return;
    if (b.pag && y > 120) { doc.addPage(); y = 48; }
    if (b.titulo) secao(b.titulo);
    if (b.rows.length) {
      const cs = {}; b.w.forEach((w, j) => { if (w) cs[j] = j === 0 && b.w.slice(1).every(x => !x) ? { minCellWidth: w } : { cellWidth: w }; if (b.num.indexOf(j) >= 0) (cs[j] = cs[j] || {}).halign = 'right'; });
      const fs = Math.max(7, (b.fonte || 9) - 0.5);
      doc.autoTable({ startY: y, margin: { left: ML, right: MR, top: 48, bottom: 40 }, head: [b.cols], body: b.rows.map(r => r.c.map(v => s_(v).replace(/▲/g, '+').replace(/▼/g, '-'))), theme: 'grid', columnStyles: cs, showHead: 'everyPage',
        styles: { font: 'helvetica', fontSize: fs, cellPadding: 3.5, valign: 'middle', lineColor: RC.linha, lineWidth: 0.5, textColor: RC.tinta, overflow: 'linebreak' },
        headStyles: { fillColor: RC.navy, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: fs },
        alternateRowStyles: { fillColor: RC.zebra },
        didParseCell: c => { if (c.section === 'head' && b.num.indexOf(c.column.index) >= 0) c.cell.styles.halign = 'right'; if (c.section !== 'body') return; const r = b.rows[c.row.index], v = s_(r && r.c[c.column.index]);
          if (r && r.cls === 'tot') { c.cell.styles.fontStyle = 'bold'; c.cell.styles.fillColor = RC.azulClaro; }
          if (r && r.cls === 'pz') { c.cell.styles.textColor = [146, 84, 0]; c.cell.styles.fontStyle = 'bold'; }
          if (/▼/.test(v)) c.cell.styles.textColor = RC.vermelho; else if (/▲/.test(v)) c.cell.styles.textColor = RC.verde; } });
      y = doc.lastAutoTable.finalY + 16;
    }
    (b.depois || []).forEach(t => { if (y > PH - 50) { doc.addPage(); y = 48; } cor(RC.tinta); doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); if (t) doc.text(t, ML, y); y += 14; });
  });
  // rodapé em todas as páginas
  const n = doc.getNumberOfPages();
  for (let p = 1; p <= n; p++) { doc.setPage(p); cor(RC.linha, 'd'); doc.setLineWidth(0.6); doc.line(ML, PH - 28, PW - MR, PH - 28); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); cor(RC.cinza);
    doc.text('NOX P2 · ' + tituloRel(k, per) + ' · gerado em ' + new Date().toLocaleString('pt-BR'), ML, PH - 16); doc.text('Página ' + p + ' de ' + n, PW - MR, PH - 16, { align: 'right' });
    if (p > 1) { cor(RC.navy, 'f'); doc.rect(0, 0, PW, 6, 'F'); } }
  return doc;
}
