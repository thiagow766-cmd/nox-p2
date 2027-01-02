/* NOX P2 — Expedição: controle diário por loja e colaborador (portado do CONTROLE DE EXPEDIÇÃO v2c). */
'use strict';
const EXP_LOJAS = ['1', '2', '3', '6', '7', '8', '10', '11', '12', '14', '15', '16', '17', '18', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37'];
const EXP_EQUIPE = (typeof window !== 'undefined' && window.NOX_EQUIPE_TESTE) || [];   // cada instalação cadastra a sua equipe (nada de nome real no código)
const EXP_COLS = [['sep', 'Separador'], ['atac', 'Atacado'], ['fifo', 'FIFO'], ['pesos', 'Pesos'], ['cUni', 'Conf. unidades'], ['cPeso', 'Conf. peso'], ['cTot', 'Conf. total']];
const EXP_LANC = ['sep', 'atac', 'fifo', 'pesos'], EXP_CONF = ['cUni', 'cPeso', 'cTot'];
const EXP_DSEM = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
const EXP_MESES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

function expM() {
  if (!M.exp) M.exp = {};
  const E = M.exp;
  if (!E.equipe) E.equipe = EXP_EQUIPE.slice();
  if (E.confAuto === undefined) E.confAuto = EXP_EQUIPE[0] || '';
  if (!E.lojas) E.lojas = EXP_LOJAS.slice();
  if (!E.dias) E.dias = {};
  if (!E.meses) E.meses = {};
  return E;
}
const normE = s => s_(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();

/** Mesma regra da planilha: "NOME n"; vírgula = mesmo grupo (vale o maior); "+" = outro grupo (soma). */
function lerCelula(txt) {
  const out = { total: 0, creditos: {}, nomes: [], erros: [] }, t = normE(txt);
  if (!t) return out;
  t.split('+').forEach(g => { let maior = 0; const vistos = {};
    g.split(',').forEach(p => { p = p.trim(); if (!p) return;
      const m = p.match(/^([A-Z][A-Z ]*)\s(\d+)$/);
      if (!m) { const nome = p.replace(/[^A-Z ]/g, '').trim(); out.erros.push((nome || p) + ' SEM NÚMERO'); if (nome) out.nomes.push(nome); return; }
      const nome = m[1].trim(), n = Number(m[2]);
      if (vistos[nome]) out.erros.push(nome + ' REPETIDO NO MESMO GRUPO');
      vistos[nome] = 1; out.nomes.push(nome); out.creditos[nome] = (out.creditos[nome] || 0) + n; if (n > maior) maior = n; });
    out.total += maior; });
  return out;
}
const lerConf = txt => normE(txt).split(',').map(s => s.replace(/[^A-Z ]/g, '').trim()).filter(Boolean);
/** Padroniza ao digitar: maiúsculas, "DIEGO7" → "DIEGO 7", separadores ", " e " + ". */
function normLanc(v, conf) {
  let t = normE(v); if (!t) return '';
  t = t.replace(/([A-Z])(\d)/g, '$1 $2').replace(/(\d)\s*([A-Z])/g, '$1, $2').replace(/\s*;\s*/g, ', ').replace(/\s*\/\s*/g, ', ');
  if (conf) return lerConf(t).join(', ');
  return t.split('+').map(g => g.split(',').map(p => p.trim().replace(/\s+/g, ' ')).filter(Boolean).join(', ')).filter(Boolean).join(' + ');
}
function expDia(d, criar) { const E = expM(); if (!E.dias[d] && criar) E.dias[d] = { L: {} }; return E.dias[d]; }
function expLinha(dia, l) { return (dia && dia.L[l]) || {}; }
/** CONF. PESO confere a coluna PESOS (quem separou o peso é outra coisa). O conferente automático (CONFIG) entra
    quando PESOS tem alguém e CONF. PESO está vazio; sai se PESOS ficou vazio e ele era o único.
    Na regra por item, loja com lote pesado conta como PESOS preenchido: quem conferiu não perde os lotes porque não separou (F-522, 01/01/2027). */
function syncConfPeso(r, d) {
  const auto = normE(expM().confAuto); if (!auto) return;
  const tem = lerCelula(r.pesos).nomes.length > 0 || (!!d && ptsNova(d) && n_(r.lotes) > 0), lista = lerConf(r.cPeso);
  if (tem && !lista.length) r.cPeso = auto;
  if (!tem && lista.length === 1 && lista[0] === auto) r.cPeso = '';
}

/** Cortes do Rendimento carne lançados no dia, por loja: { itens: {NOME: n}, kg, tot, txt }. Somam em PESOS e no KG.
    dia.rend = { idDoCalculo: { lojas: { loja: { itens: {NOME: n}, kg } } } } (lançar de novo o mesmo cálculo substitui). */
function rendDia(dia, l) {
  const o = { itens: {}, kg: 0, tot: 0, txt: '' };
  Object.values((dia && dia.rend) || {}).forEach(c => { const x = (c.lojas || {})[l]; if (!x) return; Object.keys(x.itens || {}).forEach(n => { o.itens[n] = (o.itens[n] || 0) + x.itens[n]; o.tot += x.itens[n]; }); o.kg += n_(x.kg); });
  o.txt = Object.keys(o.itens).map(n => n + ' ' + o.itens[n]).join(' + ');
  return o;
}
/** Texto da coluna PESOS com o açougue junto (tela, PDF e planilha). */
const pesosTxt = x => [s_(x.r.pesos).trim(), x.rend && x.rend.tot ? x.rend.txt + ' (açougue)' : ''].filter(Boolean).join(' + ');
/** Números do dia: por loja, por colaborador e totais (as fórmulas das abas DIA). */
function expTrocarEquipe(E, nova) { const tem = new Set(nova.map(normE)); E.saiu = (E.saiu || []).concat(E.equipe || []).filter((n, i, L) => !tem.has(normE(n)) && L.findIndex(x => normE(x) === normE(n)) === i); E.equipe = nova; }
function calcExp(dia) {
  const E = expM(), sai = (E.saiu || []).filter(n => !E.equipe.some(x => normE(x) === normE(n))), eq = new Set(E.equipe.concat(sai).map(normE)), lojas = E.lojas.slice();
  Object.keys((dia && dia.L) || {}).concat((dia && dia.lojasPed) || [], Object.values((dia && dia.rend) || {}).flatMap(c => Object.keys(c.lojas || {}))).forEach(l => { if (lojas.indexOf(l) < 0) lojas.push(l); });
  lojas.sort((a, b) => Number(a) - Number(b));
  // F-170 (25/12): quem saiu da equipe continua contando no que já foi lançado; só some se não tiver nada no período
  const col = {}; E.equipe.concat(sai).forEach((n, i) => { col[normE(n)] = { nome: n, saiu: i >= E.equipe.length, sep: 0, atac: 0, fifo: 0, pesos: 0, cUni: 0, cPeso: 0, cTot: 0 }; });
  const T = { itens: 0, kg: 0, lojas: 0, atac: 0, fifo: 0, conf: 0, atend: 0, pend: 0, lotes: 0, itPesos: 0 };
  const L = lojas.map(l => { const r = expLinha(dia, l), al = [], lidos = {};
    EXP_LANC.forEach((k, j) => { const x = lidos[k] = lerCelula(r[k]);
      x.erros.forEach(e => al.push(EXP_COLS[j][1].toUpperCase() + ': ' + e));
      x.nomes.filter(n => !eq.has(n)).forEach(n => al.push(EXP_COLS[j][1].toUpperCase() + ': ' + n + ' FORA DA EQUIPE'));
      Object.keys(x.creditos).forEach(n => { if (col[n]) col[n][k] += x.creditos[n]; }); });
    EXP_CONF.forEach((k, j) => lerConf(r[k]).forEach(n => { if (!eq.has(n)) al.push(EXP_COLS[4 + j][1].toUpperCase() + ': ' + n + ' FORA DA EQUIPE'); else col[n][k] += 1; }));
    const rd = rendDia(dia, l);   // cortes do açougue (Rendimento carne) somam em PESOS e no KG
    Object.keys(rd.itens).forEach(n => { if (col[n]) col[n].pesos += rd.itens[n]; else al.push('AÇOUGUE: ' + n + ' FORA DA EQUIPE'); });
    const vazia = EXP_LANC.every(k => !normE(r[k])) && !rd.tot, itens = vazia ? '' : EXP_LANC.reduce((s, k) => s + lidos[k].total, 0) + rd.tot, kg = n_(r.kg) + rd.kg, temP = !!normE(r.pesos) || rd.tot > 0;
    if (temP && !kg) al.push('PESOS SEM KG');
    if (!temP && kg) al.push('KG SEM PESOS (VERIFICAR)');
    if (r.lotes && temP && lidos.pesos.total !== r.lotes) al.push('PESOS: ' + lidos.pesos.total + ' ITEM(NS) x ' + r.lotes + ' LOTE(S) NA MEMÓRIA');
    // Igual à planilha: loja sem SEPARADOR (só peso/FIFO) não é pendência — só fica fora do total de lojas.
    const info = !normE(r.sep) && (!vazia || kg) ? ['Sem separador: não entra no total de lojas'] : [];
    const temU = !!(normE(r.sep) || normE(r.atac) || normE(r.fifo));
    if (temU && !lerConf(r.cUni).length) info.push('Falta CONF. UNIDADES (confere separador, atacado e FIFO)');
    if (temP && !lerConf(r.cPeso).length) info.push('Falta CONF. PESO (confere a coluna Pesos)');
    if (!vazia && !lerConf(r.cTot).length) info.push('Aguardando CONF. TOTAL (preenchido depois da conferência de saída)');
    if (itens !== '') T.itens += itens; T.kg += kg; T.lotes += r.lotes || 0; T.itPesos += lidos.pesos.total + rd.tot;
    if (normE(r.sep)) T.lojas++; if (normE(r.atac)) T.atac++; T.fifo += lidos.fifo.total; if (lerConf(r.cTot).length) T.conf++; if (!vazia) T.atend++;
    const alertas = [...new Set(al)]; if (alertas.length) T.pend++;
    return { loja: l, r, itens, kg, alertas, info, rend: rd }; });
  const C = Object.values(col).map(c => Object.assign(c, { totConf: c.cUni + c.cPeso + c.cTot, itens: c.sep + c.atac + c.fifo + c.pesos })).filter(c => !c.saiu || c.itens || c.totConf);
  return { L, C, T };
}
function datasExp() { return Object.keys(expM().dias).filter(d => { const x = expM().dias[d]; return x && (Object.keys(x.L).some(l => Object.values(x.L[l]).some(v => !vaz(v))) || Object.keys(x.rend || {}).length); }).sort(); }
const isoHoje = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dataLonga = iso => { const d = new Date(iso + 'T12:00:00'); return EXP_DSEM[d.getDay()] + ', ' + br(iso); };
/** Semana sem atravessar o mês: começa na segunda ou no dia 1 (o que vier depois) e termina no domingo ou no último dia do mês.
    Assim o dia 30/11 nunca entra numa semana de dezembro (e vice-versa). */
function semanaMes(iso) { const s = semanaDe(iso), m1 = iso.slice(0, 7) + '-01'; return s > m1 ? s : m1; }
function fimSemanaMes(ini) { const dom = isoD(new Date(new Date(semanaDe(ini) + 'T12:00:00').getTime() + 6 * 864e5)), ds = diasDoMes(ini.slice(0, 7)), ult = ds[ds.length - 1]; return dom < ult ? dom : ult; }
function semanaDe(iso) { const d = new Date(iso + 'T12:00:00'), seg = new Date(d); seg.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return seg.toISOString().slice(0, 10); }

/* ---------- puxar do dia do app / importar memória ---------- */
/** KG e lotes de cada loja a partir da Memória de cálculo do app; separadores da tela Separação. */
function expDoApp() {
  const D = pesoPreenchido(), out = {};
  D.lojas.forEach(g => { const L = g.itens.filter(i => calcVals(i).liq > 0);   // líquido negativo é erro de digitação: não soma na Expedição
    out[g.loja] = { kg: L.reduce((a, i) => a + calcVals(i).liq, 0), lotes: L.length, arq: 'Memória do app ' + turnoBR(), linhas: g.itens.map((i, k) => 'Lote ' + (k + 1) + ': ' + i.prod + ' — ' + f3(calcVals(i).liq) + ' kg' + (calcVals(i).liq > 0 ? '' : ' (NEGATIVO, não somado)')) }; });
  let sepD = []; try { sepD = dadosSeparacao(); } catch (e) { sepD = []; }
  sepD.forEach(g => { if (g.extra) return; const o = out[g.loja] = out[g.loja] || {}; o.nU = g.U.length + (g.F || []).length; o.nA = g.A.length; o.nP = g.nP; o.colab = g.colab;
    // textos das células, pela regra da planilha (vírgula = juntos; + = grupos diferentes)
    if (typeof textoSep === 'function') { o.sepTxt = normLanc(textoSep(g.loja, g.U.concat(g.F || []), 'u')); o.atacTxt = normLanc(textoSep(g.loja, g.A, 'u')); o.pesosTxt = normLanc(textoSep(g.loja, g.P, 'p')); }
    o.cUniTxt = nomesSep((S.confU || {})[g.loja]).join(', '); o.cTotTxt = nomesSep((S.confT || {})[g.loja]).join(', '); });
  return out;
}
/* ---------- ligação automática: Separação/Pesagem do turno → Expedição do mesmo dia ---------- */
/** Atualiza Separador, Atacado, Pesos e KG do dia do turno. Só troca célula vazia ou que ainda tem o valor automático
    (o que foi digitado à mão na Expedição fica). Guarda o último valor automático em dia.auto[loja]. */
function syncExpTurno() {
  if (!S || !S.recs || (!S.recs.length && !(S.fora || []).length) || !S.turno) return 0;
  let P; try { P = expDoApp(); } catch (e) { console.warn('Ligação Expedição:', e); return 0; }
  const d = S.turno, dia = expDia(d, true), A = dia.auto = dia.auto || {}, lojas = new Set(Object.keys(P).concat(Object.keys(A)));
  let n = typeof ptsIniciar === 'function' && ptsIniciar() ? 1 : 0;   // a pontuação por item começa neste turno (31/12)
  const fech = S.diaLiberado !== d && typeof diaFechado === 'function' && diaFechado(d);   // F-281: num dia fechado, pedido que chega depois só preenche o que estava vazio
  guardarDiaAntes(d);
  lojas.forEach(l => { const p = P[l] || {}, a = A[l] = A[l] || {}, r = dia.L[l] = dia.L[l] || {};
    const novo = { sep: p.sepTxt || '', atac: p.atacTxt || '', pesos: p.pesosTxt || '', cUni: p.cUniTxt || '', cTot: p.cTotTxt || '', kg: p.kg ? Math.round(p.kg * 1000) / 1000 : '' };
    ['sep', 'atac', 'pesos', 'cUni', 'cTot'].forEach(k => { const atual = normE(r[k] || ''); if (!atual || (!fech && atual === normE(a[k] || ''))) { if (normE(novo[k]) !== atual) { if (novo[k]) r[k] = novo[k]; else delete r[k]; n++; } a[k] = novo[k]; } });
    if (!a.apagado && (vaz(r.kg) || (!fech && r.kg === a.kg))) { if (r.kg !== novo.kg) { if (novo.kg !== '') { r.kg = novo.kg; r.lotes = p.lotes || 0; r.arqs = [p.arq]; r.nota = p.arq + '\n' + (p.linhas || []).join('\n'); } else { delete r.kg; delete r.lotes; delete r.arqs; delete r.nota; } n++; } a.kg = novo.kg; }
    syncConfPeso(r, d);
    if (!Object.keys(r).length) delete dia.L[l]; if (!Object.values(a).some(v => v !== '' && v !== undefined)) delete A[l]; });
  if (!Object.keys(A).length) delete dia.auto;
  // pallets por loja (amarração), quem desceu e pesos autorizados — base dos pontos
  try { let pt = ptsTurno(); if (fech) pt = somarSemTrocar(dia.pts, pt); if (JSON.stringify(dia.pts || null) !== JSON.stringify(pt)) { if (pt) dia.pts = pt; else delete dia.pts; n++; } } catch (e) { console.warn('Pontos do dia:', e); }
  // memória de cálculo do dia guardada (não some no Novo dia)
  try { if (guardarMemoriaDia()) n++; } catch (e) { console.warn('Memória do dia:', e); }
  // tara dos pallets de peso por loja (conferente / média / pesei) para os relatórios
  // lojas do pedido de hoje que não estão na lista da Expedição entram no dia, na ordem dos números
  const novas = [...new Set(S.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest))].filter(l => expM().lojas.indexOf(l) < 0).sort((a, b) => Number(a) - Number(b));
  if (fech) (dia.lojasPed || []).forEach(l => { if (novas.indexOf(l) < 0) novas.push(l); });
  if (JSON.stringify(dia.lojasPed || []) !== JSON.stringify(novas)) { if (novas.length) dia.lojasPed = novas; else delete dia.lojasPed; n++; }
  // o que foi pedido e não foi (Não separar, não separou, atacado desmarcado/tirado), com quem decidiu
  const ns = naoSeparadosTurno();
  if (!(fech && dia.naoSep) && JSON.stringify(dia.naoSep || []) !== JSON.stringify(ns)) { if (ns.length) dia.naoSep = ns; else delete dia.naoSep; n++; }
  const rt = resumoTaraTurno();
  if (!(fech && dia.tara)) if (Object.keys(rt).length) { if (JSON.stringify(dia.tara || {}) !== JSON.stringify(rt)) { dia.tara = rt; n++; } } else if (dia.tara) { delete dia.tara; n++; }
  return n;
}
const DIA_AUTO = ['auto', 'pts', 'lojasPed', 'naoSep', 'tara'], CEL_AUTO = ['sep', 'atac', 'pesos', 'cUni', 'cTot'], KG_AUTO = ['kg', 'lotes', 'arqs', 'nota'];
/** O turno caiu num dia já fechado: guarda como o dia estava, para ele voltar a ser igual se a data for corrigida (F-379, 26/12). */
function guardarDiaAntes(d) {
  if ((S.diaAntes || {})[d] || typeof diaFechado !== 'function' || !diaFechado(d) || S.reaberto === d) return;   // vale a primeira foto: a segunda já traria o que este turno pôs (Ctrl+Z e corrigir de novo)
  const dia = expDia(d) || {}, o = { L: dia.L || {}, mem: (M.memHist || {})[d] || null }; DIA_AUTO.forEach(k => { if (dia[k] !== undefined) o[k] = dia[k]; }); if (o.auto && !Object.keys(o.auto).length) delete o.auto;
  S.diaAntes = Object.assign({}, S.diaAntes, { [d]: JSON.parse(JSON.stringify(o)) });
}
/** A data do turno foi corrigida: tira do dia antigo tudo o que o app preencheu sozinho (o lançado à mão vai em levarDoTurno).
    Num dia fechado sai só o que este turno pôs: o que estava lá no fechamento volta a ser o que era. */
function limparAutoDia(d) {
  if (!S.recs.length && !(S.fora || []).length) return;
  const dia = expDia(d);
  if (diaFechado(d) && S.reaberto !== d) {
    const X = (S.diaAntes || {})[d]; if (!X || !dia) return;
    const volta = (o, de, k) => { if (de[k] === undefined) delete o[k]; else o[k] = JSON.parse(JSON.stringify(de[k])); };
    // F-397: com a senha do administrador o app também tira do dia as lojas que este turno não tem; elas voltam junto
    [...new Set(Object.keys(dia.auto || {}).concat(Object.keys(X.auto || {})))].forEach(l => { const a = (dia.auto || {})[l] || {}, r = dia.L[l] = dia.L[l] || {}, x = X.L[l] || {};
      CEL_AUTO.forEach(k => { if (normE(r[k] || '') === normE(a[k] || '')) volta(r, x, k); });
      if (vaz(r.kg) ? !a.apagado : r.kg === a.kg) KG_AUTO.forEach(k => volta(r, x, k));
      syncConfPeso(r, d); if (!r.cPeso) volta(r, x, 'cPeso'); if (!Object.keys(r).length) delete dia.L[l]; });
    DIA_AUTO.forEach(k => volta(dia, X, k)); if (X.mem) { M.memHist = M.memHist || {}; M.memHist[d] = JSON.parse(JSON.stringify(X.mem)); } else if (M.memHist) delete M.memHist[d];
    return;
  }
  if (M.memHist) delete M.memHist[d]; if (!dia) return;
  Object.keys(dia.auto || {}).forEach(l => { const a = dia.auto[l], r = dia.L[l]; if (!r) return;
    CEL_AUTO.forEach(k => { if (r[k] && normE(r[k]) === normE(a[k] || '')) delete r[k]; });
    if (!vaz(r.kg) && r.kg === a.kg) KG_AUTO.forEach(k => { delete r[k]; });
    syncConfPeso(r, d); if (!r.cPeso) delete r.cPeso; if (!Object.keys(r).length) delete dia.L[l]; });
  DIA_AUTO.forEach(k => { delete dia[k]; });
}
/* ---------- corrigir a data do Turno leva junto o que a equipe lançou no dia errado (pedido do dono, 26/12: F-387, F-410, F-426) ----------
   O que o app preenche sozinho já ia (limparAutoDia + ligação automática). Aqui vai o resto: o digitado à mão na Expedição, os cortes do
   Rendimento e a Contagem de paletes. S.diaTinha guarda como o dia novo estava antes de o turno entrar nele: se a data for corrigida de
   novo, aquilo fica no lugar e só o que é deste turno anda. */
const contTem = c => !!c && (Object.values(c.lojas || {}).some(o => !vaz(o.pal) || o.quem || o.conf) || contViagemTem(c) || contFechTem(c));
const contViagemTem = c => (c.viagens || []).some(v => v.some(x => x.cam || x.lojas)), fechTem = f => !!f && !!(f.nome || n_(f.reb) + n_(f.cont) + n_(f.pux) > 0), contFechTem = c => (c.fech || []).some(fechTem);
const copia = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x)), mesmo = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b), camTem = x => !!x && !!(x.cam || x.lojas), camEm = (c, k, j) => (((c || {}).viagens || [])[k] || [])[j];
const VAZIO_CAM = () => ({ cam: '', lojas: '' }), semFimVazio = (L, min) => { while (L.length > (min || 0) && !fechTem(L[L.length - 1])) L.pop(); return L; };
/** Cada lançamento de um retrato do dia no seu lugar: { 'P|loja': paletes, 'V|viagem|caminhão': …, 'L|loja|coluna': …, 'K|loja': kg, 'C': conferente }. */
function lugaresDe(X) {
  const o = {}, c = (X || {}).cont || {}; Object.keys((X || {}).L || {}).forEach(l => { const r = X.L[l]; Object.keys(r).forEach(k => { if (KG_AUTO.indexOf(k) < 0 && !vaz(r[k])) o['L|' + l + '|' + k] = r[k]; }); if (!vaz(r.kg)) o['K|' + l] = r.kg; });
  Object.keys(c.lojas || {}).forEach(l => { o['P|' + l] = c.lojas[l]; }); (c.viagens || []).forEach((v, k) => v.forEach((x, j) => { if (camTem(x)) o['V|' + k + '|' + j] = x; }));
  if (c.confCracha) o.C = c.confCracha; return o;
}
/** O que há no lugar q do retrato F, inteiro. Loja, caminhão e linha do Frigorífico têm mais de um campo. */
const lugarCru = (q, F) => q[0] === 'F' ? fechDe(((F || {}).cont || {}).fech, q.slice(2)) : lugaresDe(F)[q], camposDe = q => ({ P: ['pal', 'quem', 'conf'], V: ['cam', 'lojas'], F: FECH_C })[q[0]];
/** a = o que está no lugar, t = o que o outro turno tinha ali. falta: algum campo dele foi apagado. soApagou: além disso, o que sobrou é dele, e não um lançamento deste turno (F-473, 27/12). */
const zerou = (a, t, k) => ['pal', 'reb', 'cont', 'pux'].indexOf(k) >= 0 && !vaz((a || {})[k]) && n_(a[k]) === 0 && n_((t || {})[k]) > 0;   // 0 no lugar do número do outro vale como apagar, como no KG da Expedição (F-479, 27/12)
const falta = (q, a, t) => { const C = camposDe(q); return !!t && (C ? (q[0] !== 'F' || fechTem(t)) && C.some(k => !vaz(t[k]) && (vaz((a || {})[k]) || zerou(a, t, k))) : vaz(a)); };
const soApagou = (q, a, t) => falta(q, a, t) && (camposDe(q) || []).every(k => vaz((a || {})[k]) || zerou(a, t, k) || normE(a[k]) === normE(t[k]));
/* Linhas do Frigorífico (F-461, 26/12): cada linha tem uma marca própria (id), que anda com ela. A posição e o texto não servem para saber de quem ela é:
   o ✕ muda a posição das outras e dois turnos podem ter linhas iguais. Cada lançamento do turno também tem a sua (t), a mesma em qualquer dia: S.diaTinha[d].tf
   diz em que linha do dia ele está quando a linha é de outro turno (trocada por cima, ou igual nos dois). */
const FECH_C = ['nome', 'reb', 'cont', 'pux'], fechId = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), fechNova = () => ({ id: fechId(), nome: '', reb: '', cont: '', pux: '' });
const fechTxt = f => fechTem(f) ? [normE(f.nome), n_(f.reb), n_(f.cont), n_(f.pux)].join('|') : '', fechDe = (L, id) => id ? (L || []).find(f => f && f.id === id) : undefined, fechPoe = (f, x) => { FECH_C.forEach(c => { f[c] = vaz(x[c]) ? '' : x[c]; }); return f; };
const fechMarcar = d => (((M.contagem || {})[d] || {}).fech || []).forEach((f, k, L) => { if (f && !f.id) L[k] = Object.assign({ id: fechId() }, f); }), fechMarcarTudo = () => Object.keys((M || {}).contagem || {}).forEach(fechMarcar);   // linhas de antes desta versão (F-469)
/** Linha do dia (P) onde o lançamento x deste turno estava antes, por cima da de outro (B = S.diaSobra do dia). Só se ninguém mexeu nela depois.
    Se as duas eram iguais e a deste turno mudou em outro dia, a do outro fica como está e a deste entra embaixo. */
function fechLugar(x, P, B) {
  const m = ((((B || {}).X || {}).cont || {}).fech || []).find(z => z.t === x.t), e = m && fechDe((((B || {}).base || {}).cont || {}).fech, m.id), f = e && fechDe(P, m.id); return f && fechTxt(f) === fechTxt(e) && (fechTxt(m) !== fechTxt(e) || fechTxt(x) === fechTxt(e)) ? f : null;
}
/** Leva as linhas L do turno do dia "a" para o dia "b". ja = as do dia novo que são de outro turno. Linha igual à do outro fica uma só, dos dois; a mesma pessoa com
    número diferente fica no dia antigo, como nas lojas; o resto entra embaixo. Linha que já esteve neste dia volta para onde estava, sem comparar com as que já estavam junto dela:
    o Ctrl+Z da data tem de deixar tudo como era (F-467). Devolve quantas ficaram e escreve as marcas em R. */
function levarFech(a, b, L, tc, ja, B, R) {
  const P = b.fech = b.fech || [], de = P.slice(), usada = {}, entra = [], antes = ((((B || {}).X || {}).cont || {}).fech) || [], base = (((B || {}).base || {}).cont || {}).fech, onde = new Map(); let ficou = 0;
  const sai = x => { const k = (a.fech || []).findIndex(f => f.id === x.id), e = fechDe(tc.fech, x.id); if (k >= 0) { if (e) fechPoe(a.fech[k], e); else a.fech.splice(k, 1); } R.foi['F|' + x.id] = 1; };
  const fica = (x, f) => { usada[f.id] = 1; onde.set(x, f); const o = fechDe(ja, f.id); if (fechTxt(f) !== fechTxt(x)) fechPoe(f, x); else if (o) R.I['F|' + f.id] = 1; if (o) R.tf[f.id] = x.t; else R.J.push({ id: f.id, t: x.t }); sai(x); };
  // já conviviam: a linha era só deste turno aqui, e a outra já estava neste dia. Não junta nem recusa (o Ctrl+Z devolve as duas)
  const livre = (x, z) => { if (usada[z.id] || !fechTem(z)) return false; const m = antes.find(o => o.t === x.t); return !(m && normE(m.nome) === normE(x.nome) && !fechDe(base, m.id) && (fechDe(base, z.id) || antes.some(o => o.id === z.id))); };
  L.forEach(x => { const f = fechLugar(x, de, B); if (f && !usada[f.id]) fica(x, f); });
  L.forEach(x => { if (onde.has(x)) return; const f = de.find(z => livre(x, z) && fechTxt(z) === fechTxt(x)); if (f) fica(x, f); });
  L.forEach(x => { if (onde.has(x)) return; const n = normE(x.nome), m = antes.find(z => z.t === x.t); if (n && de.some(z => livre(x, z) && normE(z.nome) === n)) { ficou++; return; }
    entra.push({ f: fechPoe({ id: fechDe(P, x.t) ? fechId() : x.t }, x), k: m ? m.k : 1e9 }); sai(x); });
  entra.sort((p, q) => p.k - q.k).forEach(o => P.splice(Math.min(o.k, P.length), 0, o.f));   // na mesma altura de antes
  if (!semFimVazio(a.fech || [], (tc.fech || []).length).length) delete a.fech; if (!P.length) delete b.fech; return ficou;
}
const diaFoto = d => { const x = expDia(d) || {}; return JSON.parse(JSON.stringify({ L: x.L || {}, rend: x.rend || {}, cont: (M.contagem || {})[d] || null })); };
/** O que o dia d já tem lançado, em palavras. Num dia aberto, o que o app preencheu sozinho não conta. */
function diaTemTxt(d) {
  const F = diaFoto(d), A = (expDia(d) || {}).auto || {}; if (!diaFechado(d)) Object.keys(F.L).forEach(l => { const r = F.L[l], a = A[l] || {}; CEL_AUTO.concat('kg').forEach(k => { if (normE(r[k]) === normE(a[k])) delete r[k]; }); if (vaz(r.kg)) KG_AUTO.forEach(k => { delete r[k]; }); if (normE(r.cPeso) === normE(expM().confAuto)) delete r.cPeso; });
  return doTurnoTxt(F);
}
/** O que este turno lançou à mão no dia d. null = nada (ou o dia não é dele). */
function doTurnoNoDia(d) {
  const T = (S.diaTinha || {})[d]; if (!T && diaFechado(d) && !(S.reaberto === d && cpDoTurno(br(d), linhasControleDia()))) return null;   // dia fechado de outro turno: não se mexe
  const dia = expDia(d) || { L: {} }, A = dia.auto || {}, t = T || { L: {}, rend: {}, cont: null }, out = { L: {}, apagado: [], rend: {}, cont: { lojas: {} } }, igual = (a, b) => JSON.stringify(a || null) === JSON.stringify(b || null), conf = normE(expM().confAuto), I = t.igual || {};   // I: o turno também tinha aqui o mesmo que o dia já tinha (F-454)
  Object.keys(dia.L).forEach(l => { const r = dia.L[l], a = A[l] || {}, x = t.L[l] || {}, o = {};
    Object.keys(r).forEach(k => { if (KG_AUTO.indexOf(k) >= 0 || vaz(r[k]) || (igual(r[k], x[k]) && !I['L|' + l + '|' + k])) return; if (CEL_AUTO.indexOf(k) >= 0 && normE(r[k]) === normE(a[k] || '')) return; if (k === 'cPeso' && conf && normE(r.cPeso) === conf) return; o[k] = r[k]; });
    if (!vaz(r.kg) && r.kg !== a.kg && (r.kg !== x.kg || I['K|' + l])) KG_AUTO.forEach(k => { if (r[k] !== undefined) o[k] = r[k]; });
    if (Object.keys(o).length) out.L[l] = o; });
  Object.keys(A).forEach(l => { if (A[l].apagado && vaz((dia.L[l] || {}).kg)) out.apagado.push(l); });
  Object.keys(dia.rend || {}).forEach(id => { if (!(t.rend || {})[id]) out.rend[id] = dia.rend[id]; });
  const c = (M.contagem || {})[d], tc = t.cont || {};
  if (contTem(c) || (c && c.confCracha)) { Object.keys(c.lojas || {}).forEach(l => { const o = c.lojas[l]; const e = (tc.lojas || {})[l]; if ((!vaz(o.pal) || o.quem || o.conf) && ((!igual(o, e) && !soApagou('P|' + l, o, e)) || I['P|' + l])) out.cont.lojas[l] = o; });
    // caminhão a caminhão e linha a linha: o que já estava no dia é de outro turno e não vai junto (F-455, 26/12)
    const V = (c.viagens || []).map((v, k) => v.map((z, j) => { const e = camEm(tc, k, j); return camTem(z) && ((!igual(z, e) && !soApagou('V|' + k + '|' + j, z, e)) || I['V|' + k + '|' + j]) ? z : VAZIO_CAM(); })); if (contViagemTem({ viagens: V })) out.cont.viagens = V;
    const F = []; (c.fech || []).forEach((f, k) => { const e = fechDe(tc.fech, f.id); if (fechTem(f) && (!e || (fechTxt(e) !== fechTxt(f) && !soApagou('F|' + f.id, f, e)) || I['F|' + f.id])) F.push(Object.assign({}, f, { k, t: (t.tf || {})[f.id] || (e || !f.id ? fechId() : f.id) })); }); if (F.length) out.cont.fech = F;
    if (c.confCracha && (c.confCracha !== tc.confCracha || I.C)) out.cont.confCracha = c.confCracha; }
  return doTurnoTxt(out) || out.apagado.length ? out : null;
}
/** "8 paletes contados, 1 peça do Rendimento, Expedição digitada em 2 lojas" */
function doTurnoTxt(X) {
  if (!X) return ''; const q = (n, um, mais) => n + ' ' + (n === 1 ? um : mais), c = X.cont || {}, out = [], lc = Object.values(c.lojas || {}), pal = lc.reduce((a, o) => a + n_(o.pal), 0), le = Object.values(X.L || {}).filter(r => Object.values(r).some(v => !vaz(v))).length, re = Object.keys(X.rend || {}).length;
  if (lc.length) out.push(pal ? q(pal, 'palete contado', 'paletes contados') : 'nomes da Contagem'); if (contViagemTem(c)) out.push('viagens da Contagem'); if (contFechTem(c)) out.push('Frigorífico e transferência da Contagem');
  if (c.confCracha && !out.length) out.push('“Conferido por” do crachá'); if (re) out.push(q(re, 'peça do Rendimento', 'peças do Rendimento')); if (le) out.push('Expedição digitada em ' + q(le, 'loja', 'lojas'));
  return out.join(', ');
}
/** Põe no dia v o que doTurnoNoDia(era) achou. Onde o dia novo já tem valor, fica o dele e o outro continua no dia antigo. Devolve quantos ficaram. */
function levarDoTurno(era, v, X, tinha, volta, R) {
  let ficou = 0; const de = expDia(era) || { L: {} }, t = tinha || { L: {}, rend: {}, cont: null };
  const lojas = Object.keys(X.L); if (lojas.length || X.apagado.length || Object.keys(X.rend).length) expDia(v, true); const para = expDia(v);
  lojas.forEach(l => { const o = X.L[l], r = de.L[l] || {}, x = t.L[l] || {}, p = para.L[l] = para.L[l] || {}; let kg = false;
    const sai = k => { if (x[k] === undefined) delete r[k]; else r[k] = JSON.parse(JSON.stringify(x[k])); };
    Object.keys(o).forEach(k => { if (KG_AUTO.indexOf(k) >= 0) { kg = true; return; } if (!vaz(p[k])) { if (normE(p[k]) !== normE(o[k])) ficou++; else sai(k); return; } p[k] = o[k]; sai(k); });
    if (kg) { if (!vaz(p.kg)) { if (p.kg !== o.kg) ficou++; else KG_AUTO.forEach(sai); } else KG_AUTO.forEach(k => { if (o[k] !== undefined) p[k] = o[k]; else delete p[k]; sai(k); }); }
    [[r, era], [p, v]].forEach(([y, dy]) => { syncConfPeso(y, dy); if (!y.cPeso) delete y.cPeso; }); if (!Object.keys(r).length) delete de.L[l]; if (!Object.keys(p).length) delete para.L[l]; });
  X.apagado.forEach(l => { if (!vaz((para.L[l] || {}).kg)) return; para.auto = para.auto || {}; para.auto[l] = Object.assign({}, para.auto[l], { apagado: true }); });   // o KG apagado à mão continua apagado
  Object.keys(X.rend).forEach(id => { para.rend = para.rend || {}; para.rend[id] = X.rend[id]; delete de.rend[id]; });
  if (de.rend && !Object.keys(de.rend).length) delete de.rend;
  if (M.rend) [M.rend.atual].concat(M.rend.hist || []).forEach((h, k) => { if (h && ((h.lancado === era && X.rend[h.id]) || (!k && !h.lancado && h.data === era))) { if (h.lancado) h.lancado = v; h.data = v; } });
  const c = X.cont, cl = Object.keys(c.lojas);
  if (cl.length || c.viagens || c.fech || c.confCracha) { const a = contDia(era, true), b = contDia(v, true), tc = t.cont || {};
    cl.forEach(l => { const o = b.lojas[l], tem = o && (!vaz(o.pal) || o.quem || o.conf); if (tem && JSON.stringify(o) !== JSON.stringify(c.lojas[l])) { ficou++; return; } b.lojas[l] = c.lojas[l]; if ((tc.lojas || {})[l]) a.lojas[l] = JSON.parse(JSON.stringify(tc.lojas[l])); else delete a.lojas[l]; });
    (c.viagens || []).forEach((w, k) => w.forEach((x, j) => { if (!camTem(x)) return; while (b.viagens.length <= k) b.viagens.push([]); while (b.viagens[k].length <= j) b.viagens[k].push(VAZIO_CAM());
      if (camTem(b.viagens[k][j]) && !mesmo(b.viagens[k][j], x)) { ficou++; return; } b.viagens[k][j] = copia(x); if (camEm(a, k, j)) a.viagens[k][j] = copia(camEm(tc, k, j)) || VAZIO_CAM(); }));
    if (c.fech) ficou += levarFech(a, b, c.fech, tc, ((S.diaTinha[v] || {}).cont || {}).fech, volta, R);
    if (c.confCracha) { if (b.confCracha && b.confCracha !== c.confCracha) ficou++; else { b.confCracha = c.confCracha; if (tc.confCracha) a.confCracha = tc.confCracha; else delete a.confCracha; } }   // o nome que não coube fica no dia antigo (F-462)
    if (!contTem(a) && !a.confCracha) delete M.contagem[era]; }
  if (expData === era) expData = v; if (typeof contData !== 'undefined' && contData === era) { contData = v; contTurno = v; }
  return ficou;
}
/** A pessoa mexeu num lugar do dia do turno (F-463, 26/12). Só interessa se o dia já tinha coisa de outro turno quando este entrou nele. */
function mexiNoDia(d, q) { trocaGuardar('mex', d); const T = d === S.turno && (S.diaTinha || {})[d]; if (T) (T.mexeu = T.mexeu || {})[q] = 1; }
/** Nome do lugar q, com o que ele tem no retrato F, para os avisos. a = o que tinha sobrado nele. */
function lugarNome(q, F, a) {
  const [p, x, y] = q.split('|'), v = lugaresDe(F)[q]; if (p === 'F') { const f = fechDe((F.cont || {}).fech, x) || {}; return 'linha do Frigorífico' + (f.nome ? ' de ' + f.nome : ''); }
  return p === 'P' ? 'loja ' + x + (vaz((v || {}).pal) ? ' na Contagem' : a && !vaz(a.pal) && !zerou(a, v, 'pal') ? ' (o nome)' : ' (' + v.pal + ' paletes)') : p === 'V' ? 'caminhão ' + (Number(y) + 1) + ' da ' + (Number(x) + 1) + 'ª viagem' : p === 'K' ? 'KG da loja ' + x : p === 'C' ? '“Conferido por” do crachá' : 'loja ' + x + ' na Expedição';
}
/** O que este turno digitou no dia d e acabou igual ao que outro turno já tinha ali: não dá para saber de quem é, então fica, e o aviso conta. */
function iguaisQueFicam(d) {
  const T = (S.diaTinha || {})[d], I = (T || {}).igual || {}; if (!T || !T.mexeu) return ''; const F = diaFoto(d);
  return [...new Set(Object.keys(T.mexeu).filter(q => !I[q] && lugarAgora(d, q, F) !== undefined && mesmo(lugarAgora(d, q, F), lugarAgora(d, q, T))).map(q => lugarNome(q, F)))].join(', ');
}
/** Deixa o lugar q do dia d como o retrato T tinha (tira = esvazia o lugar). */
function porLugar(d, q, T, tira) {
  const [p, x, y] = q.split('|'), tc = (T || {}).cont || {}, poe = (o, k, v) => { if (tira || v === undefined) delete o[k]; else o[k] = copia(v); };
  if (p === 'L' || p === 'K') { const dia = expDia(d, true), r = dia.L[x] = dia.L[x] || {}, de = ((T || {}).L || {})[x] || {}; (p === 'K' ? KG_AUTO : [y]).forEach(k => poe(r, k, de[k])); syncConfPeso(r, d); if (!r.cPeso) delete r.cPeso; if (!Object.keys(r).length) delete dia.L[x]; return; }
  const c = contDia(d, true); if (p === 'P') poe(c.lojas, x, (tc.lojas || {})[x]); else if (p === 'C') poe(c, 'confCracha', tc.confCracha);
  else if (p === 'V') { while (c.viagens.length <= x) c.viagens.push([]); while (c.viagens[x].length <= y) c.viagens[x].push(VAZIO_CAM()); c.viagens[x][y] = (!tira && copia(camEm(tc, x, y))) || VAZIO_CAM(); }
  else if (p === 'F') { const L = c.fech = c.fech || [], k = L.findIndex(f => f.id === x), e = fechDe(tc.fech, x); if (tira) { if (k >= 0) L.splice(k, 1); } else if (k >= 0) fechPoe(L[k], e); else L.splice(Math.min(tc.fech.indexOf(e), L.length), 0, fechPoe({ id: x }, e)); if (!L.length) delete c.fech; }
}
/** Deixa no lugar q do dia d o que tinha sobrado nele (a). */
function poeCru(d, q, a) { const c = contDia(d, true), [p, x, y] = q.split('|'); if (p === 'P') c.lojas[x] = copia(a); else if (p === 'V') c.viagens[x][y] = copia(a); else fechPoe(fechDe(c.fech, x), a); }
/** O que há no lugar q do dia d, ou no retrato T. */
function lugarAgora(d, q, T) { const F = T || diaFoto(d); if (q[0] !== 'F') return lugaresDe(F)[q]; const f = fechDe((F.cont || {}).fech, q.slice(2)); return fechTem(f) ? fechTxt(f) : undefined; }
/** O turno saiu do dia d: o que era de outro turno e foi apagado ali enquanto a data estava errada volta (F-466, 26/12), inteiro ou só o campo apagado (F-473).
    olha = só diz quais são (Deixar no dia antigo: continua apagado). Devolve { lugar: o que ficou nele }, para o Ctrl+Z da data. */
function devolverApagado(d, T, olha) {
  const F = diaFoto(d), out = {}, I = (T || {}).igual || {}, n = q => q[0] === 'F' ? T.cont.fech.findIndex(f => f.id === q.slice(2)) : -1;
  Object.keys((T || {}).mexeu || {}).forEach(q => { const a = lugarCru(q, F); if (soApagou(q, a, lugarCru(q, T)) && !(olha && I[q] && a)) out[q] = a || null; });
  if (!olha) Object.keys(out).sort((p, q) => n(p) - n(q)).forEach(q => porLugar(d, q, T)); return out;
}
/** Muda o turno de dia (data digitada na Triagem ou Ctrl+Z dela). mudar() troca S.turno e o que vem com ele. levar = false: o lançado à mão fica no dia antigo. */
function mudarTurnoDeDia(era, v, levar, mudar) {
  fechMarcar(era); fechMarcar(v); const R = { I: {}, tf: {}, foi: {}, J: [] }, iguais = levar === true ? iguaisQueFicam(era) : '', X = doTurnoNoDia(era), tinha = (S.diaTinha || {})[era], B = Object.assign({}, S.diaSobra), desf = levar === 'desfazer', volta = B[v];
  let G = null; if (desf) try { G = JSON.parse(S.diaApagou || 'null'); } catch (e) {} if (G && G.d !== v) G = null;   // lido antes de mudar(): o Ctrl+Z devolve S.diaApagou para o passo de trás
  const L = desf ? semDeixado(X, era) : X; limparAutoDia(era); mudar();   // Ctrl+Z: o que já estava deixado neste dia antes da troca continua nele (F-448, 26/12)
  if (diaFechado(v)) guardarDiaAntes(v);
  // Ctrl+Z: o que ele tinha apagado aqui continua apagado, e o retrato do dia continua sabendo que aquilo é de outro turno (F-466)
  if (G && G.fica) Object.keys(G.ap).forEach(q => { const a = lugarCru(q, diaFoto(v)), p = G.ap[q]; if (q[0] === 'F' ? fechTxt(a) === fechTxt(p) : mesmo(a, p)) porLugar(v, q, G.T); });
  const D = Object.assign({}, S.diaTinha); delete D[era]; D[v] = fotoSemSobra(v, B[v]); S.diaTinha = D;
  if (!desf) { const f = sobraViva(v, B[v]); S.diaDeixado = f ? JSON.stringify({ dia: v, X: f }) : ''; }   // no Ctrl+Z ele volta com os outros campos do passo
  // o que é deste turno e pode ficar no dia antigo (Deixar, ou o dia novo já tinha valor): se a data voltar, continua sendo dele (F-445, 26/12)
  delete B[v]; const resto = Object.keys(B).filter(d => d !== era).sort().map(d => ({ d, txt: doTurnoTxt(sobraViva(d, B[d])) })).filter(o => o.txt).map(o => br(o.d) + ': ' + o.txt).join('; em ');
  if (X) B[era] = copia({ X, base: tinha || null }); else delete B[era]; S.diaSobra = B;
  if (G) { D[v].mexeu = G.T.mexeu; Object.keys(G.ap).forEach(q => { if (!mesmo(lugarAgora(v, q), lugarAgora(v, q, G.T))) return; if (G.ap[q]) poeCru(v, q, G.ap[q]); else porLugar(v, q, null, true); }); }
  const meus = lugaresDe(L && levar ? copia(L) : null), sobra = sobraViva(v, volta), deixei = lugaresDe(sobra), ja = lugaresDe(D[v]);
  (((sobra || {}).cont || {}).fech || []).forEach(x => { const o = fechDe((D[v].cont || {}).fech, x.id); R.tf[x.id] = x.t; if (o && fechTxt(o) === fechTxt(x)) R.I['F|' + x.id] = 1; });
  if (L && levar) abrirLugar(v, volta, L);
  const F0 = diaFoto(era), out = L && levar ? { txt: doTurnoTxt(L), ficou: levarDoTurno(era, v, L, tinha, volta, R) } : null, ap = devolverApagado(era, tinha, !levar);
  const vq = levar ? Object.keys((tinha || {}).mexeu || {}).filter(q => falta(q, lugarCru(q, F0), lugarCru(q, tinha)) && mesmo(lugarAgora(era, q), lugarAgora(era, q, tinha))) : [], voltou = [...new Set(vq.map(q => lugarNome(q, tinha, lugarCru(q, F0))))].join(', '); if (!desf) S.diaApagou = (tinha || {}).mexeu ? JSON.stringify({ d: era, T: tinha, ap, fica: !levar }) : '';
  // F-454: o mesmo valor nos dois dias. O dia mostra um só, mas ele é dos dois turnos: guarda isso, para o deste ir junto quando a data mudar de novo
  const agora = lugaresDe(diaFoto(v)), base = lugaresDe(tinha), I = R.I, foi = R.foi; Object.keys(meus).forEach(q => { if (!mesmo(agora[q], meus[q])) return; if (mesmo(ja[q], meus[q])) I[q] = 1; if (mesmo(base[q], meus[q])) foi[q] = 1; });
  Object.keys(deixei).forEach(q => { if (mesmo(ja[q], deixei[q]) && mesmo(agora[q], deixei[q])) I[q] = 1; }); D[v].igual = I; D[v].tf = R.tf; if (B[era]) B[era].foi = foi;
  // F-472: o que ele trouxe era igual ao que já tinha deixado aqui e virou um só. O Ctrl+Z da data separa: um volta, o outro continua deixado
  if (!desf && L && levar && sobra) { const P = Object.keys(deixei).filter(q => mesmo(deixei[q], meus[q])); if (P.length || R.J.length) S.diaDeixado = JSON.stringify(Object.assign(JSON.parse(S.diaDeixado), { junto: P, juntoF: R.J })); }
  if (desf && L && L.junto) { const x = lugaresDe(X); L.junto.forEach(q => { if (x[q] === undefined) return; porLugar(era, q, X); delete foi[q]; }); }
  return resto || iguais || voltou ? Object.assign({ txt: '', ficou: 0 }, out, { resto, iguais, voltou: voltou && 'Voltou em ' + br(era) + ' o que foi apagado ali e é de outro turno: ' + voltou + '. Para apagar de vez, não mude a data do Turno: abra ' + br(era) + ' no ' + [vq.some(q => camposDe(q) || q === 'C') && '“Dia do turno” da Contagem', vq.some(q => !camposDe(q) && q !== 'C') && '“Dia” da Expedição'].filter(Boolean).join(' ou no ') + ' e apague ali.' }) : out;
}
/** O turno volta para o dia d, onde tinha escrito por cima do que era de outro turno (B = S.diaSobra[d]). Ao sair, o app devolveu o do outro;
    se ninguém mexeu ali depois, o lugar é deste turno de novo e o que ele traz (X) entra (F-452, 26/12). */
function abrirLugar(d, B, X, soConta) {
  if (!B || !B.X || !B.base) return 0; const dia = expDia(d), c = (M.contagem || {})[d], bc = B.base.cont || {}, m = B.X.cont, foi = B.foi || {}, abre = [];   // [valor do turno, o que está lá, como tirar]
  const saiu = (q, meu, era) => !mesmo(meu, era) || foi[q];   // o deste turno era igual ao do dia e ficou lá: não abre
  if (dia) Object.keys(X.L).forEach(l => { const r = dia.L[l], o = X.L[l], meu = B.X.L[l], x = (B.base.L || {})[l] || {}; if (!r || !meu) return;
    Object.keys(o).forEach(k => { if (KG_AUTO.indexOf(k) < 0 && !vaz(r[k]) && meu[k] !== undefined && mesmo(r[k], x[k]) && saiu('L|' + l + '|' + k, meu[k], x[k])) abre.push([o[k], r[k], () => { delete r[k]; }]); });
    if (!vaz(r.kg) && !vaz(o.kg) && !vaz(meu.kg) && r.kg === x.kg && saiu('K|' + l, meu.kg, x.kg)) abre.push([o.kg, r.kg, () => KG_AUTO.forEach(k => { delete r[k]; })]); });
  if (c) { Object.keys(X.cont.lojas).forEach(l => { if (m.lojas[l] && c.lojas[l] && mesmo(c.lojas[l], (bc.lojas || {})[l]) && saiu('P|' + l, m.lojas[l], c.lojas[l])) abre.push([X.cont.lojas[l], c.lojas[l], () => { delete c.lojas[l]; }]); });
    (X.cont.viagens || []).forEach((w, k) => w.forEach((x, j) => { const z = camEm(c, k, j); if (camTem(x) && camTem(z) && camTem(camEm(m, k, j)) && mesmo(z, camEm(bc, k, j)) && saiu('V|' + k + '|' + j, camEm(m, k, j), z)) abre.push([x, z, () => { c.viagens[k][j] = VAZIO_CAM(); }]); }));
    (X.cont.fech || []).forEach(x => { const f = fechLugar(x, c.fech, B); if (f) abre.push([fechTxt(x), fechTxt(f), () => {}]); });   // quem escreve por cima é levarFech
    if (X.cont.confCracha && m.confCracha && c.confCracha && c.confCracha === bc.confCracha && saiu('C', m.confCracha, c.confCracha)) abre.push([X.cont.confCracha, c.confCracha, () => { delete c.confCracha; }]); }
  if (!soConta) abre.forEach(a => a[2]()); return abre.filter(a => !mesmo(a[0], a[1])).length;
}
/** Tira de X o que já estava deixado no dia d quando o turno voltou para ele. Onde o que ele trouxe era igual ao deixado e virou um só, o trazido volta como era
    (F-472), mesmo que o do dia tenha mudado ou sido apagado depois (F-477, 27/12): o que mudou é o deixado, e ele fica no dia. */
function semDeixado(X, d) {
  let F = null; try { F = JSON.parse(S.diaDeixado || 'null'); } catch (e) {} if (!F || F.dia !== d) return X; const Y = X ? copia(X) : { L: {}, apagado: [], rend: {}, cont: { lojas: {} } }, c = Y.cont, f = F.X.cont, J = F.junto || [];
  Object.keys(F.X.L).forEach(l => { if (!Y.L[l]) return; Object.keys(F.X.L[l]).forEach(k => { delete Y.L[l][k]; }); if (!Object.keys(Y.L[l]).length) delete Y.L[l]; });
  Object.keys(F.X.rend).forEach(id => { delete Y.rend[id]; }); Object.keys(f.lojas).forEach(l => { delete c.lojas[l]; });
  (f.viagens || []).forEach((w, k) => w.forEach((x, j) => { if (camTem(x) && camTem(camEm(c, k, j))) c.viagens[k][j] = VAZIO_CAM(); }));
  if (c.fech) c.fech = c.fech.filter(x => !fechDe(f.fech, x.id)); if (f.confCracha) delete c.confCracha;
  J.forEach(q => { const [p, x, y] = q.split('|'), r = F.X.L[x]; if (p === 'P') c.lojas[x] = copia(f.lojas[x]); else if (p === 'C') c.confCracha = f.confCracha; else if (p === 'V') { const V = c.viagens = c.viagens || []; while (V.length <= x) V.push([]); while (V[x].length <= y) V[x].push(VAZIO_CAM()); V[x][y] = copia(camEm(f, x, y)); }
    else { const o = Y.L[x] = Y.L[x] || {}; (p === 'K' ? KG_AUTO : [y]).forEach(k => { if (r[k] !== undefined) o[k] = copia(r[k]); }); } });
  (F.juntoF || []).forEach(o => { const z = fechDe(f.fech, o.id); if (z) (c.fech = c.fech || []).push(Object.assign({}, z, { id: 'j' + o.id, t: o.t, k: 1e9 })); });
  if (c.viagens && !contViagemTem(c)) delete c.viagens; if (c.fech && !c.fech.length) delete c.fech; if (J.length) Y.junto = J;
  return doTurnoTxt(Y) || Y.apagado.length ? Y : null;
}
/** Do que este turno tinha no dia d quando saiu (B = S.diaSobra[d]), o que ainda está lá como ele deixou. O que mudou depois não é mais dele. */
function sobraViva(d, B) {
  if (!B || !B.X) return null; const F = diaFoto(d), X = JSON.parse(JSON.stringify(B.X)), igual = (p, q) => JSON.stringify(p) === JSON.stringify(q), c = F.cont || {};
  const foi = B.foi || {}, y = X.cont;   // foi: era igual ao do dia, e o deste turno já saiu dali
  Object.keys(X.L).forEach(l => { Object.keys(X.L[l]).forEach(k => { if (!igual((F.L[l] || {})[k], X.L[l][k]) || foi[(KG_AUTO.indexOf(k) < 0 ? 'L|' : 'K|') + l + (KG_AUTO.indexOf(k) < 0 ? '|' + k : '')]) delete X.L[l][k]; }); if (!Object.keys(X.L[l]).length) delete X.L[l]; });
  Object.keys(X.rend).forEach(id => { if (!F.rend[id]) delete X.rend[id]; }); Object.keys(X.cont.lojas).forEach(l => { if (!igual((c.lojas || {})[l], X.cont.lojas[l]) || foi['P|' + l]) delete X.cont.lojas[l]; });
  if (y.viagens) { y.viagens = y.viagens.map((w, k) => w.map((x, j) => camTem(x) && mesmo(camEm(c, k, j), x) && !foi['V|' + k + '|' + j] ? x : VAZIO_CAM())); if (!contViagemTem(y)) delete y.viagens; }
  if (y.fech) { y.fech = y.fech.filter(x => fechTxt(fechDe(c.fech, x.id)) === fechTxt(x) && !foi['F|' + x.id]); if (!y.fech.length) delete y.fech; } if (y.confCracha && (c.confCracha !== y.confCracha || foi.C)) delete y.confCracha;
  return doTurnoTxt(X) ? X : null;
}
/** Como o dia d está, sem o que este turno tinha deixado lá quando saiu. */
function fotoSemSobra(d, B) {
  const F = diaFoto(d), X = sobraViva(d, B); if (!X) return F; const b = B.base || { L: {}, rend: {}, cont: null }, c = F.cont, bc = b.cont || {}, volta = (o, k, x) => { if (x === undefined) delete o[k]; else o[k] = JSON.parse(JSON.stringify(x)); };
  Object.keys(X.L).forEach(l => { const r = F.L[l]; Object.keys(X.L[l]).forEach(k => volta(r, k, (b.L[l] || {})[k])); if (!Object.keys(r).length) delete F.L[l]; });
  Object.keys(X.rend).forEach(id => { delete F.rend[id]; }); if (!c) return F;
  Object.keys(X.cont.lojas).forEach(l => volta(c.lojas, l, (bc.lojas || {})[l]));
  (X.cont.viagens || []).forEach((w, k) => w.forEach((x, j) => { if (camTem(x)) c.viagens[k][j] = copia(camEm(bc, k, j)) || VAZIO_CAM(); }));
  if (X.cont.fech) { X.cont.fech.forEach(x => { const k = c.fech.findIndex(f => f.id === x.id), e = fechDe(bc.fech, x.id); if (e) fechPoe(c.fech[k], e); else c.fech.splice(k, 1); }); semFimVazio(c.fech, (bc.fech || []).length); if (!c.fech.length) delete c.fech; } if (X.cont.confCracha) volta(c, 'confCracha', bc.confCracha);
  return F;
}
/** Junta os pontos sem trocar nem apagar o que o dia fechado já tinha (loja ou pessoa que já existe fica como está). */
function somarSemTrocar(antigo, novo) {
  if (!antigo) return novo; if (!novo) return antigo; const o = Object.assign({}, antigo);
  Object.keys(novo).forEach(k => { o[k] = Object.assign({}, novo[k], antigo[k] || {}); }); return o;
}
/** Célula ainda ligada à Separação (valor automático). */
function celAuto(d, l, k) { const a = ((expDia(d) || {}).auto || {})[l]; if (!a) return false; const r = expLinha(expDia(d), l); return k === 'kg' ? !vaz(r.kg) && r.kg === a.kg : !!r[k] && normE(r[k]) === normE(a[k] || ''); }
let expSyncJa = () => {};   // faz agora a atualização que estava esperando (F-504: antes da foto da tela "só ver"; F-499: antes do Novo dia)
(function () { // toda mudança no turno (Triagem, Separação, Pesagem…) atualiza a Expedição do dia
  const m0 = mudou; let t = null; const roda = () => { t = null; if (syncExpTurno()) salvar(); };
  mudou = function () { m0.apply(this, arguments); clearTimeout(t); t = setTimeout(roda, 400); }; expSyncJa = () => { if (t) { clearTimeout(t); roda(); } };
})();
/** O Word da memória escreve o ponto como decimal ("1520.080"); arquivos à mão podem vir com vírgula ("1.520,080"). */
function pesoDoWord(v) {
  const s = String(v).trim();
  return parseFloat(s.indexOf(',') >= 0 ? s.replace(/\./g, '').replace(',', '.') : s.replace(/\.(?=.*\.)/g, ''));
}
function lerMemoriaXml(xml) {
  const ent = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
  const texto = f => ent((f.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).join('')).trim();
  const out = { data: '', lojas: {} }; let loja = null, prods = {};
  (xml.match(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[\s>][\s\S]*?<\/w:p>/g) || []).forEach(b => {
    if (b.indexOf('<w:tbl>') === 0) { if (loja === null) return;
      (b.match(/<w:tr[\s>][\s\S]*?<\/w:tr>/g) || []).forEach(tr => { const cel = (tr.match(/<w:tc>[\s\S]*?<\/w:tc>|<w:tc\s[\s\S]*?<\/w:tc>/g) || []).map(texto);
        if (cel.length && /^PESO LIQUIDO/.test(normE(cel[0]))) cel.slice(1).forEach((v, i) => { const n = pesoDoWord(s_(v)); if (!isNaN(n)) out.lojas[loja].push({ lote: i + 1, produto: prods[i + 1] || '', peso: n }); }); });
      return; }
    const t = texto(b); let m = t.match(/LOJA DESTINO\s+(\d+)/i);
    if (m) { loja = m[1]; out.lojas[loja] = out.lojas[loja] || []; prods = {}; return; }
    m = t.match(/^(\d{2}\/\d{2}\/\d{4})$/); if (m && !out.data) out.data = m[1];
    m = t.match(/^Lote\s+(\d+):\s*(.+?)\s+—\s+N/i);
    if (m && loja !== null) { const n = Number(m[1]); prods[n] = m[2].trim(); out.lojas[loja].filter(l => l.lote === n && !l.produto).forEach(l => { l.produto = prods[n]; }); }
  });
  return out;
}
/** Lança KG/lotes no dia. modo: 'subst' | 'somar' | 'vazias'. Na soma, o mesmo arquivo não entra duas vezes. */
function lancarKg(d, porLoja, modo) {
  const dia = expDia(d, true), res = { ok: [], pul: [], rep: [] };
  ordL(porLoja).forEach(l => { const x = porLoja[l]; if (!x.kg && !x.lotes) return;
    const r = dia.L[l] = dia.L[l] || {}, tem = pos(r.kg), au = (dia.auto || {})[l];
    if (modo === 'vazias' && tem) { res.pul.push(l); return; }
    if (modo === 'somar' && tem) { const arqs = r.arqs || [];
      if (arqs.indexOf(x.arq) >= 0) { res.rep.push(l); return; }
      res.ok.push('Loja ' + l + ': ' + f3(r.kg) + ' + ' + f3(x.kg) + ' = ' + f3(r.kg + x.kg) + ' kg');
      r.kg = Math.round((r.kg + x.kg) * 1000) / 1000; r.lotes = (r.lotes || 0) + x.lotes; r.arqs = arqs.concat(x.arq); r.nota = (r.nota || '') + '\n+ ' + x.arq + '\n' + x.linhas.join('\n');
    } else { r.kg = Math.round(x.kg * 1000) / 1000; r.lotes = x.lotes; r.arqs = [x.arq]; r.nota = x.arq + '\n' + x.linhas.join('\n'); if (au && d === S.turno && /^Memória do app /.test(x.arq)) au.kg = r.kg; res.ok.push('Loja ' + l + ': ' + f3(x.kg) + ' kg (' + x.lotes + ' lote(s))'); }
    if (au) delete au.apagado;   // trazido de volta: volta a acompanhar a Pesagem (F-382)
  });
  salvar(); return res;
}
function resumoLanc(res) { const rep = [...new Set(res.rep)]; return res.ok.length + ' loja(s) lançada(s)' + (res.pul.length ? ' · ' + res.pul.length + ' já tinham KG (puladas)' : '') + (rep.length ? ' · arquivo já somado antes na' + (rep.length > 1 ? 's lojas ' : ' loja ') + rep.join(', ') : '') + '.'; }

function tabelaColab(C, comDias) {
  return '<div class="tw"><table class="lt"><thead><tr><th>Colaborador</th><th class="n">Separador</th><th class="n">Atacado</th><th class="n">FIFO</th><th class="n">Pesos</th><th class="n">Conf. unidades</th><th class="n">Conf. peso</th><th class="n">Conf. total</th><th class="n">Total de conferências</th><th class="n">Itens separados</th>' + (comDias ? '<th class="n">Dias</th>' : '') + '</tr></thead><tbody>' +
    C.map(c => '<tr><td><b>' + esc(c.nome) + '</b></td>' + ['sep', 'atac', 'fifo', 'pesos', 'cUni', 'cPeso', 'cTot', 'totConf', 'itens'].map(k => '<td class="n">' + (c[k] ? nf(c[k], 0) : '<span class="hint">0</span>') + '</td>').join('') + (comDias ? '<td class="n">' + c.dias + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>';
}
/** Soma dias: por colaborador, por dia e por loja. */
function agregarExp(datas) {
  const E = expM(), col = {}, porDia = [], porLoja = {};
  E.equipe.concat((E.saiu || []).filter(n => !E.equipe.some(x => normE(x) === normE(n)))).forEach((n, i) => { col[normE(n)] = { nome: n, saiu: i >= E.equipe.length, sep: 0, atac: 0, fifo: 0, pesos: 0, cUni: 0, cPeso: 0, cTot: 0, totConf: 0, itens: 0, dias: 0 }; });
  const T = { itens: 0, kg: 0, lojas: 0, conf: 0, atend: 0, pend: 0, itPesos: 0, totConf: 0 };
  datas.forEach(d => { const X = calcExp(expDia(d));
    X.C.forEach(c => { const o = col[normE(c.nome)]; ['sep', 'atac', 'fifo', 'pesos', 'cUni', 'cPeso', 'cTot', 'totConf', 'itens'].forEach(k => { o[k] += c[k]; }); if (c.itens || c.totConf) o.dias++; });
    const tc = X.C.reduce((a, c) => a + c.totConf, 0);
    porDia.push({ d, itens: X.T.itens, kg: X.T.kg, lojas: X.T.lojas, atend: X.T.atend, conf: X.T.conf, totConf: tc, pend: X.T.pend });
    ['itens', 'kg', 'lojas', 'conf', 'atend', 'pend', 'itPesos'].forEach(k => { T[k] += X.T[k]; }); T.totConf += tc;
    X.L.forEach(x => { if (x.itens === '' && !x.kg) return; const p = porLoja[x.loja] = porLoja[x.loja] || { loja: x.loja, itens: 0, itP: 0, kg: 0, dias: 0 };
      p.itens += x.itens || 0; p.itP += lerCelula(x.r.pesos).total + (x.rend ? x.rend.tot : 0); p.kg += x.kg; p.dias++; }); });
  return { C: Object.values(col).filter(c => !c.saiu || c.itens || c.totConf), porDia, porLoja: ordL(porLoja).map(l => porLoja[l]), T };
}
/* ---------- quem mais fez: pontos e polivalência (item 10, 06/12) ----------
   Pontos = 1 por item separado (Separador, Atacado, FIFO, Pesos) + 1 por loja conferida (Conf. unid., Conf. peso, Conf. total).
   Polivalência = quantas das 7 funções a pessoa fez no período. */
const FUNC7 = [['sep', 'Separador'], ['atac', 'Atacado'], ['fifo', 'FIFO'], ['pesos', 'Pesos'], ['cUni', 'Conf. unid.'], ['cPeso', 'Conf. peso'], ['cTot', 'Conf. total']];
function rankingFuncoes(C) {
  return C.map(c => { const f = FUNC7.filter(x => c[x[0]] > 0); return Object.assign({}, c, { pontos: (c.itens || 0) + (c.totConf || 0), nFunc: f.length, funcoes: f.map(x => x[1]) }); })
    .filter(c => c.pontos > 0).sort((a, b) => b.pontos - a.pontos || b.nFunc - a.nFunc || a.nome.localeCompare(b.nome));
}
function periodosExp() {
  const ds = datasExp(), meses = [...new Set(ds.map(d => d.slice(0, 7)))].reverse(), out = [];
  meses.forEach(m => { out.push({ id: 'm' + m, nome: 'Mês de ' + EXP_MESES[Number(m.slice(5)) - 1].toLowerCase() + ' de ' + m.slice(0, 4), datas: ds.filter(d => d.slice(0, 7) === m) });
    [...new Set(ds.filter(d => d.slice(0, 7) === m).map(semanaMes))].reverse().forEach((s, k, arr) => { const sx = isoD(new Date(new Date(semanaDe(s) + 'T12:00:00').getTime() + 4 * 864e5)), f = fimSemanaMes(s), fim = sx >= s && sx < f ? sx : f; out.push({ id: 's' + m + s, nome: '  Semana ' + (arr.length - k) + ' (' + br(s).slice(0, 5) + ' a ' + br(fim).slice(0, 5) + ')', datas: ds.filter(d => d.slice(0, 7) === m && semanaMes(d) === s) }); }); });
  return out;
}
/* ---------- PDF, planilha e comunicado ---------- */
/** Bloco de folha com o pedido que não foi separado (dia ou período). */
function blocoNaoSep(NS, comDia) {
  if (!NS.length) return [];
  return [{ titulo: 'Pedido que não foi separado (' + NS.length + ')', cols: (comDia ? ['Dia'] : []).concat(['Loja', 'Produto', 'Pedido', 'O que aconteceu', 'Por']), w: (comDia ? [44] : []).concat([34, 0, 60, 170, 80]), num: [], fonte: 8,
    rows: NS.map(x => R((comDia ? [br(x.d).slice(0, 5)] : []).concat([x.loja, x.prod + ' (' + x.cod + ')', x.q, x.motivo, x.por]))) }];
}
function folhaExpDia(d) {
  const X = calcExp(expDia(d)), T = X.T, L = X.L.filter(x => x.itens !== '' || x.kg || EXP_COLS.some(c => x.r[c[0]]));
  return { titulo: 'Controle de expedição — ' + dataLonga(d), sub: 'Itens: ' + nf(T.itens, 0) + ' · Peso: ' + nf(T.kg, 3) + ' kg · Lojas separadas: ' + T.lojas + ' · Lojas conferidas: ' + T.conf + ' · Lojas atendidas: ' + T.atend, blocos: [
    { cols: ['Loja', 'Separador', 'Atacado', 'FIFO', 'Pesos', 'Conf. unid.', 'Conf. peso', 'Conf. total', 'Itens', 'KG'], w: [34, 70, 60, 50, 0, 66, 60, 76, 40, 62], num: [8, 9], fonte: 7.5, rows: L.map(x => R([x.loja, x.r.sep || '', x.r.atac || '', x.r.fifo || '', pesosTxt(x), x.r.cUni || '', x.r.cPeso || '', x.r.cTot || '', x.itens === '' ? '' : String(x.itens), x.kg ? f3(x.kg) : ''], x.alertas.length ? 'pz' : '')).concat([R(['TOTAL', '', '', '', '', '', '', '', nf(T.itens, 0), f3(T.kg)], 'tot')]),
      depois: (X.T.pend ? ['Alertas'] : []).concat(X.L.filter(x => x.alertas.length).map(x => 'Loja ' + x.loja + ': ' + x.alertas.join(' | '))) },
    ...blocoNaoSep(expDia(d).naoSep || [], false),
    { titulo: 'Por colaborador', cols: ['Colaborador', 'Separador', 'Atacado', 'FIFO', 'Pesos', 'Conf. unid.', 'Conf. peso', 'Conf. total', 'Total conf.', 'Itens sep.'], w: [0, 60, 55, 45, 50, 60, 60, 60, 60, 60], num: [1, 2, 3, 4, 5, 6, 7, 8, 9], fonte: 8, rows: X.C.filter(c => c.itens || c.totConf).map(c => R([c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens].map(String))) }] };
}
function folhaExpResumo(per) {
  const A = agregarExp(per.datas), T = A.T;
  return { titulo: 'Controle de expedição — ' + per.nome.trim(), sub: per.datas.length + ' dia(s) · Itens: ' + nf(T.itens, 0) + ' · Peso: ' + nf(T.kg, 3) + ' kg · Conferências: ' + nf(T.totConf, 0), blocos: [
    { titulo: 'Por dia', cols: ['Dia', 'Itens', 'KG', 'Lojas separadas', 'Lojas atendidas', 'Lojas conferidas', 'Conferências', 'Pendências'], w: [0, 60, 80, 80, 80, 80, 80, 70], num: [1, 2, 3, 4, 5, 6, 7], rows: A.porDia.map(x => R([dataLonga(x.d), nf(x.itens, 0), f3(x.kg), String(x.lojas), String(x.atend), String(x.conf), String(x.totConf), String(x.pend)])).concat([R(['TOTAL', nf(T.itens, 0), f3(T.kg), String(T.lojas), String(T.atend), String(T.conf), String(T.totConf), String(T.pend)], 'tot')]) },
    { titulo: 'Por colaborador', cols: ['Colaborador', 'Separador', 'Atacado', 'FIFO', 'Pesos', 'Conf. unid.', 'Conf. peso', 'Conf. total', 'Total conf.', 'Itens sep.', 'Dias'], w: [0, 55, 50, 40, 50, 55, 55, 55, 55, 55, 40], num: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], fonte: 8, rows: A.C.filter(c => c.itens || c.totConf).map(c => R([c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens, c.dias].map(String))) },
    { titulo: 'Por loja', cols: ['Loja', 'Itens (total)', 'Itens de pesos', 'KG', 'KG por item de pesos', 'Dias atendida', 'Itens por dia'], w: [50, 0, 0, 0, 0, 0, 0], num: [1, 2, 3, 4, 5, 6], fonte: 8, rows: A.porLoja.map(p => R([p.loja, nf(p.itens, 0), nf(p.itP, 0), f3(p.kg), p.itP ? f2(p.kg / p.itP) : '—', String(p.dias), nf(p.itens / p.dias, 1)])) }] };
}
/** Comunicado formal do mês para a equipe (modelo de outubro). */
function comunicadoMes(per) {
  const A = agregarExp(per.datas), T = A.T, m = EXP_MESES[Number(per.datas[0].slice(5, 7)) - 1].toLowerCase(), a = per.datas[0].slice(0, 4);
  const top = (k, n) => A.C.filter(c => c[k]).sort((x, y) => y[k] - x[k]).slice(0, n || 1);
  const lista = arr => arr.length < 2 ? arr.join('') : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
  const tc = s => s.toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase());
  const dest = [];
  const s = top('sep', 1)[0]; if (s) dest.push('na separação de unidades, ' + tc(s.nome) + ', com ' + nf(s.sep, 0) + ' itens separados');
  const p = top('pesos', 1)[0]; if (p) dest.push('na separação de pesos, ' + tc(p.nome) + ', com ' + nf(p.pesos, 0) + ' itens');
  const at = top('atac', 1)[0]; if (at) dest.push('no atacado, ' + tc(at.nome) + ', com ' + nf(at.atac, 0) + ' itens');
  const c = top('totConf', 1)[0]; if (c) dest.push('na conferência, ' + tc(c.nome) + ', com ' + nf(c.totConf, 0) + ' conferências realizadas');
  return 'Prezados,\n\nCompartilho com todos os resultados da expedição referentes ao mês de ' + m + ' de ' + a + '.\n\n' +
    'Ao longo de ' + per.datas.length + ' dias de operação, foram expedidos ' + nf(T.itens, 0) + ' itens, totalizando ' + nf(T.kg / 1000, 2) + ' toneladas, com ' + nf(T.lojas, 0) + ' separações de lojas e ' + nf(T.totConf, 0) + ' conferências registradas.\n\n' +
    (dest.length ? 'Registro os destaques do mês:\n' + dest.map(x => '• ' + x.charAt(0).toUpperCase() + x.slice(1) + ';').join('\n').replace(/;$/, '.') + '\n\n' : '') +
    'Agradeço a cada integrante da equipe' + (A.C.filter(c => c.itens || c.totConf).length ? ' (' + lista(A.C.filter(c => c.itens || c.totConf).map(c => tc(c.nome))) + ')' : '') + ' pelo empenho e pela dedicação demonstrados durante o mês. Os resultados alcançados refletem o comprometimento de todos com a qualidade e a agilidade da operação.\n\n' +
    'Conto com a colaboração de todos para mantermos esse desempenho no próximo período.\n\nAtenciosamente,\n' + (M.resp || RESP_PADRAO);
}
function planilhaExp(sel) {
  const wb = XLSX.utils.book_new(), ds = sel || datasExp();
  ds.forEach(d => { const X = calcExp(expDia(d)), v = [[dataLonga(d)], ['LOJAS'].concat(EXP_COLS.map(c => c[1].toUpperCase()), ['ITENS SEPARADOS', 'KG', 'ALERTAS'])];
    X.L.forEach(x => v.push([x.loja].concat(EXP_COLS.map(c => c[0] === 'pesos' ? pesosTxt(x) : x.r[c[0]] || ''), [x.itens, x.kg || '', x.alertas.join(' | ')])));
    v.push([], ['COLABORADOR', 'SEPARADOR', 'ATACADO', 'FIFO', 'PESOS', 'CONFERENTE UNIDADES', 'CONFERENTE PESO', 'CONFERENTE TOTAL', 'TOTAL DE CONFERÊNCIAS', 'ITENS SEPARADOS']);
    X.C.forEach(c => v.push([c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens]));
    v.push([], ['TOTAL PESO (KG)', X.T.kg], ['TOTAL DE ITENS', X.T.itens], ['TOTAL DE LOJAS', X.T.lojas], ['TOTAL LJ ATACADO', X.T.atac], ['TOTAL DE FIFO', X.T.fifo], ['LOJAS CONFERIDAS (TOTAL)', X.T.conf], ['LOJAS ATENDIDAS (4 COLUNAS)', X.T.atend]);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(v), ('DIA ' + d.slice(8) + ' ' + d.slice(5, 7)).slice(0, 31)); });
  periodosExp().filter(p => p.id[0] === 's' && p.datas.some(d => ds.indexOf(d) >= 0)).reverse().forEach((p, k) => { const A = agregarExp(p.datas), v = [[p.nome.trim().toUpperCase()], ['COLABORADOR', 'SEPARADOR', 'ATACADO', 'FIFO', 'PESOS', 'CONF. UNIDADES', 'CONF. PESO', 'CONF. TOTAL', 'TOTAL DE CONFERÊNCIAS', 'ITENS SEPARADOS', 'DIAS']];
    A.C.forEach(c => v.push([c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens, c.dias]));
    v.push([], ['TOTAL PESO (KG)', A.T.kg], ['TOTAL DE ITENS', A.T.itens], ['LOJAS SEPARADAS', A.T.lojas], ['CONFERÊNCIAS', A.T.totConf]);
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(v), ('SEMANA ' + p.datas[0].slice(8) + '-' + p.datas[0].slice(5, 7)).slice(0, 31)); });
  periodosExp().filter(p => p.id[0] === 'm' && p.datas.some(d => ds.indexOf(d) >= 0)).forEach(p => { const A = agregarExp(p.datas), v = [[p.nome.toUpperCase()], ['COLABORADOR', 'SEPARADOR', 'ATACADO', 'FIFO', 'PESOS', 'CONF. UNIDADES', 'CONF. PESO', 'CONF. TOTAL', 'TOTAL DE CONFERÊNCIAS', 'ITENS SEPARADOS', 'DIAS']];
    A.C.forEach(c => v.push([c.nome, c.sep, c.atac, c.fifo, c.pesos, c.cUni, c.cPeso, c.cTot, c.totConf, c.itens, c.dias]));
    v.push([], ['DIA', 'ITENS', 'KG', 'LOJAS SEPARADAS', 'LOJAS ATENDIDAS', 'LOJAS CONFERIDAS', 'CONFERÊNCIAS', 'PENDÊNCIAS']); A.porDia.forEach(x => v.push([br(x.d), x.itens, x.kg, x.lojas, x.atend, x.conf, x.totConf, x.pend]));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(v), ('MÊS ' + p.datas[0].slice(5, 7) + '-' + p.datas[0].slice(0, 4)).slice(0, 31)); });
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['EQUIPE', '', 'CONFERENTE AUTOMÁTICO DE PESOS']].concat(expM().equipe.map((n, k) => [n, '', k === 0 ? expM().confAuto : '']))), 'CONFIG');
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
}
/** Traz as abas "DIA nn" da planilha mensal (download .xlsx do Google Planilhas). */
function importarPlanilhaExp(buf) {
  const wb = XLSX.read(buf, { type: 'array' }), E = expM(); let nd = 0, nl = 0; const eq = [], datas = [];
  const cfg = wb.Sheets.CONFIG; if (cfg) { const v = XLSX.utils.sheet_to_json(cfg, { header: 1, raw: false, defval: '' });
    v.slice(1, 61).forEach(r => { const n = s_(r[0]).trim(); if (n && n !== '-' && eq.indexOf(n) < 0) eq.push(n); }); if (v[3] && s_(v[3][2]).trim()) E.confAuto = s_(v[3][2]).trim(); }
  if (eq.length) expTrocarEquipe(E, eq);
  wb.SheetNames.filter(n => /^DIA \d+$/.test(n)).forEach(n => { const v = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' });
    const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(s_(v[0] && v[0][0])); if (!m) return; const d = m[3] + '-' + m[2] + '-' + m[1], dia = E.dias[d] = E.dias[d] || { L: {} }; nd++; datas.push(d);
    // Mescla: célula preenchida na planilha substitui; célula vazia na planilha NÃO apaga o que já está no app (ex.: o dia do turno).
    // O mês da planilha fica "aberto" no app, com cada aba DIA como dia de trabalho (assim um dia ainda vazio, como o 30, aparece para lançar).
    const ym = d.slice(0, 7); if (!E.meses[ym]) { E.meses[ym] = mesPadrao(ym); E.meses[ym].aberto = isoHoje(); }
    const w = new Date(d + 'T12:00:00').getDay(); E.meses[ym].dias[d] = w === 0 || w === 6 ? 'x' : 'u';
    v.slice(2, 40).forEach(r => { const l = s_(r[0]).trim(); if (!/^\d+$/.test(l)) return; const o = {};
      EXP_COLS.forEach((c, j) => { const t = s_(r[1 + j]).trim(); if (t) o[c[0]] = normLanc(t, j >= 4); });
      const kg = typeof r[10] === 'number' ? r[10] : n_(s_(r[10]).replace(/\./g, '')); if (kg > 0) o.kg = Math.round(kg * 1000) / 1000;
      const lotes = Number(r[23]); if (lotes > 0) o.lotes = lotes;
      if (Object.keys(o).length) { const r = dia.L[l] = dia.L[l] || {}, au = (dia.auto || {})[l];
        Object.keys(o).forEach(k => { r[k] = o[k]; if (au && k in au) delete au[k]; }); if (o.kg !== undefined) { delete r.nota; delete r.arqs; if (!o.lotes) delete r.lotes; } nl++; } if (E.lojas.indexOf(l) < 0) E.lojas.push(l); }); });
  E.lojas.sort((a, b) => Number(a) - Number(b)); salvar();
  return { nd, nl, eq: eq.length, datas };
}

function escolherModo(titulo, txt, fazer, lojas) {
  const dia = expDia(expData), com = (lojas || []).filter(l => pos(expLinha(dia, l).kg));   // F-169 (25/12): quem já tem KG não é somado sem pedir
  janela(titulo, '<p>' + txt + '</p>' + (com.length ? '<p><b>Já têm KG neste dia:</b> loja ' + esc(com.join(', ')) + '. "Somar" soma por cima; só o arquivo que já foi somado não entra de novo.</p>' : '') + '<label class="f">Quando a loja já tem KG<select class="in" id="expModo"><option value="somar">Somar ao KG que já está no dia</option><option value="subst">Substituir</option><option value="vazias"' + (com.length ? ' selected' : '') + '>Lançar só nas lojas sem KG</option></select></label>',
    [['Lançar', 'pri', () => fazer($('expModo').value)], ['Cancelar']]);
}
function importarDocxExp(fs) {
  if (!window.JSZip) { aviso('Não consegui carregar o leitor de .docx.', 'bad'); return; }
  lendo(Promise.all(fs.map(f => f.arrayBuffer().then(b => JSZip.loadAsync(b)).then(z => { const x = z.file('word/document.xml'); if (!x) throw new Error(f.name + ' não é um .docx válido'); return x.async('string'); }).then(xml => ({ nome: f.name, m: lerMemoriaXml(xml) })))))
    .then(lst => { const por = {}, datas = [];
      lst.forEach(a => { if (a.m.data) datas.push(a.nome + ': ' + a.m.data); Object.keys(a.m.lojas).forEach(l => { const lt = a.m.lojas[l]; if (!lt.length) return; const k = l + '|' + a.nome;
        por[k] = { loja: l, kg: lt.reduce((s, x) => s + x.peso, 0), lotes: lt.length, arq: a.nome, linhas: lt.map(x => 'Lote ' + x.lote + ': ' + (x.produto || 'produto') + ' — ' + f3(x.peso) + ' kg') }; }); });
      const ks = Object.keys(por); if (!ks.length) { aviso('Não achei lojas com PESO LÍQUIDO nesses arquivos.', 'bad'); return; }
      escolherModo('Importar memória de cálculo', ks.length + ' loja(s) em ' + lst.length + ' arquivo(s) para ' + esc(dataLonga(expData)) + '.' + (datas.length ? '<br><span class="hint">Data nos arquivos: ' + esc(datas.join(' · ')) + '</span>' : ''), modo => {
        const res = { ok: [], pul: [], rep: [] }, feitas = new Set(), puladas = new Set();
        lst.forEach(a => { ks.filter(k => por[k].arq === a.nome).forEach(k => { const l = por[k].loja; if (puladas.has(l)) return;
          const r = lancarKg(expData, { [l]: por[k] }, feitas.has(l) ? 'somar' : modo); if (r.pul.length) puladas.add(l); else if (r.ok.length) feitas.add(l);   // o 2º arquivo da mesma loja soma ao 1º; arquivo já somado antes não conta como lançado (F-396, 27/12)
          ['ok', 'pul', 'rep'].forEach(x => res[x].push(...r[x])); }); });
        desenhar(); aviso(feitas.size + ' loja(s) lançada(s)' + resumoLanc(res).replace(/^\d+ loja\(s\) lançada\(s\)/, '')); }, [...new Set(ks.map(k => por[k].loja))]); })
    .catch(er => aviso('Não consegui ler: ' + er.message, 'bad'));
}

/* ================= calendário do mês (a "planilha mestre") ================= */
function pascoa(a) { const b = a % 19, c = Math.floor(a / 100), d = a % 100, e = Math.floor(c / 4), f = c % 4, g = Math.floor((c + 8) / 25), h = Math.floor((c - g + 1) / 3), i = (19 * b + c - e - h + 15) % 30, k = Math.floor(d / 4), l = d % 4, m = (32 + 2 * f + 2 * k - i - l) % 7, n = Math.floor((b + 11 * i + 22 * m) / 451), mes = Math.floor((i + m - 7 * n + 114) / 31), dia = ((i + m - 7 * n + 114) % 31) + 1; return new Date(a, mes - 1, dia, 12); }
const isoD = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function feriadosAno(a) {
  const F = { '01-01': 'Confraternização', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'N. Sra. Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal' }, out = {};
  Object.keys(F).forEach(k => { out[a + '-' + k] = F[k]; });
  const p = pascoa(a), mais = (n, nome) => { const d = new Date(p); d.setDate(d.getDate() + n); out[isoD(d)] = nome; };
  mais(-48, 'Carnaval'); mais(-47, 'Carnaval'); mais(-2, 'Sexta-feira Santa'); mais(60, 'Corpus Christi');
  return out;
}
const nomeMes = ym => EXP_MESES[Number(ym.slice(5)) - 1].charAt(0) + EXP_MESES[Number(ym.slice(5)) - 1].slice(1).toLowerCase() + ' de ' + ym.slice(0, 4);
const diasDoMes = ym => { const [a, m] = ym.split('-').map(Number), n = new Date(a, m, 0).getDate(), out = []; for (let d = 1; d <= n; d++) out.push(ym + '-' + String(d).padStart(2, '0')); return out; };
/** Proposta do mês: segunda a sexta = dia útil; feriados nacionais marcados. */
function mesPadrao(ym) {
  const fer = feriadosAno(Number(ym.slice(0, 4))), dias = {}, nomes = {};
  diasDoMes(ym).forEach(d => { const w = new Date(d + 'T12:00:00').getDay(); if (w === 0 || w === 6) return; if (fer[d]) { dias[d] = 'f'; nomes[d] = fer[d]; } else dias[d] = 'u'; });
  return { dias, nomes, aberto: null };
}
const mesCfg = ym => expM().meses[ym] || null;
function diasTrab(ym) { const c = mesCfg(ym); if (!c) return []; return Object.keys(c.dias).filter(d => c.dias[d] === 'u' || c.dias[d] === 'x').sort(); }
/** O dia do turno aberto entra sempre: com o mês novo ainda fechado (ou num sábado), antes do pedido ele não existia aqui, e a tela caía no último dia, já fechado (F-555, 01/01/2027). */
function diasDisponiveis() { const s = new Set(datasExp()); Object.keys(expM().meses).forEach(ym => diasTrab(ym).forEach(d => s.add(d))); if (s.size && /^\d{4}-\d\d-\d\d$/.test(S.turno || '')) s.add(S.turno); return [...s].sort(); }
const proxMes = () => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1); return isoD(d).slice(0, 7); };

/* ================= edição de células ================= */
function gruposDe(txt) { return normE(txt).split('+').map(g => g.split(',').map(p => { p = p.trim(); const m = p.match(/^([A-Z][A-Z ]*?)\s*(\d+)?$/); return m ? { n: m[1].trim(), q: m[2] ? Number(m[2]) : null } : null; }).filter(Boolean)).filter(g => g.length); }
const textoGrupos = G => G.filter(g => g.length).map(g => g.map(x => x.n + (x.q != null ? ' ' + x.q : '')).join(', ')).join(' + ');
/** Põe (ou atualiza) um nome numa célula. modo 'junto' = mesmo grupo (vírgula); 'sep' = novo grupo (+). */
/** Itens que a loja tem no pedido do dia, contando os que saíram com motivo: [unidades, peso]. null = o app não tem o pedido deste dia, e não há com o que comparar. */
function itensPedido(d, l) { const p = (expDia(d) || {}).pts || {}, i = (p.it || {})[l]; if (!i) return null; const ns = Object.values(p.ns || {}).filter(x => String(x.l) === String(l)), nP = ns.filter(x => x.t === 'p').length; return [n_(i[0]) + ns.length - nP, n_(i[1]) + nP]; }
/** Dono, 01/01/2027 (F-529): cada item lançado vale ponto. Se a célula passa dos itens que a loja pediu, devolve a frase da pergunta ('' = está dentro).
    Separador e Atacado dividem as unidades; o FIFO é lançado à parte, sobre a loja toda. Diminuir nunca pergunta. */
function expPassa(d, l, k, novo) {
  const it = EXP_CONF.indexOf(k) >= 0 ? null : itensPedido(d, l); if (!it) return '';
  const r = expLinha(expDia(d), l), t = x => lerCelula(normLanc(x || '', false)).total, soma = v => t(v) + (k === 'sep' ? t(r.atac) : k === 'atac' ? t(r.sep) : 0), tem = k === 'pesos' ? it[1] : k === 'fifo' ? it[0] + it[1] : it[0], fica = soma(novo);
  return fica > tem && fica > soma(r[k]) ? '<b>Loja ' + esc(l) + '</b>: ' + nf(fica, 0) + ' em ' + EXP_CURTO[k] + ', e o pedido tem ' + (tem ? nf(tem, 0) : 'nenhum') : '';
}
/** A célula como estava quando o cursor entrou no campo de itens: número acima do pedido devolve ela na hora, e o que fica não é o número pela metade (o 5 de 50). */
let expEra = null;
/** Devolve a célula ao que era antes de digitar. Se outro PC mudou a célula nesse meio tempo, não mexe. */
function expVolta() { const E = expEra; if (!E || E.ult === E.v || (expLinha(expDia(E.d), E.l)[E.k] || '') !== E.ult) return; gravarCel(E.d, E.l, E.k, E.v); E.ult = E.v; atualizarDia(); }
function perguntarItens(frases, grava, volta) {
  janela('Mais itens do que a loja pediu?', frases.slice(0, 12).map(f => '<p>' + f + '.</p>').join('') + (frases.length > 12 ? '<p>E mais ' + (frases.length - 12) + ' loja(s).</p>' : '') + '<p class="hint">Cada item vale ponto. Confira o número antes de lançar.</p>', [['Lançar assim mesmo', 'dng', grava], ['Cancelar', '', volta || null]], 1); escCancela();
}
/** Grava a célula; se ela passa do pedido, pergunta antes. foco = para onde o cursor volta. */
function gravarCelPergunta(d, l, k, v, depois, foco) {
  const p = expPassa(d, l, k, v), faz = () => { gravarCel(d, l, k, v); depois(); }, volta = () => { desenharPainel(); setTimeout(() => { const f = document.querySelector(foco); if (f) { f.focus(); try { f.select(); } catch (e) {} } }, 0); };
  if (p) perguntarItens([p], faz, volta); else faz();
}
function addNome(txt, nome, q, modo, conf) {
  nome = normE(nome);
  if (conf) { const l = lerConf(txt); if (l.indexOf(nome) < 0) l.push(nome); return l.join(', '); }
  const G = gruposDe(txt); let achou = false;
  G.forEach(g => g.forEach(x => { if (x.n === nome) { x.q = q; achou = true; } }));
  if (!achou) { if (modo === 'junto' && G.length) G[G.length - 1].push({ n: nome, q }); else G.push([{ n: nome, q }]); }
  return textoGrupos(G);
}
function gravarCel(d, l, k, v) {
  const dia = expDia(d, true), r = dia.L[l] = dia.L[l] || {};
  v = normLanc(v, EXP_CONF.indexOf(k) >= 0);
  if (v) r[k] = v; else delete r[k]; mexiNoDia(d, 'L|' + l + '|' + k);
  if (k === 'pesos') syncConfPeso(r, d);
  if (!Object.keys(r).length) delete dia.L[l];
  salvar();
}
function tagsCel(k, txt) {
  if (!txt) return '';
  if (EXP_CONF.indexOf(k) >= 0) { const l = lerConf(txt); return l.slice(0, 3).map(n => '<span class="etag">' + esc(n) + '</span>').join('') + (l.length > 3 ? '<span class="etag mais">+' + (l.length - 3) + '</span>' : ''); }
  const G = gruposDe(txt), out = []; let n = 0;
  G.forEach((g, gi) => { if (gi) out.push('<span class="etag mais">+</span>'); g.forEach(x => { n++; if (n <= 3) out.push('<span class="etag">' + esc(x.n) + (x.q != null ? '<b>' + x.q + '</b>' : '<b class="bad">?</b>') + '</span>'); }); });
  if (n > 3) out.push('<span class="etag mais">+' + (n - 3) + '</span>');
  return out.join('');
}

/* ================= tela: Expedição ================= */
let expData = null, expTurno = null, expCriado = null, expAba = 'dia', expSel = null, expMes = null, expPn = { modo: 'junto' }, expQk = (() => { try { const q = JSON.parse(sessionStorage.getItem('noxp2-expQk')); if (q && q.k) return q; } catch (e) {} return { n: '', k: 'sep', modo: 'junto', q: '' }; })();   // F-166: o F5 mantém quem e qual coluna
window.addEventListener('beforeunload', () => { try { sessionStorage.setItem('noxp2-expQk', JSON.stringify(expQk)); } catch (e) {} });
const EXP_CURTO = { sep: 'Separador', atac: 'Atacado', fifo: 'FIFO', pesos: 'Pesos', cUni: 'Conf. unid.', cPeso: 'Conf. peso', cTot: 'Conf. total' };
const ICO = { down: '<svg viewBox="0 0 24 24"><path d="M12 4v12M6 10l6 6 6-6M4 20h16"/></svg>', doc: '<svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7zM15 3v4h4"/></svg>', rep: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/></svg>', pdf: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z"/></svg>', xls: '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4zM4 10h16M10 4v16"/></svg>', mail: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4zM4 7l8 6 8-6"/></svg>', cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>' };
function escolherDiaPadrao() {
  const ds = diasDisponiveis(); if (!ds.length) return null;
  const hoje = S.turno || isoHoje(); if (ds.indexOf(hoje) >= 0) return hoje;
  const prox = ds.find(d => d >= hoje); return prox || ds[ds.length - 1];
}
TELAS.expedicao = function () {
  // F-550: o turno trocou (Novo dia, ou a nuvem trouxe o de hoje num PC que abriu com o velho): a tela vai para o dia dele, como a Contagem (F-205). Antes ficava no dia antigo e o KG digitado ia para lá. Dia escolhido à mão continua enquanto o turno for o mesmo
  if (!expData || (expTurno !== null && expTurno !== S.turno) || diasDisponiveis().indexOf(expData) < 0) { const d = escolherDiaPadrao(); if (expData && d !== expData) { expSel = null; if (expTurno !== null && expTurno !== S.turno) trocaGuardar('exp', trocaDia(TROCA.exp, expData, expCriado, jtCheio((expDia(expData) || {}).L))); } expData = d; } expTurno = S.turno; expCriado = S.criado;   // F-553: solta o cursor e mostra a faixa "Voltar para"
  const adm = typeof segAdmin !== 'function' || segAdmin(), abas = [['dia', 'Dia']].concat(adm ? [['mes', 'Abrir mês'], ['equipe', 'Equipe e lojas']] : []);   // encarregado: só o dia
  if (!adm) expAba = 'dia';
  let h = '<div class="tabs" style="margin-top:-4px">' + abas.map(a => '<button data-ea="' + a[0] + '" class="' + (expAba === a[0] ? 'on' : '') + '">' + a[1] + '</button>').join('') + '</div>';
  if (expAba === 'mes') h += telaAbrirMes(); else if (expAba === 'equipe') h += telaExpEquipe(); else h += telaExpDia();
  $('v-expedicao').innerHTML = h;
};
function telaExpDia() {
  if (!expData) { const ym = proxMes();
    return topo('Expedição do dia', 'Nenhum mês aberto ainda.') + '<div class="empty"><p style="margin:0 0 12px">Abra o mês para criar os dias de trabalho (segunda a sexta, com feriados marcados).</p><button class="bt pri" data-abrir="' + ym + '">' + ICO.cal + ' Abrir ' + esc(nomeMes(ym).toLowerCase()) + '</button></div>'; }
  const ds = diasDisponiveis(), ymD = expData.slice(0, 7), c = mesCfg(ymD), tipo = c && c.dias[expData];
  let h = faixaTrocaDia(TROCA.exp, expData) + topo('Expedição do dia', esc(dataLonga(expData)) + (tipo === 'x' ? ' · dia extra' : tipo === 'f' ? ' · ' + esc(c.nomes[expData] || 'feriado') : '') + ' · turno noturno' + (S.recs.length && S.turno === expData ? ' · <span class="liga">ligado à Separação e à Pesagem do turno: células com borda azul atualizam sozinhas; o que você digitar aqui fica</span>' : ''),
    '<div class="bar" style="margin:0"><select class="in" id="expDs" title="Dia">' + ds.map(d => '<option value="' + d + '"' + (d === expData ? ' selected' : '') + '>' + esc(dataLonga(d).replace('-feira', '')) + '</option>').join('') + '</select>' +
    '<button class="bt" id="expPrevD" title="Dia anterior">‹</button><button class="bt" id="expProxD" title="Próximo dia">›</button>' +
    '<button class="bt" id="expApp"' + (S.recs.length ? '' : ' disabled title="Sem turno importado na Triagem"') + '>' + ICO.down + 'Puxar do dia do app</button>' +
    '<label class="bt" for="expDocx">' + ICO.doc + 'Importar memória</label><input type="file" id="expDocx" accept=".docx" multiple hidden>' +
    '<button class="bt" id="expRep">' + ICO.rep + 'Repetir conferentes do dia anterior</button>' +
    (typeof segAdmin !== 'function' || segAdmin() ? botaoTrazerMes('expXlD') : '') +
    '<button class="bt pri" id="expPdf">' + ICO.pdf + 'PDF do dia</button></div>');
  h += '<div id="expK"></div>';
  h += '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Lançar por colaborador</h3><span class="sub">Quando alguém te passa várias lojas de uma vez</span></div><div class="bd"><div class="quick">' +
    '<label class="f">Colaborador<select class="in" id="qkN">' + expM().equipe.map(n => '<option' + (n === expQk.n ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>' +
    '<label class="f">Coluna<select class="in" id="qkK">' + EXP_COLS.map(c => '<option value="' + c[0] + '"' + (c[0] === expQk.k ? ' selected' : '') + '>' + c[1] + '</option>').join('') + '</select></label>' +
    '<label class="f"><span id="qkLb">' + (EXP_CONF.indexOf(expQk.k) >= 0 ? 'Lojas (ou “todas”)' : 'Lojas e itens — loja:itens') + '</span><input class="in mono" id="qkT" placeholder="' + (EXP_CONF.indexOf(expQk.k) >= 0 ? '1 2 3 6 7  ou  todas' : '12:2  15:1  16:2') + '" autocomplete="off"></label>' +
    '<button class="bt pri" id="qkGo">Lançar</button></div>' +
    '<div class="bar" style="margin:8px 0 0;gap:14px"><span class="hint" id="qkHint">' + (EXP_CONF.indexOf(expQk.k) >= 0 ? 'Números das lojas separados por espaço. “todas” = lojas atendidas no dia.' : 'Loja sem “:itens” usa a quantidade padrão →') + '</span>' +
    ('<span id="qkExtra" style="display:' + (EXP_CONF.indexOf(expQk.k) >= 0 ? 'none' : 'contents') + '"><label class="f" style="flex-direction:row;align-items:center;gap:6px">Itens padrão<input class="in" id="qkQ" inputmode="numeric" style="width:64px" value="' + esc(expQk.q) + '"></label>' +
      '<span class="seg" id="qkM"><button data-m="junto" class="' + (expQk.modo === 'junto' ? 'on' : '') + '">Junto com quem já está (vírgula)</button><button data-m="sep" class="' + (expQk.modo === 'sep' ? 'on' : '') + '">Separado (+)</button></span></span>') + '</div></div></div>';
  h += '<div class="xsplit"><div class="card"><div class="hd"><h3>Lojas</h3><span class="sub">Clique numa célula para lançar · setas movem · Delete apaga</span><div class="r" id="expPills"></div></div><div class="tw" style="border:0;border-radius:0 0 8px 8px;box-shadow:none"><table class="lt ex"><thead><tr><th>Loja</th>' +
    EXP_COLS.map(c => '<th>' + EXP_CURTO[c[0]] + '</th>').join('') + '<th class="n">Itens</th><th class="n">KG</th><th title="Passe o mouse no ● para ver o alerta">!</th></tr></thead><tbody id="expTb"></tbody></table></div></div>' +
    '<div class="card pn" id="expPn"></div></div>';
  h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Por colaborador no dia</h3></div><div id="expCol"></div></div>';
  h += '<div class="card" style="margin-top:16px" id="expNsC"><div class="hd"><h3>Pedido que não foi separado</h3><span class="sub">Não separar, não separou, atacado desmarcado ou tirado — e quem decidiu</span></div><div id="expNs"></div></div>';
  setTimeout(() => { atualizarDia(); desenharPainel(); }, 0);
  return h;
}
function atualizarDia() {
  if (!$('expTb')) return;
  const X = calcExp(expDia(expData)), T = X.T, tot = X.L.length, ok = X.L.filter(x => x.itens !== '' && !x.alertas.length).length, vz = X.L.filter(x => x.itens === '' && !x.kg).length, md = mediaItens(expData);
  $('expK').innerHTML = kpiStrip([['Itens separados', nf(T.itens, 0), md ? delta(T.itens, md, 'vs. média') : ''], ['Peso total', nf(T.kg, 0) + ' kg', T.lotes ? esc(T.lotes) + ' lotes' : ''], ['Lojas separadas', T.lojas + ' <small>/ ' + tot + '</small>', 'com separador'], ['Lojas conferidas', T.conf, 'conferente total'], ['Conferências', nf(X.C.reduce((a, c) => a + c.totConf, 0), 0), 'unid. + peso + total'], ['Pendências', T.pend, T.pend ? 'ver alertas' : 'nenhuma', T.pend ? 'bad' : '']]);
  $('expPills').innerHTML = '<span class="st ok">' + ok + ' ok</span>' + (T.pend ? '<span class="st bad">' + T.pend + ' com alerta</span>' : '') + (vz ? '<span class="st">' + vz + ' sem lançamento</span>' : '');
  $('expTb').innerHTML = X.L.map(x => '<tr class="' + (x.alertas.length ? 'al' : '') + (x.itens === '' && !x.kg ? ' vazia' : '') + '"><td class="lj">' + esc(x.loja) + (expM().lojas.indexOf(x.loja) < 0 ? ' <small class="st w" title="Loja fora da lista, entrou porque está no pedido de hoje">nova</small>' : '') + '</td>' +
    EXP_COLS.map(c => { const v = x.r[c[0]] || '', ac = c[0] === 'pesos' && x.rend && x.rend.tot ? '<div class="acg" title="Cortes do Rendimento carne lançados neste dia">+ ' + esc(x.rend.txt) + ' · açougue</div>' : '', sel = expSel && expSel.l === x.loja && expSel.k === c[0], au = v && celAuto(expData, x.loja, c[0]); return '<td><div class="cell' + (v ? '' : ' vz') + (sel ? ' sel' : '') + (au ? ' au' : '') + '" data-cl="' + esc(x.loja) + '" data-ck="' + c[0] + '" title="' + esc(v) + (au ? '\n(vem da Separação do turno — atualiza sozinho)' : '') + '">' + tagsCel(c[0], v) + '</div>' + ac + '</td>'; }).join('') +
    '<td class="n"><b>' + (x.itens === '' ? '' : x.itens) + '</b></td><td class="n"><input class="in" data-kg="' + esc(x.loja) + '" inputmode="text" placeholder="kg ou conta" title="Aceita conta: 24,9+101,1" style="width:90px" value="' + (pos(x.r.kg) ? f3(x.r.kg) : '') + '"' + (x.r.nota ? ' title="' + esc(x.r.nota) + '"' : '') + '>' + (x.rend && x.rend.kg ? '<div class="acg">+ ' + f3(x.rend.kg) + ' kg açougue</div>' : '') + '</td>' +
    '<td>' + (x.alertas.length ? '<span class="alrt" title="' + esc(x.alertas.join('\n')) + '">●' + (x.alertas.length > 1 ? ' ' + x.alertas.length : '') + '</span>' : x.info.length ? '<span class="hint" title="' + esc(x.info.join('\n')) + '">ⓘ</span>' : '') + '</td></tr>').join('');
  $('expCol').innerHTML = tabelaColab(X.C.filter(c => c.itens || c.totConf)).replace('class="tw"', 'class="tw" style="border:0;box-shadow:none;border-radius:0 0 8px 8px"');
  if (!X.C.some(c => c.itens || c.totConf)) $('expCol').innerHTML = '<div class="bd hint">Nada lançado neste dia.</div>';
  const NS = (expDia(expData) || {}).naoSep || [];
  $('expNs').innerHTML = NS.length ? '<div class="tw" style="border:0;box-shadow:none;border-radius:0 0 8px 8px"><table class="lt"><thead><tr><th>Loja</th><th>Produto</th><th class="n">Pedido</th><th>O que aconteceu</th><th>Por</th></tr></thead><tbody>' + NS.map(x => '<tr><td>' + esc(x.loja) + '</td><td>' + esc(x.prod) + ' <span class="hint">' + esc(x.cod) + '</span></td><td class="n">' + esc(x.q) + '</td><td>' + esc(x.motivo) + '</td><td>' + esc(x.por) + (x.em ? ' <span class="hint">' + esc(new Date(x.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })) + '</span>' : '') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="bd hint">Tudo o que foi pedido foi separado.</div>';
  if (!expSel) desenharPainel();
}
function mediaItens(d) { const ds = datasExp().filter(x => x.slice(0, 7) === d.slice(0, 7) && x !== d); if (!ds.length) return 0; return ds.reduce((a, x) => a + calcExp(expDia(x)).T.itens, 0) / ds.length; }
function delta(v, base, txt) { if (!base) return ''; const p = (v - base) / base * 100; return '<span class="' + (p >= 0 ? 'up' : 'dn') + '">' + (p >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(p), 0) + '%</span> ' + txt; }
function kpiStrip(L) { return '<div class="kpis">' + L.map(k => '<div class="kpi k2' + (k[3] ? ' ' + k[3] : '') + '"><span>' + k[0] + '</span><b>' + k[1] + '</b><i>' + (k[2] || '&nbsp;') + '</i></div>').join('') + '</div>'; }
function desenharPainel() {
  const p = $('expPn'); if (!p) return;
  if (!expSel) { const X = calcExp(expDia(expData)), al = X.L.filter(x => x.alertas.length);
    p.innerHTML = '<div class="bd"><h4 style="margin:0 0 6px;font-size:14px">Lançamento</h4><p class="hint" style="margin:0 0 10px">Clique numa célula da tabela. Aqui aparece a equipe para marcar quem fez e quantos itens.</p><p class="hint" style="margin:0">Regra: <b>vírgula</b> = separaram juntos, vale o maior número; <b>+</b> = grupos diferentes, soma.</p>' +
      (al.length ? '<h4 style="margin:16px 0 6px;font-size:13px">Alertas do dia</h4>' + al.map(x => '<div class="al"><span class="dot bad"></span><span><b>Loja ' + esc(x.loja) + '</b> · ' + esc(x.alertas.join(' · ').toLowerCase()) + '</span></div>').join('') : '') + '</div>'; return; }
  const { l, k } = expSel, conf = EXP_CONF.indexOf(k) >= 0, v = expLinha(expDia(expData), l)[k] || '';
  const marc = {}; if (conf) lerConf(v).forEach(n => { marc[n] = true; }); else gruposDe(v).forEach(g => g.forEach(x => { marc[x.n] = x.q == null ? '' : x.q; }));
  if (!conf) expPn.modo = v.indexOf('+') >= 0 ? 'sep' : 'junto';
  const eq = expM().equipe.slice(); Object.keys(marc).forEach(n => { if (eq.indexOf(n) < 0) eq.push(n); });
  p.innerHTML = '<div class="bd"><h4>Loja ' + esc(l) + ' · ' + EXP_CURTO[k] + '</h4><div class="sub">' + (conf ? 'Marque quem conferiu' : 'Marque quem fez e a quantidade de itens') + '</div>' +
    '<div class="elst" id="pnL">' + eq.map(n => { const on = marc[n] !== undefined; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" data-pn="' + esc(n) + '"' + (on ? ' checked' : '') + '>' + esc(n) + (conf ? '' : '<input class="in q" data-pq="' + esc(n) + '" inputmode="numeric" placeholder="itens" value="' + (on && marc[n] !== true ? marc[n] : '') + '">') + '</label>'; }).join('') + '</div>' +
    (conf ? '<div class="bar" style="margin:12px 0 0"><button class="bt sm" id="pnTodas">Aplicar em todas as lojas atendidas</button></div>' :
      '<div class="rule" id="pnR"><button data-r="junto" class="' + (expPn.modo === 'junto' ? 'on' : '') + '"><b>Mesmo grupo</b>separaram juntos — vale o maior</button><button data-r="sep" class="' + (expPn.modo === 'sep' ? 'on' : '') + '"><b>Grupos separados</b>cada um soma</button></div>') +
    '<div class="hint" style="margin-top:' + (conf ? '12px' : '0') + '">Fica registrado como (pode editar):</div><input class="in prev" id="pnTxt" value="' + esc(v) + '">' +
    '<div class="bar" style="margin:0"><button class="bt sm" id="pnLimpa">Limpar célula</button><button class="bt sm" id="pnFecha">Fechar</button></div></div>';
}
function lerPainel(refazer) {
  const { k } = expSel, conf = EXP_CONF.indexOf(k) >= 0, nomes = [];
  document.querySelectorAll('#pnL [data-pn]').forEach(c => { if (c.checked) nomes.push(c.dataset.pn); });
  if (conf) return nomes.join(', ');
  const q = n => { const el = document.querySelector('#pnL [data-pq="' + n + '"]'); return el && /^\d+$/.test(el.value) ? Number(el.value) : null; };
  const it = nomes.map(n => ({ n, q: q(n) }));
  // F-167 (25/12): célula com grupos diferentes (ex.: "A 10, B 8 + C 5") não é remontada; só muda o nome mexido
  const G = gruposDe(expLinha(expDia(expData), expSel.l)[k] || '');
  if (!refazer && G.length > 1 && G.some(g => g.length > 1)) {
    const novo = new Map(it.map(x => [x.n, x.q])), ja = new Set();
    const F = G.map(g => g.filter(x => novo.has(x.n)).map(x => { ja.add(x.n); return { n: x.n, q: novo.get(x.n) }; })).filter(g => g.length);
    it.filter(x => !ja.has(x.n)).forEach(x => F.push([x]));
    return textoGrupos(F);
  }
  return textoGrupos(expPn.modo === 'sep' ? it.map(x => [x]) : [it]);
}
function salvarPainel(refazer, foco) { if (!expSel) return; const { l, k } = expSel, d = expData; gravarCelPergunta(d, l, k, lerPainel(refazer), () => { const r = expLinha(expDia(d), l); if ($('pnTxt') && expSel && expSel.l === l && expSel.k === k) $('pnTxt').value = r[k] || ''; atualizarDia(); }, foco || '#pnTxt'); }
function moverSel(dl, dk) {
  const L = calcExp(expDia(expData)).L.map(x => x.loja), K = EXP_COLS.map(c => c[0]);
  if (!expSel) expSel = { l: L[0], k: K[0] };
  else { const i = Math.max(0, Math.min(L.length - 1, L.indexOf(expSel.l) + dl)), j = Math.max(0, Math.min(K.length - 1, K.indexOf(expSel.k) + dk)); expSel = { l: L[i], k: K[j] }; }
  atualizarDia(); desenharPainel();
  const c = document.querySelector('#expTb .cell.sel'); if (c) c.scrollIntoView({ block: 'nearest' });
  // F-182 (24/12): marcou célula pela seta, o cursor sai do botão — senão o Enter repetiria o botão e o Delete não apagaria
  const f = document.activeElement; if (f && f.closest && f.closest('button, a, label, summary, [role=button]')) f.blur();
}
/** Onde cadastrar os nomes, conforme quem está usando. */
function ondeEquipe() { return typeof segAdmin !== 'function' || segAdmin() ? 'Cadastre os nomes em Expedição → Equipe e lojas.' : 'Peça ao administrador para cadastrar os nomes em Expedição → Equipe e lojas.'; }
function lancarRapido() {
  const nome = $('qkN').value, k = $('qkK').value, conf = EXP_CONF.indexOf(k) >= 0, txt = $('qkT').value.trim(), qp = Number(($('qkQ') ? $('qkQ').value : '').replace(/\D/g, '')) || null;
  if (!nome && $('qkN').options.length) { aviso('Nada foi lançado: quem estava escolhido saiu da equipe em outro PC. Escolha o colaborador de novo.', 'bad'); $('qkN').focus(); return; }   // F-602
  if (!nome) { aviso('Nada foi lançado: não há colaborador na lista. ' + ondeEquipe(), 'bad'); return; }   // F-390 (26/12)
  if (!txt) { aviso('Digite as lojas.', 'bad'); return; }
  const quebrado = !conf && txt.match(/\d+[:=x\-]\d+[.,]\d+(?![\d:=x\-])/i);   // "2:15,5" gravava 15 na loja 2 e lia o "5" como outra loja
  if (quebrado) { aviso('"' + quebrado[0] + '": itens são número inteiro. Nada foi lançado; separe as lojas com espaço.', 'bad'); return; }
  const dia = expDia(expData, true), X = calcExp(dia), todas = X.L.filter(x => x.itens !== '' || x.kg).map(x => x.loja), lojas = expM().lojas, err = [], feitas = [];
  let itens = [];
  if (/^todas$/i.test(txt) && !todas.length && EXP_CONF.indexOf(expQk.k) >= 0) { aviso('Nenhuma loja atendida neste dia: nada a lançar.', 'bad'); return; }
  if (/^todas$/i.test(txt)) itens = (todas.length ? todas : lojas).map(l => ({ l, q: qp }));
  else txt.split(/[\s,;]+/).filter(Boolean).forEach(tk => { const m = tk.match(/^(\d+)(?:[:=x\-](\d+))?$/i); if (!m) { err.push(tk); return; } itens.push({ l: String(Number(m[1])), q: m[2] ? Number(m[2]) : qp }); });
  const vai = itens.filter(x => { if (lojas.indexOf(x.l) < 0) { err.push('loja ' + x.l); return false; } if (!conf && x.q == null) { err.push(x.l + ' sem itens'); return false; } return true; }), d0 = expData, modo = expQk.modo;
  const cel = x => addNome(expLinha(expDia(d0), x.l)[k] || '', nome, x.q, modo, conf), passa = [...new Set(vai.map(x => expPassa(d0, x.l, k, cel(x))).filter(Boolean))];
  const grava = () => {
  vai.forEach(x => { gravarCel(d0, x.l, k, cel(x)); feitas.push(x.l); });
  if (feitas.length) { if ($('qkT')) $('qkT').value = ''; atualizarDia(); desenharPainel(); }
  const alto = itens.filter(x => x.q > 500 && feitas.includes(x.l));
  if (alto.length) err.push('CONFIRA a quantidade muito alta: ' + alto.map(x => x.l + ':' + x.q).join(', '));
  aviso((feitas.length ? nome + ' lançado em ' + feitas.length + ' loja(s) · ' + EXP_CURTO[k] : 'Nada lançado') + (err.length ? '. Não entendi: ' + err.join(', ') : '.'), err.length ? 'bad' : undefined);
  };
  if (passa.length) perguntarItens(passa, grava); else grava();   // cancelou: o que foi digitado continua no campo
}
function repetirConferentes() {
  // último dia com conferente de unidades ou total (o Conf. peso automático sozinho não conta)
  const ds = diasDisponiveis().filter(d => d < expData && expDia(d)).reverse(), ant = ds.find(d => Object.keys(expDia(d).L).some(l => expDia(d).L[l].cUni));
  if (!ant) { aviso('Não achei dia anterior com conferentes.', 'bad'); return; }
  const dia = expDia(expData, true), alvo = Object.keys(dia.L).length ? Object.keys(dia.L) : Object.keys(expDia(ant).L); let n = 0;
  alvo.forEach(l => { const a = expDia(ant).L[l]; if (!a) return; ['cUni', 'cPeso'].forEach(k => { /* Conf. total nunca é automático */ const r = dia.L[l] || {}; if (a[k] && !r[k]) { gravarCel(expData, l, k, a[k]); n++; } }); });
  atualizarDia(); desenharPainel(); aviso(n ? n + ' célula(s) de conferente copiadas de ' + br(ant) + ' (só onde estava vazio).' : 'Nada para copiar: as células já estavam preenchidas.');
}

/* ---------- Abrir mês ---------- */
function telaAbrirMes() {
  const abertos = Object.keys(expM().meses).sort(), opc = [...new Set([proxMes(), isoHoje().slice(0, 7)].concat(abertos))].sort();
  if (!expMes) expMes = abertos.length ? abertos[abertos.length - 1] : proxMes();
  const c = mesCfg(expMes), cfg = c || (window._mesRasc && window._mesRasc[expMes]) || mesPadrao(expMes), ut = Object.values(cfg.dias).filter(x => x === 'u').length, ex = Object.values(cfg.dias).filter(x => x === 'x').length, fe = Object.values(cfg.dias).filter(x => x === 'f').length;
  let h = topo('Abrir mês', 'Cria os dias de trabalho do mês. Segunda a sexta entram como dia útil e os feriados nacionais já vêm marcados. Clique num dia para mudar.',
    '<div class="bar" style="margin:0"><select class="in" id="mesSel">' + opc.map(m => '<option value="' + m + '"' + (m === expMes ? ' selected' : '') + '>' + nomeMes(m) + (mesCfg(m) ? ' · aberto' : '') + '</option>').join('') + '</select>' +
    botaoTrazerMes('expXlM') + (c ? '<button class="bt" id="mesXls">' + ICO.xls + 'Planilha do mês (.xlsx)</button><button class="bt pri" data-irdia="' + expMes + '">Ir para os lançamentos</button>' : '<button class="bt pri" data-abrir="' + expMes + '">' + ICO.cal + 'Abrir ' + esc(nomeMes(expMes).toLowerCase()) + '</button>') + '</div>');
  h += kpiStrip([['Situação', c ? 'Aberto' : 'Não aberto', c && c.aberto ? 'em ' + br(c.aberto) : 'confira e clique em Abrir'], ['Dias úteis', ut, 'segunda a sexta'], ['Dias extras', ex, 'sábado/domingo trabalhado'], ['Feriados e folgas', fe, 'sem expedição'], ['Dias lançados', datasExp().filter(d => d.slice(0, 7) === expMes).length, 'com dados']]);
  const ds = diasDoMes(expMes), pad = (new Date(ds[0] + 'T12:00:00').getDay() + 6) % 7, hj = isoHoje(), lanc = new Set(datasExp());
  h += '<div class="card"><div class="hd"><h3>' + esc(nomeMes(expMes)) + '</h3><div class="r leg"><span><i style="background:var(--accSoft);border:1px solid var(--acc)"></i>Dia útil / extra</span><span><i style="background:var(--warnSoft)"></i>Feriado / folga</span><span><i style="background:var(--ok)"></i>Lançado</span></div></div><div class="bd"><div class="cal">' +
    ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(d => '<div class="dh">' + d + '</div>').join('') + '<div class="vz"></div>'.repeat(pad) +
    ds.map(d => { const t = cfg.dias[d], w = new Date(d + 'T12:00:00').getDay(), fds = w === 0 || w === 6;
      return '<button data-cd="' + d + '" class="' + (t === 'u' ? 'ut' : t === 'x' ? 'ut ex' : t === 'f' ? 'fe' : '') + (lanc.has(d) ? ' lc' : '') + (d === hj ? ' hj' : '') + '"><b>' + Number(d.slice(8)) + '</b><small>' + (t === 'u' ? 'útil' : t === 'x' ? 'extra' : t === 'f' ? esc(cfg.nomes[d] || 'folga') : fds ? '—' : '') + '</small></button>'; }).join('') + '</div>' +
    '<p class="hint" style="margin:12px 0 0">Dia útil → clique para virar feriado/folga. Sábado ou domingo → clique para virar dia extra. ' + (c ? 'As mudanças são salvas na hora.' : 'Nada é salvo até clicar em “Abrir”.') + '</p></div></div>';
  if (c) h += '<p class="hint" style="margin-top:12px">A planilha do mês (.xlsx) traz uma aba por dia, uma por semana, o resumo do mês e a equipe. Suba no Google Drive como cópia. Na versão do GitHub, a cópia vai direto para o Drive.</p>';
  return h;
}
function telaExpEquipe() {
  const E = expM();
  return topo('Equipe e lojas', 'Quem aparece nas listas de lançamento, a ordem das tabelas e as lojas do controle.', '<div class="bar" style="margin:0"><label class="bt" for="expXl">' + ICO.xls + 'Trazer planilha mensal antiga (.xlsx)</label><input type="file" id="expXl" accept=".xlsx" hidden></div>') +
    '<div class="card"><div class="bd"><div class="flds" style="align-items:flex-start"><label class="f" style="flex:1 1 300px">Equipe (um nome por linha)<textarea class="in" id="expEq" rows="14" style="min-height:280px">' + esc(E.equipe.join('\n')) + '</textarea></label>' +
    '<label class="f" style="flex:1 1 220px">Lojas (um número por linha)<textarea class="in" id="expLj" rows="14" style="min-height:280px">' + esc(E.lojas.join('\n')) + '</textarea></label>' +
    '<label class="f" style="flex:1 1 260px">Conferente automático de PESOS<input class="in" id="expCA" value="' + esc(E.confAuto) + '" placeholder="vazio = desligado"><span class="hint">Quando esse nome aparece em PESOS, entra sozinho em CONF. PESO.</span></label></div>' +
    '<div class="bar" style="margin:14px 0 0"><button class="bt pri" id="expEqSalvar">Salvar equipe e lojas</button><span class="hint">Nome fora da equipe aparece como alerta “fora da equipe”.</span></div></div></div>';
}

/* ---------- eventos da Expedição ---------- */
$('v-expedicao').addEventListener('click', async e => {
  const t = e.target;
  const a = t.closest('[data-ea]'); if (a) { expAba = a.dataset.ea; expSel = null; desenhar(); return; }
  const ab = t.closest('[data-abrir]'); if (ab) { const ym = ab.dataset.abrir, cfg = expM().meses[ym] = mesCfg(ym) || (expMes === ym && window._mesRasc && window._mesRasc[ym]) || mesPadrao(ym); cfg.aberto = isoHoje(); salvar(); expMes = ym; expAba = 'dia'; expData = null; desenhar(); aviso(nomeMes(ym) + ' aberto: ' + diasTrab(ym).length + ' dias de trabalho.'); return; }
  const ir = t.closest('[data-irdia]'); if (ir) { const ds = diasTrab(ir.dataset.irdia); expData = ds.find(d => d >= isoHoje()) || ds[0]; expAba = 'dia'; desenhar(); return; }
  const cd = t.closest('[data-cd]'); if (cd) { const d = cd.dataset.cd, ym = d.slice(0, 7); window._mesRasc = window._mesRasc || {};
    const cfg = mesCfg(ym) || (window._mesRasc[ym] = window._mesRasc[ym] || mesPadrao(ym)), w = new Date(d + 'T12:00:00').getDay(), fds = w === 0 || w === 6, at = cfg.dias[d];
    if (fds) { if (at === 'x') delete cfg.dias[d]; else cfg.dias[d] = 'x'; } else cfg.dias[d] = at === 'u' ? 'f' : 'u';
    if (mesCfg(ym)) salvar(); desenhar(); return; }
  const cel = t.closest('[data-cl]'); if (cel) { expSel = { l: cel.dataset.cl, k: cel.dataset.ck }; atualizarDia(); desenharPainel(); return; }
  const rr = t.closest('[data-r]'); if (rr && expSel) { expPn.modo = rr.dataset.r; document.querySelectorAll('#pnR button').forEach(b => b.classList.toggle('on', b === rr)); salvarPainel(true); return; }
  const qm = t.closest('#qkM [data-m]'); if (qm) { expQk.modo = qm.dataset.m; document.querySelectorAll('#qkM button').forEach(b => b.classList.toggle('on', b === qm)); return; }
  if (t.id === 'qkGo') { lancarRapido(); return; }
  if (t.id === 'pnLimpa' && expSel) { gravarCel(expData, expSel.l, expSel.k, ''); atualizarDia(); desenharPainel(); return; }
  if (t.id === 'pnFecha') { expSel = null; atualizarDia(); desenharPainel(); return; }
  if (t.id === 'pnTodas' && expSel) { const v = expLinha(expDia(expData), expSel.l)[expSel.k] || ''; if (!v) { aviso('Marque os conferentes primeiro.', 'bad'); return; }
    const k = expSel.k, ls = calcExp(expDia(expData)).L.filter(x => k === 'cPeso' ? (x.r.pesos || x.kg) : k === 'cUni' ? (x.r.sep || x.r.atac || x.r.fifo) : (x.itens !== '' || x.kg)).map(x => x.loja);   // F-171: peso só onde teve peso, unidades só onde teve unidades
    ls.forEach(l => gravarCel(expData, l, expSel.k, addNomes(expLinha(expDia(expData), l)[expSel.k] || '', v)));
    atualizarDia(); aviso(EXP_CURTO[expSel.k] + ' aplicado em ' + ls.length + ' loja(s).'); return; }
  if (t.id === 'expPrevD' || t.id === 'expProxD') { const ds = diasDisponiveis(), i = ds.indexOf(expData) + (t.id === 'expPrevD' ? -1 : 1); if (ds[i]) { expData = ds[i]; expSel = null; desenhar(); } return; }
  const tv = t.closest('[data-trocavolta],[data-trocafica]'); if (tv) { trocaGuardar('exp'); if (tv.dataset.trocavolta) { expData = tv.dataset.trocavolta; expSel = null; } desenhar(); return; }
  if (t.id === 'expRep') { repetirConferentes(); return; }
  // F-168 (25/12): o peso do app é do turno aberto; vai para o dia dele, não para o dia que está na tela
  if (t.id === 'expApp') { if (S.turno && expData !== S.turno) { expData = S.turno; expSel = null; desenhar(); aviso('Mostrando o dia ' + br(S.turno) + ', que é o do turno aberto no app.'); }
    const P = expDoApp(), kgL = {}; ordL(P).forEach(l => { if (P[l].kg) kgL[l] = P[l]; });
    const quemPesa = normE(expM().confAuto);   // sem conferente automático, Pesos fica vazio: o app não escolhe um nome (F-391, 26/12)
    escolherModo('Puxar do dia do app (' + turnoBR() + ')', Object.keys(kgL).length + ' loja(s) com peso líquido na memória de cálculo do app. ' + (quemPesa ? 'Também preenche Pesos com “' + esc(quemPesa) + ' + nº de lotes” e, só onde estiver vazio,' : '<b>Pesos fica sem nome</b>: não há conferente automático em Equipe e lojas. Também preenche, só onde estiver vazio,') + ' Separador com os colaboradores anotados na Separação (nº de produtos unitários) e Atacado (nº de produtos do atacado).', modo => {
      // Pesos automático: só se estiver vazio ou se ainda for o próprio valor automático anterior ("NOME n" com n = lotes de antes).
      const antes = {}; Object.keys(kgL).forEach(l => { const r0 = expLinha(expDia(expData), l); antes[l] = { pesos: normE(r0.pesos), lotes: r0.lotes || 0 }; });
      const res = lancarKg(expData, kgL, modo), dia = expDia(expData, true); let ns = 0, np = 0;
      if (quemPesa) Object.keys(kgL).forEach(l => { const r = dia.L[l]; if (!r || !r.lotes) return; const a = antes[l];
        if (!a.pesos || a.pesos === quemPesa + ' ' + a.lotes) { const novo = quemPesa + ' ' + r.lotes; if (normE(r.pesos) !== novo) { r.pesos = novo; syncConfPeso(r, expData); np++; } } });
      ordL(P).forEach(l => { const p = P[l]; if (!p.colab) return; const nomes = lerConf(normLanc(p.colab, true)); if (!nomes.length) return; const r = dia.L[l] = dia.L[l] || {};
        if (!r.sep && p.nU) { r.sep = nomes.map(n => n + ' ' + p.nU).join(', '); ns++; } if (!r.atac && p.nA) r.atac = nomes.map(n => n + ' ' + p.nA).join(', '); });
      salvar(); desenhar(); aviso(resumoLanc(res) + (np ? ' Pesos preenchido em ' + np + ' loja(s).' : '') + (ns ? ' Separador preenchido em ' + ns + ' loja(s).' : '')); }, Object.keys(kgL)); return; }
  if (t.id === 'expPdf') { const doc = gerarPdf([folhaExpDia(expData)], 'l'); if (doc) await baixarArquivo('EXPEDICAO_' + expData.replace(/-/g, '') + '.pdf', doc.output('arraybuffer')); return; }
  if (t.id === 'mesXls') { if (!window.XLSX) { aviso(semLib('o gerador de planilha'), 'bad'); return; } await baixarArquivo('CONTROLE_DE_EXPEDICAO_' + nomeMes(expMes).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\W+/g, '_') + '.xlsx', planilhaMes(expMes)); return; }
  if (t.id === 'expEqSalvar') { const E = expM(), eq = [], lj = [];
    $('expEq').value.split('\n').forEach(n => { n = normE(n); if (n && n !== '-' && eq.indexOf(n) < 0) eq.push(n); });
    $('expLj').value.split(/[\s,;]+/).forEach(n => { n = n.replace(/\D/g, ''); if (n && lj.indexOf(n) < 0) lj.push(n); });
    if (!eq.length) { aviso('A equipe não pode ficar vazia.', 'bad'); return; }
    expTrocarEquipe(E, eq); E.lojas = lj.sort((a, b) => Number(a) - Number(b)); E.confAuto = normE($('expCA').value); salvar(); desenhar(); aviso('Equipe e lojas salvas.'); }
});
function addNomes(txt, novos) { let v = txt; lerConf(novos).forEach(n => { v = addNome(v, n, null, 'junto', true); }); return v; }
$('v-expedicao').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.pn !== undefined) { const lb = t.closest('label'); lb.classList.toggle('on', t.checked); const q = lb.querySelector('[data-pq]');
    if (t.checked && q && !q.value) { const outros = [...document.querySelectorAll('#pnL [data-pq]')].map(x => x.value).filter(Boolean); if (outros.length && expPn.modo === 'junto') q.value = outros[outros.length - 1]; setTimeout(() => q.focus(), 0); }
    salvarPainel(); return; }
  if (t.dataset.pq !== undefined) { if (/\D/.test(t.value)) { aviso('Itens: só número inteiro. ' + t.value + ' não foi lançado.', 'bad'); t.value = ''; } salvarPainel(undefined, '#pnL [data-pq="' + CSS.escape(t.dataset.pq) + '"]'); return; }
  if (t.id === 'pnTxt' && expSel) { gravarCelPergunta(expData, expSel.l, expSel.k, t.value, () => { atualizarDia(); desenharPainel(); }, '#pnTxt'); return; }
  if (t.dataset.kg !== undefined) { const dia = expDia(expData, true), l = t.dataset.kg, r = dia.L[l] = dia.L[l] || {}, raw = t.value.trim(), conta = /[-+*/xX×()]/.test(raw.replace(/^[-=]/, '')), mil = semMilhar(raw);   // cada parcela da conta segue a regra do número sozinho: 1.130+200 = 1.330 (F-389, 26/12)
    if (conta && contaV(mil) === '') { aviso('Conta inválida no KG: use números com + − * / (ex.: 24,9+101,1).', 'bad'); atualizarDia(); return; }
    const v = n_(contaV(mil)), dec = contaV(raw);
    if (mil !== raw && v >= 10000 && dec !== '') { atualizarDia();   // "24.925" numa loja: quase sempre é vírgula digitada como ponto
      const poe = n => { if (janelaVolta) janelaVolta.chaves = [cel(seg)]; const au = (dia.auto || {})[l]; if (au) delete au.apagado; r.kg = n; dia.L[l] = r; mexiNoDia(expData, 'K|' + l); salvar(); atualizarDia(); };
      const lj = [...document.querySelectorAll('#expTb input[data-kg]')].map(x => x.dataset.kg), seg = lj[lj.indexOf(l) + 1] || l;
      const cel = x => '#expTb input[data-kg="' + CSS.escape(x) + '"]';
      janela('KG da loja ' + esc(l), '<p>Você digitou <b>' + esc(raw) + '</b>. Qual é o certo?</p>', [[(conta ? nf(dec, 3) : raw.replace('.', ',')) + ' kg', 'pri', () => poe(dec)], [nf(v, 0) + ' kg', '', () => poe(v)], ['Cancelar', '', null]]);
      janelaVolta = { el: t, chaves: [cel(l)] }; return; }   // F-388: a tabela foi refeita. Respondeu: KG da loja de baixo; Cancelar ou Esc: o da mesma loja
    if (v > 50000) aviso('KG muito alto para uma loja: ' + nf(v, 0) + ' kg. Confira.', 'bad');   // F-165
    const au = (dia.auto || {})[l], eraAuto = au && !vaz(au.kg) && r.kg === au.kg; if (au) { if (v > 0) delete au.apagado; else if (eraAuto) au.apagado = 1; }   // o KG automático que a pessoa apagou fica apagado; número digitado por engano, não: volta o da Pesagem (F-383/F-415)
    mexiNoDia(expData, 'K|' + l); if (v > 0) r.kg = Math.round(v * 1000) / 1000; else { delete r.kg; delete r.lotes; delete r.arqs; delete r.nota; } if (!Object.keys(r).length) delete dia.L[l];
    if (!(v > 0) && au && !eraAuto && !au.apagado && !vaz(au.kg) && expData === S.turno && syncExpTurno()) aviso('Loja ' + l + ': voltou o peso da Pesagem, ' + f3(n_(au.kg)) + ' kg. Para deixar vazio, apague de novo.');
    salvar(); atualizarDia(); return; }
  if (t.id === 'expDs') { expData = t.value; expSel = null; trocaGuardar('exp'); desenhar(); return; }
  if (t.id === 'mesSel') { expMes = t.value; desenhar(); return; }
  if (t.id === 'qkN') { expQk.n = t.value; return; }
  // F-270 (25/12): muda no lugar, sem redesenhar — redesenhar a cada letra digitada na lista zerava a busca ("conf. total" parava em "Conf. unidades")
  if (t.id === 'qkK') { expQk.k = t.value; const conf = EXP_CONF.indexOf(expQk.k) >= 0;
    $('qkLb').textContent = conf ? 'Lojas (ou “todas”)' : 'Lojas e itens — loja:itens'; $('qkT').placeholder = conf ? '1 2 3 6 7  ou  todas' : '12:2  15:1  16:2';
    $('qkHint').textContent = conf ? 'Números das lojas separados por espaço. “todas” = lojas atendidas no dia.' : 'Loja sem “:itens” usa a quantidade padrão →'; $('qkExtra').style.display = conf ? 'none' : 'contents'; return; }
  if (t.id === 'qkQ') { if (/\D/.test(t.value.trim())) { aviso('Quantidade padrão: só número inteiro.', 'bad'); t.value = ''; } expQk.q = t.value.trim(); return; }
  if (t.id === 'expDocx' && t.files.length) { const fs = [...t.files]; t.value = ''; importarDocxExp(fs); return; }
  if (/^expXl/.test(t.id) && t.files.length) { const f = t.files[0]; t.value = ''; trazerMesArquivo(f); }
});
/** Botão "Trazer mês da planilha" (planilha CONTROLE DE EXPEDIÇÃO do mês, baixada do Drive em .xlsx). */
function botaoTrazerMes(id) { return '<label class="bt" for="' + id + '" title="A planilha CONTROLE DE EXPEDIÇÃO de um mês (no Drive: Arquivo → Fazer download → Microsoft Excel)">' + ICO.xls + 'Trazer mês da planilha (.xlsx)</label><input type="file" id="' + id + '" accept=".xlsx" hidden>'; }
function trazerMesArquivo(f) {
  lendo(f.arrayBuffer().then(async b => { if (!window.XLSX) throw new Error('sem gerador'); if (typeof copiaAntes === 'function') await copiaAntes('trazer planilha do mês (' + f.name + ')'); const r = importarPlanilhaExp(b);
    if (syncExpTurno()) salvar();
    if (!r.nd) { aviso('Não achei abas “DIA nn” nessa planilha. É a CONTROLE DE EXPEDIÇÃO do mês?', 'bad'); return; }
    const ds = Object.keys(expM().dias).filter(d => r.datas.indexOf(d) >= 0).sort(), lanc = ds.filter(d => datasExp().indexOf(d) >= 0);
    expData = ds.find(d => lanc.indexOf(d) < 0) || ds[ds.length - 1]; expMes = expData.slice(0, 7); expAba = 'dia'; expSel = null;
    if (location.hash !== '#expedicao') location.hash = '#expedicao'; else desenhar();
    aviso(nomeMes(expMes) + ': ' + r.nd + ' dia(s) e ' + r.nl + ' linha(s) de loja trazidos' + (r.eq ? ' · equipe com ' + r.eq + ' nomes' : '') + '. Aberto no dia ' + br(expData) + (lanc.indexOf(expData) < 0 ? ' (ainda sem lançamento)' : '') + '. Relatórios em Painel da expedição.'); }))
    .catch(er => aviso('Não consegui ler a planilha: ' + er.message, 'bad'));
}
$('v-expedicao').addEventListener('input', e => { if (e.target.dataset.pq !== undefined && expSel) { if (/\D/.test(e.target.value)) { aviso('Itens: só número inteiro (ex.: 15).', 'bad'); e.target.setAttribute('aria-invalid', 'true'); return; }   // F-162: "1,5" não vira 15
    e.target.removeAttribute('aria-invalid'); const cb = e.target.closest('label').querySelector('[data-pn]'); if (e.target.value && !cb.checked) { cb.checked = true; cb.closest('label').classList.add('on'); }
    // enquanto digita vai gravando; número que passa do pedido espera a pessoa sair do campo, e aí pergunta. O pedaço já gravado (o 5 de 50) sai na hora: nem Esc, nem F5, nem a tela de senha deixam ele para trás (F-529)
    if (!expPassa(expData, expSel.l, expSel.k, lerPainel())) { salvarPainel(); if (expEra) expEra.ult = expLinha(expDia(expData), expSel.l)[expSel.k] || ''; } else if (expEra && expEra.d === expData && expEra.l === expSel.l && expEra.k === expSel.k) expVolta(); } });
$('v-expedicao').addEventListener('focusin', e => { if (e.target.dataset && e.target.dataset.pq !== undefined && expSel) { const v = expLinha(expDia(expData), expSel.l)[expSel.k] || ''; expEra = { d: expData, l: expSel.l, k: expSel.k, v, ult: v }; } });
$('v-expedicao').addEventListener('keydown', e => { if (e.target.id === 'qkT' && e.key === 'Enter') { e.preventDefault(); lancarRapido(); } if (e.target.dataset && e.target.dataset.pq !== undefined && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
document.addEventListener('keydown', e => {
  if (telaAtual !== 'expedicao' || expAba !== 'dia' || !expData) return;
  // F-164 (24/12): Esc dentro do painel da célula grava, tira o cursor do campo e a célula continua marcada (as setas voltam a andar na grade)
  if (e.key === 'Escape' && $('modal').hidden && e.target.closest && e.target.closest('#expPn') && e.target.tagName === 'INPUT') { e.preventDefault(); if (e.target.id === 'pnTxt' && expSel) e.target.value = expLinha(expDia(expData), expSel.l)[expSel.k] || ''; e.target.blur(); return; }   // F-177: no texto livre o Esc desiste
  // F-163 (24/12): em botão, link ou nome marcável o Enter é deles (antes pulava para o painel e o botão não fazia nada)
  if ((e.key === 'Enter' || e.key === 'Delete') && e.target.closest && e.target.closest('button, a, label, summary, [role=button]')) return;
  const tg = e.target.tagName; if (tg === 'INPUT' || tg === 'SELECT' || tg === 'TEXTAREA' || !$('modal').hidden) return;
  const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (mv) { e.preventDefault(); moverSel(mv[0], mv[1]); return; }
  if (!expSel) return;
  if (e.key === 'Escape') { expSel = null; atualizarDia(); desenharPainel(); }
  // F-159 (24/12): só o Delete apaga (o Backspace de quem ia corrigir o número levava a célula inteira) e o aviso diz o que saiu
  else if (e.key === 'Delete') { e.preventDefault(); const era = expLinha(expDia(expData), expSel.l)[expSel.k] || ''; const cp = expSel.k === 'pesos' && expLinha(expDia(expData), expSel.l).cPeso; gravarCel(expData, expSel.l, expSel.k, ''); atualizarDia(); desenharPainel();
    if (era) aviso('Apagado · loja ' + expSel.l + ' · ' + EXP_CURTO[expSel.k] + ': estava "' + era + '".' + (cp && !expLinha(expDia(expData), expSel.l).cPeso ? ' O Conf. peso saiu junto.' : ''), 'bad'); }
  else if (e.key === 'Enter') { e.preventDefault(); const f = document.querySelector('#pnL input'); if (f) f.focus(); }
});
function planilhaMes(ym) { const ds = [...new Set(diasTrab(ym).concat(datasExp().filter(d => d.slice(0, 7) === ym)))].sort(); return planilhaExp(ds); }   // F-173: uma aba por dia de trabalho

/* ================= tela: Painel da expedição ================= */
let ppKind = 'mes', ppId = null;
function opcoesPainel(kind) {
  const ds = datasExp();
  if (kind === 'dia') return ds.slice().reverse().map(d => ({ id: d, nome: dataLonga(d), datas: [d] }));
  if (kind === 'semana') { const ws = [...new Set(ds.map(semanaMes))].reverse(); return ws.map(w => { const fim = fimSemanaMes(w); return { id: w, nome: 'Semana de ' + br(w).slice(0, 5) + ' a ' + br(fim).slice(0, 5) + '/' + fim.slice(0, 4), datas: ds.filter(d => semanaMes(d) === w) }; }); }
  if (kind === 'mes') return [...new Set(ds.map(d => d.slice(0, 7)))].reverse().map(m => ({ id: m, nome: nomeMes(m), datas: ds.filter(d => d.slice(0, 7) === m) }));
  return [...new Set(ds.map(d => d.slice(0, 4)))].reverse().map(a => ({ id: a, nome: 'Ano de ' + a, datas: ds.filter(d => d.slice(0, 4) === a) }));
}
const cssV = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function graficoBarras(rot, bar, lin, titBar, titLin) {
  const W = 640, H = 240, l = 40, r = lin ? 40 : 12, t = 12, b = 28, n = rot.length || 1, xw = (W - l - r) / n;
  const esc5 = v => { const p = Math.pow(10, Math.floor(Math.log10(v || 1))), m = [1, 2, 2.5, 5, 10].find(x => x * p >= v) || 10; return m * p; };
  const mb = esc5(Math.max(1, ...bar) * 1.05), ml = lin ? esc5(Math.max(0.1, ...lin) * 1.05) : 1, acc = cssV('--acc'), amb = cssV('--amb');
  let g = ''; for (let k = 0; k <= 4; k++) { const y = t + (H - t - b) * k / 4; g += '<line class="grid" x1="' + l + '" x2="' + (W - r) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (l - 6) + '" y="' + (y + 3) + '" text-anchor="end">' + nf(mb - mb * k / 4, 0) + '</text>' + (lin ? '<text x="' + (W - r + 6) + '" y="' + (y + 3) + '">' + nf(ml - ml * k / 4, ml < 10 ? 1 : 0) + '</text>' : ''); }
  const pul = Math.ceil(n / 24);
  rot.forEach((d, k) => { const x = l + k * xw, h = (H - t - b) * bar[k] / mb; g += '<rect x="' + (x + xw * .18) + '" y="' + (H - b - h) + '" width="' + Math.max(1, xw * .64) + '" height="' + h + '" rx="2" fill="' + acc + '" opacity=".85"><title>' + esc(d) + ': ' + nf(bar[k], 0) + ' ' + titBar + (lin ? ' · ' + nf(lin[k], 1) + ' ' + titLin : '') + '</title></rect>' + (k % pul === 0 ? '<text x="' + (x + xw / 2) + '" y="' + (H - 9) + '" text-anchor="middle">' + esc(d) + '</text>' : ''); });
  if (lin) { const pts = lin.map((v, k) => (l + k * xw + xw / 2) + ',' + (H - b - (H - t - b) * v / ml)); g += '<polyline fill="none" stroke="' + amb + '" stroke-width="2" points="' + pts.join(' ') + '"/>' + pts.map(p => '<circle cx="' + p.split(',')[0] + '" cy="' + p.split(',')[1] + '" r="2.6" fill="' + amb + '"/>').join(''); }
  return '<svg class="ch" viewBox="0 0 ' + W + ' ' + H + '">' + g + '</svg>';
}
const hbar = (rot, v, max, txt, cor) => '<div class="hbr"><span>' + esc(rot) + '</span><div class="t"><i style="width:' + (max ? v / max * 100 : 0) + '%;background:' + (cor || 'var(--acc)') + '"></i></div><span class="v">' + txt + '</span></div>';
TELAS.exppainel = function () {
  const kinds = [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']], O = opcoesPainel(ppKind);
  let h = topo('Painel da expedição', O.length ? '' : 'Ainda não há dias lançados.', '<div class="bar" style="margin:0"><span class="seg" id="ppK">' + kinds.map(k => '<button data-pk="' + k[0] + '" class="' + (ppKind === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</span>' +
    (O.length ? '<select class="in" id="ppSel">' + O.map(o => '<option value="' + o.id + '"' + (o.id === ppId ? ' selected' : '') + '>' + esc(o.nome) + '</option>').join('') + '</select>' : '') + '</div>');
  if (!O.length) { $('v-exppainel').innerHTML = h + semDados('Lance os dias na <a href="#expedicao">Expedição</a> (abra o mês primeiro) ou traga um mês da planilha. O painel aparece aqui com ranking, conferências e evolução.<div class="bar" style="justify-content:center;margin-top:12px">' + botaoTrazerMes('ppXl') + '</div>'); return; }
  let i = O.findIndex(o => o.id === ppId); if (i < 0) { i = 0; ppId = O[0].id; h = h.replace('value="' + ppId + '"', 'value="' + ppId + '" selected'); }
  const per = O[i], ant = O[i + 1], A = agregarExp(per.datas), B = ant ? agregarExp(ant.datas) : null, T = A.T, nd = per.datas.length, txtAnt = ant ? 'vs. ' + (ppKind === 'dia' ? br(ant.id).slice(0, 5) : ppKind === 'mes' ? nomeMes(ant.id).split(' ')[0].slice(0, 3).toLowerCase() + '.' : ppKind === 'ano' ? ant.id : 'semana anterior') : '';
  h = h.replace('</select>', '</select><button class="bt pri" id="ppTv" title="Tela cheia para a TV: troca sozinho de quadro a cada 20 s">Modo TV</button><button class="bt" id="ppPdf">' + ICO.pdf + 'PDF</button>' + (ppKind !== 'dia' ? '<button class="bt" id="ppXls">' + ICO.xls + 'Planilha (.xlsx)</button>' : '') + (ppKind === 'mes' ? '<button class="bt pri" id="ppCom">' + ICO.mail + 'Comunicado do mês</button>' : ''));
  h = h.replace('<p></p>', '').replace('<h1>Painel da expedição</h1>', '<h1>Painel da expedição</h1><p>' + esc(per.nome) + (ppKind === 'dia' ? '' : ' · ' + nd + ' dia(s) lançado(s)') + '</p>');
  h += kpiStrip([['Itens expedidos', nf(T.itens, 0), B ? delta(T.itens, B.T.itens, txtAnt) : ''], ['Toneladas', nf(T.kg / 1000, 1) + ' t', B ? delta(T.kg, B.T.kg, txtAnt) : ''], ['Lojas separadas', nf(T.lojas, 0), nd > 1 ? nf(T.lojas / nd, 1) + ' por dia' : ''], ['Conferências', nf(T.totConf, 0), nd > 1 ? nf(T.totConf / nd, 1) + ' por dia' : ''], ['KG por item de pesos', T.itPesos ? nf(T.kg / T.itPesos, 0) + ' kg' : '—', nf(T.itPesos, 0) + ' itens de pesos'], ['Pendências', T.pend, T.pend ? 'em ' + A.porDia.filter(x => x.pend).length + ' dia(s)' : 'nenhuma', T.pend ? 'warn' : '']]);
  let evo;
  if (ppKind === 'dia') { const X = calcExp(expDia(per.id)).L.filter(x => x.itens !== ''); evo = { t: 'Itens por loja', g: graficoBarras(X.map(x => x.loja), X.map(x => x.itens), X.map(x => x.kg / 1000), 'itens', 't') }; }
  else if (ppKind === 'ano') { const ms = [...new Set(per.datas.map(d => d.slice(0, 7)))]; evo = { t: 'Evolução mensal', g: graficoBarras(ms.map(m => EXP_MESES[Number(m.slice(5)) - 1].slice(0, 3)), ms.map(m => agregarExp(per.datas.filter(d => d.slice(0, 7) === m)).T.itens), ms.map(m => agregarExp(per.datas.filter(d => d.slice(0, 7) === m)).T.kg / 1000), 'itens', 't') }; }
  else evo = { t: 'Evolução diária', g: graficoBarras(A.porDia.map(x => x.d.slice(8)), A.porDia.map(x => x.itens), A.porDia.map(x => x.kg / 1000), 'itens', 't') };
  const rk = A.C.filter(c => c.itens).sort((a, b) => b.itens - a.itens), rc = A.C.filter(c => c.totConf).sort((a, b) => b.totConf - a.totConf), mc = rc.length ? rc[0].totConf : 0;
  h += '<div class="g2" style="margin-bottom:16px"><div class="card"><div class="hd"><h3>' + evo.t + '</h3><div class="r leg"><span><i style="background:var(--acc)"></i>Itens</span><span><i style="background:var(--amb)"></i>Toneladas</span></div></div><div class="bd">' + evo.g + '</div></div>' +
    '<div class="card"><div class="hd"><h3>Ranking de separação</h3><span class="sub">itens</span></div><div class="bd">' + (rk.map(c => hbar(c.nome, c.itens, rk[0].itens, nf(c.itens, 0))).join('') || '<span class="hint">Sem lançamentos.</span>') + '</div></div></div>';
  let meio;
  if (ppKind === 'mes' || ppKind === 'ano') { const grp = ppKind === 'mes' ? [...new Set(per.datas.map(semanaMes))].map(w => { const sx = isoD(new Date(new Date(semanaDe(w) + 'T12:00:00').getTime() + 4 * 864e5)), f = fimSemanaMes(w); return { n: br(w).slice(0, 5) + ' – ' + br(sx >= w && sx < f ? sx : f).slice(0, 5), ds: per.datas.filter(d => semanaMes(d) === w) }; }) : [...new Set(per.datas.map(d => d.slice(0, 7)))].map(m => ({ n: nomeMes(m).split(' ')[0], ds: per.datas.filter(d => d.slice(0, 7) === m) }));
    meio = { t: ppKind === 'mes' ? 'Por semana' : 'Por mês', b: '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>' + (ppKind === 'mes' ? 'Semana' : 'Mês') + '</th><th class="n">Itens</th><th class="n">Toneladas</th><th class="n">Lojas</th><th class="n">Conf.</th></tr></thead><tbody>' + grp.map(g => { const Q = agregarExp(g.ds).T; return '<tr><td>' + esc(g.n) + '</td><td class="n">' + nf(Q.itens, 0) + '</td><td class="n">' + nf(Q.kg / 1000, 1) + '</td><td class="n">' + Q.lojas + '</td><td class="n">' + Q.totConf + '</td></tr>'; }).join('') + '</tbody></table></div>' }; }
  else meio = { t: 'Por dia', b: '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Dia</th><th class="n">Itens</th><th class="n">Toneladas</th><th class="n">Lojas</th><th class="n">Conf.</th></tr></thead><tbody>' + A.porDia.map(x => '<tr><td title="' + esc(dataLonga(x.d)) + '">' + esc(EXP_DSEM[new Date(x.d + 'T12:00:00').getDay()].slice(0, 3) + ' ' + br(x.d).slice(0, 5)) + '</td><td class="n">' + nf(x.itens, 0) + '</td><td class="n">' + nf(x.kg / 1000, 1) + '</td><td class="n">' + x.lojas + '</td><td class="n">' + x.totConf + '</td></tr>').join('') + '</tbody></table></div>' };
  const lj = A.porLoja.slice().sort((a, b) => b.kg - a.kg).slice(0, 8);
  h += '<div class="g3" style="margin-bottom:16px"><div class="card"><div class="hd"><h3>Conferências por colaborador</h3></div><div class="bd">' + (rc.map(c => '<div class="hbr"><span>' + esc(c.nome) + '</span><div class="t"><i style="width:' + c.cUni / mc * 100 + '%;background:var(--acc)" title="Unidades ' + c.cUni + '"></i><i style="width:' + c.cPeso / mc * 100 + '%;background:var(--amb)" title="Peso ' + c.cPeso + '"></i><i style="width:' + c.cTot / mc * 100 + '%;background:var(--ok)" title="Total ' + c.cTot + '"></i></div><span class="v">' + c.totConf + '</span></div>').join('') || '<span class="hint">Sem conferências.</span>') +
    '<div class="leg" style="margin-top:10px"><span><i style="background:var(--acc)"></i>Unidades</span><span><i style="background:var(--amb)"></i>Peso</span><span><i style="background:var(--ok)"></i>Total</span></div></div></div>' +
    '<div class="card"><div class="hd"><h3>' + meio.t + '</h3></div>' + meio.b + '</div>' +
    '<div class="card"><div class="hd"><h3>Lojas que mais recebem</h3><span class="sub">KG</span></div><div class="bd">' + (lj.map(p => hbar('Loja ' + p.loja, p.kg, lj[0].kg, p.kg >= 1000 ? nf(p.kg / 1000, 1) + ' t' : nf(p.kg, 0) + ' kg', 'var(--amb)')).join('') || '<span class="hint">Sem peso lançado.</span>') + '</div></div></div>';
  const vePts = typeof segVePontos !== 'function' || segVePontos();
  if (typeof quadroRegistrosHtml === 'function') h += quadroRegistrosHtml(per.datas);   // o que foi registrado em cada dia + justificativas
  if (typeof pontosPeriodo === 'function' && vePts) { const RP = pontosPeriodo(per.datas); h += quadroPontosHtml(RP) + (typeof quadroPerdidosHtml === 'function' ? quadroPerdidosHtml(RP) : '') + quadroPalLojasHtml(RP); }
  const rf = rankingFuncoes(A.C), maisPoli = rf.slice().sort((a, b) => b.nFunc - a.nFunc || b.pontos - a.pontos)[0];
  if (rf.length && vePts) h += '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Quem mais fez</h3><span class="sub">total = itens separados + lojas conferidas (não são os pontos) · funções = quantas das 7 a pessoa fez</span>' + (maisPoli ? '<div class="r"><span class="st ok">Mais polivalente: ' + esc(maisPoli.nome) + ' (' + maisPoli.nFunc + ' de 7)</span></div>' : '') + '</div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>#</th><th>Colaborador</th><th class="n">Pontos</th><th class="n">Itens</th><th class="n">Conferências</th><th class="n">Funções</th><th>Quais</th></tr></thead><tbody>' +
    rf.map((c, k) => '<tr><td>' + (k + 1) + 'º</td><td><b>' + esc(c.nome) + '</b></td><td class="n"><b>' + nf(c.pontos, 0) + '</b></td><td class="n">' + nf(c.itens, 0) + '</td><td class="n">' + nf(c.totConf, 0) + '</td><td class="n">' + c.nFunc + '/7</td><td>' + c.funcoes.map(f => '<span class="fnc">' + esc(f) + '</span>').join('') + '</td></tr>').join('') + '</tbody></table></div></div>';
  h += '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Por colaborador</h3></div>' + tabelaColab(A.C.filter(c => c.itens || c.totConf), ppKind !== 'dia').replace('class="tw"', 'class="tw" style="border:0;box-shadow:none"') + '</div>';
  h += '<div class="card"><div class="hd"><h3>Por loja</h3></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Loja</th><th class="n">Itens</th><th class="n">Itens de pesos</th><th class="n">KG</th><th class="n">KG por item de pesos</th><th class="n">Dias atendida</th><th class="n">Itens por dia</th></tr></thead><tbody>' +
    A.porLoja.map(p => '<tr><td><b>' + esc(p.loja) + '</b></td><td class="n">' + nf(p.itens, 0) + '</td><td class="n">' + nf(p.itP, 0) + '</td><td class="n">' + nf(p.kg, 0) + '</td><td class="n">' + (p.itP ? nf(p.kg / p.itP, 1) : '—') + '</td><td class="n">' + p.dias + '</td><td class="n">' + nf(p.itens / p.dias, 1) + '</td></tr>').join('') + '</tbody></table></div></div>';
  // mapa de calor (lojas × dias) e kg por loja em 3D
  if (ppKind !== 'ano' && per.datas.length > 1) h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Mapa de calor — lojas × dias</h3><span class="sub">itens por loja em cada dia</span></div><div class="bd">' + mapaCalor(per.datas, true) + '</div></div>';
  const l3 = A.porLoja.filter(p => p.kg > 0).sort((a, b) => Number(a.loja) - Number(b.loja));
  if (l3.length && window.THREE) h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Kg por loja em 3D</h3><span class="sub">arraste para girar</span></div><div class="pp3d" id="pp3d"></div></div>';
  pararBarras3D($('pp3d'));
  $('v-exppainel').innerHTML = h; hmParada();
  if (l3.length && window.THREE) barras3D($('pp3d'), l3.map(p => p.loja), l3.map(p => p.kg), { fmt: v => v >= 1000 ? nf(v / 1000, 1) + 't' : nf(v, 0), texto: cssV('--ink') || '#111827' });
};
$('v-exppainel').addEventListener('click', async e => {
  const t = e.target, k = t.closest('[data-pk]'); if (k) { ppKind = k.dataset.pk; ppId = null; desenhar(); return; }
  const hm = t.closest('[data-hm]'); if (hm) { expData = hm.dataset.hm; expAba = 'dia'; expSel = null; location.hash = '#expedicao'; return; }
  const O = opcoesPainel(ppKind), per = O.find(o => o.id === ppId) || O[0]; if (!per) return;
  if (t.closest('#ppPdf')) { const f = ppKind === 'dia' ? folhaExpDia(per.id) : folhaExpResumo(per); const doc = gerarPdf([f], 'l'); if (doc) await baixarArquivo('EXPEDICAO_' + per.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\W+/g, '_').toUpperCase() + '.pdf', doc.output('arraybuffer')); return; }
  if (t.closest('#ppXls')) { if (!window.XLSX) { aviso(semLib('o gerador de planilha'), 'bad'); return; } await baixarArquivo('CONTROLE_DE_EXPEDICAO_' + per.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\W+/g, '_').toUpperCase() + '.xlsx', planilhaExp(per.datas)); return; }
  if (t.closest('#ppCom')) { const txt = comunicadoMes(per);
    janela('Comunicado do mês', '<textarea class="in" id="expComT" rows="16" style="width:100%;min-height:340px">' + esc(txt) + '</textarea>', [['Copiar', 'pri', () => { const v = $('expComT').value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => aviso('Texto copiado.')).catch(() => { $('expComT').select(); document.execCommand('copy'); aviso('Texto copiado.'); }); return false; }], ['Fechar']]); }
});
$('v-exppainel').addEventListener('change', e => { if (e.target.id === 'ppSel') { ppId = e.target.value; desenhar(); } if (e.target.id === 'ppXl' && e.target.files.length) { const f = e.target.files[0]; e.target.value = ''; trazerMesArquivo(f); } });
