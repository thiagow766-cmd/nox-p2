/* NOX P2 — Divergências: reclamações das lojas por NF × produto (portado do Divergencias.gs v21.2, teste de dezembro/2026). */
'use strict';
let DIV_TOL_KG = 5;   // a tolerância pode ser mudada em Sistema de pontuação (colab.js)
const DIV_DIAS = 10, DIV_PRAZO = 2;
const DIV_TIPOS = ['Peso', 'Não recebido', 'Quantidade', 'Avaria', 'Sem nota fiscal'];   // "Sem nota fiscal": item que foi para a loja sem estar na NF (11/12)
const DIV_BAL = ['Chão', 'Pescoço'];
const DIV_PESOU = ['Sim', 'Não', 'Pedi para repesar'];
// nomes claros (09/12): "Aceita — erro do CD" (antes "Resolvida — procedente": a loja tinha razão, conta como erro e tira ponto)
// e "Recusada — CD correto" (antes "Resolvida — improcedente": a loja não tinha razão, ninguém perde ponto)
// "Aceita — erro do fornecedor" (11/12): a loja tinha razão, mas o erro veio do fornecedor — ninguém do CD perde ponto
const DIV_ACEITA = 'Aceita — erro do CD', DIV_RECUSADA = 'Recusada — CD correto', DIV_FORN = 'Aceita — erro do fornecedor';
const DIV_STATUS = ['Aberta', 'Em análise', 'Aguardando loja', DIV_ACEITA, DIV_FORN, DIV_RECUSADA];
/** Nome antigo → nome novo (divergências já lançadas, backups e planilhas antigas). */
function divStNovo(st) { const t = normE(st || ''); if (/IMPROCEDENTE/.test(t)) return DIV_RECUSADA; if (/PROCEDENTE/.test(t)) return DIV_ACEITA; return st; }
const divM = () => { if (!M.div) M.div = []; return M.div; };
const divResolv = st => /^(RESOLVID|ACEITA|RECUSADA)/.test(normE(st));
const isoDeBr = t => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(s_(t)); return m ? m[3] + '-' + m[2] + '-' + m[1] : (/^\d{4}-\d{2}-\d{2}/.test(s_(t)) ? s_(t).slice(0, 10) : ''); };
const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const somaIso = (a, n) => { const d = new Date(a + 'T12:00:00'); d.setDate(d.getDate() + n); return isoD(d); };
const codN = v => { const s = s_(v).trim(); return /^\d+(\.0+)?$/.test(s) ? String(Number(s)) : s; };
const normF = s => s_(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

/** GTIN (código de barras que a loja informa) → código interno e produto, de tudo que já passou pelo app. */
function gtinMapa() { const m = Object.assign({}, M.gtin || {}); (S.recs || []).forEach(r => { const g = cod_(r.gtin), c = cod_(r.cod); if (g && c) m[g] = { cod: c, prod: s_(r.prod) }; }); return m; }
function gtinDeCod(cod) { const m = gtinMapa(); return Object.keys(m).find(g => m[g].cod === cod) || ''; }
/** Envios do Controle de pedidos (pedido × enviado), um por turno × loja × produto. */
function cpEnvios() { return (M.cp || []).map(r => ({ turno: isoDeBr(r[0]), loja: s_(r[4]).trim(), cod: codN(s_(r[6]).replace(/-AT$/, '')), at: ehAtac(r[6]) ? 1 : 0, prod: s_(r[7]), forn: s_(r[9]), un: s_(r[10]), env: vaz(r[12]) ? '' : n_(r[12]) })).filter(x => x.turno && x.loja && x.cod); }
/** O envio da reclamação: último turno da loja + produto com entrega até a data da reclamação (ou o turno digitado). */
function acharEnvio(cp, loja, cod, dRec, turno) {
  let l = cp.filter(x => x.loja === loja && x.cod === cod);
  if (turno) return l.filter(x => x.turno === turno).sort((a, b) => a.at - b.at)[0] || null;
  if (dRec) l = l.filter(x => diasEntre(somaIso(x.turno, 1), dRec) >= 0);
  return l.sort((a, b) => a.turno === b.turno ? a.at - b.at : b.turno < a.turno ? -1 : 1)[0] || null;   // pré e atacado do mesmo código no mesmo turno: a pré; o atacado se escolhe em "Puxar do turno" (F-441)
}
/** Mesmo produto (e fornecedor) mandado à loja nos 10 dias ANTES do turno. */
function dezDias(cp, loja, cod, forn, turno) {
  if (!turno || !loja || !cod) return [];
  const nf = normF(forn);
  return [...new Set(cp.filter(x => { const d = diasEntre(x.turno, turno); return x.loja === loja && x.cod === cod && d >= 1 && d <= DIV_DIAS && (!nf || normF(x.forn) === nf); }).map(x => x.turno))].sort();
}
/** Quem separou / conferiu na Expedição do turno (Peso → PESOS e CONF. PESO; resto → SEPARADOR e CONF. UNIDADES). */
function quemExp(turno, loja, tipo) {
  const r = turno && typeof expDia === 'function' ? expLinha(expDia(turno), loja) : {}, nomes = t => [...new Set(gruposDe(t).flat().map(x => x.n))].join(', ');
  const peso = tipo === 'Peso';
  return { sep: nomes(peso ? r.pesos : [r.sep, r.atac].filter(Boolean).join(' + ')), conf: lerConf(peso ? (r.cPeso || r.cTot) : (r.cUni || r.cTot)).join(', ') };
}
/** Campos calculados da divergência. */
function calcDiv(x, cp) {
  const o = {}, ent = x.turno ? somaIso(x.turno, 1) : '';
  o.ent = ent;
  if (x.tipo === 'Não recebido') o.prazo = { ok: true, txt: 'sem prazo' };
  else if (ent && x.dRec) { const a = diasEntre(ent, x.dRec); o.prazo = a <= DIV_PRAZO ? { ok: true, txt: 'Dentro das 48 h' } : { ok: false, txt: 'Fora — ' + a + ' dias após a entrega' }; }
  else o.prazo = { ok: null, txt: '—' };
  const env = vaz(x.env) ? NaN : n_(x.env); let rec = vaz(x.rec) ? NaN : n_(x.rec);
  if (x.tipo === 'Não recebido' && !isNaN(env) && isNaN(rec)) rec = 0;
  o.dif = !isNaN(env) && !isNaN(rec) ? Math.round((rec - env) * 1000) / 1000 : null;
  if (o.dif === null) o.tol = { ok: null, txt: '—' };
  else if (x.tipo === 'Peso') o.tol = Math.abs(o.dif) <= DIV_TOL_KG ? { ok: true, txt: 'Dentro (até ' + DIV_TOL_KG + ' kg)' } : { ok: false, txt: 'Fora — passou ' + nf(Math.abs(o.dif) - DIV_TOL_KG, 3) + ' kg' };
  else o.tol = o.dif === 0 ? { ok: true, txt: 'Sem diferença' } : { ok: false, txt: 'Com diferença' };
  o.dez = dezDias(cp || cpEnvios(), x.loja, x.cod, x.forn, x.turno);
  o.aberto = x.dRec && !divResolv(x.status) ? Math.max(0, diasEntre(x.dRec, isoHoje())) : null;
  o.un = x.un || (x.tipo === 'Peso' ? 'kg' : x.tipo ? 'un' : '');
  return o;
}

/* ================= tela ================= */
let divAba = 'lista', divF = { st: 'abertas', tipo: '', loja: '', mes: '', q: '' }, divPer = '';
function divFiltrar() {
  return divM().filter(x => (divF.st === 'todas' || (divF.st === 'abertas' ? !divResolv(x.status) : divResolv(x.status))) && (!divF.tipo || x.tipo === divF.tipo) && (!divF.loja || x.loja === divF.loja) && (!divF.mes || s_(x.dRec).slice(0, 7) === divF.mes) &&
    (!divF.q || normF([x.nf, x.prod, x.cod, x.gtin, x.forn, x.obs, x.sep, x.conf].join(' ')).indexOf(normF(divF.q)) >= 0)).sort((a, b) => (b.dRec || '') < (a.dRec || '') ? -1 : 1);
}
const stPill = st => '<span class="st ' + (divResolv(st) ? (stDiv(st) === 'proc' ? 'bad' : stDiv(st) === 'forn' ? 'w' : 'ok') : st === 'Aberta' ? 'w' : '') + '">' + esc(st || 'Aberta') + '</span>';
const okPill = (o, curto) => o.ok === null ? '<span class="hint">—</span>' : '<span class="st ' + (o.ok ? 'ok' : 'bad') + '" title="' + esc(o.txt) + '">' + esc(curto ? (o.ok ? 'Sim' : 'Não') : o.txt) + '</span>';
TELAS.divergencias = function () {
  if (typeof cpAtualizar === 'function') cpAtualizar();
  const L = divM(), cp = cpEnvios(), C = L.map(x => ({ x, c: calcDiv(x, cp) })), ab = C.filter(y => !divResolv(y.x.status)), pz = C.filter(y => y.c.prazo.ok === false), pf = C.filter(y => y.x.tipo === 'Peso' && y.c.tol.ok === false), kgT = C.filter(y => y.x.tipo === 'Peso' && y.c.dif !== null).reduce((a, y) => a + y.c.dif, 0);
  let h = topo('Divergências', 'Reclamações das lojas por NF e produto. Tolerância de peso ' + DIV_TOL_KG + ' kg por produto/loja · prazo de 48 h após a entrega (não vale para “Não recebido”).',
    '<div class="bar" style="margin:0"><label class="bt" for="dvEml" title="Ou arraste o e-mail da loja para esta tela">' + ICO.mail + 'Importar e-mail da loja (.eml)</label><input type="file" id="dvEml" accept=".eml,message/rfc822" hidden><label class="bt" for="dvXl">' + ICO.xls + 'Trazer da planilha</label><input type="file" id="dvXl" accept=".xlsx" hidden><button class="bt" id="dvXls"' + (L.length ? '' : ' disabled') + '>' + ICO.xls + 'Planilha (.xlsx)</button><button class="bt" id="dvPdf"' + (L.length ? '' : ' disabled') + '>' + ICO.pdf + 'PDF</button><button class="bt pri" id="dvNova">+ Nova divergência</button></div>');
  h += '<div class="tabs"><button data-da="lista" class="' + (divAba === 'lista' ? 'on' : '') + '">Lista</button><button data-da="painel" class="' + (divAba === 'painel' ? 'on' : '') + '">Painel</button></div>';
  if (divAba === 'painel') { $('v-divergencias').innerHTML = h + painelDiv(C); return; }
  h += kpiStrip([['Abertas', ab.length, ab.length ? 'mais antiga: ' + Math.max(...ab.map(y => y.c.aberto || 0)) + ' dia(s)' : 'nenhuma', ab.length ? 'warn' : ''], ['Total registradas', L.length, [...new Set(L.map(x => x.nf).filter(Boolean))].length + ' NF(s)'], ['Fora das 48 h', pz.length, 'reclamação atrasada'], ['Peso fora da tolerância', pf.length, 'acima de ' + DIV_TOL_KG + ' kg', pf.length ? 'bad' : ''], ['Diferença de peso', nf(kgT, 3) + ' kg', 'loja − CD'], ['⚠ Reenvio em 10 dias', C.filter(y => y.c.dez.length).length, 'mesmo produto e fornecedor']]);
  const lojas = [...new Set(L.map(x => x.loja).filter(Boolean))].sort((a, b) => a - b), meses = [...new Set(L.map(x => s_(x.dRec).slice(0, 7)).filter(Boolean))].sort().reverse();
  h += '<div class="bar"><span class="seg" id="dvSt">' + [['abertas', 'Abertas'], ['todas', 'Todas'], ['resolvidas', 'Resolvidas']].map(s => '<button data-ds="' + s[0] + '" class="' + (divF.st === s[0] ? 'on' : '') + '">' + s[1] + '</button>').join('') + '</span>' +
    '<select class="in" id="dvTipo"><option value="">Todos os tipos</option>' + [...new Set(DIV_TIPOS.concat(L.map(x => x.tipo).filter(Boolean)))].map(t => '<option' + (divF.tipo === t ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select>' +
    '<select class="in" id="dvLoja"><option value="">Todas as lojas</option>' + lojas.map(l => '<option value="' + esc(l) + '"' + (divF.loja === l ? ' selected' : '') + '>Loja ' + esc(l) + '</option>').join('') + '</select>' +
    '<select class="in" id="dvMes"><option value="">Todos os meses</option>' + meses.map(m => '<option value="' + m + '"' + (divF.mes === m ? ' selected' : '') + '>' + nomeMes(m) + '</option>').join('') + '</select>' +
    '<input class="in" id="dvQ" placeholder="Buscar NF, produto, fornecedor…" style="width:260px" value="' + esc(divF.q) + '"></div>';
  const F = divFiltrar();
  if (!L.length) h += semDados('Nenhuma divergência registrada. Clique em <b>+ Nova divergência</b> quando uma loja reclamar.');
  else if (!F.length) h += semDados('Nada com esses filtros.');
  else h += '<div class="tw"><table class="lt"><thead><tr><th>Reclamação</th><th>NF</th><th>Loja</th><th>Produto</th><th>Tipo</th><th>Turno</th><th>48 h</th><th class="n">Enviado</th><th class="n">Recebido</th><th class="n">Diferença</th><th>Tolerância</th><th>Status</th><th class="n">Dias</th><th></th></tr></thead><tbody>' +
    F.map(x => { const c = calcDiv(x, cp); return '<tr data-dv="' + esc(x.id) + '" tabindex="0" style="cursor:pointer"><td>' + esc(br(x.dRec)) + '</td><td><b>' + esc(x.nf || '—') + '</b></td><td>' + esc(x.loja) + '</td><td class="w" style="min-width:220px"><b>' + esc(x.prod || '—') + '</b><br><small class="hint">' + (x.gtin ? 'GTIN ' + esc(x.gtin) + ' · ' : '') + 'cód. ' + esc(x.cod || '—') + (x.forn ? ' · ' + esc(x.forn) : '') + (x.nFotos ? ' · <span title="Fotos anexadas">📷 ' + (Number(x.nFotos) || 0) + '</span>' : '') + '</small></td><td>' + esc(x.tipo) + '</td><td>' + esc(br(x.turno)) + '</td><td>' + okPill(c.prazo, true) + '</td>' +
      '<td class="n">' + (vaz(x.env) ? '—' : nf(x.env)) + '</td><td class="n">' + (vaz(x.rec) ? '—' : nf(x.rec)) + '</td><td class="n"><b>' + (c.dif === null ? '—' : (c.dif > 0 ? '+' : '') + nf(c.dif) + ' ' + c.un) + '</b></td><td>' + okPill(c.tol, true) + '</td><td>' + stPill(x.status) + '</td><td class="n">' + (c.aberto === null ? '' : c.aberto) + '</td><td>' + (c.dez.length ? '<span class="alrt" title="Mesmo produto e fornecedor mandados à loja em ' + c.dez.map(d => br(d).slice(0, 5)).join(', ') + ' — a loja pode ter estoque desse lote; confira se repesou o lote certo">⚠</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  $('v-divergencias').innerHTML = h;
};
function grupoDiv(C, f, multi) { const m = {}; C.forEach(y => { const ks = multi ? s_(f(y)).split(/\s*[,+]\s*/).map(s => s.trim()).filter(Boolean) : [s_(f(y)).trim()]; (ks.length ? ks : ['']).forEach(k0 => { const k = k0 || '(sem informação)', o = m[k] = m[k] || { k, n: 0, kg: 0, proc: 0 }; o.n++; if (y.x.tipo === 'Peso' && y.c.dif !== null) o.kg += y.c.dif; if (stDiv(y.x.status) === 'proc') o.proc++; }); }); return Object.values(m).sort((a, b) => b.n - a.n); }
function painelDiv(C0) {
  const meses = [...new Set(C0.map(y => s_(y.x.dRec).slice(0, 7)).filter(Boolean))].sort().reverse(), C = divPer ? C0.filter(y => s_(y.x.dRec).slice(0, 7) === divPer) : C0;
  let h = '<div class="bar"><select class="in" id="dvPer"><option value="">Todo o período</option>' + meses.map(m => '<option value="' + m + '"' + (divPer === m ? ' selected' : '') + '>' + nomeMes(m) + '</option>').join('') + '</select></div>';
  if (!C.length) return h + semDados('Sem divergências no período.');
  const peso = C.filter(y => y.x.tipo === 'Peso' && y.c.dif !== null);
  h += kpiStrip([['Divergências', C.length, [...new Set(C.map(y => y.x.nf).filter(Boolean))].length + ' NF(s)'], ['Abertas', C.filter(y => !divResolv(y.x.status)).length, ''], ['Aceitas', C.filter(y => stDiv(y.x.status) === 'proc').length, 'erro do CD'], ['Erro do fornecedor', C.filter(y => stDiv(y.x.status) === 'forn').length, 'não tira ponto'], ['Recusadas', C.filter(y => stDiv(y.x.status) === 'improc').length, 'CD correto'], ['Fora das 48 h', C.filter(y => y.c.prazo.ok === false).length, ''], ['Peso: diferença total', nf(peso.reduce((a, y) => a + y.c.dif, 0), 3) + ' kg', peso.filter(y => y.c.tol.ok === false).length + ' fora da tolerância']]);
  const bloco = (tit, G, cor, larg) => { const mx = G.length ? G[0].n : 0; return '<div class="card"><div class="hd"><h3>' + tit + '</h3></div><div class="bd">' + G.slice(0, 10).map(g => '<div class="hbr"' + (larg ? ' style="grid-template-columns:' + larg + 'px minmax(0,1fr) 40px"' : '') + ' title="' + esc(g.k) + ' — ' + g.n + ' divergência(s)' + (g.kg ? ' · ' + nf(g.kg, 3) + ' kg' : '') + (g.proc ? ' · ' + g.proc + ' procedente(s)' : '') + '"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(g.k) + '</span><div class="t"><i style="width:' + (mx ? g.n / mx * 100 : 0) + '%;background:' + (cor || 'var(--acc)') + '"></i></div><span class="v">' + g.n + '</span></div>').join('') + (G.length > 10 ? '<div class="hint">+ ' + (G.length - 10) + '</div>' : '') + '</div></div>'; };
  h += '<div class="g3" style="margin-bottom:16px">' + bloco('Por tipo', grupoDiv(C, y => y.x.tipo)) + bloco('Por status', grupoDiv(C, y => y.x.status || 'Aberta'), 'var(--amb)') + bloco('Por loja', grupoDiv(C, y => y.x.loja ? 'Loja ' + y.x.loja : '')) + '</div>';
  h += '<div class="g3" style="margin-bottom:16px">' + bloco('Por produto', grupoDiv(C, y => y.x.prod), '', 210) + bloco('Por fornecedor', grupoDiv(C, y => y.x.forn), 'var(--amb)', 160) + bloco('Balança e pesagem da loja', grupoDiv(C.filter(y => y.x.tipo === 'Peso'), y => (y.x.bal ? 'Balança ' + y.x.bal.toLowerCase() : 'Balança ?') + ' · pesou certo: ' + (y.x.pesou || '?')), '', 210) + '</div>';
  h += '<div class="g2">' + bloco('Por quem separou', grupoDiv(C, y => y.x.sep, true), 'var(--amb)') + bloco('Por quem conferiu', grupoDiv(C, y => y.x.conf, true)) + '</div>';
  return h;
}

/* ================= formulário ================= */
let divEdit = null;
const segH = (id, lista, v) => '<span class="seg" data-fs="' + id + '">' + lista.map(o => '<button type="button" data-v="' + esc(o) + '" class="' + (v === o ? 'on' : '') + '">' + esc(o) + '</button>').join('') + '</span>';
/** Campos de lista: digitados à mão; as opções são só sugestão (datalist + botões que preenchem). */
const DIV_LISTAS = { tipo: DIV_TIPOS, bal: DIV_BAL, pesou: DIV_PESOU, status: DIV_STATUS };
const chaveTxt = v => normE(v).replace(/[^A-Z0-9]/g, '');
/** Se o texto digitado for uma das opções (sem ligar para acento, maiúscula ou pontuação), usa a forma padrão; senão guarda como foi digitado. */
function canonDiv(f, v) { v = s_(v).trim().replace(/\s+/g, ' '); const L = DIV_LISTAS[f]; if (!L || !v) return v; if (f === 'status' && divStNovo(v) !== v) return divStNovo(v);   /* "resolvida procedente" (nome antigo) vira o novo */ const k = chaveTxt(v); return L.find(o => chaveTxt(o) === k) || v; }
const sugH = (id, rot, v, larg) => '<label class="f">' + rot + '<input class="in" style="width:' + (larg || 170) + 'px" data-df="' + id + '" list="dvL_' + id + '" value="' + esc(v || '') + '" placeholder="digite ou escolha"><datalist id="dvL_' + id + '">' + DIV_LISTAS[id].map(o => '<option value="' + esc(o) + '">').join('') + '</datalist></label>' + segH(id, DIV_LISTAS[id], v);
/* ---------- Fotos da divergência (14/12) ----------
   Até 4 fotos (etiqueta, caixa…) por reclamação. Ficam neste PC, no banco do navegador (chave "df_<id>"), criptografadas
   quando o login está ligado. Não vão para a nuvem nem para o backup (são pesadas); a divergência guarda só quantas são (nFotos). */
const DIV_FOTOS_MAX = 4;
async function divFotosLer(id) { try { const r = await idbLer(['df_' + id]), v = r['df_' + id]; return v ? (typeof segAbrir === 'function' ? await segAbrir(v) : v) || [] : []; } catch (e) { console.warn(e); return []; } }
async function divFotosGravar(id, L) { const v = L.length ? (typeof segFechar === 'function' ? await segFechar(L) : L) : null; await idbGravar({ ['df_' + id]: v }); }
/** Reduz a foto (lado maior 1280 px, JPEG) para não pesar no navegador. */
function divFotoReduzir(file) {
  return new Promise((ok, falha) => { const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.72)); };
    im.onerror = () => { URL.revokeObjectURL(u); falha(new Error('arquivo não é uma imagem')); }; im.src = u; });
}
function divFotosHtml() {
  const L = divEdit._fotos || [];
  return '<div class="dvFotos"><b>Fotos</b> <span class="hint">(etiqueta, caixa, balança… até ' + DIV_FOTOS_MAX + '; ficam só neste PC)</span><div class="dvFt">' +
    L.map((f, k) => '<figure><img src="' + esc(f) + '" alt="Foto ' + (k + 1) + '" data-dvfv="' + k + '"><button type="button" class="ac" data-dvfx="' + k + '" title="Tirar esta foto">×</button></figure>').join('') +
    (L.length < DIV_FOTOS_MAX ? '<label class="dvFadd" title="Anexar foto (no celular abre a câmera)">+ foto<input type="file" id="dvFoto" accept="image/*" capture="environment" multiple hidden></label>' : '') + '</div></div>';
}
function divFotosDesenhar() { const el = $('dvFotosBox'); if (el) el.innerHTML = divFotosHtml(); }
function divFotoVer(src) { const w = document.createElement('div'); w.className = 'dvFotoGr'; w.innerHTML = '<img alt="Foto da divergência">'; w.firstChild.src = src; w.addEventListener('click', () => w.remove()); document.body.appendChild(w); }
const divId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);   // dois PCs podem lançar no mesmo instante
function abrirDiv(x, manter) {
  const novo = !x; x = x ? Object.assign({}, x) : Object.assign({ id: divId(), dRec: isoHoje(), tipo: 'Peso', status: 'Aberta' }, manter || {}); divEdit = x;
  const cp = cpEnvios(), gm = gtinMapa(), codsCp = new Set(cp.map(c => c.cod)), cods = Object.keys(gm).filter(g => codsCp.has(gm[g].cod)).map(g => [g, gm[g].prod]).slice(0, 600);
  if (!x.gtin && x.cod) x.gtin = gtinDeCod(x.cod);
  const fld = (id, rot, v, extra, cls) => '<label class="f">' + rot + '<input class="in' + (cls ? ' ' + cls : '') + '" data-df="' + id + '" value="' + esc(vaz(v) ? '' : v) + '"' + (extra || '') + '></label>';
  const html = '<div style="display:grid;gap:14px">' +
    '<div class="flds">' + fld('dRec', 'Data da reclamação', x.dRec, ' type="date"', 'w') + fld('nf', 'NF', x.nf, ' inputmode="numeric"') + fld('loja', 'Loja', x.loja, ' inputmode="numeric"') + fld('gtin', 'GTIN (código de barras)', x.gtin, ' list="dvCods" inputmode="numeric"', 'w') + '<datalist id="dvCods">' + cods.map(c => '<option value="' + esc(c[0]) + '">' + esc(c[1]) + '</option>').join('') + '</datalist>' + fld('prod', 'Produto', x.prod, '', 'ww') + fld('cod', 'Cód. interno', x.cod, ' inputmode="numeric" title="Vem sozinho pelo GTIN"') + '</div>' +
    '<div class="puxa" id="dvPuxa"></div>' +
    '<div class="flds" style="align-items:flex-end">' + sugH('tipo', 'Tipo', x.tipo, 170) + '</div>' +
    '<div class="flds">' + fld('turno', 'Data do turno', x.turno, ' type="date"', 'w') + fld('forn', 'Fornecedor', x.forn, '', 'w') + fld('env', 'Enviado pelo CD', vaz(x.env) ? '' : String(x.env).replace('.', ','), ' inputmode="decimal"') + fld('rec', 'Recebido pela loja', vaz(x.rec) ? '' : String(x.rec).replace('.', ','), ' inputmode="decimal"') + fld('un', 'Unid.', x.un, ' style="width:70px"') + '</div>' +
    '<div class="flds" style="align-items:flex-end">' + sugH('bal', 'Balança da loja', x.bal, 130) + '<span style="width:14px"></span>' + sugH('pesou', 'Loja pesou certo?', x.pesou, 160) + '</div>' +
    '<div class="flds">' + fld('sep', 'Quem separou', x.sep, '', 'w') + fld('conf', 'Quem conferiu', x.conf, '', 'w') + '</div><div class="flds" style="align-items:flex-end">' + sugH('status', 'Status', x.status, 220) + '</div>' +
    '<div class="flds">' + fld('link', 'Link do e-mail / foto', x.link, ' placeholder="https://…"', 'ww') + fld('obs', 'Observação', x.obs, '', 'ww') + '</div>' +
    '<div id="dvFotosBox"></div>' +
    '<div class="card" style="background:var(--pane2)"><div class="bd" id="dvPrev"></div></div></div>';
  janela((novo ? 'Nova divergência' : 'Divergência — NF ' + (x.nf || '?') + ' · loja ' + (x.loja || '?')), html, [['Salvar', 'pri', () => salvarDiv(false)]].concat(novo ? [['Salvar e lançar outro produto desta NF', '', () => salvarDiv(true)]] : [['Excluir', 'dng', () => { janela('Excluir divergência', '<p>Excluir a divergência da NF ' + esc(x.nf || '?') + ' (' + esc(x.prod || x.cod || '') + ')?</p>', [['Excluir', 'dng', () => { M.div = divM().filter(y => y.id !== x.id); divFotosGravar(x.id, []).catch(() => {}); salvar(); desenhar(); aviso('Divergência excluída.'); }], ['Cancelar']]); return false; }]]).concat([['Cancelar']]));
  $('mbox').style.maxWidth = '980px'; prevDiv(); desenharPuxa();
  ['input', 'change'].forEach(ev => $('mcorpo').addEventListener(ev, () => { $('modal').dataset.preso = '2'; }));   // F-189: Esc com coisa digitada pede confirmação
  x._fotos = []; x._fotosOk = novo || !x.nFotos; divFotosDesenhar(); if (!x._fotosOk) divFotosLer(x.id).then(L => { if (divEdit === x) { x._fotos = L; x._fotosOk = true; divFotosDesenhar(); } });
  $('mcorpo').addEventListener('change', async e => { if (e.target.id !== 'dvFoto') return; const fs = [...e.target.files].slice(0, DIV_FOTOS_MAX - x._fotos.length);
    for (const f of fs) { try { x._fotos.push(await divFotoReduzir(f)); } catch (err) { aviso('Não consegui abrir a foto: ' + err.message, 'bad'); } } divFotosDesenhar(); });
  $('mcorpo').addEventListener('click', e => { const r = e.target.closest('[data-dvfx]'); if (r) { x._fotos.splice(Number(r.dataset.dvfx), 1); divFotosDesenhar(); return; }
    const v = e.target.closest('[data-dvfv]'); if (v) divFotoVer(v.src); });
  $('mcorpo').oninput = e => { if (e.target.id === 'pxTurno') { divEdit._pxT = e.target.value; const d = $('pxDia'); if (d) d.value = e.target.value; desenharPuxa(true); return; }   // F-443: a seta na lista também não refaz o quadro
    // F-442 (26/12): só a lista de baixo se refaz; refazer o quadro inteiro tirava o cursor no meio da data
    if (e.target.id === 'pxDia') { const v = e.target.value, s = $('pxTurno'); if (e.type !== 'change' || !v) return; divEdit._pxT = v; if (s) { [...s.options].forEach(o => { if (o.dataset.dig) o.remove(); }); if (![...s.options].some(o => o.value === v)) { const o = new Option('Turno ' + br(v).slice(0, 5) + ' → entrega ' + br(somaIso(v, 1)).slice(0, 5), v); o.dataset.dig = '1'; s.add(o); } s.value = v; } desenharPuxa(true); return; }
    if (e.target.id === 'pxBusca') { divEdit._pxQ = e.target.value; desenharPuxa(true); return; }
    const f = e.target.dataset.df; if (!f) return; e.target.dataset.man = '1'; lerCampo(f, e.target.value); if (DIV_LISTAS[f]) { marcarSug(f); if (f === 'tipo') trocouTipo(); } if (f === 'gtin') { resolverGtin(); puxarDiv('cod'); } if (f === 'loja' || f === 'cod' || f === 'dRec' || f === 'turno') puxarDiv(f); prevDiv();
    if (f === 'loja' || f === 'dRec' || f === 'turno' || f === 'gtin' || f === 'cod') { if (f === 'turno') divEdit._pxT = ''; desenharPuxa(); } };
  $('mcorpo').addEventListener('click', e => {
    const p = e.target.closest('[data-pxi]'); if (p) { escolherEnvio(Number(p.dataset.pxi)); return; }
    const n = e.target.closest('[data-pxn]'); if (n) { const f = n.dataset.pxc, el = document.querySelector('[data-df="' + f + '"]'), L = nomesSep(divEdit[f]), k = L.indexOf(n.dataset.pxn); if (k >= 0) L.splice(k, 1); else L.push(n.dataset.pxn); divEdit[f] = L.join(', '); if (el) { el.value = divEdit[f]; el.dataset.man = '1'; } desenharPuxa(true); prevDiv(); const de = document.querySelector('[data-pxn="' + CSS.escape(n.dataset.pxn) + '"][data-pxg="' + CSS.escape(n.dataset.pxg) + '"]'); if (de) de.focus(); }   // F-187/F-199
  });
  $('mcorpo').onchange = $('mcorpo').oninput;
  $('mcorpo').addEventListener('click', e => { const b = e.target.closest('[data-fs] button'); if (!b) return; const f = b.closest('[data-fs]').dataset.fs; divEdit[f] = divEdit[f] === b.dataset.v && f !== 'tipo' ? '' : b.dataset.v; const inp = document.querySelector('[data-df="' + f + '"]'); if (inp) inp.value = divEdit[f] || ''; marcarSug(f);
    if (f === 'tipo') trocouTipo(); prevDiv(); });
  setTimeout(() => { const n = document.querySelector('[data-df="' + (manter ? 'gtin' : 'nf') + '"]'); if (n) n.focus(); }, 30);
}
function marcarSug(f) { document.querySelectorAll('#mcorpo [data-fs="' + f + '"] button').forEach(o => o.classList.toggle('on', o.dataset.v === divEdit[f])); }
function trocouTipo() { const u = document.querySelector('[data-df="un"]'); if (u && !u.dataset.man && !divEdit._unCp) { divEdit.un = divEdit.tipo === 'Peso' ? 'kg' : 'un'; u.value = divEdit.un; } puxarDiv('tipo'); }
function lerCampo(f, v) { if (DIV_LISTAS[f]) { divEdit[f] = canonDiv(f, v); return; } if (f === 'env' || f === 'rec') divEdit[f] = s_(v).trim() === '' ? '' : n_(String(v).replace(/\.(?=\d{3}(\D|$))/g, '')); else if (f === 'loja' || f === 'cod' || f === 'gtin') divEdit[f] = codN(v); else divEdit[f] = s_(v).trim(); }
/** GTIN digitado → código interno (pelo mapa do app; se o número já for um código interno do Controle de pedidos, usa ele). */
function resolverGtin() {
  const x = divEdit, g = x.gtin, el = document.querySelector('[data-df="cod"]'); if (!g || (el && el.dataset.man)) return;
  const m = gtinMapa()[g], cp = cpEnvios(); let c = m ? m.cod : (cp.some(e => e.cod === g) ? g : '');
  x._gtinOk = !!c; x.cod = c; if (el) el.value = c;
  if (m && m.prod) { const p = document.querySelector('[data-df="prod"]'); if (p && !p.dataset.man && !p.value) { x.prod = m.prod; p.value = m.prod; } }
}
/** Preenche produto, turno, fornecedor, enviado e quem separou/conferiu — só campos que você não mexeu. */
/* ---------- "Puxar do turno": o que foi para a loja e quem separou/conferiu ---------- */
/** Turnos que mandaram para a loja (Controle de pedidos), do mais novo para o mais velho; só até a véspera da reclamação. */
function turnosDaLoja(loja, dRec) { const T = [...new Set(cpEnvios().filter(e => e.loja === loja && (!dRec || e.turno < dRec)).map(e => e.turno))].sort().reverse(); return T.slice(0, 12); }
let _pxLista = [];
function desenharPuxa(soCorpo) {
  const box = $('dvPuxa'), x = divEdit; if (!box || !x) return;
  if (!x.loja) { box.innerHTML = '<p class="hint">Digite a loja: aqui aparece o que foi para ela no turno e quem separou e conferiu — um clique preenche.</p>'; return; }
  const T = turnosDaLoja(x.loja, x.dRec), turno = x._pxT || x.turno || T[0] || '';
  if (!turno) { box.innerHTML = '<p class="hint">Nenhum envio para a loja ' + esc(x.loja) + ' no Controle de pedidos antes de ' + esc(br(x.dRec) || 'hoje') + '. Preencha à mão.</p>'; return; }
  const q = normE(x._pxQ || ''), env = cpEnvios().filter(e => e.loja === x.loja && e.turno === turno).filter(e => !q || normE(e.prod + ' ' + e.cod + ' ' + gtinDeCod(e.cod) + ' ' + e.forn).indexOf(q) >= 0).sort((a, b) => a.prod.localeCompare(b.prod));
  _pxLista = env;
  const r = typeof expDia === 'function' ? expLinha(expDia(turno), x.loja) : {}, nomesDe = t => [...new Set(gruposDe(t || '').flat().map(y => y.n))];
  const fx = (rot, nomes, campo) => nomes.length ? '<div class="pxg"><span class="hint">' + rot + '</span>' + nomes.map(n => '<button type="button" class="ac' + (nomesSep(x[campo]).indexOf(n) >= 0 ? ' on' : '') + '" data-pxn="' + esc(n) + '" data-pxc="' + campo + '" data-pxg="' + esc(rot) + '">' + esc(n) + '</button>').join('') + '</div>' : '';
  // se o turno é o de hoje, a Separação sabe quem fez cada item
  const doItem = x.cod && S.turno === turno && typeof quemItem === 'function' ? quemItem(x.loja, x.cod, x.tipo === 'Peso' ? 'p' : 'u') : [];
  const pessoas = fx('Separador:', nomesDe(r.sep), 'sep') + fx('Atacado:', nomesDe(r.atac), 'sep') + fx('Pesos:', nomesDe(r.pesos), 'sep') + fx('Conf. unidades:', lerConf(r.cUni), 'conf') + fx('Conf. peso:', lerConf(r.cPeso), 'conf') + fx('Conf. total:', lerConf(r.cTot), 'conf');
  const jaE = e => x.cod === e.cod && (env.filter(y => y.cod === e.cod).length < 2 || x.un === e.un);
  const corpo = '<div class="pxl">' + (env.length ? '<table class="lt"><thead><tr><th>Produto</th><th>GTIN</th><th>Fornecedor</th><th class="n">Enviado</th><th></th></tr></thead><tbody>' + env.map((e, k) => '<tr class="' + (jaE(e) ? 'sel' : '') + '"><td class="w">' + esc(e.prod) + '</td><td>' + esc((gtinDeCod(e.cod) || e.cod) + (e.at ? ' (atacado)' : '')) + '</td><td>' + esc(e.forn) + '</td><td class="n">' + (e.env === '' ? '—' : nf(e.env) + ' ' + esc(e.un)) + '</td><td><button type="button" class="ac" data-pxi="' + k + '">' + (jaE(e) ? 'Escolhido' : 'Usar') + '</button></td></tr>').join('') + '</tbody></table>' : '<p class="hint">Nada encontrado nesse turno' + (q ? ' para “' + esc(x._pxQ) + '”' : '') + '.</p>') + '</div>' +
    '<div class="pxp"><b>Quem separou e conferiu a loja ' + esc(x.loja) + ' em ' + esc(br(turno)) + '</b>' + (doItem.length ? '<p class="hint">Este produto, pela Separação do turno: ' + esc(doItem.join(', ')) + '.</p>' : '') + (pessoas || '<p class="hint">Sem lançamento na Expedição desse dia.</p>') + '<p class="hint">Clique no nome para pôr ou tirar em “Quem separou” / “Quem conferiu”.</p></div>';
  const memo = memoriaDivHtml(turno, x.loja, x.cod);
  if (soCorpo && box.querySelector('.pxc')) { box.querySelector('.pxc').innerHTML = corpo + memo; return; }
  box.innerHTML = '<div class="pxh"><b>Puxar do turno</b><label class="f">Turno<select class="in" id="pxTurno">' + T.concat(T.indexOf(turno) < 0 ? [turno] : []).map(t => '<option value="' + t + '"' + (t === turno ? ' selected' : '') + '>' + esc('Turno ' + br(t).slice(0, 5) + ' (' + dataLonga(t).split(',')[0].replace('-feira', '') + ') → entrega ' + br(somaIso(t, 1)).slice(0, 5)) + '</option>').join('') + '</select></label><label class="f" title="Outro dia de separação (ex.: a loja reclamou fora das 48 h)">ou o dia da separação<input class="in" type="date" id="pxDia" value="' + esc(turno) + '" style="width:150px"></label><label class="f" style="flex:1">Procurar produto<input class="in" id="pxBusca" value="' + esc(x._pxQ || '') + '" placeholder="nome, código, GTIN ou fornecedor"></label></div><div class="pxc">' + corpo + memo + '</div>';
}
/** Memória de cálculo de um produto numa loja e num dia de turno (guardada pelo app; o turno aberto vem da Pesagem). */
function memoriaDivItens(turno, loja, cod) {
  if (!turno || !loja || !cod) return null;
  let g = typeof memoriaDoDia === 'function' ? memoriaDoDia(turno, loja) : null;
  if (!g && S.turno === turno && typeof pesoPreenchido === 'function') g = pesoPreenchido().lojas.find(x => x.loja === String(loja)) || null;
  if (!g) return null;
  return g.itens.filter(i => codN(i.cod) === codN(cod)).map(i => Object.assign({}, i, i.liq === undefined ? (() => { const v = calcVals(i); return { tc: v.tc, te: v.te, tt: v.tt, liq: v.liq }; })() : {}));
}
function memoriaDivHtml(turno, loja, cod) {
  if (!cod) return '';
  const L = memoriaDivItens(turno, loja, cod);
  if (!L) return '<div class="pxm"><b>Memória de cálculo</b><p class="hint">A memória de cálculo de ' + esc(br(turno)) + ' não está guardada no app (o app guarda desde 06/12/2026; dias antes disso só têm o kg na Expedição).</p></div>';
  if (!L.length) return '<div class="pxm"><b>Memória de cálculo</b><p class="hint">Este produto não foi pesado para a loja ' + esc(loja) + ' em ' + esc(br(turno)) + '.</p></div>';
  const ORIG = typeof ORIG_PAL === 'object' ? ORIG_PAL : {}, pal = i => s_(i.palO).split(' ').filter(Boolean).map(p => { const [o, kg] = p.split(':'); return ((ORIG[o] || {}).marca || o) + ' ' + nf(n_(kg), 1); }).join(' · ');
  const tot = L.reduce((a, i) => a + n_(i.liq), 0);
  return '<div class="pxm"><b>Memória de cálculo — loja ' + esc(loja) + ' · turno ' + esc(br(turno)) + '</b><table class="lt"><thead><tr><th>Nº pré</th><th class="n">Peso bruto</th><th class="n">Caixas</th><th class="n">Tara das caixas</th><th class="n">Tara das embalagens</th><th class="n">Tara do palete</th><th class="n">Tara total</th><th class="n">Peso líquido</th></tr></thead><tbody>' +
    L.map(i => i.cb ? '<tr><td>' + esc(i.pre) + '</td><td class="hint" colspan="6">caixa branca: veio com tudo descontado, só o peso líquido foi informado</td><td class="n"><b>' + f3(n_(i.liq)) + '</b></td></tr>' : '<tr><td>' + esc(i.pre) + '</td><td class="n">' + f3(n_(i.bruto)) + '</td><td class="n">' + [i].concat((i.ext || []).filter(e => n_(e.cx) > 0)).map(e => nf(n_(e.cx)) + ' × ' + nf(n_(e.pcx), 3)).join(' + ') + ((i.ext || []).some(e => n_(e.cx) > 0) ? ' <span class="hint">' + esc([i.forn || '—'].concat(i.ext.filter(e => n_(e.cx) > 0).map(e => e.forn || 'outro fornecedor')).join(' + ')) + '</span>' : '') + '</td><td class="n">' + f3(n_(i.tc)) + '</td><td class="n">' + f3(n_(i.te)) + (n_(i.pcs) ? ' <span class="hint">(' + nf(n_(i.pcs)) + ' pç × ' + nf(n_(i.emb) * 1000, 1) + ' g)</span>' : '') + '</td><td class="n">' + f3(n_(i.pal)) + (pal(i) ? ' <span class="hint">' + esc(pal(i)) + '</span>' : '') + '</td><td class="n">' + f3(n_(i.tt)) + '</td><td class="n"><b>' + f3(n_(i.liq)) + '</b></td></tr>').join('') +
    (L.length > 1 ? '<tr class="tot"><td>Total</td><td colspan="6"></td><td class="n">' + f3(tot) + '</td></tr>' : '') + '</tbody></table><p class="hint">Peso líquido = bruto − caixas × peso da caixa − peças × peso da embalagem − tara do palete. Compare com o que a loja recebeu.</p></div>';
}
/** Usar um produto da lista: preenche produto, códigos, fornecedor, enviado, unidade e turno. */
function escolherEnvio(k) {
  const e = _pxLista[k], x = divEdit; if (!e) return;
  const turno = $('pxTurno') ? $('pxTurno').value : x.turno;
  const put = (f, v) => { x[f] = v; const el = document.querySelector('[data-df="' + f + '"]'); if (el) { el.value = vaz(v) ? '' : (f === 'env' ? String(v).replace('.', ',') : v); delete el.dataset.man; } };
  put('cod', e.cod); put('gtin', gtinDeCod(e.cod) || ''); put('prod', e.prod); put('forn', e.forn); put('env', e.env); put('turno', turno);
  if (e.un) { put('un', e.un); x._unCp = 1; }
  if (!x.tipo || x.tipo === 'Peso' || x.tipo === 'Quantidade') { const t = e.un === 'kg' ? 'Peso' : (x.tipo === 'Peso' ? 'Quantidade' : x.tipo); if (t && t !== x.tipo) { x.tipo = t; const el = document.querySelector('[data-df="tipo"]'); if (el) el.value = t; marcarSug('tipo'); } }
  const q = quemExp(turno, x.loja, x.tipo); put('sep', q.sep); put('conf', q.conf);
  x._achou = true; x._pxT = turno; desenharPuxa(); prevDiv();
  const rec = document.querySelector('[data-df="rec"]'); if (rec) { rec.focus(); rec.select(); }   // F-187/F-196 (24/12): no Recebido, marcado — o que se digitar troca o valor
}
function puxarDiv(origem) {
  const x = divEdit, cp = cpEnvios(), set = (f, v) => { const el = document.querySelector('[data-df="' + f + '"]'); if (!el || el.dataset.man) return; x[f] = v; el.value = vaz(v) ? '' : (f === 'env' ? String(v).replace('.', ',') : v); };
  if (x.loja && x.cod && origem !== 'tipo') { const e = acharEnvio(cp, x.loja, x.cod, x.dRec, origem === 'turno' ? x.turno : ''); x._achou = !!e;
    if (e) { set('prod', e.prod); if (origem !== 'turno') set('turno', e.turno); set('forn', e.forn); set('env', e.env); if (e.un) { set('un', e.un); x._unCp = 1; } } }
  if (x.loja && x.turno) { const q = quemExp(x.turno, x.loja, x.tipo); if (q.sep) set('sep', q.sep); if (q.conf) set('conf', q.conf); }
}
function prevDiv() {
  const x = divEdit, c = calcDiv(x), el = $('dvPrev'); if (!el) return;
  const it = (rot, v) => '<div><span class="hint">' + rot + '</span><div style="margin-top:3px">' + v + '</div></div>';
  el.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">' + it('Data de entrega', c.ent ? '<b>' + br(c.ent) + '</b>' : '<span class="hint">informe o turno</span>') + it('Prazo de 48 h', okPill(c.prazo)) +
    it('Diferença (loja − CD)', c.dif === null ? '<span class="hint">—</span>' : '<b>' + (c.dif > 0 ? '+' : '') + nf(c.dif) + ' ' + c.un + '</b>') + it(x.tipo === 'Peso' ? 'Tolerância de ' + DIV_TOL_KG + ' kg' : 'Quantidade', okPill(c.tol)) + '</div>' +
    (x.gtin && x._gtinOk === false ? '<p class="hint" style="margin:10px 0 0">GTIN não encontrado nos dias que passaram pelo app — digite o código interno ou o produto.</p>' : '') + (x.loja && x.cod && x._achou === false && !x.prod ? '<p class="hint" style="margin:10px 0 0">Não achei esse produto para a loja no Controle de pedidos — digite turno e enviado.</p>' : '') +
    (c.dez.length ? '<p style="margin:10px 0 0" class="alrt">⚠ Mesmo produto' + (x.forn ? ' e fornecedor (' + esc(x.forn) + ')' : '') + ' mandado à loja em ' + c.dez.map(d => br(d).slice(0, 5)).join(', ') + ' — a loja pode ter estoque desse lote; confira se repesou o lote certo.</p>' : '');
}
function salvarDiv(outro) {
  const x = divEdit; document.querySelectorAll('#mcorpo [data-df]').forEach(el => lerCampo(el.dataset.df, el.value));
  if (!x.loja || (!x.cod && !x.gtin && !x.prod)) { aviso('Preencha a loja e o GTIN (ou o produto).', 'bad'); return false; }
  if (!x.tipo) { aviso('Digite ou escolha o tipo.', 'bad'); return false; }
  if (!vaz(x.rec) && numV(x.rec) < 0) { aviso('Recebido pela loja não pode ser negativo.', 'bad'); return false; }   // F-188
  { const L = (typeof expM === 'function' ? expM().lojas : []).map(String); if (L.length && !L.includes(String(Number(x.loja) || x.loja)) && x._lojaOk !== x.loja) { x._lojaOk = x.loja; aviso('A loja ' + x.loja + ' não existe no cadastro. Se está certa, aperte Salvar de novo.', 'bad'); return false; } }
  if (!x.status) x.status = 'Aberta'; x.status = divStNovo(x.status);
  { const c = calcDiv(x); if (stDiv(x.status) === 'proc' && x.tipo === 'Peso' && c.tol && c.tol.ok) aviso('A diferença está dentro da tolerância (até ' + DIV_TOL_KG + ' kg): mesmo aceita, não tira ponto do conferente nem do separador.'); }
  const fotos = x._fotosOk ? x._fotos : null; delete x._fotosOk; delete x._lojaOk; delete x._achou; delete x._unCp; delete x._gtinOk; delete x._fotos;
  if (fotos) { if (fotos.length) x.nFotos = fotos.length; else delete x.nFotos; divFotosGravar(x.id, fotos).catch(err => aviso('Não consegui guardar as fotos: ' + err.message, 'bad')); }
  const L = divM(), i = L.findIndex(y => y.id === x.id), ant = i >= 0 ? L[i] : null;
  if (divResolv(x.status) && !(ant && divResolv(ant.status))) x.resolvido = isoHoje(); if (!divResolv(x.status)) delete x.resolvido;
  if (i >= 0) L[i] = x; else L.push(x);
  salvar(); desenhar(); divBadge(); aviso('Divergência salva.');
  if (outro) { setTimeout(() => abrirDiv(null, { dRec: x.dRec, nf: x.nf, loja: x.loja, tipo: x.tipo, bal: x.bal, link: x.link }), 0); }
}
function divBadge() { const n = divM().filter(x => !divResolv(x.status)).length, e = $('nDiv'); if (e) e.textContent = n || ''; }

/* ================= planilha, PDF e importação ================= */
const DIV_CAB = ['Data da reclamação', 'NF', 'Loja', 'GTIN', 'Produto', 'Tipo', 'Data do turno', 'Data de entrega', 'Dentro das 48 h?', 'Fornecedor', 'Enviado pelo CD', 'Unid.', 'Recebido pela loja', 'Diferença (loja − CD)', 'Dentro da tolerância?', 'Balança da loja', 'Loja pesou corretamente?', 'Quem separou', 'Quem conferiu', 'Status', 'Link do e-mail / foto', 'Mesmo produto e fornecedor nos 10 dias anteriores', 'Observação', 'Dias em aberto', 'Cód. interno', 'Resolvida em'];
function linhaPlanDiv(x, cp) { const c = calcDiv(x, cp); return [br(x.dRec), x.nf || '', x.loja, x.gtin || '', x.prod || '', x.tipo, br(x.turno), br(c.ent), c.prazo.txt, x.forn || '', vaz(x.env) ? '' : x.env, c.un, vaz(x.rec) ? '' : x.rec, c.dif === null ? '' : c.dif, c.tol.txt, x.bal || '', x.pesou || '', x.sep || '', x.conf || '', x.status || 'Aberta', x.link || '', c.dez.length ? 'Sim: ' + c.dez.map(d => br(d).slice(0, 5)).join(', ') : 'Não', x.obs || '', c.aberto === null ? '' : c.aberto, x.cod || '', x.resolvido ? br(x.resolvido) : '']; }
function planilhaDiv() { const cp = cpEnvios(), wb = XLSX.utils.book_new(), L = divM().slice().sort((a, b) => (a.dRec || '') < (b.dRec || '') ? -1 : 1);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([DIV_CAB].concat(L.map(x => linhaPlanDiv(x, cp)))), 'DIVERGÊNCIAS'); return XLSX.write(wb, { bookType: 'xlsx', type: 'array' }); }
function folhaDiv() { const cp = cpEnvios(), L = divFiltrar();
  return { titulo: 'Controle de divergências', sub: L.length + ' divergência(s) · filtro: ' + ({ abertas: 'abertas', todas: 'todas', resolvidas: 'resolvidas' })[divF.st] + (divF.tipo ? ' · ' + divF.tipo : '') + (divF.loja ? ' · loja ' + divF.loja : '') + (divF.mes ? ' · ' + nomeMes(divF.mes) : ''),
    blocos: [{ cols: ['Reclamação', 'NF', 'Loja', 'Produto', 'Tipo', 'Turno', '48 h', 'Enviado', 'Recebido', 'Diferença', 'Tolerância', 'Status', 'Separou / conferiu'], w: [52, 46, 30, 0, 52, 50, 30, 50, 50, 54, 46, 86, 110], num: [7, 8, 9], fonte: 7.5,
      rows: L.map(x => { const c = calcDiv(x, cp); return R([br(x.dRec), x.nf || '', x.loja, (x.prod || x.gtin || x.cod) + (x.gtin ? ' · GTIN ' + x.gtin : '') + (x.forn ? ' (' + x.forn + ')' : ''), x.tipo, br(x.turno), c.prazo.ok === null ? '—' : c.prazo.ok ? 'Sim' : 'Não', vaz(x.env) ? '' : nf(x.env, 3), vaz(x.rec) ? '' : nf(x.rec, 3), c.dif === null ? '' : nf(c.dif, 3) + ' ' + c.un, c.tol.ok === null ? '—' : c.tol.ok ? 'Sim' : 'Não', x.status || 'Aberta', [x.sep, x.conf].filter(Boolean).join(' / ')], c.dez.length ? 'pz' : ''); }) }] }; }
function importarDivXlsx(buf) {
  const wb = XLSX.read(buf, { type: 'array', cellDates: true }), sh = wb.Sheets['DIVERGÊNCIAS'] || wb.Sheets[wb.SheetNames.find(n => /DIVERG/i.test(n) && !/PAINEL/i.test(n))]; if (!sh) throw new Error('não achei a aba DIVERGÊNCIAS');
  const v = XLSX.utils.sheet_to_json(sh, { header: 1, raw: true, defval: '' }), ehG = /GTIN/i.test(s_(v[0] && v[0][3])), gm = gtinMapa(), dt = c => c instanceof Date ? isoD(new Date(c.getFullYear(), c.getMonth(), c.getDate(), 12)) : isoDeBr(c), L = divM(); let n = 0, rep = 0;
  // cada linha da planilha casa com no máximo uma que já estava no app: primeiro a igual, depois a que mudou lá (F-384/F-385, 26/12)
  const eram = new Set(L), novas = [], mesma = (x, y, semTipo) => { if (y.nf !== x.nf || y.loja !== x.loja || y.dRec !== x.dRec || (!semTipo && (canonDiv('tipo', y.tipo) || y.tipo) !== x.tipo)) return false; const yg = s_(y.gtin), yc = s_(y.cod);
    return yg && x.gtin ? yg === x.gtin : yc && x.cod ? yc === x.cod : s_(y.prod) === x.prod; };
  v.slice(1).forEach(r => { const loja = codN(r[2]), g3 = codN(r[3]), gtin = ehG ? g3 : '', cod = ehG ? (codN(r[24]) || (gm[g3] ? gm[g3].cod : '')) : g3; if (!loja && !g3 && !s_(r[1]).trim()) return;
    const x = { id: divId(), dRec: dt(r[0]), nf: s_(r[1]).trim(), loja, cod, gtin, prod: s_(r[4]).trim(), tipo: canonDiv('tipo', r[5]) || 'Peso', turno: dt(r[6]), forn: s_(r[9]).trim(), env: s_(r[10]) === '' ? '' : n_(r[10]), un: s_(r[11]).trim(), rec: s_(r[12]) === '' ? '' : n_(r[12]), bal: s_(r[15]).trim(), pesou: s_(r[16]).trim(), sep: s_(r[17]).trim(), conf: s_(r[18]).trim(), status: s_(r[19]).trim() || 'Aberta', link: s_(r[20]).trim(), obs: s_(r[22]).trim() };
    if (ehG && dt(r[25])) x.resolvido = dt(r[25]);
    novas.push(x); });
  const casar = f => { for (let k = 0; k < novas.length; k++) { const y = [...eram].find(y => f(novas[k], y)); if (y) { eram.delete(y); novas.splice(k--, 1); rep++; } } };
  const qtd = (x, y) => s_(y.env) === s_(x.env) && s_(y.rec) === s_(x.rec);
  casar((x, y) => mesma(x, y) && qtd(x, y)); casar((x, y) => mesma(x, y)); casar((x, y) => (s_(x.env) !== '' || s_(x.rec) !== '') && mesma(x, y, true) && qtd(x, y));   // a última: o Tipo foi corrigido no app (F-405); sem quantidade nenhuma não dá para saber, entra como outra (F-437)
  novas.forEach(x => { x.id = divId(); L.push(x); n++; });
  salvar(); return { n, rep };
}

/* ================= eventos ================= */
// F-185 (24/12): a linha da lista entra no Tab; Enter ou Espaço abre a divergência
$('v-divergencias').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('tr[data-dv]')) { e.preventDefault(); e.target.click(); } });
$('v-divergencias').addEventListener('click', async e => {
  const t = e.target, a = t.closest('[data-da]'); if (a) { divAba = a.dataset.da; desenhar(); return; }
  const s = t.closest('[data-ds]'); if (s) { divF.st = s.dataset.ds; desenhar(); return; }
  const r = t.closest('[data-dv]'); if (r) { const x = divM().find(y => y.id === r.dataset.dv); if (x) abrirDiv(x); return; }
  if (t.closest('#dvNova')) { abrirDiv(null); return; }
  if (t.closest('#dvPdf')) { const doc = gerarPdf([folhaDiv()], 'l'); if (doc) await baixarArquivo('DIVERGENCIAS_' + isoHoje().replace(/-/g, '') + '.pdf', doc.output('arraybuffer')); return; }
  if (t.closest('#dvXls')) { if (!window.XLSX) { aviso(semLib('o gerador de planilha'), 'bad'); return; } await baixarArquivo('CONTROLE_DE_DIVERGENCIAS_' + isoHoje().replace(/-/g, '') + '.xlsx', planilhaDiv()); }
});
$('v-divergencias').addEventListener('change', e => {
  const t = e.target, mp = { dvTipo: 'tipo', dvLoja: 'loja', dvMes: 'mes' };
  if (mp[t.id]) { divF[mp[t.id]] = t.value; desenhar(); return; }
  if (t.id === 'dvPer') { divPer = t.value; desenhar(); return; }
  if (t.id === 'dvXl' && t.files.length) { const f = t.files[0]; t.value = ''; lendo(f.arrayBuffer()).then(b => { const r = importarDivXlsx(b); desenhar(); divBadge(); aviso(r.n + ' divergência(s) trazida(s)' + (r.rep ? ' · ' + r.rep + ' já existiam' : '') + '.'); }).catch(er => aviso('Não consegui ler: ' + er.message, 'bad')); }
});
let _dvQ = null;
$('v-divergencias').addEventListener('input', e => { if (e.target.id !== 'dvQ') return; divF.q = e.target.value; clearTimeout(_dvQ); _dvQ = setTimeout(() => { const p = e.target.selectionStart, tinha = document.activeElement === e.target; desenhar(); const q = $('dvQ'); if (q && tinha) { q.focus(); q.setSelectionRange(p, p); } }, 250); });

/* ================= e-mail da loja (.eml) → divergência pré-preenchida ================= */
function bytesDe(s) { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; }
function decPalavra(s) { return s_(s).replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (m, cs, enc, t) => { try { const raw = enc.toUpperCase() === 'B' ? atob(t) : t.replace(/_/g, ' ').replace(/=([0-9A-F]{2})/gi, (x, h) => String.fromCharCode(parseInt(h, 16))); return new TextDecoder(cs).decode(bytesDe(raw)); } catch (e) { return t; } }).replace(/\?=\s+=\?/g, ''); }
function lerEml(raw) {
  const hEnd = raw.search(/\r?\n\r?\n/), H = raw.slice(0, hEnd).replace(/\r?\n[ \t]+/g, ' '), hdr = n => { const m = new RegExp('^' + n + ':\\s*(.*)$', 'im').exec(H); return m ? decPalavra(m[1].trim()) : ''; };
  const parte = tipo => { const i = raw.search(new RegExp('Content-Type:\\s*' + tipo, 'i')); if (i < 0) return null;
    const ini = raw.lastIndexOf('\n--', i), he = raw.slice(i).search(/\r?\n\r?\n/), cab = raw.slice(ini < 0 ? 0 : ini, i + he), corpoI = i + he + (raw.slice(i + he, i + he + 4).startsWith('\r\n\r\n') ? 4 : 2);
    let fim = raw.indexOf('\n--', corpoI); if (fim < 0) fim = raw.length; let b = raw.slice(corpoI, fim);
    const cte = (/Content-Transfer-Encoding:\s*([\w-]+)/i.exec(cab) || [])[1] || '', cs = (/charset="?([\w-]+)/i.exec(cab) || [])[1] || 'utf-8';
    if (/base64/i.test(cte)) { try { b = atob(b.replace(/\s+/g, '')); } catch (e) { } } else if (/quoted/i.test(cte)) b = b.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (x, h) => String.fromCharCode(parseInt(h, 16)));
    try { return new TextDecoder(cs).decode(bytesDe(b)); } catch (e) { return b; } };
  let txt = parte('text/plain');
  if (txt === null) { const ht = parte('text/html') || ''; txt = ht.replace(/<br\s*\/?>|<\/p>|<\/div>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&'); }
  const corpo = txt.split(/\n-- ?\r?\n/)[0].replace(/\r/g, '').trim(), de = hdr('From'), assunto = hdr('Subject'), tudo = assunto + '\n' + corpo, sem = normF(tudo);
  const d = new Date(hdr('Date')), dRec = isNaN(d) ? isoHoje() : isoD(d);
  let loja = ((/lj0*(\d+)@/i.exec(de) || /loja\s*0*(\d+)/i.exec(txt) || [])[1]) || ''; if (loja === '5') loja = ((/loja\s*0*(\d+)/i.exec(corpo) || [])[1]) || '';
  const nfN = s_((/\bNF\s*(?:n|nº|n°|no|numero|número)?\.?\s*[°º:.-]*\s*(\d{1,3}(?:\.\d{3})+|\d{3,})/i.exec(tudo) || /nota\s*fiscal\D{0,12}(\d{1,3}(?:\.\d{3})+|\d{3,})/i.exec(tudo) || [])[1]).replace(/\./g, '');   // "NF 104.455" (F-422, 26/12)
  const gtins = [...new Set((tudo.match(/\b(\d{12,14}|\d{8})\b/g) || []).filter(g => g !== nfN))];
  const tipo = /avari|quebrad|danific|rasgad|amassad|vencid/.test(sem) ? 'Avaria' : /nao (foi )?recebid|nao veio|nao chegou|nao consta/.test(sem) ? 'Não recebido' : /\bpeso\b|pesou|pesagem|balanca|kg a (menos|mais)/.test(sem) ? 'Peso' : /falt|sobr|quantidade|unidades? a (menos|mais)/.test(sem) ? 'Quantidade' : 'Peso';
  const obs = ('E-mail "' + assunto + '" (' + (de.replace(/.*<|>.*/g, '') || de) + '): ' + corpo.replace(/\s*\n\s*/g, ' · ').replace(/\s+/g, ' ')).slice(0, 600);
  return { dRec, loja, nf: nfN, gtin: gtins[0] || '', outros: gtins.slice(1), tipo, obs, link: 'E-mail: ' + assunto };
}
function importarEml(f) {
  lendo(f.arrayBuffer()).then(b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    const e = lerEml(s); if (!e.loja && !e.nf && !e.gtin) { aviso('Não achei loja, NF nem GTIN nesse e-mail.', 'bad'); return; }
    abrirDiv(null, { dRec: e.dRec, loja: e.loja, nf: e.nf, gtin: e.gtin, tipo: e.tipo, obs: e.obs + (e.outros.length ? ' · outros códigos no e-mail: ' + e.outros.join(', ') : ''), link: e.link });
    if (e.gtin) { resolverGtin(); puxarDiv('cod'); } prevDiv();
    aviso('E-mail lido: loja ' + (e.loja || '?') + ' · NF ' + (e.nf || '?') + ' · ' + e.tipo + '. Confira e complete.'); })
    .catch(er => aviso('Não consegui ler o e-mail: ' + er.message, 'bad'));
}
$('v-divergencias').addEventListener('change', e => { if (e.target.id === 'dvEml' && e.target.files.length) { const f = e.target.files[0]; e.target.value = ''; importarEml(f); } });
$('v-divergencias').addEventListener('dragover', e => { e.preventDefault(); });
$('v-divergencias').addEventListener('drop', e => { const f = [...(e.dataTransfer.files || [])].find(x => /\.eml$/i.test(x.name)); if (f) { e.preventDefault(); importarEml(f); } });
