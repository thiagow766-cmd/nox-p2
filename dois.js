/* NOX P2 — dois fornecedores no mesmo produto (28/12/2026, pedido do dono): Peso, Unitário e peso fixo.
   O pedido e o código continuam UM só. O 2º fornecedor fica em S.dec[cod].f2 = { forn, uncx, lay, alt, kgcx, caixas, tara, porLoja }.
   Regra: do 2º fornecedor saem as caixas digitadas; o resto do pedido é do 1º.
     - as caixas do 2º vão enchendo lojas inteiras, na ordem das lojas, primeiro as que fecham certo na caixa dele; o que sobrar
       completa uma loja só, que fica com os dois (fora o que for digitado à mão);
     - faltando caixa no total (ou com "Dividir todas as caixas"), a falta ou a sobra é repartida por todas as lojas antes da divisão.
   i.calc.dois = { a, b: caixas de cada um por loja; A, B: as duas partes, como se fossem dois produtos }: quem trabalha com a caixa na mão
   (Empilhador, Pallets 3D, pontos de quem desceu, estimativa de paletes) usa itensCaixa(); o resto do app continua vendo um produto só. */
'use strict';
const F2_SUF = '-F2', codBase = c => s_(c).replace(/-F2$/, '');
const f2Vazio = () => ({ forn: '', uncx: '', lay: '', alt: '', kgcx: '', caixas: '', tara: { forn: '', cx: '', pcs: '', te: '' }, porLoja: {} });
const r3f = v => Math.round(v * 1000) / 1000;

/* ---------- números guardados de cada fornecedor (Unitário e peso fixo: Paletização; Peso: Banco de tara) ---------- */
/** Un/cx, amarração e kg guardados de um fornecedor deste produto (ou null). */
function palForn(i, forn) { const p = palDe(i), n = normForn(forn); return !p || !n ? null : normForn(p.forn) === n ? p : (p.f || {})[n] || null; }
/** Guarda os números de um fornecedor. dono = é o fornecedor principal do dia (pode batizar um cadastro que ainda não tem nome). */
function palGuardar(i, forn, v, dono) {
  const n = normForn(forn); if (!n) return false; if (!palDe(i)) palAtualizar([{ cod: i.cod, prod: i.prod, tipo: i.tipo }]);
  const p = palDe(i); if (!normForn(p.forn) && dono) p.forn = s_(forn).trim();
  let x = p; if (normForn(p.forn) !== n) { p.f = p.f || {}; x = p.f[n] = p.f[n] || { forn: s_(forn).trim(), uncx: '', lay: '', alt: '', kgcx: '', data: '' }; }
  ['uncx', 'lay', 'alt', 'kgcx'].forEach(k => { const q = numV(v[k]); if (q !== '' && x[k] !== q) { x[k] = q; x.data = hojeBR(); } });
  return true;
}
/** O que o app sabe deste fornecedor neste produto, em uma frase ('' = nada). */
function fornSabe(i, forn) {
  if (i.tipo === 'peso') { const b = bancoDe(i).find(x => normForn(x.forn) === normForn(forn)); return b ? taraTxt(b) : ''; }
  const p = palForn(i, forn); if (!p) return ''; const pf = i.d && i.d.pf;
  return [pos(p.uncx) ? (pf ? nf(p.uncx, 3) + ' kg por caixa' : nf(p.uncx) + ' un por caixa') : '', pos(p.lay) && pos(p.alt) ? p.lay + ' × ' + p.alt : ''].filter(Boolean).join(' · ');
}

/* ---------- o 2º fornecedor do dia, com o que foi digitado e o que já estava guardado ---------- */
function f2De(i) {
  const q = i.d && i.d.f2; if (!q || (i.tipo !== 'unidade' && i.tipo !== 'peso')) return null;
  const peso = i.tipo === 'peso', atac = !peso && !!i.d.atac, n = normForn(q.forn), falta = [], val = (a, b) => !vaz(a) ? a : vaz(b) ? '' : b;
  const o = { forn: s_(q.forn).trim(), caixas: vaz(q.caixas) ? '' : q.caixas, porLoja: q.porLoja || {}, tara: { forn: s_(q.forn).trim(), cx: '', pcs: '', te: '' }, sug: false };
  if (peso) {
    const bl = n ? bancoDe(i).filter(b => normForn(b.forn) === n) : [], b = bl[0] || {}, am = bl.find(x => pos(x.lay) && pos(x.alt)) || {}, kg = bl.find(x => pos(x.kgcx)) || {}, md = mediaForn(i.cod, q.forn) || {}, t = q.tara || {};
    o.sug = taraVazia(t) && !taraVazia(b); const s = o.sug ? b : t; o.tara.cx = val(s.cx, ''); o.tara.pcs = val(s.pcs, ''); o.tara.te = val(s.te, '');
    o.lay = val(q.lay, am.lay); o.alt = val(q.alt, am.alt); o.kgcx = val(q.kgcx, pos(kg.kgcx) ? kg.kgcx : md.final); o.uncx = '';
    if (!n) falta.push('o nome do 2º fornecedor');   // sem nome, a média de caixa dele se misturaria com a do 1º
    if (!semTaraItem(i)) { if (vaz(o.tara.cx)) falta.push('tara da caixa do 2º'); if (vaz(o.tara.pcs)) falta.push('peças/cx do 2º'); if (vaz(o.tara.te)) falta.push('tara embalagem do 2º'); }
    if (!pos(o.kgcx)) falta.push('kg médio/cx do 2º');
  } else {
    const p = palForn(i, q.forn) || {}, pf = !!i.d.pf;
    o.lay = val(q.lay, p.lay); o.alt = val(q.alt, p.alt); o.kgcx = val(q.kgcx, pf && !pos(p.kgcx) ? p.uncx : p.kgcx); o.uncx = atac ? 1 : pf ? o.kgcx : val(q.uncx, p.uncx);
    if (!pos(o.uncx)) falta.push(pf ? 'kg da caixa do 2º' : 'un/cx do 2º'); else if (!pf && !atac && pos(i.kgcx) && !pos(o.kgcx)) falta.push('kg da caixa do 2º');
  }
  if (!pos(o.lay)) falta.push('amarração do 2º'); if (!pos(o.alt)) falta.push('camadas do 2º'); if (!pos(o.caixas)) falta.push('caixas do 2º');
  o.falta = falta; return o;
}
const nomeF1 = i => s_((i.taraEf || {}).forn).trim() || '1º fornecedor';
const nomeF2 = i => { const n = s_((i.f2 || {}).forn).trim(); return !n ? '2º fornecedor' : normForn(n) === normForn(nomeF1(i)) ? n + ' (2ª caixa)' : n; };   // o mesmo fornecedor com duas caixas diferentes também vale
/** Nomes para a lista de escolher: os do Banco de tara e os da Paletização. */
function fornTodos() { const v = {}; fornecedores().concat(Object.values(M.pal || {}).flatMap(p => [p.forn].concat(Object.values(p.f || {}).map(x => x.forn)))).forEach(f => { const n = normForn(f); if (n && !v[n]) v[n] = s_(f).trim(); }); return Object.values(v).sort((a, b) => a.localeCompare(b)); }

/* ---------- divisão ---------- */
/** Caixas do 2º por loja: o digitado vale; o resto enche lojas inteiras na ordem (nec), antes as que fecham certo (bom); a ponta que sobrar
    vai para uma loja que receba tudo sem passar do pedido (piso), a que fecha melhor com a caixa do 1º (passa); não havendo, enche as outras na ordem. */
function repartirF2(ls, nec, dig, C, bom, piso, passa) {
  const b = {}, pulou = []; let r = C, pedido = 0;
  ls.forEach(l => { b[l] = 0; if (dig[l] === undefined) return; pedido += dig[l]; b[l] = Math.min(dig[l], r); r -= b[l]; });
  const livre = ls.filter(l => dig[l] === undefined && nec[l] > 0), encher = l => { if (nec[l] > r + 1e-9) return false; b[l] = nec[l]; r -= nec[l]; return true; };
  const resta = livre.filter(l => !(bom[l] && encher(l))), cabe = r > 1e-9 ? resta.filter(l => piso[l] >= r - 1e-9) : [], ponta = cabe.sort((x, y) => passa(x, r) - passa(y, r))[0];
  if (ponta) { b[ponta] = r; r = 0; } else resta.forEach(l => { if (!encher(l)) pulou.push(l); });
  if (r > 1e-9 && pulou.length) { b[pulou[0]] = r; r = 0; }
  return { b, sobra: r3f(Math.max(0, r)), passou: r3f(Math.max(0, pedido - C)) };
}
function calcDois(i) {
  const f = i.f2, peso = i.tipo === 'peso', at = !peso && i.d && i.d.atac ? 2 : 1, uA = Number(peso ? i.kgcx : i.uncx), uB = Number(peso ? f.kgcx : f.uncx), B = Math.floor(n_(f.caixas) * at + 1e-9) / at;
  const so = Object.assign({}, i, { f2: null });
  if (!(uA > 0 && uB > 0 && B > 0)) { const r = calcUm(so); if (so._descPor) i._descPor = so._descPor; r.falta = r.falta.concat(f.falta); return r; }   // sem os números do 2º, a conta continua a de um fornecedor só
  const ls = ordL(i.lojas), kg = peso && pos(i.kg) ? Number(i.kg) : 1, aj = l => (i.aj && i.aj[l]) || {}, tudo = !!(i.aj && i.aj._tudo), want = {}, fix = {}, dig = {};
  ls.forEach(l => { const a = aj(l); want[l] = Math.max(0, n_(i.lojas[l]) * kg + (peso ? n_(a.d) : 0)); if (peso && !vaz(a.fix) && !isNaN(Number(a.fix))) fix[l] = Math.max(0, Math.floor(Number(a.fix))); if (!vaz((f.porLoja || {})[l])) dig[l] = Math.max(0, n_(f.porLoja[l])); });
  const precisa2 = (w, l, prop) => { if (fix[l] !== undefined) return fix[l]; if (!(w > 0)) return 0; const q = w / uB, rec = !peso && aj(l).rec, teto = Math.max(1, Math.floor(want[l] / uB + 1e-9));
    const v = peso ? Math.max(1, Math.round(q)) : prop ? Math.max(1 / at, Math.round(q * at) / at) : at === 2 ? Math.round(q * 100) / 100 : Math.ceil(q - 1e-9); return rec ? Math.min(v, teto) : v; };
  const montar = (w, prop) => {
    const nec = {}, bom = {}, piso = {}; ls.forEach(l => { const n = nec[l] = precisa2(w[l], l, prop), d = n * uB - w[l]; piso[l] = fix[l] !== undefined ? n : Math.floor(w[l] / uB * at + 1e-9) / at;
      bom[l] = fix[l] !== undefined || (peso || prop ? Math.abs(d) <= uA / 2 + 1e-9 : at === 2 || d <= Math.ceil(w[l] / uA - 1e-9) * uA - w[l] + 1e-9); });   // fecha certo: não manda mais do que a caixa do 1º mandaria
    const passa = (l, q) => { const s = w[l] - q * uB; return peso || prop || at === 2 || s <= 0 ? 0 : r3f(Math.ceil(s / uA - 1e-9) * uA - s); }, R = repartirF2(ls, nec, dig, B, bom, piso, passa), b = R.b, resto = {}, ajA = tudo || prop ? { _tudo: 1 } : {};
    if (prop && R.sobra > 0) { const g = ls.filter(l => dig[l] === undefined && fix[l] === undefined && !aj(l).ex && !aj(l).rec && w[l] > 0).sort((x, y) => w[y] - w[x])[0]; if (g) { b[g] = r3f(b[g] + R.sobra); R.sobra = 0; } }   // é para dividir tudo: não fica caixa do 2º no CD
    ls.forEach(l => {
      const a = aj(l), x = {}; let q = b[l] > 0 && b[l] >= nec[l] - 1e-9 ? 0 : r3f(Math.max(0, w[l] - b[l] * uB)); if (peso && b[l] > 0 && q < uA / 2) q = 0;
      if (peso) {
        if (fix[l] !== undefined) { x.fix = Math.max(0, fix[l] - b[l]); q = x.fix ? (q > 0 ? q : x.fix * uA) : 0; } else if (a.ex) x.ex = 1;
      } else {
        const c = a.rec ? 0 : Math.round(n_(a.c));
        if (q > 0) { if (a.rec) { x.rec = 1; x.c = Math.max(b[l] > 0 ? 0 : 1, Math.floor(q / uA + 1e-9)) - Math.ceil(q / uA); } else x.c = c; }
        else if (c < 0) { const n = Math.min(b[l], -c); b[l] -= n; R.sobra = r3f(R.sobra + n); }
        else if (c > 0) { const n = b[l] > 0 ? Math.min(c, Math.floor(R.sobra)) : 0; b[l] += n; R.sobra = r3f(R.sobra - n); q = (c - n) * uA; }   // a caixa a mais sai do que sobrou do 2º; sem sobra, é do 1º
      }
      if (q > 0) { resto[l] = q; ajA[l] = x; }
    });
    if (prop && cap > 0 && !Object.keys(resto).length) { const g = ls.filter(l => fix[l] === undefined).sort((x, y) => (w[y] - b[y] * uB) - (w[x] - b[x] * uB))[0]; if (g) { resto[g] = cap * uA; ajA[g] = {}; } }   // o 2º já chegou perto em todas: as caixas do 1º completam a que ficou mais longe
    const iA = Object.assign({}, so, { lojas: resto, nLojas: Object.keys(resto).length, aj: ajA, _descPor: undefined, kg: peso ? '' : i.kg }); iA.calc = calcUm(iA);
    return { b, sobra: R.sobra, passou: R.passou, resto, iA };
  };
  const tem = pos(peso ? i.caixas : i.desc), cap = tem ? Math.floor(n_(peso ? i.caixas : i.desc) * at) / at : 0, X = montar(want, false), a0 = X.iA.calc.aviso; let Y = X;
  if (tem && a0 && (tudo || a0.dif < 0)) {   // falta (ou é para dividir tudo): cada loja leva a sua parte, no que é do 1º e no que é do 2º
    const presa = l => fix[l] !== undefined || (peso && !!aj(l).ex), livre = ls.filter(l => !presa(l)), wl = livre.reduce((t, l) => t + want[l], 0), wp = ls.filter(presa).reduce((t, l) => t + (fix[l] !== undefined ? fix[l] * uA : want[l]), 0);
    const fator = wl > 0 ? Math.max(0, cap * uA + B * uB - wp) / wl : 1, w2 = {}; ls.forEach(l => { w2[l] = presa(l) ? want[l] : want[l] * fator; }); Y = montar(w2, true);
  }
  const A = Y.iA, cA = A.calc, b = Y.b, a = {}, tot = {}; ls.forEach(l => { a[l] = n_(cA.porLoja[l]); tot[l] = r3f(a[l] + b[l]); });
  const semA = !!a0 && !(a0.precisa > 0) && !tem;   // o 2º cobre o pedido inteiro: não precisa informar o que desceu do 1º
  const r = { falta: cA.falta.filter(x => !(semA && x === 'caixas que desceram')).concat(f.falta), porLoja: tot, cx: r3f(n_(cA.cx) + B), aviso: null };
  if (a0) r.aviso = Object.assign({}, cA.aviso, { cx: tot, desejo: want, precisa: a0.precisa, dif: a0.dif, difKg: a0.difKg, modo: semA ? 'pedido' : cA.aviso.modo });
  // as duas partes: o mesmo produto com o nome, a amarração e as caixas de cada fornecedor
  const somaW = ls.reduce((t, l) => t + want[l], 0), parteA = somaW > 0 ? Math.min(1, Object.keys(X.resto).reduce((t, l) => t + Math.min(X.resto[l], want[l]), 0) / somaW) : 1;
  A.prod = i.prod + ' · ' + nomeF1(i); A.parte = 1; A.total = r3f(n_(i.total) * parteA);
  const lb = {}, pb = {}; ls.forEach(l => { if (b[l] > 0) { pb[l] = b[l]; lb[l] = r3f(b[l] * uB / kg); } });
  const cB = { falta: [], cx: B, porLoja: pb, aviso: { cx: pb, precisa: r3f(B - Y.sobra), dif: Y.sobra, desejo: Object.fromEntries(Object.keys(pb).map(l => [l, r3f(pb[l] * uB)])), modo: 'pedido' } };
  if (pos(f.lay) && pos(f.alt)) { const P = f.lay * f.alt; cB.P = P; cB.n = Math.floor(B / P); cB.rest = B % P; }
  const Bi = Object.assign({}, so, { cod: i.cod + F2_SUF, prod: i.prod + ' · ' + nomeF2(i), parte: 2, lojas: lb, nLojas: Object.keys(lb).length, total: r3f(n_(i.total) - A.total), aj: {}, porLoja: {}, tara: f.tara, taraEf: f.tara, taraSug: null, lay: f.lay, alt: f.alt, uncx: f.uncx, kgcx: f.kgcx, desc: B, caixas: B, _descPor: pb, calc: cB });
  const partes = [A, Bi].filter(p => p.calc.cx > 0 || p.nLojas);
  if (partes.every(p => p.calc.P != null)) { r.P = partes[0].calc.P; r.n = partes.reduce((t, p) => t + p.calc.n, 0); r.rest = partes.reduce((t, p) => t + p.calc.rest, 0); }
  r.dois = { a, b, uA, uB, A, B: Bi, partes, sobra: Y.sobra, passou: Y.passou, aPed: X.iA.calc, bPed: X.b };
  if (!peso) i._descPor = tot;
  return r;
}

/* ---------- para quem usa ---------- */
/** O produto como ele está no chão: um item por fornecedor (ou o próprio item, quando é um só). */
const partesDe = i => i.calc && i.calc.dois ? i.calc.dois.partes : [i];
const itensCaixa = tela => itens(tela).flatMap(partesDe);
/** Unidades (ou kg, no peso fixo) que vão para a loja, somando os dois fornecedores. null = falta o un/cx. */
function qtdFinal(i, l) { const D = i.calc && i.calc.dois; if (D) return r3f(n_(D.a[l]) * D.uA + n_(D.b[l]) * D.uB); const cx = caixasUnit(i, l); return cx === null ? null : cx * Number(i.uncx); }
/** '3 cx FRIBOI (12 un) + 2 cx MINERVA (24 un)': de quem são as caixas da loja. '' = um fornecedor só. */
function detForn(i, l) {
  const D = i.calc && i.calc.dois; if (!D) return ''; const u = i.tipo === 'peso' || (i.d && i.d.atac) ? '' : i.d && i.d.pf ? ' kg' : ' un';
  return [[D.a[l], nomeF1(i), D.uA], [D.b[l], nomeF2(i), D.uB]].filter(x => x[0] > 0).map(x => cxTxt(x[0]) + ' cx ' + x[1].toUpperCase() + (u ? ' (' + nf(x[2], 3) + u + ')' : '')).join(' + ');
}
/** Un/cx que aparece na linha da loja: o do fornecedor que vai para ela ('12 / 24' quando vão os dois). */
function unCaixa(i, l) { const D = i.calc && i.calc.dois; if (!D) return pos(i.uncx) ? Number(i.uncx) : ''; const v = [D.a[l] > 0 ? D.uA : '', D.b[l] > 0 ? D.uB : ''].filter(x => x !== ''); return v.length === 2 && v[0] !== v[1] ? cxTxt(v[0]) + ' / ' + cxTxt(v[1]) : v.length ? v[0] : D.uA; }

/* ---------- ligar, tirar e preencher ---------- */
/** Aceite e recusa de "Alterados" valiam para a divisão de antes: a loja volta para "a decidir". */
function soltarAlter(d) { Object.keys(d.aj || {}).forEach(l => { const o = d.aj[l]; if (!jtObj(o)) return; if (o.rec) { o.c = o.cAnt || 0; delete o.rec; delete o.cAnt; } delete o.ace; if (!o.d && !o.ex && vaz(o.fix) && !o.c && vaz(o.lay)) delete d.aj[l]; }); }
function ligarF2(c) { const d = dec(c); if (d.f2) return; d.f2 = f2Vazio(); soltarAlter(d); }
function tirarF2(c) { const d = dec(c); if (!d.f2) return; delete d.f2; soltarAlter(d); ['emp', 'empQ', 'desceuQ', 'desceu', 'desceuMais'].forEach(m => { if (S[m]) delete S[m][c + F2_SUF]; }); }
/** Trocou o nome do fornecedor: os números digitados eram do outro. Se o app conhece o novo, entram os dele. Devolve o que dizer. */
function trocouForn(c, o, forn) {
  const i = achar(c); if (!i || !normForn(forn)) return ''; const sabe = fornSabe(i, forn);
  if (!sabe && o === i.d && !normForn((palDe(i) || {}).forn)) return '';   // só deu nome a quem já é dono dos números
  if (!sabe) return i.tipo === 'peso' ? '' : forn + ' ainda não tem números guardados neste produto: confira ' + (i.d.pf ? 'o kg da caixa' : 'as unidades por caixa') + ' e a amarração.';
  const p = i.tipo === 'peso' ? null : palForn(i, forn);
  if (!p) ['lay', 'alt', 'kgcx'].forEach(k => { o[k] = ''; }); else { if (pos(p.lay) && pos(p.alt)) { o.lay = ''; o.alt = ''; } if (pos(p.uncx)) { o.uncx = ''; o.kgcx = ''; if (i.d.pf && o === i.d) o.uncx = o.kgcx = p.uncx; } }
  if (o.tara && o !== i.d) o.tara = { forn: '', cx: '', pcs: '', te: '' };
  return forn + ': ' + sabe + ' (guardado).';
}

/* ---------- quadro da Triagem ---------- */
/** Nome do fornecedor do Unitário: só aparece em quem já usa (dois hoje, nome já anotado ou mais de um guardado). */
const usaForn1 = i => !!(i.d.f2 || s_((i.d.tara || {}).forn).trim() || Object.keys((palDe(i) || {}).f || {}).length);
function f2Avisos(i, t, act) { return conferirTara(i, t).filter(m => m.acao && m.acao.act === 'usarForn').map(m => '<div class="al"><span class="dot"></span><div>' + esc(m.txt) + ' <button class="bt sm" data-act="' + act + '" data-c="' + esc(i.cod) + '" data-v="' + esc(m.acao.v) + '">' + esc(m.acao.rot) + '</button></div></div>').join(''); }
function f2Box(i) {
  const ec = esc(i.cod), q = i.d.f2, f = i.f2;
  if (!q || !f) return '<div class="f2add"><button class="bt sm" data-act="f2" data-op="+" data-c="' + ec + '" title="O produto veio de dois fornecedores hoje: cada um com a sua caixa, a sua amarração e a sua tara. O pedido continua um só.">+ 2º fornecedor</button></div>';
  const peso = i.tipo === 'peso', pf = !peso && !!i.d.pf, D = i.calc.dois, F = (k, rot, v, o) => campo(i.cod, 'f2.' + k, rot, v, o), num = k => ({ miss: !pos(f[k]), dig: !vaz(q[k]) }), bl = peso ? bancoDe(i) : [], tt = q.tara || {}, tm = k => ({ miss: vaz(f.tara[k]) && !semTaraItem(i), sug: f.sug, dig: !f.sug && !vaz(tt[k]) });
  let h = '<div class="cxbox f2box"><div class="cxh">2º FORNECEDOR <button class="bt sm" data-act="f2" data-op="-" data-c="' + ec + '" title="O produto volta a ser de um fornecedor só">Tirar</button></div>' +
    '<div class="flds">' + (peso ? '' : campo(i.cod, 'tara.forn', 'Nome do 1º fornecedor', (i.d.tara || {}).forn, { cls: 'w', lista: 'dlForn', dig: !!(i.d.tara || {}).forn, tt: 'De quem são os números de cima (unidades por caixa e amarração)' })) + F('forn', 'Nome do 2º fornecedor', f.forn, { cls: 'w', lista: 'dlForn', miss: peso && !f.forn, dig: !!f.forn }) +
    (peso ? F('tara.cx', 'Tara da caixa (kg)', f.tara.cx, tm('cx')) + F('tara.pcs', 'Peças por caixa', f.tara.pcs, tm('pcs')) + F('tara.te', 'Tara embalagem (g/peça)', f.tara.te, tm('te')) + F('kgcx', 'Kg médio da caixa', f.kgcx, num('kgcx'))
      : i.d.atac ? '' : pf ? F('kgcx', 'Kg da caixa', f.kgcx, num('kgcx')) : F('uncx', 'Unidades por caixa', f.uncx, num('uncx'))) +
    F('lay', 'Caixas por camada', f.lay, num('lay')) + F('alt', 'Camadas', f.alt, num('alt')) + (!peso && !pf && !i.d.atac && pesoFixo(i) ? F('kgcx', 'Kg da caixa', f.kgcx, num('kgcx')) : '') +
    (bl.length ? '<label class="f">Taras do banco<select class="in" data-c="' + ec + '" data-sel="tara2" style="width:260px"><option value="">— escolher da lista (' + bl.length + ') —</option>' + bl.map((b, k) => '<option value="' + k + '">' + esc(taraTxt(b)) + '</option>').join('') + '</select></label>' : '') + '</div>' +
    f2Avisos(i, f.tara, 'f2forn') + (peso ? '' : f2Avisos(i, { forn: (i.d.tara || {}).forn }, 'usarForn'));
  const lj = D ? ordL(i.lojas).filter(l => D.b[l] > 0).map(l => 'loja ' + esc(l) + ' (' + cxTxt(D.b[l]) + ')') : [], mista = D ? ordL(i.lojas).filter(l => D.b[l] > 0 && D.a[l] > 0) : [];
  const av = !D ? '<span class="hint">Falta: ' + esc(f.falta.join(', ')) + '. Do 2º fornecedor saem as caixas digitadas aqui; o resto do pedido fica com o 1º.</span>' :
    (D.passou ? '<span class="st bad">Por loja você digitou ' + cxTxt(D.passou) + ' cx a mais do que desceu</span> ' : '') + '<span class="st ok">' + (lj.length ? 'Vão para ' + lj.join(', ') : 'Nenhuma loja') + '</span>' + (mista.length ? ' <span class="hint">Com caixa dos dois: loja ' + mista.map(esc).join(', ') + '.</span>' : '') + (D.sobra ? ' <span class="hint">Sobram ' + cxTxt(D.sobra) + ' cx dele (ficam no CD).</span>' : '');
  h += '<div class="cxrow"><input class="in big' + (pos(f.caixas) ? ' dig' : ' miss') + '" inputmode="numeric" data-c="' + ec + '" data-f="f2.caixas" value="' + esc(cxTxt(f.caixas)) + '" title="Caixas que desceram deste fornecedor" aria-label="Caixas que desceram do 2º fornecedor"><div class="cxinfo"><span class="hint">Caixas que desceram do <b>' + esc(nomeF2(i)) + '</b></span>' + av + '</div></div>' + (D ? palMini(D.B) : '');
  return h + '</div>';
}
/** Campo "caixas do 2º" de uma loja, dentro de Dividir por loja. */
const f2LojaIn = (i, l) => { const v = ((i.f2 || {}).porLoja || {})[l], D = i.calc.dois; return '<input class="in" style="width:64px" inputmode="numeric" data-c="' + esc(i.cod) + '" data-l="' + esc(l) + '" data-f="f2.loja" value="' + esc(cxTxt(v)) + '" placeholder="' + (D ? cxTxt(D.b[l] || 0) : '') + '" title="Caixas do 2º fornecedor nesta loja. Vazio = o app divide sozinho." aria-label="Caixas do 2º fornecedor na loja ' + esc(l) + '">'; };
/** Grava um campo do 2º fornecedor. */
function setF2(c, k, v, l) {
  const d = dec(c), q = d.f2; if (!q) return ''; let diz = '';
  if (k === 'forn') { const n0 = s_(v).trim(), n = fornTodos().find(f => normForn(f) === normForn(n0)) || n0; if (normForn(n) !== normForn(q.forn)) diz = trocouForn(c, q, n); q.forn = n; }
  else if (k === 'loja') { const n = numQ(v); q.porLoja = q.porLoja || {}; if (n === '') delete q.porLoja[l]; else q.porLoja[l] = Math.max(0, n); }
  else if (k.indexOf('tara.') === 0) { const i = achar(c); if (taraVazia(q.tara) && i && i.f2 && i.f2.sug) q.tara = Object.assign({}, i.f2.tara); q.tara = q.tara || {}; q.tara[k.slice(5)] = numV(v); }
  else q[k] = k === 'kgcx' ? numV(v) : numQ(v);
  if (k !== 'forn' && k !== 'loja') soltarAlter(d);
  return diz;
}
