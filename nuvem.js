/* NOX P2 — nuvem (Firebase do dono, projeto nox-p2-ccb30), pedida em 09/12/2026.
   - Login de cada pessoa = conta do Firebase com o nome dela (e-mail escondido nome@nox-p2.app) e a MESMA senha do app.
     Não usa a conta Google de ninguém e não fica nada salvo no Chrome: o acesso vive só na memória e some ao fechar/travar.
   - Os dados sobem como ficam no PC: CRIPTOGRAFADOS (AES-256, chave só de quem tem a senha). O Google guarda, mas não lê.
   - Cada PC guarda a sua cópia (funciona sem internet) e a nuvem sincroniza: o que muda aqui sobe sozinho; a cada
     minuto o app olha se outro PC mudou algo e JUNTA com o que está aqui (juntar.js). Nenhum lado apaga o outro (F-487, 27/12).
     PC novo: Segurança e login → "Entrar pela nuvem".
   - Só funciona com o login ativado (sem login os dados não estão criptografados e não sobem).
   Acesso pela API do Firebase (sem programa nem biblioteca): identitytoolkit / securetoken / firestore.googleapis.com.
   Regras do Firestore (quem pode ler o quê) ficam em claude/firestore.rules e são coladas no console do Firebase. */
'use strict';
const NUVEM_CFG = { apiKey: 'AIzaSyAJ74ab0bO2YGYUrSbXCxEg8p4PNW570z0', projectId: 'nox-p2-ccb30' };
const NUVEM_DOM = 'nox-p2.app', NUVEM_PARTE = 700000, NUVEM_PUXAR = 60 * 1000;
/* sess: acesso; envio: o que mudou aqui e falta mandar; base: última versão igual à da nuvem; anda: troca em andamento; parou/falhas: desde quando e quantas vezes
   seguidas não deu certo; cred: nome e senha, só na memória e só até conseguir entrar. */
const NUV = { sess: null, envio: {}, base: {}, ps: {}, fichas: {}, torto: {}, t: null, anda: null, depois: null, puxando: false, enviando: false, ult: '', ultEnvio: -1e9, erro: '', parou: 0, falhas: 0, avisou: false, cred: null, entrando: false, tecla: -1e9,
  mt: '', tv: null, vivo: -1e9, volta: 0, chegou: -1e9, mexeu: -1e9, presenca: -1e9, nPres: 0, ligados: 1, aparelhos: null, agora: '', temVelho: false, retratos: {}, devolve: {}, avisouVelho: false };
const nuvemCrono = () => performance.now();   // esperas não usam a hora do PC: se alguém acerta o relógio para trás, a nuvem ficaria parada até a hora "chegar"
/* S-006 (25/12): o projeto na nuvem é um só para todas as instalações do app. Nuvem ligada a partir de agora tem um
   "código da equipe" dentro do endereço da conta, para dois nomes iguais não caírem na mesma conta. Nuvem ligada antes
   não tem código e continua entrando do mesmo jeito. */
const nuvemCod = () => (typeof SEG !== 'undefined' && SEG.meta && SEG.meta.nuvem && SEG.meta.nuvem.cod) || '';
const nuvemLimpaCod = c => s_(c).toLowerCase().replace(/[^a-z0-9]/g, '');
const nuvemCodNovo = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
const nuvemEmail = (nome, cod) => s_(nome).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '') + (nuvemLimpaCod(cod) ? '.' + nuvemLimpaCod(cod) : '') + '@' + NUVEM_DOM;
const nuvemAtiva = () => typeof SEG !== 'undefined' && SEG.on && SEG.meta && SEG.meta.nuvem && SEG.meta.nuvem.area;
const nuvemDisp = () => { try { let d = localStorage.getItem('noxp2-disp'); if (!d) { d = 'pc' + Math.random().toString(36).slice(2, 10); localStorage.setItem('noxp2-disp', d); } return d; } catch (e) { return 'pc'; } };
function nuvemVer(k, v) { let o = {}; try { o = JSON.parse(localStorage.getItem('noxp2-nuvemver') || '{}'); } catch (e) {} if (v === undefined) return k ? o[k] || 0 : o; o[k] = v; try { localStorage.setItem('noxp2-nuvemver', JSON.stringify(o)); } catch (e) {} }
const nuvemChaveOk = k => k === 'dia' || k === 'cad' || k === 'seg' || k === 'turnosIdx' || /^turnos-\d{4}-\d{2}$/.test(k);

/* ---------- login no Firebase (API REST) ---------- */
async function nuvemAuth(acao, corpo) {
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:' + acao + '?key=' + NUVEM_CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(nuvemErroTxt((j.error && j.error.message) || r.status)); return j;
}
function nuvemErroTxt(m) { m = String(m); if (/EMAIL_NOT_FOUND|INVALID_LOGIN|INVALID_PASSWORD/.test(m)) return 'nome ou senha não conferem na nuvem'; if (/EMAIL_EXISTS/.test(m)) return 'essa pessoa já tem conta na nuvem'; if (/TOO_MANY/.test(m)) return 'muitas tentativas na nuvem — espere um pouco'; if (/WEAK_PASSWORD/.test(m)) return 'senha fraca (6 ou mais)'; if (/OPERATION_NOT_ALLOWED/.test(m)) return 'o login por e-mail/senha não está ativado no Firebase'; return m; }
const nuvemSessao = j => ({ uid: j.localId, token: j.idToken, refresh: j.refreshToken, exp: Date.now() + (Number(j.expiresIn || 3600) - 120) * 1000 });
async function nuvemEntrarConta(nome, senha, cod) { return nuvemSessao(await nuvemAuth('signInWithPassword', { email: nuvemEmail(nome, cod === undefined ? nuvemCod() : cod), password: senha, returnSecureToken: true })); }
async function nuvemCriarConta(nome, senha, cod) {
  if (cod === undefined) cod = nuvemCod();
  try { return nuvemSessao(await nuvemAuth('signUp', { email: nuvemEmail(nome, cod), password: senha, returnSecureToken: true })); }
  catch (e) { if (/já tem conta/.test(e.message)) return nuvemEntrarConta(nome, senha, cod); throw e; }
}
async function nuvemToken(s) {
  s = s || NUV.sess; if (!s) throw new Error('sem acesso à nuvem');
  if (Date.now() < s.exp) return s.token;
  const r = await nuvemFetch('https://securetoken.googleapis.com/v1/token?key=' + NUVEM_CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status >= 500 ? 'a nuvem está fora do ar' : 'o acesso à nuvem venceu: trave a tela e entre de novo com a sua senha');
  s.token = j.id_token; s.refresh = j.refresh_token; s.exp = Date.now() + (Number(j.expires_in || 3600) - 120) * 1000; return s.token;
}

/* ---------- Firestore (API REST) ---------- */
const NUV_BASE = 'https://firestore.googleapis.com/v1/projects/' + NUVEM_CFG.projectId + '/databases/(default)/documents/';
const fsVal = v => typeof v === 'number' ? { integerValue: String(Math.round(v)) } : Array.isArray(v) ? { arrayValue: { values: v.map(fsVal) } } : { stringValue: String(v) };
const fsCampos = o => { const f = {}; Object.keys(o).forEach(k => { f[k] = fsVal(o[k]); }); return { fields: f }; };
function fsLer(doc) { const o = {}, f = (doc && doc.fields) || {}; Object.keys(f).forEach(k => { const x = f[k]; o[k] = x.stringValue !== undefined ? x.stringValue : x.integerValue !== undefined ? Number(x.integerValue) : x.timestampValue !== undefined ? x.timestampValue : x.arrayValue ? (x.arrayValue.values || []).map(y => y.stringValue) : null; }); return o; }
/** Pedido com prazo: conexão que nunca responde (PC que voltou da suspensão, rede ruim) deixava a nuvem parada sem avisar. */
async function nuvemFetch(url, o) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 90000);
  try { return await fetch(url, Object.assign({ signal: c.signal }, o)); } catch (e) { throw new Error(e.name === 'AbortError' ? 'a nuvem não respondeu' : 'sem conexão com a nuvem'); } finally { clearTimeout(t); }
}
async function fsReq(metodo, caminho, corpo, s, denovo) {
  const r = await nuvemFetch((caminho[0] === ':' ? NUV_BASE.slice(0, -1) : NUV_BASE) + caminho, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + await nuvemToken(s) }, corpo ? { 'Content-Type': 'application/json' } : {}), body: corpo ? JSON.stringify(corpo) : undefined });
  if (r.status === 401 && !denovo && (s || NUV.sess)) { (s || NUV.sess).exp = 0; return fsReq(metodo, caminho, corpo, s, true); }   // acesso vencido que a hora do PC dizia valer: renova e tenta mais uma vez
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({})); if (r.ok) return j; const st = (j.error && j.error.status) || '', m = (j.error && j.error.message) || 'erro ' + r.status;
  if (r.status === 409 || /FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED/.test(st)) throw Object.assign(new Error('outro PC gravou ao mesmo tempo'), { precond: true });
  if (r.status === 429 || /RESOURCE_EXHAUSTED/.test(st)) throw Object.assign(new Error('a nuvem chegou ao limite de uso de hoje; ela volta sozinha de madrugada'), { cota: true });
  throw new Error(r.status === 403 ? 'a nuvem recusou o acesso (regras do Firestore ou pessoa fora da equipe)' : r.status >= 500 ? 'a nuvem está fora do ar (erro ' + r.status + ')' : m);
}
const fsGrava = (caminho, o, s) => fsReq('PATCH', caminho, fsCampos(o), s);
async function fsLista(caminho, s, campos) { const out = [], so = (campos || []).map(c => '&mask.fieldPaths=' + c).join(''); let pg = ''; do { const j = await fsReq('GET', caminho + '?pageSize=300' + so + (pg ? '&pageToken=' + encodeURIComponent(pg) : ''), null, s); (j && j.documents || []).forEach(d => out.push({ id: d.name.split('/').pop(), v: fsLer(d), ut: d.updateTime })); pg = j && j.nextPageToken; } while (pg); return out; }

/* ---------- guardar e trazer um valor (em partes de até 700 mil letras) ---------- */
const NUV_DOC = NUV_BASE.split('/v1/')[1];
const NUV_HORA = { updateTransforms: [{ fieldPath: 'mt', setToServerValue: 'REQUEST_TIME' }] };   // hora do servidor: é por ela que os outros PCs perguntam "mudou algo?"
/** O que vai para a nuvem, sem o que é só deste PC. */
const nuvemSoDados = (k, o) => k === 'cad' ? jtSoDados(o) : o;
async function nuvemResumo(txt) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt))), b => b.toString(16).padStart(2, '0')).join(''); }
/** Grava as partes e a ficha de um valor de uma vez só (tudo ou nada), e SÓ se a nuvem ainda estiver como este PC viu (ut).
    Se outro PC gravou no meio do caminho, devolve { mudou: true } e nada é gravado. */
async function nuvemSobe(area, k, valor, op) {
  op = op || {}; const txt = JSON.stringify(valor === undefined ? null : valor), n = Math.max(1, Math.ceil(txt.length / NUVEM_PARTE)), em = Math.max(Date.now(), (op.em || 0) + 1);
  const doc = (p, o) => Object.assign({ update: { name: NUV_DOC + 'areas/' + area + '/' + p, fields: fsCampos(o).fields } }), W = [];
  for (let i = 0; i < n; i++) W.push(doc('partes/' + k + '~' + i, { d: txt.slice(i * NUVEM_PARTE, (i + 1) * NUVEM_PARTE) }));
  const ficha = Object.assign(doc('blobs/' + k, Object.assign({ n, em, por: nuvemDisp(), tam: txt.length, h: await nuvemResumo(txt) }, op.vv ? { vv: JSON.stringify(op.vv) } : {}, op.mais || {})), NUV_HORA, op.livre ? {} : { currentDocument: op.ut ? { updateTime: op.ut } : { exists: false } });
  // o Firestore aceita até 10 MB por vez: o que passa disso vai antes, e quem lê confere pelo resumo (h) se está inteiro
  while (W.length > 10) await fsReq('POST', ':commit', { writes: W.splice(0, 10) }, op.s);
  try { const r = await fsReq('POST', ':commit', { writes: W.concat(ficha) }, op.s), L = (r && r.writeResults) || []; return { em, ut: (L[L.length - 1] || {}).updateTime || (r && r.commitTime) || '' }; }
  catch (e) { if (e.precond) return { mudou: true }; throw e; }
}
async function nuvemDesce(area, k, meta, s) {
  const L = await Promise.all(Array.from({ length: meta.n }, (_, i) => fsReq('GET', 'areas/' + area + '/partes/' + k + '~' + i, null, s))), txt = L.map(d => d ? fsLer(d).d || '' : '').join('');
  if (L.some(d => !d) || txt.length !== meta.tam || (meta.h && await nuvemResumo(txt) !== meta.h)) throw Object.assign(new Error(k + ' chegou incompleto (o app tenta de novo sozinho)'), { torto: k });
  return JSON.parse(txt);
}
const nuvemVV = b => { try { return b.v.vv ? JSON.parse(b.v.vv) : b.ut ? { velho: Date.parse(b.ut) } : null; } catch (e) { return null; } };
/** Lê um valor inteiro. Se outro PC gravou bem na hora (ficha de um, partes do outro), lê a ficha de novo e repete; `b` sai com a ficha certa. */
async function nuvemLe(area, b, s) {
  for (let i = 0; ; i++) { try { return await nuvemDesce(area, b.id, b.v, s); } catch (e) { if (!e.torto || i >= 4) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); const d = await fsReq('GET', 'areas/' + area + '/blobs/' + b.id, null, s); if (!d) throw e; b.v = fsLer(d); b.ut = d.updateTime; } }
}

/* ---------- mudanças pequenas (27/12, pedido do dono: "os aplicativos conversem entre si") ----------
   O turno (dia) e os cadastros (cad) têm um RETRATO inteiro (partes) e, na própria ficha, as MUDANÇAS feitas depois dele (ps), cada uma com
   número (q), conteúdo criptografado (c) e a marca de como tudo fica depois dela (h). Quem já tem a versão q-1 só aplica a mudança: alguns KB
   no lugar de 2,4 MB. Quando as mudanças enchem a ficha, vai um retrato novo (sid novo), e "ant" leva quem estava em dia sem baixar de novo.
   Se a conta não fecha com a marca, o app busca o retrato inteiro. O app antigo só enxerga o retrato e, quando grava, a ficha volta ao jeito dele. */
const NUV_PS = 120000, NUV_PSQ = 80, NUV_ANT = 60000, NUV_FICHA = ['n', 'em', 'por', 'tam', 'h', 'vv', 'sid', 'q', 'mt'];
const nuvemMiudo = k => k === 'dia' || k === 'cad', nuvemLst = x => { try { const L = JSON.parse(x || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
const nuvemMarcaDe = async (k, v) => (await nuvemResumo(jtTxt(nuvemSoDados(k, v)))).slice(0, 20), nuvemMt = x => String(x || '').replace(/(?:\.(\d+))?Z$/, (m, f) => '.' + (f || '').padEnd(9, '0') + 'Z');
/** As mudanças que faltam para ir de B até a ficha b; null = não dá (precisa do retrato). */
function nuvemFaltam(b, B) {
  if (!b.v.sid || !B || B.v === undefined || !B.sid) return null; const ps = nuvemLst(b.v.ps); let L = null;
  if (B.sid === b.v.sid) L = ps; else { let a = null; try { a = JSON.parse(b.v.ant || 'null'); } catch (e) {} if (a && a.sid === B.sid && Array.isArray(a.ps) && a.ps.length) L = a.ps.concat(ps); }
  if (!L) return null; L = L.filter(p => p.q > B.q); if (L.some((p, i) => p.q !== B.q + 1 + i) || B.q + L.length !== b.v.q) return null; return L;
}
async function nuvemSomar(k, v, L, abre) { for (const p of L) v = jtPor(v, await abre(p.c)); if (L.length && await nuvemMarcaDe(k, v) !== L[L.length - 1].h) throw new Error('a conta das mudanças não fechou'); return v; }
/** O valor de agora do turno ou dos cadastros: { t, bruto (se veio inteiro), retrato (sem as mudanças pequenas: é só o que o app antigo enxerga) }. `b` sai com a ficha certa. */
async function nuvemLeValor(area, b, B, s, abre) {
  abre = abre || segAbrir;
  for (let i = 0; ; i++) {
    if (i || b.v.ps === undefined) { const d = await fsReq('GET', 'areas/' + area + '/blobs/' + b.id, null, s); if (!d) throw new Error('a nuvem não tem mais ' + b.id); b.v = fsLer(d); b.ut = d.updateTime; }   // a pergunta ao vivo pode já ter trazido as mudanças
    const L = nuvemFaltam(b, B); if (L) { try { return { t: await nuvemSomar(b.id, nuvemCopiaDe(B.v), L, abre) }; } catch (e) { console.warn('Nuvem: ' + b.id + ' — ' + e.message + '; busco inteiro'); } }
    try { const bruto = await nuvemDesce(area, b.id, b.v, s), ps = b.v.sid ? nuvemLst(b.v.ps) : [], t = await abre(bruto); if (!ps.length) return { t, bruto };
      try { return { t: await nuvemSomar(b.id, nuvemCopiaDe(t), ps, abre), retrato: t }; } catch (e) { throw Object.assign(new Error(b.id + ': ' + e.message), { torto: b.id }); } }
    catch (e) { if (!e.torto || i >= 4) throw e; await new Promise(r => setTimeout(r, 400 * (i + 1))); }
  }
}
/** Manda só o que mudou de B.v para v. Devolve { mudou } (outro PC gravou antes), { ut, base } ou { inteiro, ant } (hora de um retrato novo). */
async function nuvemSobeMudanca(area, k, B, v) {
  let G = NUV.ps[k]; if (!G || G.ut !== B.ut) { const d = await fsReq('GET', 'areas/' + area + '/blobs/' + k); if (!d || d.updateTime !== B.ut) return { mudou: true }; G = NUV.ps[k] = { ut: B.ut, ps: nuvemLst(fsLer(d).ps) }; }
  const passos = jtDif(nuvemSoDados(k, B.v), nuvemSoDados(k, v)); let t; try { t = jtPor(nuvemCopiaDe(B.v), nuvemCopiaDe(passos)); } catch (e) { return { inteiro: true }; }
  const h = await nuvemMarcaDe(k, t); if (h !== await nuvemMarcaDe(k, v)) return { inteiro: true };
  const p = { q: B.q + 1, h, c: await segFechar(passos) }, ps = G.ps.concat(p), txt = JSON.stringify(ps), vv = jtVersao(B.vv, null, nuvemDisp());
  if (ps.length > NUV_PSQ || txt.length > NUV_PS) { const a = []; let n = 0; for (let i = ps.length - 1; i >= 0; i--) { n += JSON.stringify(ps[i]).length; if (n > NUV_ANT) break; a.unshift(ps[i]); } return { inteiro: true, q: p.q, ant: a.length ? JSON.stringify({ sid: B.sid, ps: a }) : '' }; }
  const campos = { q: p.q, ps: txt, vv: JSON.stringify(vv), por: nuvemDisp() };
  try { const r = await fsReq('POST', ':commit', { writes: [Object.assign({ update: { name: NUV_DOC + 'areas/' + area + '/blobs/' + k, fields: fsCampos(campos).fields }, updateMask: { fieldPaths: Object.keys(campos) }, currentDocument: { updateTime: B.ut } }, NUV_HORA)] }), ut = ((r && r.writeResults || [])[0] || {}).updateTime || (r && r.commitTime) || '';
    NUV.ps[k] = { ut, ps }; return { ut, vv, t, q: p.q }; }
  catch (e) { if (e.precond) return { mudou: true }; throw e; }
}

/* ---------- a última versão em que este PC e a nuvem estavam iguais (base) ----------
   Fica no banco deste PC, criptografada como o resto. É ela que diz o que mudou aqui e o que mudou lá (juntar.js). */
const nuvemMes = k => /^turnos-/.test(k), nuvemCopiaDe = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v));
async function nuvemBase(k) {
  const area = SEG.meta.nuvem.area; let B = NUV.base[k];
  if (!B) { const r = (await idbLer(['nuvbase-' + k]))['nuvbase-' + k]; B = r || { nada: 1 }; if (r && !r.solto && !nuvemMes(k)) { try { B = Object.assign({}, r, { v: await segAbrir(r.v) }); } catch (e) { B = { nada: 1 }; } } NUV.base[k] = B; }
  if (nuvemMes(k) && B.v !== undefined && B.area === area) return Object.assign({}, B, { v: await segAbrir(B.v) || [], bruto: B.v });
  return B.area === area && B.v !== undefined ? B : { nada: 1, prefere: B.prefere };
}
/** O que cada lugar tinha antes da última mudança (7 dias, no máximo 1000 lugares). Serve para reconhecer o app antigo mandando por cima o que já foi corrigido (F-549). Cifrado no banco, como o resto. */
async function nuvemAntes() { if (!NUV.antes) { let o = {}; try { const r = (await idbLer(['nuvantes'])).nuvantes; if (r) o = await segAbrir(r); } catch (e) {} NUV.antes = jtObj(o) ? o : {}; } return (p, v) => !!NUV.antes[p] && NUV.antes[p].some(x => x[0] === nuvemMarca(jtTxt(v))); }
const nuvemMarca = t => t.length > 300 ? '#' + t.length + ':' + Array.from(t).reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7) : t;   // texto comprido (linha do pedido, nota do peso): guarda só a marca
/** L: [chave, valor de antes, valor que veio ou foi, como ficou neste PC]. Guarda o que foi trocado e o que foi apagado (F-572); o que só mudou de dia com a data do turno não foi apagado. */
async function nuvemAnota(L) {
  await nuvemAntes(); const A = NUV.antes, h = Date.now(); let n = 0;
  const nota = (p, v) => { const t = nuvemMarca(jtTxt(v)); if (/^M\/(disputas|memHist)/.test(p)) return; A[p] = [[t, h]].concat((A[p] || []).filter(x => x[0] !== t)).slice(0, 6); n++; };
  L.forEach(([k, de, para, agora, velho]) => { const r = { dia: 'S', cad: 'M' }[k]; if (!r || !de || !para) return; if (r === 'S' && (de.criado || 0) !== (para.criado || 0)) { Object.keys(A).forEach(p => { if (p[0] === 'S') { delete A[p]; n++; } }); return; }
    const dele = new Set(); if (velho) { jtDifs(de, para, r, p => { dele.add(p); }); jtDifs(para, agora || para, r, p => { dele.delete(p); }); }   // o que o app antigo pôs por cima não é correção: o valor que saiu não fica marcado como velho
    jtDifs(de, agora || para, r, (p, v) => { if (!dele.has(p)) nota(p, v); });   // vale como ficou aqui: se este PC recusou o que veio, o dele não é velho; se um apagou e este trocou, o de antes é (F-572)
    const [c0, d0] = String(de.turnoDe || '').split('|'), [c1, d1] = String((agora || {}).turnoDe || '').split('|'), mudouDia = r === 'M' && !!d0 && c0 === c1 && d0 !== d1; if (agora) jtTirados(de, agora, r, (p, v) => { if (!/^M\/(cp|hist)\//.test(p) && !(mudouDia && /^M\/(exp|contagem)\//.test(p))) nota(p, v); }); });
  if (!n) return {}; Object.keys(A).filter(p => h - A[p][0][1] > 7 * 864e5).forEach(p => { delete A[p]; }); const q = Object.keys(A); if (q.length > 1000) q.sort((a, b) => A[a][0][1] - A[b][0][1]).slice(0, q.length - 1000).forEach(p => { delete A[p]; });
  return { nuvantes: await segFechar(A) };
}
/** Restaurou um backup ou uma cópia: o que falta aqui não é "apagado", é antigo. A próxima troca soma os dois lados. Chamar ANTES de trocar os dados. */
async function nuvemSoltar(prefere, ks) { if (!nuvemAtiva()) return; const par = {}; (ks || ['dia', 'cad']).forEach(k => { par['nuvbase-' + k] = { solto: 1, prefere: prefere || '' }; }); await window._idbGravarLocal(par); Object.keys(par).forEach(k => { NUV.base[k.slice(8)] = par[k]; }); (ks || ['dia', 'cad']).forEach(k => { NUV.envio[k] = 1; }); }
/* O app antigo grava sem avisar a base. Se foi ele o último a gravar neste PC, a base não serve para dizer o que foi apagado aqui. */
NUV.selo = typeof idbLer === 'function' ? idbLer(['salvo', 'nuvok']).then(async r => { if (r.salvo === undefined || r.salvo === r.nuvok) return; const ks = await idbChaves('nuvbase-'); if (ks.length) await window._idbGravarLocal(ks.reduce((o, k) => (o[k] = { solto: 1 }, o), {})); }).catch(() => {}) : Promise.resolve();

/* ---------- envio: tudo que o app grava no PC sobe junto (poucos segundos depois) ---------- */
if (typeof idbGravar === 'function') {
  const _idbGravar = idbGravar;
  window._idbGravarLocal = _idbGravar;
  idbGravar = async function (pares) {
    await NUV.selo; const r = await _idbGravar('salvo' in pares ? Object.assign({ nuvok: pares.salvo }, pares) : pares); if (typeof janelaParada !== 'undefined' && janelaParada) return r;
    try { if (nuvemAtiva()) { Object.keys(pares).forEach(k => { if (nuvemChaveOk(k) && k !== 'turnosIdx') { NUV.envio[k] = (NUV.envio[k] || 0) + 1; if (nuvemMes(k)) nuvemMesPend(k, true); } }); nuvemAgendar(); } } catch (e) {} return r; };
}
/** Meses de turnos que ainda não subiram: lembrado neste PC, para não se perder se o app fechar antes. */
function nuvemMesPend(k, v) { let o = {}; try { o = JSON.parse(localStorage.getItem('noxp2-nuvmes') || '{}'); } catch (e) {} if (k) { if (v) o[k] = 1; else delete o[k]; try { localStorage.setItem('noxp2-nuvmes', JSON.stringify(o)); } catch (e) {} } return Object.keys(o); }
/** De quanto em quanto tempo mandar e perguntar: 5 s com um ou dois aparelhos ligados e mais devagar com muitos (o plano grátis da nuvem tem limite por dia para a soma de todos). */
const nuvemPasso = () => Math.min(20000, Math.max(5000, 2000 * (NUV.ligados || 1)));
/** 1,5 s depois da mudança e, com uso seguido, no ritmo de cima. */
function nuvemAgendar(ms) { if (NUV.t && !ms) return; clearTimeout(NUV.t); NUV.t = setTimeout(() => { NUV.t = null; nuvemEnviar(); }, ms || Math.max(1500, NUV.ultEnvio + nuvemPasso() - nuvemCrono())); }
const nuvemEnviar = () => nuvemTrocar({ soEnvia: true }), nuvemPuxar = tudo => nuvemTrocar({ tudo });
/** Sobe tudo o que está guardado neste PC (ao ligar a nuvem ou em "Enviar tudo agora"). */
async function nuvemEnviarTudo() { ['dia', 'cad', 'seg'].concat(typeof turnosMeses === 'function' ? (await turnosMeses()).map(m => 'turnos-' + m) : []).forEach(k => { NUV.envio[k] = 1; if (nuvemMes(k)) nuvemMesPend(k, true); }); await nuvemTrocar({ tudo: true }); }

/* ---------- a troca: olha a nuvem, junta o que mudou nos dois lados, grava aqui e manda ---------- */
/** Uma troca por vez. Se já há uma andando, a próxima sai logo depois dela. */
function nuvemTrocar(op) {
  if (NUV.anda) { NUV.depois = Object.assign(NUV.depois || {}, { soEnvia: !!(op && op.soEnvia) && !(NUV.depois && !NUV.depois.soEnvia) }); return NUV.anda; }
  NUV.anda = nuvemTrocarUma(op || {}).finally(() => { NUV.anda = null; NUV.enviando = NUV.puxando = false; const d = NUV.depois; NUV.depois = null; nuvemUI(); if (d) return nuvemTrocar(d); }); return NUV.anda;
}
async function nuvemTrocarUma(op) {
  if (!nuvemAtiva() || !S || !M || (typeof janelaParada !== 'undefined' && janelaParada && !emModoTV())) return 0;
  if (!NUV.sess || !navigator.onLine) { if (Object.keys(NUV.envio).length) nuvemAgendar(30000); return 0; }
  if (NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area) return 0;   // não mistura duas nuvens
  if (typeof versParada === 'function' && await versParada()) return 0;   // PC desatualizado não troca nada: o que falta mandar sobe depois de atualizar (D-049)
  const area = SEG.meta.nuvem.area; let n = 0; NUV.enviando = !!op.soEnvia; NUV.puxando = !op.soEnvia;
  try {
    let so = op.soEnvia; for (let i = 0; i < 6; i++) { if (!so) n += await nuvemReceber(area, i ? null : op.novas); if (emModoTV()) break; if (!await nuvemMandar(area)) { so = 1; break; } so = 0; }   // outro PC gravou no meio: olha de novo e junta
    NUV.ult = new Date().toLocaleTimeString('pt-BR').slice(0, 5); NUV.erro = ''; NUV.parou = 0; NUV.falhas = 0; if (typeof VERS !== 'undefined') VERS.falhou = false; if (!so && !emModoTV()) nuvemAgendar(5000);
  } catch (e) { console.warn('Nuvem:', e); NUV.mt = ''; NUV.erro = e.message; NUV.parou = NUV.parou || Date.now(); nuvemAgendar(e.cota ? 300000 : 30000); }
  return n;
}
/** Janela aberta segura o que vem dos outros PCs até fechar, sem limite de tempo. Ela mostra e grava o que havia quando abriu: com os dados trocados por baixo, o Salvar punha o velho por cima do que o outro lançou, ou gravava
    no que já tinha sido apagado, e ninguém era avisado (F-584 a F-587; antes segurava 90 s). Fechou, entra pela junção de sempre, que leva o mesmo lugar mudado por dois para "Conferir".
    Não seguram: a pergunta do turno (F-583) e as soltas (`data-solta`), que não guardam cópia de nada: as da própria nuvem, que esperam por ela, e a do Novo dia, para o que a equipe lança com a pergunta aberta entrar no dia que vai fechar. Esquecida aberta não segura para sempre: sem uso a tela trava, e a página recarrega. */
const nuvemJanela = () => { const m = $('modal'); return !m.hidden && !m.dataset.perg && !m.dataset.solta && !SEG.travado && !emModoTV(); };
/** Campos e escolhas da tela que só valem no botão (equipe e lojas, lançar por colaborador, pessoa nova, loja do crachá, dia da memória). Não seguram a nuvem: passam por cima do redesenho, mesmo com o cursor em outro campo (F-599).
    A escolha vai junto com o texto: sem ela a lista voltava ao primeiro nome, e os itens iam para outra pessoa (F-602). Se o escolhido não existe mais, fica sem escolha, e o botão pede para escolher. Campo novo lido só no botão entra aqui. */
const NUV_RASC = '#expEq,#expLj,#expCA,#qkN,#qkT,#snNome,#snCargo,#snS,#ctCrLoja,#mcDia';
const nuvemRascunhos = () => [...document.querySelectorAll(NUV_RASC)].filter(e => e.value !== e.defaultValue).map(e => ({ id: e.id, v: e.value, d: e.defaultValue, p: e.selectionStart, e: e.selectionEnd, y: e.scrollTop, foco: e === document.activeElement }));
/** Lista com uma linha por nome: fica o que a pessoa escreveu, entra o que outro PC incluiu e sai o que ele tirou. Devolver o texto velho inteiro apagaria, no Salvar, o nome que outro PC acabou de incluir. n = quantas letras saíram antes do cursor. */
function nuvemLista(v, d, novo, p) {
  const D = new Set(d.split('\n')), N = new Set(novo.split('\n')), V = v.split('\n'), T = new Set(V), fica = []; let i = 0, n = 0;
  V.forEach(x => { if (!D.has(x) || N.has(x)) fica.push(x); else if (i < p) n += x.length + 1; i += x.length + 1; });
  return { v: fica.concat([...N].filter(x => x && !D.has(x) && !T.has(x))).join('\n'), n };
}
function nuvemRascVolta(L, trocou) {
  L.forEach(r => { const e = $(r.id); if (!e || (trocou && r.id === 'qkT')) return;   // o que era para lançar ontem não fica pronto para entrar em hoje
    if (e.tagName === 'SELECT') { if (trocou && r.id === 'ctCrLoja') return; e.value = r.v; if (r.foco && $('modal').hidden && document.activeElement !== e) e.focus({ preventScroll: true }); return; }
    const m = /^exp(Eq|Lj)$/.test(r.id) ? nuvemLista(r.v, r.d, e.defaultValue, r.p) : { v: r.v, n: 0 }; e.value = m.v;
    if (r.foco && $('modal').hidden) { if (document.activeElement !== e) e.focus({ preventScroll: true }); try { e.setSelectionRange(Math.max(0, r.p - m.n), Math.max(0, r.e - m.n)); } catch (er) {} } e.scrollTop = r.y; });
}
/** O campo com número ainda não gravado em que a pessoa está, ou null. O que o app já confirmou pela metade (`NUV.meio`) não conta: esquecido ali, seguraria a nuvem para sempre. */
const nuvemDigita = () => { const a = document.activeElement, m = NUV.meio; if (!a || a.matches(NUV_RASC) || (m && a && a.value === m.v && chaveFoco(a) === m.k)) return null; return a && a.closest && a.closest('main') && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|radio|file)$/.test(a.type) && a.value !== (a.id === 'turno' ? S.turno : a.id === 'resp' ? S.resp || '' : a.defaultValue) ? a : null; };   // F-562: Turno e Responsável ficam prontos na página, e o texto de partida deles é vazio
/** Não mexe na tela enquanto a pessoa digita (espera até 90 s; depois confirma o campo como se ela tivesse saído dele) ou tem uma janela aberta. */
async function nuvemVez() {
  const t0 = nuvemCrono(); let jan = -1e9;   // 1,2 s depois de fechar: o que o botão da janela ainda está gravando termina antes. O limite de quem digita (90 s) conta de quando a janela fechou: contado do começo, a nuvem entrava no meio do número e cortava 98,45 em 98 (F-592)
  for (;;) { const t = nuvemCrono(); if (nuvemJanela()) { jan = t; if (t - t0 > 20000) $('modal').dataset.espera = '1'; } else if (t - jan >= 1200 && (t - Math.max(t0, jan) >= 90000 || !(nuvemDigita() || t - NUV.tecla < 1200))) break; await new Promise(r => setTimeout(r, 250)); }
  const a = nuvemDigita(); if (a) { const c = nuvemCampo(); a.blur(); NUV.meio = c; nuvemRepoe(c); }   // o que já foi digitado fica gravado, e o cursor volta para a pessoa terminar o número: sem isso, quem parou no "98," para ler a balança perdia o "45" (F-597)
  if (typeof _tSalvar !== 'undefined' && _tSalvar) salvarJa(); await _gravando;
}
/** O campo em que a pessoa está, com o texto do jeito que ela deixou ("98,", que gravado vira 98) e o lugar do cursor. */
function nuvemCampo() { const a = document.activeElement, k = chaveFoco(a); return k && !a.matches(NUV_RASC) && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|radio|file|date)$/.test(a.type) && a.id !== 'turno' && a.id !== 'resp' ? { k, v: a.value, p: a.selectionStart, e: a.selectionEnd, sujo: a.value !== a.defaultValue } : null; }
/** Põe o cursor e o texto de volta depois que a tela foi redesenhada. Se a pessoa já foi para outro lugar, não mexe. */
function nuvemRepoe(c) {
  if (!c) return; const m = NUV.meio, feito = !!m && m.k === c.k && m.v === c.v, poe = () => { const a = document.activeElement, n = document.querySelector(c.k); if (!n || (a && a !== document.body && a !== n && a.id !== 'v-' + telaAtual) || !$('modal').hidden) return !!n; const marca = () => { try { n.setSelectionRange(c.p, c.e); } catch (e) {} }; if (!c.sujo) { if (a === n && n.value === c.v) marca(); return true; }   // a Contagem seleciona o número inteiro ao redesenhar: quem parou no "1" e digitava o "2" ficava com 2
    if (a !== n) n.focus({ preventScroll: true }); if (n.value !== c.v) n.value = c.v; marca();
    // o texto posto pelo app não conta como digitado: se a pessoa sair sem completar, o navegador não avisa ninguém. O que ainda não foi gravado grava agora; o que já foi volta a mostrar o que está guardado
    let foi = 0; n.addEventListener('change', () => { foi = 1; }, { once: true });
    n.addEventListener('blur', () => { if (foi || !n.isConnected || n.value === n.defaultValue) return; if (feito) { if (n.value === c.v) n.value = n.defaultValue; } else n.dispatchEvent(new Event('change', { bubbles: true })); }, { once: true }); return true; };
  if (!poe()) setTimeout(poe, 0);   // a Expedição monta a tabela um instante depois
}
/** Redesenha depois de juntar sem tirar da pessoa o número que ela está digitando. Se o turno trocou, ou o dia da tela, o cursor solta de propósito (F-553, F-556, F-559). Só a data corrigida é o mesmo turno, com os lançamentos junto: o texto fica, senão o "98," virava 98 e o resto do número dava 9845 (F-598). */
function nuvemDesenhar(trocou) { const c = trocou ? null : nuvemCampo(), L = nuvemRascunhos(), soltou = desenhar(); nuvemRascVolta(L, trocou || soltou); if (!soltou) nuvemRepoe(c); }
/** O que foi lançado neste PC no dia d e a nuvem ainda não tinha (base). Serve para dizer onde ficou quando o turno troca com a pessoa no campo (F-550). */
function nuvemSoAqui(d, base) {
  if (!base) return []; const L = [], cel = m => ((((m || {}).exp || {}).dias || {})[d] || {}).L || {}, ct = m => (((m || {}).contagem || {})[d] || {}).lojas || {}, A = cel(M), B = cel(base), C = ct(M), E = ct(base);
  Object.keys(A).forEach(l => Object.keys(JT_EXP).forEach(k => { const v = (A[l] || {})[k]; if (jtCheio(v) && !jtIgual(v, (B[l] || {})[k]) && !celAuto(d, l, k)) L.push(jtOnde('M/exp/dias/' + d + '/L/' + l + '/' + k) + ': ' + jtValor(v)); }));
  Object.keys(C).forEach(l => { if (jtCheio(C[l]) && !jtIgual(C[l], E[l])) L.push(jtOnde('M/contagem/' + d + '/lojas/' + l)); }); return L;
}
/** Quando foi a última vez que alguém restaurou um backup neste PC (0 = nunca): o app antigo guarda uma cópia "Antes de: restaurar…" nessa hora. Restaurou de 36 horas para cá: onde o valor daqui é diferente do da nuvem, fica o da nuvem (F-558). É só um sinal a mais: com o relógio errado ele falha, e por isso o que falta aqui volta sempre (`jtPrimeira`, F-561). */
async function nuvemRestaurou() { try { return (await bkListar()).filter(c => c.tipo === 'antes' && /^Antes de: (restaurar|recuperar)/.test(c.motivo || '')).reduce((a, c) => Math.max(a, Date.parse(c.em) || 0), 0); } catch (e) { return 0; } }
/* O app antigo só enxerga o retrato inteiro, e busca de minuto em minuto. Cada PC novo lembra os últimos retratos (só na memória, com a hora do servidor) para saber o que ele já tinha visto quando gravou (F-578, F-579). */
function nuvemRetrato(k, ut, v, por) {
  const h = Date.parse(ut); let L = NUV.retratos[k] || []; if (!h || L.some(x => x.h === h)) return; L = L.concat({ h, v, por: por || '' }).sort((a, b) => a.h - b.h);
  const i = L.map(x => L[L.length - 1].h - x.h > 75000).lastIndexOf(true); if (i > 0) L = L.slice(i); NUV.retratos[k] = L.length > 5 ? [L[0]].concat(L.slice(-4)) : L;
}
/** O último retrato que o PC com o app antigo com certeza viu antes desta gravação: um dele mesmo, ou um com mais de 75 s. */
const nuvemViuVelho = f => ((NUV.retratos[f.k] || []).filter(x => x.h < Date.parse(f.ut) && (x.por === f.por || Date.parse(f.ut) - x.h > 75000)).pop() || {}).v;
/** Recebe o que mudou na nuvem e junta com o que está aqui. Devolve quantas partes mudaram neste PC. */
async function nuvemReceber(area, novas) {
  const L = (novas || await fsLista('areas/' + area + '/blobs', null, NUV_FICHA)).filter(b => nuvemChaveOk(b.id) && b.id !== 'turnosIdx'), novos = []; if (!novas) { NUV.fichas = {}; NUV.mt = L.reduce((a, b) => nuvemMt(b.v.mt) > nuvemMt(a) && b.v.mt ? b.v.mt : a, NUV.mt || ''); NUV.temVelho = L.some(b => nuvemMiudo(b.id) && !b.v.sid); } const eu = nuvemDisp(), tv = emModoTV();
  for (const b of L) { const k = b.id, B = await nuvemBase(k); const f = { k, ut: b.ut, em: b.v.em, vi: nuvemVer(k), por: b.v.por, vv: nuvemVV(b), B }; NUV.fichas[k] = f; if (B.ut === b.ut) continue;
    try { if (nuvemMiudo(k)) { const r = await nuvemLeValor(area, b, B); f.t = r.t; f.bruto = r.bruto; f.retrato = r.retrato; NUV.ps[k] = { ut: b.ut, ps: nuvemLst(b.v.ps) }; } else { f.bruto = await nuvemLe(area, b); f.t = await segAbrir(f.bruto); }
      if (!jtFormato(k, f.t, k === 'dia' ? S : k === 'cad' ? M : k === 'seg' ? SEG.meta : null)) throw Object.assign(new Error(k + ' chegou da nuvem fora do formato'), { torto: k });
      Object.assign(f, { ut: b.ut, em: b.v.em, por: b.v.por, vv: nuvemVV(b), sid: b.v.sid || '', q: b.v.q || 0 }); delete NUV.torto[k]; }
    catch (e) { if (!e.torto) throw e.name === 'OperationError' ? new Error('os dados da nuvem são de outro login') : e; if ((NUV.torto[k] = (NUV.torto[k] || 0) + 1) < 3) throw e; f.refaz = true; f.ut = b.ut; NUV.envio[k] = 1; continue; }   // envio que morreu no meio: depois de 3 vezes, este PC grava o dele por cima do pedaço (quem parou no meio ainda tem o seu e junta depois)
    // foi este PC que gravou e a resposta se perdeu no caminho: o que está aqui já veio daquilo
    if (!tv && B.v !== undefined && f.por === eu && f.vv && (f.vv[eu] || 0) > ((B.vv || {})[eu] || 0)) f.minha = true;
    novos.push(f); }
  novos.forEach(f => { if (tv || !nuvemMiudo(f.k)) return; if (!NUV.retratos[f.k] && f.B.v !== undefined && !f.B.q) nuvemRetrato(f.k, f.B.ut, f.B.v); if (!f.sid) f.viuVelho = nuvemViuVelho(f); if (!f.sid || f.bruto || f.retrato) nuvemRetrato(f.k, f.ut, f.retrato || nuvemCopiaDe(f.t), f.por); });
  if (!novos.length) return 0; await nuvemVez(); if (!tv) nuvemTurnoDe(); const bDia = (await nuvemBase('dia')).v, bCad = (await nuvemBase('cad')).v;
  // sem base, mas o retrato da nuvem é o que este PC viu por último (o app antigo anotava a hora): ele é a base, e o que está diferente aqui é mais novo.
  // Só o retrato: as mudanças pequenas que vieram depois o app antigo não enxerga, e com elas na base o que a equipe lançou parecia apagado aqui (F-551)
  const restaurou = novos.some(f => f.B.v === undefined && nuvemMiudo(f.k) && f.em && f.em === f.vi) ? await nuvemRestaurou() : 0;
  const vista = f => !tv && f.B.v === undefined && f.B.prefere === undefined && nuvemMiudo(f.k) && !!f.em && f.em === f.vi && jtSegue(f.k, f.k === 'dia' ? S : M, f.retrato || f.t), antes = await nuvemAntes();
  if (!tv) await nuvemAnota(novos.filter(f => nuvemMiudo(f.k) && f.B.v !== undefined).map(f => { const m = f.k === 'dia' ? S : M; return [f.k, f.B.aqui || f.B.v, m, m]; }));   // o que a pessoa trocou ou apagou aqui e ainda não subiu também já é valor velho (F-572)
  const de = f => nuvemMiudo(f.k) ? jtPartida(f.B, f.vv, f.sid && Date.parse(f.ut), f.k === 'dia' ? S : M, f.k === 'dia' ? 'S' : 'M') : { b: f.B.v, confia: f.B.v !== undefined && jtDescende(f.B.cv || f.B.vv, f.vv) };
  const vai = novos.filter(f => !nuvemMes(f.k)), x = (f, d = de(f)) => ({ b: vista(f) ? f.retrato || f.t : d.b, t: f.t, primeira: vista(f), atrasado: restaurou > Math.min(f.vi, Date.now()) - 36 * 3600e3, confia: vista(f) || d.confia, comVelho: d.comVelho, veioVelho: d.veioVelho, viuVelho: vista(f) ? null : f.viuVelho, prefere: f.B.prefere, tv, antes, aberto: [S.turno, turnoHoje()], hist: [M].concat(vai.filter(c => c.k === 'cad').map(c => c.t)).flatMap(c => ((c || {}).hist || []).map(h => h.turno)) });
  const fD = vai.find(f => f.k === 'dia' && !f.minha), turno = () => jtTurno(Object.assign(x(fD), { m: nuvemCopiaDe(S) }));
  // a data do turno foi corrigida num PC enquanto o outro lançava na antiga: cada lado que ainda está nela passa o que é deste turno para a nova (F-566, F-569). Devolve [{ de, para, daqui, tinha }]
  const data = f => { const r = fD ? turno() : null; return r && r.outroTurno ? [] : jtDatas({ S, dia: fD ? fD.t : bDia, t: f.t, b: vista(f) ? null : f.B.v, fica: r ? r.v.turno : S.turno, deOutro: nuvemDiaDeOutro }); };
  const junta = () => vai.map(f => f.minha ? null : f.k === 'dia' ? turno() : f.k === 'cad' ? jtCadastros(Object.assign(x(f), { m: nuvemCopiaDe(M), data: data(f) })) : jtPessoas(Object.assign(x(f), { m: nuvemCopiaDe(SEG.meta) })));
  let R; try { R = junta(); } catch (e) { NUV.mt = ''; throw e; } const semBase = (r, i) => r && vai[i].B.v === undefined && r.perdeu > 0;
  // cópia do que ficou de fora, antes de trocar qualquer coisa
  if (!tv) { if (R.some((r, i) => r && (semBase(r, i) || (r.voltou > 0)))) await copiaAntes('juntar com a nuvem'); for (let i = 0; i < R.length; i++) { const r = R[i], f = vai[i]; if (r && r.perdeu > 0 && f.k !== 'seg') await nuvemGuardarCopia(f); } }
  R = junta();
  // o turno que sai da tela vai para o Histórico ANTES de o outro entrar: se o PC desligar no meio, ele já está guardado. Se a pessoa lançou enquanto gravava, guarda de novo
  if (!tv) for (let i = 0; i < 3; i++) { const sai = R.filter(r => r && r.guardar).map(r => r.guardar); if (!sai.length) break; for (const s of sai) await nuvemGuardarTurno(s); const N = junta(), igual = N.every((r, j) => jtIgual(r && r.guardar, R[j] && R[j].guardar)); R = N; if (igual) break; }
  const iDia = vai.findIndex(f => f.k === 'dia'), fCad = vai.find(f => f.k === 'cad'), noVelho = !tv && R[iDia] && R[iDia].outroTurno && R[iDia].fica === 'la' ? nuvemSoAqui(S.turno, fCad ? x(fCad).b : (await nuvemBase('cad')).v) : [], diaVelho = S.turno;
  if (nuvemJanela() || nuvemDigita()) return nuvemReceber(area, novas);   // abriu uma janela enquanto isto juntava: espera ela fechar e junta de novo. Daqui até trocar os dados não há mais espera
  const velho = vai.some(f => nuvemMiudo(f.k) && f.B.v === undefined) ? { dia: nuvemCopiaDe(S), cad: nuvemCopiaDe(M) } : {}, avisos = [];
  // pergunta do Novo dia aberta, e outro PC já trocou o turno: responder agora fecharia o turno novo
  if (!tv && R[iDia] && R[iDia].outroTurno && R[iDia].fica === 'la' && !$('modal').hidden && $('modal').dataset.solta && telaAtual === 'triagem') { fecharJanela(); avisos.push('A janela que estava aberta era do turno de ' + br(S.turno) + ' e fechou sem guardar.'); }
  let D = [], n = 0, equipe = false; const extra = [], turnoAntes = S.criado || 0; if (typeof UNDO !== 'undefined' && UNDO.t) undoMarcar();   // o passo que estava aberto fecha antes de entrar o que é dos outros
  const dois = jtDivididos([S, M, SEG.meta]);
  vai.forEach((f, i) => { const r = R[i]; if (!r) return; const antes = f.k === 'dia' ? S : f.k === 'cad' ? M : SEG.meta; r.disputas.forEach(d => { const o = jtOnde(d.p); let id = d.antigo > 1 ? 'v' + Math.abs(Array.from(d.p + jtTxt(d.ficou) + jtTxt(d.saiu)).reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36) : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); if (d.antigo > 1) { const u = (M.disputas || []).concat(D).filter(y => y.id === id || String(y.id).indexOf(id + '~') === 0).pop();   // o mesmo aviso não se repete enquanto ninguém leu; já lido, e aconteceu de novo, aparece outra vez (F-572)
      if (u) { if (u.em > nuvemVistas() || (d.antigo === 2 && Date.now() - Date.parse(u.em) < 600000)) return; id += '~' + Date.now().toString(36); } }
    if (o) D.push({ p: d.p, id, em: new Date().toISOString(), onde: o, ficou: jtValor(d.ficou), saiu: jtValor(d.saiu), por: quemAgora(), ...(d.so ? { so: 1 } : {}), ...(d.antigo ? { antigo: d.antigo } : {}) }); });
    if (f.k === 'dia' && !r.outroTurno && r.v.turno !== S.turno && !vai.some((g, j) => g.k === 'cad' && R[j])) { const g = vai.find(y => y.k === 'cad'), C = { disputas: [] }; jtDataChega(M, g ? g.t : bCad, S, r.v.turno, nuvemDiaDeOutro(S.turno), C); r.disputas = r.disputas.concat(C.disputas); _cache = null; NUV.envio.cad = (NUV.envio.cad || 0) + 1; }   // a data nova chegou antes dos lançamentos de quem a corrigiu: vai tudo o que é deste turno, senão o que já era igual ficava preso no dia antigo (F-569)
    if (!jtIgual(antes, r.v)) { n++; r.v = nuvemCopiaDe(r.v);   // cópia: os dados vivos nunca dividem memória com a base (senão o que se lança depois parece "igual à nuvem" e se perde)
      if (f.k === 'dia') { S = r.outroTurno ? r.v : jtNoLugar(S, r.v, 'S', dois); ['peso', 'emp', 'fs', 'dec'].forEach(c => { if (!S[c]) S[c] = {}; }); } else if (f.k === 'cad') M = jtNoLugar(M, r.v, 'M', dois); else { SEG.meta = jtNoLugar(SEG.meta, r.v, 'U', dois); equipe = true; } }   // no mesmo lugar: a janela aberta continua mexendo nos dados de verdade (F-584)
    if (r.guardar) extra.push(r.guardar); if (r.outroTurno && r.fica === 'la') avisos.push('O turno aberto agora é o de ' + br(r.v.turno) + ', aberto em outro PC.' + (r.guardar ? ' O que estava só neste PC no turno de ' + br(r.guardar.turno) + ' foi guardado no Histórico.' : '') + (noVelho.length ? ' O que você acabou de lançar ficou no dia ' + br(diaVelho) + ': ' + noVelho.slice(0, 2).join('; ') + (noVelho.length > 2 ? ' e mais ' + (noVelho.length - 2) : '') + '. Se era do turno novo, lance de novo nele.' : '')); else if (r.guardar) avisos.push('O turno de ' + br(r.guardar.turno) + ' recebeu lançamentos em outro PC depois de fechado. Guardei a versão dele no Histórico → Turnos guardados por inteiro.');
    if (f.k === 'cad' && r.perdeu > 0) avisos.push(r.velha ? 'Um PC com o app desatualizado gravou dados antigos na nuvem. Fiquei com os deste PC e guardei uma cópia dos outros.' : 'Juntei os dados deste PC com os da nuvem. Onde estava diferente ficou o mais adiantado; o outro lado está nas cópias (Cadastros → Backup).'); if (r.voltou) avisos.push('Outro PC tinha ' + r.voltou + ' dia(s) a menos. Nada foi apagado aqui.'); });
  if (!tv) nuvemTurnoDe(true); if ((n || extra.length) && !tv) { _cache = null; let mudou = 0; try { mudou = syncExpTurno(); } catch (e) { console.warn('Expedição depois de juntar:', e); }   // F-499: o peso da loja é uma conta; com o lote do outro PC ela muda e tem de ser refeita
    NUV.tarde = (NUV.tarde || []).concat(extra).filter(s => { try { const q = cpCompletar(s); mudou += q || 0; return q === null; } catch (e) { console.warn('Controle de pedidos do turno fechado:', e); return false; } });   // F-505
    if (mudou) NUV.envio.cad = (NUV.envio.cad || 0) + 1; }
  D = D.filter(d => { const x = /^M\/exp\/dias\/([^/]+)\/L\/([^/]+)\/(kg|sep|atac|pesos|cUni|cTot)$/.exec(d.p); delete d.p; return !(x && x[1] === S.turno && celAuto(x[1], x[2], x[3])); });   // célula que o app acabou de refazer sozinho não é disputa entre pessoas
  if (D.length) { M.disputas = jtOrdem({ disputas: (M.disputas || []).concat(D) }).disputas; if (!tv) NUV.envio.cad = (NUV.envio.cad || 0) + 1; } const DV = D.filter(d => !d.antigo);
  if (DV.length) { avisos.push('Dois PCs mudaram o mesmo lugar. ' + DV.slice(0, 2).map(d => d.so ? d.onde.replace(/\.$/, '') : d.onde + ': ficou ' + d.ficou + ', o outro era ' + d.saiu).join('. ') + (DV.length > 2 ? '. E mais ' + (DV.length - 2) : '') + '. Confira em “Conferir”, na barra de cima.'); }
  if (equipe) { const id = SEG.user && SEG.user.id, eu_ = SEG.meta.usuarios.find(u => u.id === id); if (eu_) SEG.user = eu_; else if (!tv) setTimeout(() => { aviso('O seu acesso foi tirado em outro PC.', 'bad'); segTravar(); }, 50); }
  _cache = null; if (typeof AC_FOTO !== 'undefined' && AC_FOTO) acFotoTirar();   // tela "só ver": o que chegou da nuvem não é uma tentativa de mexer
  // a base passa a saber de tudo o que os dois lados sabiam; e só volta para a nuvem o que ela ainda não tem (com um PC no app antigo, reenviar sempre fazia os dois mandarem sem parar)
  const novaBase = {}; vai.forEach((f, i) => { f.sabe = jtVersao(f.B.vv, f.vv); f.falta = !!R[i] && !jtIgual(nuvemSoDados(f.k, R[i].v), nuvemSoDados(f.k, f.t)); novaBase[f.k] = { v: f.t, ut: f.ut, vv: f.sabe, cv: f.vv, area, sid: f.sid, q: f.q, tinha: nuvemMiudo(f.k) ? jtTinha(f.B, f.vv, f.sid, f.k === 'dia' ? S : M, f.k === 'dia' ? 'S' : 'M') : undefined }; });   // tinha: só na memória; depois de F5 vale a regra de sempre
  if (!tv && vai.length) { const dia = nuvemCopiaDe(S), cad = nuvemCopiaDe(M), seg = nuvemCopiaDe(SEG.meta), par = {}; vai.forEach(f => { if (nuvemMiudo(f.k)) novaBase[f.k].aqui = f.k === 'dia' ? dia : cad; });   // como ficou aqui: o que mudar a partir daqui foi a pessoa
    _nGravando++; const g = _gravando.then(async () => { for (const f of vai) par['nuvbase-' + f.k] = { v: f.bruto || await segFechar(f.t), ut: f.ut, vv: f.sabe, cv: f.vv, area, sid: f.sid, q: f.q }; Object.assign(par, await nuvemAnota(vai.flatMap(f => f.B.v !== undefined ? [[f.k, f.B.v, f.t, f.k === 'dia' ? dia : f.k === 'cad' ? cad : null, !f.sid]] : [[f.k, velho[f.k], f.k === 'dia' ? dia : cad], [f.k, f.retrato, f.t]])));   // F-554: sem base (acabou de atualizar), o valor de antes é o que estava neste PC e o do retrato
      const salvo = Date.now(); await window._idbGravarLocal(Object.assign({ dia: await segFechar(dia), cad: await segFechar(cad), seg, salvo, nuvok: salvo }, par)); if (SAIDA.gravado) SAIDA.gravado = { S: JSON.stringify(dia), M: JSON.stringify(cad) }; });   // F-548: o rascunho de saída compara com o que está mesmo no banco
    _gravando = g.catch(() => {}).then(() => { _nGravando--; }); await g; }   // os dados e a base na mesma gravação: base sem os dados pareceria "apagado aqui"
  Object.keys(novaBase).forEach(k => { NUV.base[k] = novaBase[k]; const f = NUV.fichas[k]; nuvemVer(k, f.em); if (f.falta && (f.sid || !nuvemMiudo(k) || nuvemDevolve(k))) NUV.envio[k] = NUV.envio[k] || 1;
    if (!f.sid && !tv && nuvemMiudo(k) && f.por === eu) { f.refaz = true; NUV.envio[k] = NUV.envio[k] || 1; } });   // este PC acabou de sair do app antigo: grava no formato novo, e os outros devolvem na hora o que ele tinha desfeito
  for (const f of novos.filter(y => nuvemMes(y.k))) n += await nuvemReceberMes(f, area, tv);
  if (!tv) for (const s of extra) await nuvemGuardarTurno(s);
  if (!tv && R.some(r => r && r.outroTurno && r.fica === 'la')) soltarCursor = CURSOR_DO_TURNO.test(telaAtual);   // F-559: o cursor não continua no mesmo lugar de um turno que não é mais o que a pessoa estava lançando
  if (!tv && typeof turnoPergChegou === 'function') turnoPergChegou();
  if (n) { if (typeof undoZerar === 'function') { if (typeof undoSeguir === 'function' && (S.criado || 0) === turnoAntes) undoSeguir(); else undoZerar(); } if (typeof bkAgendar === 'function' && !tv) bkAgendar(); try { segMenu(); nuvemDesenhar((S.criado || 0) !== turnoAntes); } catch (e) { console.error(e); } }
  if (avisos.length && !tv) aviso(avisos.join(' '), 'bad'); else if (n && !tv && !novas) aviso('Nuvem: chegaram mudanças de outro PC.'); return n;
}
async function nuvemReceberMes(f, area, tv) {
  const ym = f.k.slice(7); let mudou = 0; if (tv) return 0;
  const g = _gravando.then(async () => { const m = await turnosLerMes(ym); if (_tFalha[ym]) throw new Error('não consegui ler os turnos de ' + ym); const B = await nuvemBase(f.k), r = f.minha ? { v: m } : jtGuardados({ b: B.v, m, t: f.t, confia: B.v !== undefined && jtDescende(B.cv || B.vv, f.vv) }), igualT = jtIgual(r.v, f.t);
    mudou = jtIgual(r.v, m) ? 0 : 1; const I = await turnosIndice(); if (r.v.length) I[ym] = r.v.length; else delete I[ym]; const base = { v: f.bruto, ut: f.ut, vv: jtVersao(B.vv, f.vv), cv: f.vv, area };
    await window._idbGravarLocal({ [f.k]: igualT ? f.bruto : await segFechar(r.v), turnosIdx: I, ['nuvbase-' + f.k]: base }); _tMes[ym] = r.v; NUV.base[f.k] = base; if (!igualT) { NUV.envio[f.k] = NUV.envio[f.k] || 1; nuvemMesPend(f.k, true); } });
  _gravando = g.catch(() => {}); await g; return mudou;
}
/** Turno que não ficou aberto, mas tem lançamentos: vai para "Turnos guardados por inteiro" (o mesmo turno nunca entra duas vezes). */
async function nuvemGuardarTurno(s) { const id = 'j' + (s.criado || 0).toString(36) + (await nuvemResumo(jtTxt(s))).slice(0, 8), e = turnoFicha(s, 'estava aberto em outro PC'); e.id = id; const k = x => jtTxt(jtSemHora(x.S)); if ((await turnosLerMes(ymTurno(e))).some(x => x.S && x.turno === e.turno && k(x) === k(e))) return; await turnosJuntar([e]); }
/** Guarda, nas cópias deste navegador, o que a nuvem tinha e não entrou. A mesma não entra duas vezes; ficam as 20 últimas. */
async function nuvemGuardarCopia(f) {
  try { const id = 'nuvem-' + f.k + '-' + String(f.por || 'pc') + '-' + (await nuvemResumo(jtTxt(f.t))).slice(0, 12); if (await bkPegar(id)) return; const txt = await segEnvelope(f.k === 'dia' ? f.t : S, f.k === 'cad' ? f.t : M);
    await bkTx('copias', 'readwrite', st => st.put({ id, tipo: 'nuvem', em: new Date().toISOString(), motivo: 'O que outro PC tinha na nuvem', tam: txt.length, txt, n: 0, turno: f.k === 'dia' ? f.t.turno : S.turno }));
    const v = (await bkListar()).filter(c => c.tipo === 'nuvem').slice(20); if (v.length) await bkTx('copias', 'readwrite', st => { v.forEach(c => st.delete(c.id)); }); } catch (e) { console.warn('Cópia do outro PC:', e); }
}
/** Manda o que está diferente da base. Devolve true se outro PC gravou no meio (é preciso receber e juntar antes). */
/** O dia d está fechado e não é deste turno (a mesma regra de doTurnoNoDia)? Então não se mexe nele. */
const nuvemDiaDeOutro = d => !(S.diaTinha || {})[d] && diaFechado(d) && S.reaberto !== d;
/** De que turno e com que data são os lançamentos que vão para a nuvem. Quem recebe compara com a data dele (F-569). */
function nuvemTurnoDe(so) { const v = (S.criado || 0) + '|' + S.turno; if (M.turnoDe === v) return; M.turnoDe = v; if (!so) NUV.envio.cad = (NUV.envio.cad || 0) + 1; }
async function nuvemMandar(area) {
  if (Object.keys(NUV.envio).length) nuvemTurnoDe(); const ks = [...new Set(Object.keys(NUV.envio).concat(nuvemMesPend()))].filter(k => nuvemChaveOk(k) && k !== 'turnosIdx').sort((a, b) => (b === 'dia') - (a === 'dia'));   // o turno vai antes dos lançamentos: quem recebe a data nova já sabe de qual turno são
  if (!ks.length) return false; let mes = false, denovo = false; if (typeof _tSalvar !== 'undefined' && _tSalvar) salvarJa(); await _gravando;
  for (const k of ks) {
    if (k === 'seg' && !segAdmin()) { delete NUV.envio[k]; continue; }   // o login (contas e senhas) só o administrador grava na nuvem; o que mudou aqui sobe quando ele entrar neste PC
    const marca = NUV.envio[k], B = await nuvemBase(k), f = (NUV.fichas || {})[k], refaz = f && f.refaz; let v, bruto;
    if (nuvemMes(k)) { bruto = (await idbLer([k]))[k]; if (!bruto) { if (B.v === undefined || !B.v.length) { delete NUV.envio[k]; nuvemMesPend(k, false); continue; } bruto = await segFechar([]); } }
    else v = nuvemCopiaDe(k === 'dia' ? S : k === 'cad' ? M : SEG.meta);
    const limpo = o => nuvemSoDados(k, o), igual = nuvemMes(k) ? !!B.bruto && B.bruto.iv === bruto.iv : B.v !== undefined && jtIgual(limpo(v), limpo(B.v));
    if (igual && !refaz) { if (NUV.envio[k] === marca) delete NUV.envio[k]; if (nuvemMes(k)) nuvemMesPend(k, false); continue; }
    if (k === 'cad' && B.v !== undefined && jtDiasDeVolta(v, B.v, 2)) { M = jtNoLugar(M, Object.assign(v, { drive: M.drive, bkIgnorar: M.bkIgnorar }), 'M', jtDivididos([S, M])); if (!M.bkIgnorar) delete M.bkIgnorar; _cache = null; salvarJa(); await _gravando; v = nuvemCopiaDe(M); aviso('Faltavam dias inteiros neste PC. Eles voltaram da última versão da nuvem.', 'bad'); }
    let mais = {}; if (nuvemMiudo(k)) { let ant = '', q = (B.q || 0) + 1;
      if (B.sid && B.v !== undefined && !refaz) { const r = await nuvemSobeMudanca(area, k, B, v); if (r.mudou) { denovo = true; continue; }
        if (!r.inteiro) { const base = { ut: r.ut, vv: r.vv, area, sid: B.sid, q: r.q }; await window._idbGravarLocal(Object.assign({ ['nuvbase-' + k]: Object.assign({ v: await segFechar(r.t) }, base) }, await nuvemAnota([[k, B.v, r.t, r.t], [k, B.aqui, r.t, r.t]]))); NUV.base[k] = Object.assign({ v: r.t, aqui: r.t, tinha: jtTinha(B, null, '', r.t, k === 'dia' ? 'S' : 'M', true) }, base); NUV.ultEnvio = nuvemCrono(); if (NUV.envio[k] === marca) delete NUV.envio[k]; continue; }
        if (r.ant) { ant = r.ant; q = r.q; } }
      mais = { sid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), q, ps: '[]', ant }; }
    if (bruto === undefined) bruto = k === 'seg' ? v : await segFechar(v); const vv = jtVersao(B.vv, null, nuvemDisp()), r = await nuvemSobe(area, k, bruto, { mais, ut: refaz ? f.ut : B.ut, vv, em: Math.max(nuvemVer(k), f ? f.em || 0 : 0) });
    if (r.mudou) { denovo = true; continue; }
    const base = { v: bruto, ut: r.ut, vv, area, sid: mais.sid || '', q: mais.q || 0 }; await window._idbGravarLocal(Object.assign({ ['nuvbase-' + k]: base }, nuvemMes(k) ? {} : await nuvemAnota([[k, B.v, v, v], [k, B.aqui, v, v]]))); NUV.base[k] = nuvemMes(k) ? base : Object.assign({}, base, { v, aqui: nuvemMiudo(k) ? v : undefined, tinha: nuvemMiudo(k) ? jtTinha(B, null, '', v, k === 'dia' ? 'S' : 'M', true) : undefined }); if (mais.sid) { NUV.ps[k] = { ut: r.ut, ps: [] }; nuvemRetrato(k, r.ut, v, nuvemDisp()); } nuvemVer(k, r.em); delete NUV.torto[k]; if (f) f.refaz = false; NUV.ultEnvio = nuvemCrono();
    if (NUV.envio[k] === marca) delete NUV.envio[k]; if (nuvemMes(k)) { mes = true; if (!NUV.envio[k]) nuvemMesPend(k, false); } }
  if (mes) await nuvemSobe(area, 'turnosIdx', await turnosIndice(), { livre: true });   // só para o app antigo: o novo conta os meses pelos próprios arquivos
  return denovo;
}
/** Um PC com o app antigo regravou sem o que este já tinha mandado. Devolve na hora; se ele desfizer de novo, espera 1, 2, 3 e até 5 minutos:
    devolver sempre na hora punha os dois para mandar sem parar e gastava o limite diário da nuvem (F-498). Lançamento novo não espera, e ao entrar tudo é comparado de novo. */
function nuvemDevolve(k, tique) {
  const V = NUV.devolve[k] = NUV.devolve[k] || { n: 0, em: -1e9, deve: false }, t = nuvemCrono(); if (tique && !V.deve) return false; if (t - V.em > 900000) V.n = 0;
  if (V.n && t - V.em < 60000 * Math.min(5, V.n)) { V.deve = true; return false; }
  V.n++; V.em = t; V.deve = false;
  if (V.n === 3 && !NUV.avisouVelho) { NUV.avisouVelho = true; aviso('Um PC com o app desatualizado está desfazendo lançamentos na nuvem. O que é deste PC está guardado aqui. Feche e abra o app naquele PC, com internet, para ele atualizar.', 'bad'); }
  return true;
}
/** De minuto em minuto: tenta entrar de novo se a nuvem não abriu, recebe, manda o que ficou e avisa se parou. */
function nuvemTique() {
  if (!nuvemAtiva() || (typeof SEG !== 'undefined' && (SEG.travado || !SEG.user)) || !S || !M) return; const mal = !NUV.sess || !navigator.onLine || !!NUV.erro;
  if (mal) { NUV.falhas++; NUV.parou = NUV.parou || Date.now(); } nuvemFaixa(); if (!NUV.sess) { nuvemReentrar(); return; }
  const deve = Object.keys(NUV.devolve).filter(k => nuvemDevolve(k, true)); deve.forEach(k => { NUV.envio[k] = NUV.envio[k] || 1; });
  if (!mal && !deve.length && !NUV.temVelho && nuvemCrono() - NUV.vivo < 90000 && ++NUV.volta % 3) return;   // a pergunta rápida está respondendo: a lista inteira, só de 3 em 3 minutos. É por ela que se nota um PC com o app antigo (ele grava sem a hora do servidor): mais espaçada, os outros demoram a ver o que ele lançou
  nuvemPuxar().then(nuvemFaixa);
}
/* ---------- ao vivo: de poucos em poucos segundos pergunta "mudou algo?" (uma leitura) e só então busca ---------- */
/** 5 s de folga: duas gravações na mesma hora podem aparecer fora de ordem. O que este PC já tem não é buscado de novo. */
async function nuvemMudou(area) {
  const era = NUV.mt, certo = !!era && NUV.mtCerto === era;   // F-508: passados 6 s sem novidade, a folga só faria reler (e pagar) o que este PC já tem. Sem folga, tudo o que vier é novidade: já traz as mudanças junto
  const r = await fsReq('POST', 'areas/' + area + ':runQuery', { structuredQuery: { select: { fields: NUV_FICHA.concat(certo ? ['ps', 'ant'] : []).map(c => ({ fieldPath: c })) }, from: [{ collectionId: 'blobs' }], where: { fieldFilter: { field: { fieldPath: 'mt' }, op: 'GREATER_THAN', value: { timestampValue: certo ? era : era ? new Date(Date.parse(era) - 5000).toISOString() : '1970-01-01T00:00:00Z' } } }, orderBy: [{ field: { fieldPath: 'mt' }, direction: 'ASCENDING' }], limit: 30 } });
  const L = (Array.isArray(r) ? r : []).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), v: fsLer(x.document), ut: x.document.updateTime })); if (L.length) NUV.mt = L[L.length - 1].v.mt || NUV.mt;
  const N = []; for (const b of L) if (nuvemChaveOk(b.id) && b.id !== 'turnosIdx' && (await nuvemBase(b.id)).ut !== b.ut) N.push(b);
  if (NUV.mt !== era || N.length) NUV.mtEm = nuvemCrono(); else if (nuvemCrono() - (NUV.mtEm || 0) > 6000) NUV.mtCerto = era; return N;
}
const nuvemPode = () => !!nuvemAtiva() && !(typeof VERS !== 'undefined' && (VERS.nova || VERS.alvo)) && !SEG.travado && !!SEG.user && !!S && !!M && !!NUV.sess && navigator.onLine && !(NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area);
/** Com uma janela aberta a troca espera ela fechar; este PC não espera junto, para continuar aparecendo como ligado. */
async function nuvemVivo() {
  clearTimeout(NUV.tv); NUV.tv = null;
  try { if (nuvemPode() && !NUV.erro) { if (!NUV.anda) { const L = await nuvemMudou(SEG.meta.nuvem.area); NUV.vivo = nuvemCrono(); if (L.length) { NUV.chegou = nuvemCrono(); await Promise.race([nuvemTrocar({ novas: L }), new Promise(r => setTimeout(r, 4000))]); } } await nuvemPresenca(); } } catch (e) { console.warn('Nuvem (ao vivo):', e); }
  nuvemFaixa(); clearTimeout(NUV.tv); NUV.tv = setTimeout(nuvemVivo, document.hidden ? 60000 : nuvemCrono() - Math.max(NUV.mexeu, NUV.chegou) > 180000 ? 20000 : nuvemPasso());   // ninguém mexe há 3 minutos: mais devagar
}
setTimeout(nuvemVivo, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && NUV.tv) nuvemVivo(); });   // voltou para o app (no celular, desbloqueou a tela): olha na hora
document.addEventListener('pointerdown', () => { NUV.mexeu = nuvemCrono(); }, true);

/* ---------- aparelhos ligados: cada um diz, de 5 em 5 minutos, quem está usando, a versão do app e até que dia vai a Expedição ---------- */
const nuvemNomeAp = v => { try { if (v !== undefined) localStorage.setItem('noxp2-aparelho', s_(v).slice(0, 30)); return localStorage.getItem('noxp2-aparelho') || ''; } catch (e) { return ''; } };
const nuvemCelular = () => /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent), nuvemVersao = () => ((document.querySelector('.side .foot') || {}).textContent || '').replace(/^\s*v([\d.]+)[\s\S]*$/, '$1');
async function nuvemPresenca(ja) {
  if (!nuvemPode() || emModoTV() || (!ja && nuvemCrono() - NUV.presenca < 300000)) return; NUV.presenca = nuvemCrono(); const area = SEG.meta.nuvem.area;
  const d = await segFechar({ nome: nuvemNomeAp(), quem: SEG.user.nome, tipo: nuvemCelular() ? 'celular' : 'computador', versao: nuvemVersao(), dia: jtUltimoDia(M) || '', turno: S.turno }); if (!d.enc) return;
  const r = await fsReq('POST', ':commit', { writes: [{ update: { name: NUV_DOC + 'areas/' + area + '/partes/ap~' + nuvemDisp(), fields: fsCampos({ ap: 1, d: JSON.stringify(d) }).fields }, updateTransforms: [{ fieldPath: 'visto', setToServerValue: 'REQUEST_TIME' }] }] }); NUV.agora = r && r.commitTime;
  if (!(NUV.nPres++ % 2)) await nuvemAparelhos();
}
/** Lista de aparelhos, do que apareceu por último ao mais antigo (até 60 dias). */
async function nuvemAparelhos() {
  const r = await fsReq('POST', 'areas/' + SEG.meta.nuvem.area + ':runQuery', { structuredQuery: { from: [{ collectionId: 'partes' }], where: { fieldFilter: { field: { fieldPath: 'ap' }, op: 'EQUAL', value: { integerValue: '1' } } }, limit: 60 } }), agora = Date.parse(NUV.agora || '') || Date.now(), L = [];
  for (const x of (Array.isArray(r) ? r : [])) { if (!x.document) continue; const v = fsLer(x.document); let d; try { d = await segAbrir(JSON.parse(v.d)); } catch (e) { continue; } L.push(Object.assign({}, d, { id: x.document.name.split('ap~').pop(), min: Math.max(0, Math.round((agora - Date.parse(v.visto)) / 60000)) })); }
  L.sort((a, b) => a.min - b.min); NUV.aparelhos = L.filter(x => x.min < 60 * 24 * 60); NUV.ligados = L.filter(x => x.min < 12).length || 1; nuvemUI(); return NUV.aparelhos;
}
setInterval(nuvemTique, NUVEM_PUXAR);
window.addEventListener('online', () => { if (nuvemAtiva()) { if (NUV.sess) nuvemPuxar(); else nuvemReentrar(); } });
document.addEventListener('keydown', () => { NUV.tecla = NUV.mexeu = nuvemCrono(); NUV.meio = null; }, true); document.addEventListener('click', () => { NUV.tecla = nuvemCrono(); }, true);

/** Depois do login neste PC: entra na nuvem com a mesma senha e junta o que mudou em outro PC. Não trava o app se falhar.
    Sem internet nessa hora, a senha fica só na memória, até entrar (antes, a nuvem ficava desligada o turno inteiro sem avisar — F-488). */
async function nuvemAoEntrar(u, senha) { if (!nuvemAtiva() || !u) return; NUV.cred = { nome: u.nome, senha }; if (window.NOX_PRONTO) await window.NOX_PRONTO; await nuvemReentrar(); }
async function nuvemReentrar() {
  if (!nuvemAtiva() || !NUV.cred || NUV.entrando) return; NUV.entrando = true; const c = NUV.cred;
  try { if (!navigator.onLine) throw new Error('sem internet'); const s = await nuvemEntrarConta(c.nome, c.senha); await nuvemContaArea(s); if (NUV.cred !== c) return; clearTimeout(NUV.tSair); NUV.sess = s; NUV.cred = null; NUV.erro = '';
    if (NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area) { NUV.erro = 'este PC está ligado a outra nuvem — veja em Segurança e login → Proteção e registro'; NUV.parou = NUV.parou || Date.now(); NUV.falhas = 2; nuvemUI(); return; }   // não mistura duas nuvens
    // o que ficou por mandar da última vez (o app fechou, a internet caiu) aparece na comparação com a base
    ['dia', 'cad', 'seg'].forEach(k => { NUV.envio[k] = NUV.envio[k] || 1; }); const tem = new Set((await idbChaves('nuvbase-turnos-')).map(k => k.slice(8))); (await turnosMeses()).forEach(m => { if (!tem.has('turnos-' + m)) nuvemMesPend('turnos-' + m, true); });
    await nuvemPuxar(); }
  catch (e) { NUV.sess = null; NUV.erro = e.message; NUV.parou = NUV.parou || Date.now(); if (/não conferem/.test(e.message)) { NUV.cred = null; NUV.falhas = 2; NUV.erro = 'a sua senha na nuvem é outra. Peça ao administrador para trocar a sua senha'; } console.warn('Nuvem (entrar):', e); nuvemUI(); }
  finally { NUV.entrando = false; nuvemFaixa(); }
}
/** Travou a tela ou saiu: manda o que falta e esquece o acesso à nuvem (volta no próximo login). */
/* Quem digitava a senha de novo em menos de 15 s perdia a nuvem pelo resto do turno, sem aviso: o adeus da saída derrubava o acesso novo (F-488). */
function nuvemSair() { NUV.cred = null; const p = NUV.sess && Object.keys(NUV.envio).length ? nuvemEnviar() : NUV.anda; const s = NUV.sess; clearTimeout(NUV.tSair); NUV.tSair = setTimeout(() => { if (NUV.sess === s) { NUV.sess = null; nuvemUI(); } }, 15000); return p; }

/* ---------- aviso na barra de cima: nuvem parada ou lançamento em disputa ---------- */
const nuvemVistas = v => { try { if (v) localStorage.setItem('noxp2-nuvvista', v); return localStorage.getItem('noxp2-nuvvista') || ''; } catch (e) { return ''; } };
const nuvemDispTodas = () => { const V = {}; return ((M && M.disputas) || []).slice().reverse().filter(d => { const k = [d.onde, d.ficou, d.saiu].join('|'); return V[k] ? false : (V[k] = 1); }).reverse(); };   // a mesma troca anotada por dois PCs aparece uma vez (F-568)
const nuvemDisputas = () => nuvemDispTodas().filter(d => d.em > nuvemVistas());   // conta também a troca feita por PC no app antigo: pode ser o valor velho por cima de uma correção (F-554)
const nuvemParada = () => !!nuvemAtiva() && NUV.falhas >= 2 && !!NUV.parou;
function nuvemFaixa() {
  const b = $('nuvPede'); if (!b) return; const D = nuvemAtiva() && M ? nuvemDisputas().length : 0, p = nuvemParada(); b.hidden = !(p || D); b.classList.toggle('dng', p); const hora = new Date(NUV.parou || Date.now()).toLocaleTimeString('pt-BR').slice(0, 5), t = p ? 'Nuvem parada desde ' + hora : 'Conferir ' + D + (D === 1 ? ' lançamento' : ' lançamentos'); if (b.textContent !== t) b.textContent = t;
  const i = $('nuvPonto'); if (i) { const v = nuvemPode() && !NUV.erro && !p; i.hidden = !v; if (v) i.title = 'Ao vivo com a nuvem · ' + (NUV.ligados === 1 ? '1 aparelho ligado' : NUV.ligados + ' aparelhos ligados') + (NUV.ult ? ' · última troca ' + NUV.ult : ''); }
  if (p && !NUV.avisou) { NUV.avisou = true; aviso('A nuvem está parada desde ' + hora + ': este PC não manda nem recebe. O que você lança continua guardado aqui e sobe sozinho quando ela voltar.', 'bad'); } if (!p) NUV.avisou = false;
}
function nuvemConferir() {
  const D = nuvemDispTodas().slice(-Math.max(30, nuvemDisputas().length)).reverse(), p = nuvemParada();
  janela(p ? 'A nuvem está parada' : 'Lançamentos para conferir', (p ? '<p>Este PC <b>não está mandando nem recebendo</b> da nuvem desde ' + new Date(NUV.parou).toLocaleString('pt-BR') + '. Motivo: ' + esc(navigator.onLine ? NUV.erro || 'sem acesso' : 'sem internet') + '.</p><p>O que você lança fica guardado neste PC e sobe sozinho quando ela voltar. Os outros PCs <b>não veem</b> estes lançamentos até lá.</p>' : '') +
    (D.length ? '<p>Dois PCs mudaram o mesmo lugar ao mesmo tempo. O app ficou com um valor. Se o certo for o outro, corrija na tela. Quantidade do pedido: importe o PDF certo de novo.</p><div class="tw"><table class="lt"><thead><tr><th>Quando</th><th>Onde</th><th>Ficou</th><th>O outro era</th></tr></thead><tbody>' + D.map(d => '<tr><td>' + esc(new Date(d.em).toLocaleString('pt-BR').slice(0, 17)) + '</td><td class="w"' + (d.so ? ' colspan="3"' : '') + '>' + esc(d.onde) + (d.antigo && !(d.antigo === 3 && d.so) ? ' <span class="hint">(' + (d.antigo === 3 ? 'estava apagado e voltou, com um PC no app antigo gravando; se era para apagar, apague de novo' : d.saiu === '(vazio)' ? 'faltava num PC com o app antigo, e ficou; se alguém apagou ali, apague num PC atualizado' : 'trocado por um PC com o app antigo') + ')</span>' : '') + (d.so ? '</td></tr>' : '</td><td>' + esc(d.ficou) + '</td><td>' + esc(d.saiu) + '</td></tr>')).join('') + '</tbody></table></div>' : ''),
    [[p ? 'Entendi' : 'Já conferi', 'pri', () => { if (D.length) nuvemVistas(D[0].em); nuvemFaixa(); }]].concat(p ? [['Tentar agora', '', () => { if (NUV.sess) nuvemPuxar(true).then(nuvemFaixa); else nuvemReentrar(); }]] : []));
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#nuvPede')) nuvemConferir(); });

/* ---------- ligar a nuvem (administrador) e cuidar da equipe ---------- */
/** Para qual área (nuvem) a conta de quem entrou aponta hoje. */
async function nuvemContaArea(s) { s = s || NUV.sess; if (!s) return null; const d = await fsReq('GET', 'usuarios/' + s.uid, null, s); NUV.contaArea = d ? fsLer(d).area : null; return NUV.contaArea; }
async function nuvemAtivar(senhaAdm, forcarNova) {
  if (!SEG.on || !segAdmin()) throw new Error('só o administrador, com o login ativado');
  // conta antiga (sem código) com nuvem já ligada em outro PC continua sendo reconhecida; senão, cria com código novo
  const adm = SEG.user; let cod = nuvemCod(), s0 = null;
  if (!cod) { try { const v = await nuvemEntrarConta(adm.nome, senhaAdm, ''); if (await nuvemContaArea(v)) s0 = v; } catch (e) {} if (!s0) cod = nuvemCodNovo(); }
  if (!s0) s0 = await nuvemCriarConta(adm.nome, senhaAdm, cod);
  const ja = await nuvemContaArea(s0);
  if (ja && !forcarNova) throw Object.assign(new Error('a sua conta já tem uma nuvem ligada em outro PC'), { jaTem: ja });
  const s = s0, area = 'a' + SEG.meta.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 12) + Date.now().toString(36);
  await fsReq('PATCH', 'areas/' + area + '?currentDocument.exists=false', fsCampos({ admin: s.uid, membros: [s.uid], criado: new Date().toISOString() }), s);
  await fsGrava('usuarios/' + s.uid, { area }, s);
  NUV.sess = s; SEG.meta.nuvem = { area, cod, uids: { [adm.id]: s.uid }, desde: new Date().toISOString() };
  for (const u of SEG.meta.usuarios) if (u.papel !== 'admin') { try { await nuvemNovoMembro(u, segBTxt(await segDecifra(SEG.admk, u.senha))); } catch (e) { console.warn('Nuvem: não criei ' + u.nome, e); } }
  segLog('ligou a nuvem'); salvarJa(); await _gravando; await nuvemEnviarTudo(); return area;
}
async function nuvemAreaDoc() { return fsLer(await fsReq('GET', 'areas/' + SEG.meta.nuvem.area)); }
/** Pessoa nova (ou ao ligar a nuvem): cria a conta dela e põe na equipe da área. */
async function nuvemNovoMembro(u, senha) {
  if (!nuvemAtiva() || !NUV.sess) return;
  const s = await nuvemCriarConta(u.nome, senha), area = SEG.meta.nuvem.area, a = await nuvemAreaDoc();
  if ((a.membros || []).indexOf(s.uid) < 0) await fsReq('PATCH', 'areas/' + area + '?updateMask.fieldPaths=membros', fsCampos({ membros: (a.membros || []).concat(s.uid) }));
  await fsGrava('usuarios/' + s.uid, { area }); SEG.meta.nuvem.uids = SEG.meta.nuvem.uids || {}; SEG.meta.nuvem.uids[u.id] = s.uid;
}
/** Pessoa tirada: sai da equipe da área (não lê mais nada da nuvem). */
async function nuvemTirarMembro(u) {
  if (!nuvemAtiva()) return; if (!NUV.sess || !navigator.onLine) throw new Error('sem conexão com a nuvem'); const uid = ((SEG.meta.nuvem.uids) || {})[u.id]; if (!uid) return;
  const a = await nuvemAreaDoc(); await fsReq('PATCH', 'areas/' + SEG.meta.nuvem.area + '?updateMask.fieldPaths=membros', fsCampos({ membros: (a.membros || []).filter(x => x !== uid) }));
  delete SEG.meta.nuvem.uids[u.id];
}
/** Senha trocada no app: troca também na nuvem (precisa da senha antiga, que o app conhece). */
async function nuvemTrocarSenha(u, antiga, nova) {
  if (!nuvemAtiva()) return; if (!NUV.sess || !navigator.onLine) throw new Error('sem conexão com a nuvem');
  const s = (SEG.user && SEG.user.id === u.id && NUV.sess) ? NUV.sess : await nuvemEntrarConta(u.nome, antiga);
  const j = await nuvemAuth('update', { idToken: await nuvemToken(s), password: nova, returnSecureToken: true }); if (s === NUV.sess) NUV.sess = nuvemSessao(Object.assign({ localId: s.uid }, j));
}

/* ---------- juntar: este PC vira o principal, ou este PC baixa tudo da nuvem ---------- */
/** Os dados DESTE PC passam a ser os da nuvem: a conta de todos aponta para a nuvem deste PC e tudo sobe. */
async function nuvemTornarPrincipal(senhaAdm) {
  if (!SEG.on || !segAdmin()) throw new Error('só o administrador');
  await segConferirReg(SEG.user.id, senhaAdm, 'uso deste PC como principal recusado');
  if (!nuvemAtiva()) { await nuvemAtivar(senhaAdm, true); return SEG.meta.nuvem.area; }
  NUV.sess = await nuvemEntrarConta(SEG.user.nome, senhaAdm); const area = SEG.meta.nuvem.area;
  const a = await nuvemAreaDoc(); if (a.admin !== NUV.sess.uid) throw new Error('você não é o administrador da nuvem deste PC');
  for (const u of SEG.meta.usuarios) if (u.papel !== 'admin') { try { await nuvemNovoMembro(u, segBTxt(await segDecifra(SEG.admk, u.senha))); } catch (e) { console.warn('Nuvem: ' + u.nome, e); } }   // garante a equipe nesta nuvem
  for (const uid of Object.values(SEG.meta.nuvem.uids || {})) await fsGrava('usuarios/' + uid, { area });   // todo mundo aponta para esta nuvem
  NUV.contaArea = area; NUV.erro = ''; segLog('tornou este PC o principal da nuvem'); salvarJa(); await _gravando; await nuvemImpor(area); return area;
}
/** Este PC manda: onde os dois lados têm valor, vale o daqui. Dias, turnos fechados e turnos guardados que só a nuvem tem continuam (nenhum dia some por engano). */
async function nuvemImpor(area) {
  if (NUV.anda) await NUV.anda; const L = await fsLista('areas/' + area + '/blobs', null, NUV_FICHA);
  for (const b of L) { const k = b.id; if (!nuvemChaveOk(k) || k === 'turnosIdx') continue; const B = await nuvemBase(k), f = { k }; if (nuvemMiudo(k)) { const x = await nuvemLeValor(area, b, null); f.t = x.t; f.bruto = x.bruto || await segFechar(x.t); } else { f.bruto = await nuvemLe(area, b); f.t = await segAbrir(f.bruto); } const vv = nuvemVV(b); f.por = b.v.por;
    if (nuvemMes(k)) { await nuvemReceberMes(Object.assign(f, { ut: b.ut, vv }), area); continue; }
    if (k !== 'seg') await nuvemGuardarCopia(f); if (k === 'cad' && jtDiasDeVolta(M, f.t, 1)) { _cache = null; salvarJa(); await _gravando; }
    if (k === 'dia' && (f.t.criado || 0) !== (S.criado || 0) && jtTurnoCheio(f.t)) await nuvemGuardarTurno(f.t);
    const base = { ut: b.ut, vv: jtVersao(B.vv, vv), cv: vv, area, sid: b.v.sid || '', q: b.v.q || 0 }; await window._idbGravarLocal({ ['nuvbase-' + k]: Object.assign({ v: f.bruto }, base) }); NUV.base[k] = Object.assign({ v: f.t }, base); nuvemVer(k, b.v.em); }
  await nuvemEnviarTudo(); if (NUV.erro) throw new Error(NUV.erro);
}
/** Grava o que veio da nuvem e não deixa mais nada da memória ir para o banco: a gravação de saída, com o cursor ainda no campo da senha, punha
    os dados velhos por cima dos que acabaram de chegar (F-460, 26/12). Se a gravação falhar, tudo volta a gravar como antes. */
async function nuvemTrocarLocal(par) { semGravar = true; try { await _gravando; await window._idbGravarLocal(par); } catch (e) { semGravar = false; throw e; } }
const nuvemFicha = (b, v, area) => ({ v, ut: b.ut, vv: nuvemVV(b), area, sid: b.v.sid || '', q: b.v.q || 0 });
/** Antes do login (PC novo, baixar tudo) não há chave: guarda as mudanças que vieram com a ficha e soma depois que a senha abre os dados. */
async function nuvemSomarSemLogin(L, par, chave) {
  const abre = async v => v && v.enc ? JSON.parse(segBTxt(await segDecifra(chave, v))) : v;
  for (const b of L) { const ps = nuvemMiudo(b.id) && b.v.sid ? nuvemLst(b.v.ps) : []; if (!ps.length || !par[b.id]) continue; const t = await nuvemSomar(b.id, await abre(par[b.id]), ps, abre); par[b.id] = Object.assign({ enc: 1 }, await segCifra(chave, segTxtB(JSON.stringify(t)))); }
  return abre;
}
/** Troca os dados DESTE PC pelos da nuvem para onde a conta aponta (guarda uma cópia antes) e abre de novo. */
async function nuvemBaixarTudo(nome, senha, msg) {
  msg = msg || (() => {}); msg('Conferindo na nuvem…'); const s = await nuvemEntrarConta(nome, senha), area = await nuvemContaArea(s);
  if (!area) throw new Error('a sua conta ainda não tem nuvem');
  const L = await fsLista('areas/' + area + '/blobs', s), seg = L.find(b => b.id === 'seg'); if (!seg) throw new Error('a nuvem ainda não tem os dados do login');
  msg('Baixando ' + L.length + ' arquivo(s)…'); const par = {}, ver = {}, fichas = {};
  for (const b of L) { if (!nuvemChaveOk(b.id)) continue; par[b.id] = await nuvemLe(area, b, s); ver[b.id] = b.v.em; }
  const quem = par.seg.usuarios.find(u => normE(u.nome) === normE(nome)); if (!quem) throw new Error('seu nome não está na equipe dessa nuvem');
  const ab = await segAbrirComSenha(par.seg, quem.id, senha);   // a senha abre os dados da nuvem
  if (typeof copiaAntes === 'function') { msg('Guardando uma cópia dos dados deste PC…'); await copiaAntes('baixar tudo da nuvem', true); }
  // os turnos guardados por inteiro que só este PC tem vão junto (antes sumiam)
  const chave = await segAes(ab.dekRaw), meus = await turnosLer(), g = {}, abre = await nuvemSomarSemLogin(L, par, chave); L.forEach(b => { if (par[b.id]) fichas[b.id] = nuvemFicha(b, par[b.id], area); }); meus.concat(jtTurnoCheio(S) ? [turnoFicha(S, 'antes de baixar tudo da nuvem')] : []).forEach(x => { (g[ymTurno(x)] = g[ymTurno(x)] || []).push(x); });
  const base = {}; Object.keys(par).forEach(k => { if (k !== 'turnosIdx') base['nuvbase-' + k] = fichas[k]; }); const I = {};
  for (const ym of new Set(Object.keys(g).concat(Object.keys(par).filter(nuvemMes).map(k => k.slice(7))))) { const k = 'turnos-' + ym, t = await abre(par[k]) || [], ids = new Set(t.map(x => x.id)), mais = (g[ym] || []).filter(x => !ids.has(x.id)); if (mais.length) { par[k] = Object.assign({ enc: 1 }, await segCifra(chave, segTxtB(JSON.stringify(t.concat(mais))))); nuvemMesPend(k, true); } if (t.length + mais.length) I[ym] = t.length + mais.length; }
  par.turnosIdx = I; await nuvemTrocarLocal(Object.assign(par, base)); Object.keys(ver).forEach(k => nuvemVer(k, ver[k])); msg('Pronto. Abrindo…'); setTimeout(() => location.reload(), 700);
}

/* ---------- PC novo: entrar pela nuvem (baixa tudo e abre o login normal) ---------- */
async function nuvemPrimeiroAcesso(nome, senha, msg, cod) {
  msg('Conferindo na nuvem…'); const s = await nuvemEntrarConta(nome, senha, nuvemLimpaCod(cod));
  const ud = await fsReq('GET', 'usuarios/' + s.uid, null, s); if (!ud) throw new Error('essa pessoa ainda não está em nenhuma equipe da nuvem');
  const area = fsLer(ud).area, L = await fsLista('areas/' + area + '/blobs', s), seg = L.find(b => b.id === 'seg'); if (!seg) throw new Error('a nuvem ainda não tem os dados do login');
  msg('Baixando ' + L.length + ' arquivo(s)…'); const par = {};
  for (const b of L) { if (!nuvemChaveOk(b.id)) continue; par[b.id] = await nuvemLe(area, b, s); nuvemVer(b.id, b.v.em); }
  const ab = await segAbrirComSenha(par.seg, (par.seg.usuarios.find(u => normE(u.nome) === normE(nome)) || {}).id, senha);   // confere que a senha abre os dados
  await nuvemSomarSemLogin(L, par, await segAes(ab.dekRaw)); L.forEach(b => { if (par[b.id] && b.id !== 'turnosIdx') par['nuvbase-' + b.id] = nuvemFicha(b, par[b.id], area); });
  await nuvemTrocarLocal(par); msg('Pronto. Abrindo…'); setTimeout(() => location.reload(), 600);
}

/* ---------- telas ---------- */
const nuvemOutra = () => !!(nuvemAtiva() && NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area), nuvemJeito = () => (nuvemAtiva() ? 'on' : 'off') + (nuvemOutra() ? ' outra' : '');
function nuvemEstado() { const on = nuvemAtiva(), outra = nuvemOutra(); return !on ? 'Desligada' : outra ? 'Este PC está ligado a uma nuvem antiga — os PCs não estão vendo os mesmos dados' : !NUV.sess ? 'Ligada — sem acesso agora (' + esc(NUV.erro || 'entre de novo') + ')' : NUV.erro ? 'Ligada — erro: ' + esc(NUV.erro) : 'Ligada e sincronizando' + (NUV.ult ? ' · última troca ' + NUV.ult : ''); }
function nuvemCartaoHtml() {
  if (!SEG.on) return '<div class="card pad" style="margin-top:16px" id="nuvCard"><h3>Nuvem</h3><p class="hint">Ative o login primeiro: só dados criptografados sobem para a nuvem.</p></div>';
  if (NUV.sess && NUV.contaArea === undefined) nuvemContaArea().then(() => nuvemUI()).catch(() => {});
  const outra = nuvemAtiva() && NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area;
  const on = nuvemAtiva(), adm = segAdmin();
  return '<div class="card pad" style="margin-top:16px" id="nuvCard" data-e="' + nuvemJeito() + '"><h3>Nuvem (Firebase)</h3><p class="hint">Os dados sobem criptografados — o Google guarda mas não lê. Cada pessoa entra com o próprio nome e senha em qualquer PC; nada fica salvo no Chrome.</p>' +
    '<p><b>Situação:</b> <span id="nuvEst">' + nuvemEstado() + '</span></p>' + (on && nuvemCod() ? '<p><b>Código da equipe:</b> <code>' + esc(nuvemCod()) + '</code> <span class="hint">— anote: um PC novo pede esse código junto com nome e senha.</span></p>' : '') + '<div class="bar">' +
    (!on && adm ? '<button class="bt pri" id="nuvLiga">Ligar a nuvem</button>' : '') + (on && !outra ? '<button class="bt" id="nuvEnvia">Enviar tudo agora</button><button class="bt" id="nuvPuxa">Receber da nuvem agora</button>' : '') + '</div>' +
    (on && !outra ? (adm ? '<div id="nuvAps">' + nuvemApsHtml() + '</div>' : '') + '<label class="f" style="max-width:300px">Nome deste aparelho<input class="in" id="nuvNomeAp" maxlength="30" value="' + esc(nuvemNomeAp()) + '" placeholder="ex.: PC do trabalho" autocomplete="off"></label>' : '') +
    '<div class="nuvJunta"><b>Juntar os PCs na mesma nuvem</b><p class="hint">Os PCs juntam os dados sozinhos. Use isto só se um PC estiver ligado a <b>outra nuvem</b> ou com valores errados. No PC que tem os lançamentos certos, clique em <b>Usar os dados deste PC como principais</b>; depois, em cada outro PC, clique em <b>Baixar tudo da nuvem</b> (ele guarda uma cópia antes).</p><div class="bar">' +
    (adm ? '<button class="bt' + (outra ? ' pri' : '') + '" id="nuvPrinc">Usar os dados deste PC como principais</button>' : '') + '<button class="bt" id="nuvBaixa">Baixar tudo da nuvem para este PC</button></div></div></div>';
}
/** Só o que mudou na nuvem é refeito: redesenhar a tela a cada troca apagava o que a pessoa estava digitando (nome e senha de alguém novo). */
function nuvemUI() {
  nuvemFaixa(); const c = $('nuvCard'), e = $('nuvEst'); if (!c || !e || telaAtual !== 'seguranca') return;
  if (c.dataset.e !== nuvemJeito()) { try { desenhar(); } catch (x) {} return; }
  const h = nuvemEstado(); if (e.innerHTML !== h) e.innerHTML = h; const a = $('nuvAps'), t = a && nuvemApsHtml(); if (a && a.dataset.h !== t) { a.innerHTML = t; a.dataset.h = t; }
}
/** Aparelhos que usam esta nuvem. Vermelho: app de outra versão ou Expedição mais atrasada que a deste aparelho. */
function nuvemApsHtml() {
  const L = NUV.aparelhos; if (!L) return '<p class="hint">Aparelhos ligados: procurando…</p>'; const v = nuvemVersao(), dia = jtUltimoDia(M) || '', quando = m => m < 12 ? 'agora' : m < 60 ? 'há ' + m + ' min' : m < 1440 ? 'há ' + Math.round(m / 60) + ' h' : 'há ' + Math.round(m / 1440) + ' dia(s)';
  return '<b>Aparelhos nesta nuvem</b><div class="tw"><table class="lt"><thead><tr><th>Aparelho</th><th>Pessoa</th><th>Visto</th><th>Versão</th><th>Expedição até</th></tr></thead><tbody>' + L.map(x => '<tr><td>' + esc(x.nome || (x.tipo === 'celular' ? 'Celular' : 'Computador') + ' ' + x.id.slice(-4)) + (x.id === nuvemDisp() ? ' <span class="hint">(este)</span>' : '') + '</td><td>' + esc(x.quem) + '</td><td>' + (x.min < 12 ? '<span class="pill ok">agora</span>' : quando(x.min)) + '</td><td>' + (x.versao === v ? esc(x.versao) : '<b style="color:var(--bad)">' + esc(x.versao || '?') + '</b>') + '</td><td>' + (x.dia && x.dia < dia ? '<b style="color:var(--bad)">' + br(x.dia) + '</b>' : x.dia ? br(x.dia) : '') + '</td></tr>').join('') + '</tbody></table></div>' +
    (NUV.temVelho ? '<p style="color:var(--bad)">Há um aparelho com o <b>app antigo</b> gravando na nuvem. Ele não aparece na lista. Abra o app nele com internet para atualizar.</p>' : '') + '<p class="hint">Cada aparelho avisa de 5 em 5 minutos. As mudanças passam de um para o outro em poucos segundos.</p>';
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'nuvNomeAp') { nuvemNomeAp(e.target.value); nuvemPresenca(true).then(() => nuvemAparelhos()).catch(() => {}); } });
function nuvemEntrarHtml() {
  return '<div class="card pad" style="margin-top:16px;max-width:720px"><h3>Já uso o NOX P2 em outro PC</h3><p class="hint">Entre pela nuvem com o seu nome e senha do NOX P2: o app traz os dados (criptografados) e abre o login deste PC. Nada fica salvo no Chrome.</p>' +
    '<div class="flds"><label class="f">Nome<input class="in" id="nvNome" autocomplete="off" placeholder="como está no NOX P2"></label><label class="f">Senha<input class="in" type="password" id="nvSenha" autocomplete="off"></label><label class="f">Código da equipe (se tiver)<input class="in" id="nvCod" autocomplete="off" placeholder="em branco nas nuvens antigas"></label><label class="f">&nbsp;<button class="bt pri" id="nvEntrar">Entrar pela nuvem</button></label></div><p class="hint" id="nvMsg"></p></div>';
}
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('#nuvLiga,#nuvEnvia,#nuvPuxa,#nvEntrar,#nuvPrinc,#nuvBaixa'); if (!t) return;
  if (t.id === 'nuvPrinc') {
    janela('Usar os dados deste PC como principais', '<p>Onde este PC e a nuvem têm valores diferentes, passa a valer o <b>deste PC</b>, e a conta de todo mundo aponta para esta nuvem. Faça isto <b>no PC que tem os lançamentos certos</b>.</p><p class="hint">Dias inteiros que só a nuvem tem não são apagados. O que a nuvem tinha antes fica nas cópias deste PC (Cadastros → Backup). Os outros PCs recebem sozinhos; o que está ligado a outra nuvem precisa de “Baixar tudo da nuvem”.</p><label class="f">Sua senha de administrador<input class="in" type="password" id="nvPS" autocomplete="off"></label><p class="hint" id="nvPMsg"></p>',
      [['Usar este PC', 'pri', () => { $('nvPMsg').textContent = 'Enviando os dados deste PC (pode levar um minuto)…'; nuvemTornarPrincipal($('nvPS').value).then(() => { fecharJanela(); aviso('Pronto: a nuvem tem os dados deste PC. Nos outros PCs, use “Baixar tudo da nuvem”.'); desenhar(); }).catch(er => { $('nvPMsg').textContent = 'Não deu: ' + er.message; }); return false; }], ['Cancelar', '', null]]);
    $('modal').dataset.solta = '1'; if (typeof acJanelaLivre === 'function') acJanelaLivre(); return; }
  if (t.id === 'nuvBaixa') {
    janela('Baixar tudo da nuvem para este PC', '<p>Os dados <b>deste PC</b> são trocados pelos da nuvem. Antes, o app guarda uma cópia daqui (Cadastros → Backup e importação → cópias do navegador).</p><p class="hint">Faça isto no PC que <b>não</b> tem os lançamentos certos.</p><div class="flds"><label class="f">Seu nome<input class="in" id="nvBN" value="' + esc(SEG.user ? SEG.user.nome : '') + '" autocomplete="off"></label><label class="f">Senha<input class="in" type="password" id="nvBS" autocomplete="off"></label></div><p class="hint" id="nvBMsg"></p>',
      [['Baixar e trocar', 'dng', () => { const m = x => { $('nvBMsg').textContent = x; }; nuvemBaixarTudo($('nvBN').value.trim(), $('nvBS').value, m).catch(er => m('Não deu: ' + er.message)); return false; }], ['Cancelar', '', null]]);
    $('modal').dataset.solta = '1'; if (typeof acJanelaLivre === 'function') acJanelaLivre(); return; }
  if (t.id === 'nvEntrar') { const m = x => { $('nvMsg').textContent = x; }; t.disabled = true; try { await nuvemPrimeiroAcesso($('nvNome').value.trim(), $('nvSenha').value, m, $('nvCod').value); } catch (er) { m('Não deu: ' + er.message); t.disabled = false; } return; }
  if (t.id === 'nuvLiga') {
    janela('Ligar a nuvem', '<p>O app cria a sua conta na nuvem e a de cada pessoa da equipe (com as senhas que já existem) e envia os dados criptografados.</p><p class="hint">Antes, cole as regras de segurança no Firestore (arquivo de regras que te passei).</p><label class="f">Sua senha de administrador<input class="in" type="password" id="nvAdmS" autocomplete="off"></label><p class="hint" id="nvAdmMsg"></p>',
      [['Ligar', 'pri', () => { const sn = $('nvAdmS').value; $('nvAdmMsg').textContent = 'Conferindo a senha…';
        segConferirReg(SEG.user.id, sn, 'ligar a nuvem recusado').then(() => { $('nvAdmMsg').textContent = 'Ligando a nuvem e enviando os dados (pode levar um minuto)…'; return nuvemAtivar(sn); })
          .then(() => { fecharJanela(); aviso('Nuvem ligada: os dados estão na nuvem, criptografados.'); desenhar(); })
          .catch(er => { $('nvAdmMsg').innerHTML = er.jaTem ? 'A sua conta <b>já tem uma nuvem</b>, ligada em outro PC. Para não separar os dados, feche esta janela e use, logo abaixo, <b>Usar os dados deste PC como principais</b> (se este PC tem os lançamentos certos) ou <b>Baixar tudo da nuvem</b> (se o outro PC tem).' : 'Não deu: ' + esc(er.message); }); return false; }], ['Cancelar', '', null]]);
    $('modal').dataset.solta = '1'; if (typeof acJanelaLivre === 'function') acJanelaLivre(); return; }
  if (t.id === 'nuvEnvia') { t.disabled = true; try { await nuvemEnviarTudo(); aviso(NUV.erro ? 'Nuvem: ' + NUV.erro : 'Tudo enviado para a nuvem.', NUV.erro ? 'bad' : ''); } finally { t.disabled = false; } return; }
  if (t.id === 'nuvPuxa') { t.disabled = true; try { const n = await nuvemPuxar(true); if (!n && !NUV.erro) aviso('Nada novo na nuvem.'); } finally { t.disabled = false; } }
});
