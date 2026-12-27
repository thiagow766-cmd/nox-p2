/* NOX P2 — nuvem (Firebase do dono, projeto nox-p2-ccb30), pedida em 09/12/2026.
   - Login de cada pessoa = conta do Firebase com o nome dela (e-mail escondido nome@nox-p2.app) e a MESMA senha do app.
     Não usa a conta Google de ninguém e não fica nada salvo no Chrome: o acesso vive só na memória e some ao fechar/travar.
   - Os dados sobem como ficam no PC: CRIPTOGRAFADOS (AES-256, chave só de quem tem a senha). O Google guarda, mas não lê.
   - Cada PC guarda a sua cópia (funciona sem internet) e a nuvem sincroniza: o que muda aqui sobe sozinho; a cada
     minuto o app olha se outro PC mudou algo e traz. PC novo: Segurança e login → "Entrar pela nuvem".
   - Só funciona com o login ativado (sem login os dados não estão criptografados e não sobem).
   Acesso pela API do Firebase (sem programa nem biblioteca): identitytoolkit / securetoken / firestore.googleapis.com.
   Regras do Firestore (quem pode ler o quê) ficam em claude/firestore.rules e são coladas no console do Firebase. */
'use strict';
const NUVEM_CFG = { apiKey: 'AIzaSyAJ74ab0bO2YGYUrSbXCxEg8p4PNW570z0', projectId: 'nox-p2-ccb30' };
const NUVEM_DOM = 'nox-p2.app', NUVEM_PARTE = 700000, NUVEM_PUXAR = 60 * 1000;
const NUV = { sess: null, envio: {}, t: null, puxando: false, ult: '', erro: '', enviando: false };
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
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + NUVEM_CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error('acesso à nuvem expirou');
  s.token = j.id_token; s.refresh = j.refresh_token; s.exp = Date.now() + (Number(j.expires_in || 3600) - 120) * 1000; return s.token;
}

/* ---------- Firestore (API REST) ---------- */
const NUV_BASE = 'https://firestore.googleapis.com/v1/projects/' + NUVEM_CFG.projectId + '/databases/(default)/documents/';
const fsVal = v => typeof v === 'number' ? { integerValue: String(Math.round(v)) } : Array.isArray(v) ? { arrayValue: { values: v.map(fsVal) } } : { stringValue: String(v) };
const fsCampos = o => { const f = {}; Object.keys(o).forEach(k => { f[k] = fsVal(o[k]); }); return { fields: f }; };
function fsLer(doc) { const o = {}, f = (doc && doc.fields) || {}; Object.keys(f).forEach(k => { const x = f[k]; o[k] = x.stringValue !== undefined ? x.stringValue : x.integerValue !== undefined ? Number(x.integerValue) : x.arrayValue ? (x.arrayValue.values || []).map(y => y.stringValue) : null; }); return o; }
async function fsReq(metodo, caminho, corpo, s) {
  const r = await fetch(NUV_BASE + caminho, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + await nuvemToken(s) }, corpo ? { 'Content-Type': 'application/json' } : {}), body: corpo ? JSON.stringify(corpo) : undefined });
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(r.status === 403 ? 'a nuvem recusou o acesso (regras do Firestore ou pessoa fora da equipe)' : ((j.error && j.error.message) || 'erro ' + r.status)); return j;
}
const fsGrava = (caminho, o, s) => fsReq('PATCH', caminho, fsCampos(o), s);
async function fsLista(caminho, s) { const out = []; let pg = ''; do { const j = await fsReq('GET', caminho + '?pageSize=300' + (pg ? '&pageToken=' + encodeURIComponent(pg) : ''), null, s); (j && j.documents || []).forEach(d => out.push({ id: d.name.split('/').pop(), v: fsLer(d) })); pg = j && j.nextPageToken; } while (pg); return out; }

/* ---------- guardar e trazer um valor (em partes de até 700 mil letras) ---------- */
async function nuvemSobe(area, k, valor, s) {
  const txt = JSON.stringify(valor === undefined ? null : valor), n = Math.max(1, Math.ceil(txt.length / NUVEM_PARTE)), em = Date.now();
  for (let i = 0; i < n; i++) await fsGrava('areas/' + area + '/partes/' + k + '~' + i, { d: txt.slice(i * NUVEM_PARTE, (i + 1) * NUVEM_PARTE) }, s);
  await fsGrava('areas/' + area + '/blobs/' + k, { n, em, por: nuvemDisp(), tam: txt.length }, s);
  return em;
}
async function nuvemDesce(area, k, meta, s) {
  let txt = ''; for (let i = 0; i < meta.n; i++) { const d = await fsReq('GET', 'areas/' + area + '/partes/' + k + '~' + i, null, s); if (!d) throw new Error('parte ' + i + ' de ' + k + ' sumiu'); txt += fsLer(d).d || ''; }
  if (txt.length !== meta.tam) throw new Error(k + ' chegou incompleto (tente de novo)');
  return JSON.parse(txt);
}

/* ---------- envio: tudo que o app grava no PC sobe junto (poucos segundos depois) ---------- */
if (typeof idbGravar === 'function') {
  const _idbGravar = idbGravar;
  window._idbGravarLocal = _idbGravar;
  idbGravar = async function (pares) { const r = await _idbGravar(pares); try { if (nuvemAtiva()) { Object.keys(pares).forEach(k => { if (nuvemChaveOk(k) && pares[k] != null) NUV.envio[k] = pares[k]; }); nuvemAgendar(); } } catch (e) {} return r; };
}
function nuvemAgendar(ms) { clearTimeout(NUV.t); NUV.t = setTimeout(nuvemEnviar, ms || 4000); }
async function nuvemEnviar() {
  if (!nuvemAtiva() || NUV.enviando) return; const ks = Object.keys(NUV.envio); if (!ks.length) return;
  if (!NUV.sess || !navigator.onLine) { nuvemAgendar(30000); return; }
  NUV.enviando = true; const area = SEG.meta.nuvem.area;
  // só sai da fila depois de subir; se falhar, fica para a próxima tentativa (antes saía da fila antes e se perdia)
  try { for (const k of ks) {
      // o login (contas e senhas) só o administrador grava na nuvem; sem ninguém logado, espera na fila
      if (k === 'seg' && typeof SEG !== 'undefined' && SEG.on && !(SEG.user && SEG.user.papel === 'admin')) { if (SEG.user) delete NUV.envio[k]; continue; }
      const v = NUV.envio[k]; const em = await nuvemSobe(area, k, v); if (NUV.envio[k] === v) delete NUV.envio[k]; nuvemVer(k, em); }
    NUV.ult = new Date().toLocaleTimeString('pt-BR').slice(0, 5); NUV.erro = ''; }
  catch (e) { console.warn('Nuvem (envio):', e); NUV.erro = e.message; nuvemAgendar(30000); }
  finally { NUV.enviando = false; nuvemUI(); }
}
/** Sobe tudo o que está guardado neste PC (ao ligar a nuvem ou em "Enviar tudo agora"). */
async function nuvemEnviarTudo() {
  const ks = ['dia', 'cad', 'seg', 'turnosIdx'].concat(typeof turnosMeses === 'function' ? (await turnosMeses()).map(m => 'turnos-' + m) : []);
  const v = await idbLer(ks); ks.forEach(k => { if (v[k] != null) NUV.envio[k] = v[k]; }); await nuvemEnviar();
}

/* ---------- recebimento: o que outro PC mudou ---------- */
async function nuvemPuxar(forcar) {
  if (!nuvemAtiva() || !NUV.sess || NUV.puxando || !navigator.onLine) return 0; NUV.puxando = true; let n = 0;
  try {
    const area = SEG.meta.nuvem.area, L = await fsLista('areas/' + area + '/blobs');
    for (const b of L) { const k = b.id; if (!nuvemChaveOk(k) || (k in NUV.envio)) continue; if (!forcar && b.v.em <= nuvemVer(k)) continue; if (b.v.por === nuvemDisp() && b.v.em <= nuvemVer(k)) continue;
      const val = await nuvemDesce(area, k, b.v); await window._idbGravarLocal({ [k]: val }); nuvemVer(k, b.v.em); n++;
      if (k === 'seg' && val && val.usuarios) { const id = SEG.user && SEG.user.id; SEG.meta = val; if (id) SEG.user = val.usuarios.find(u => u.id === id) || SEG.user; }
      else if (k === 'dia' && val) { S = await segAbrir(val); ['peso', 'emp', 'fs', 'dec'].forEach(c => { if (!S[c]) S[c] = {}; }); if (typeof _cache !== 'undefined') _cache = null; }
      else if (k === 'cad' && val) { M = await segAbrir(val); }
      else if (/^turnos/.test(k) && typeof _tMes !== 'undefined') { Object.keys(_tMes).forEach(m => delete _tMes[m]); }
      if (typeof AC_FOTO !== 'undefined' && AC_FOTO) acFotoTirar();   // tela "só ver": o que chegou da nuvem não é uma tentativa de mexer (antes o app desfazia e mandava o velho de volta, apagando o lançamento do outro PC)
    }
    if (n) { NUV.ult = new Date().toLocaleTimeString('pt-BR').slice(0, 5); try { segMenu(); desenhar(); } catch (e) {} aviso('Nuvem: ' + n + ' atualização(ões) de outro PC.'); }
    NUV.erro = '';
  } catch (e) { console.warn('Nuvem (recebimento):', e); NUV.erro = e.message; }
  finally { NUV.puxando = false; nuvemUI(); }
  return n;
}
setInterval(() => { if (nuvemAtiva() && NUV.sess && !Object.keys(NUV.envio).length && !(typeof SEG !== 'undefined' && SEG.travado)) nuvemPuxar(); }, NUVEM_PUXAR);
window.addEventListener('online', () => { if (nuvemAtiva() && NUV.sess) { nuvemEnviar(); nuvemPuxar(); } });

/** Depois do login neste PC: entra na nuvem com a mesma senha e traz o que mudou em outro PC. Não trava o app se falhar. */
async function nuvemAoEntrar(u, senha) {
  if (!nuvemAtiva() || !u) return;
  try { NUV.sess = await nuvemEntrarConta(u.nome, senha); NUV.erro = ''; await nuvemContaArea();
    if (NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area) { NUV.erro = 'este PC está ligado a outra nuvem — veja em Segurança e login → Proteção e registro'; nuvemUI(); return; }   // não mistura duas nuvens
    await nuvemPuxar(); nuvemEnviar(); }
  catch (e) { NUV.sess = null; NUV.erro = e.message; console.warn('Nuvem (entrar):', e); nuvemUI(); }
}
/** Travou a tela ou saiu: esquece o acesso à nuvem (volta no próximo login). */
function nuvemSair() { const p = Object.keys(NUV.envio).length && NUV.sess ? nuvemEnviar() : null; setTimeout(() => { NUV.sess = null; nuvemUI(); }, 15000); return p; }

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
  NUV.contaArea = area; NUV.erro = ''; segLog('tornou este PC o principal da nuvem'); salvarJa(); await _gravando; await nuvemEnviarTudo(); return area;
}
/** Grava o que veio da nuvem e não deixa mais nada da memória ir para o banco: a gravação de saída, com o cursor ainda no campo da senha, punha
    os dados velhos por cima dos que acabaram de chegar (F-460, 26/12). Se a gravação falhar, tudo volta a gravar como antes. */
async function nuvemTrocarLocal(par) { semGravar = true; try { await _gravando; await window._idbGravarLocal(par); } catch (e) { semGravar = false; throw e; } }
/** Troca os dados DESTE PC pelos da nuvem para onde a conta aponta (guarda uma cópia antes) e abre de novo. */
async function nuvemBaixarTudo(nome, senha, msg) {
  msg = msg || (() => {}); msg('Conferindo na nuvem…'); const s = await nuvemEntrarConta(nome, senha), area = await nuvemContaArea(s);
  if (!area) throw new Error('a sua conta ainda não tem nuvem');
  const L = await fsLista('areas/' + area + '/blobs', s), seg = L.find(b => b.id === 'seg'); if (!seg) throw new Error('a nuvem ainda não tem os dados do login');
  msg('Baixando ' + L.length + ' arquivo(s)…'); const par = {}, ver = {};
  for (const b of L) { if (!nuvemChaveOk(b.id)) continue; par[b.id] = await nuvemDesce(area, b.id, b.v, s); ver[b.id] = b.v.em; }
  const quem = par.seg.usuarios.find(u => normE(u.nome) === normE(nome)); if (!quem) throw new Error('seu nome não está na equipe dessa nuvem');
  await segAbrirComSenha(par.seg, quem.id, senha);   // a senha abre os dados da nuvem
  if (typeof copiaAntes === 'function') { msg('Guardando uma cópia dos dados deste PC…'); try { await copiaAntes('antes de baixar tudo da nuvem'); } catch (e) {} }
  await nuvemTrocarLocal(par); Object.keys(ver).forEach(k => nuvemVer(k, ver[k])); msg('Pronto. Abrindo…'); setTimeout(() => location.reload(), 700);
}

/* ---------- PC novo: entrar pela nuvem (baixa tudo e abre o login normal) ---------- */
async function nuvemPrimeiroAcesso(nome, senha, msg, cod) {
  msg('Conferindo na nuvem…'); const s = await nuvemEntrarConta(nome, senha, nuvemLimpaCod(cod));
  const ud = await fsReq('GET', 'usuarios/' + s.uid, null, s); if (!ud) throw new Error('essa pessoa ainda não está em nenhuma equipe da nuvem');
  const area = fsLer(ud).area, L = await fsLista('areas/' + area + '/blobs', s), seg = L.find(b => b.id === 'seg'); if (!seg) throw new Error('a nuvem ainda não tem os dados do login');
  msg('Baixando ' + L.length + ' arquivo(s)…'); const par = {};
  for (const b of L) { if (!nuvemChaveOk(b.id)) continue; par[b.id] = await nuvemDesce(area, b.id, b.v, s); nuvemVer(b.id, b.v.em); }
  await segAbrirComSenha(par.seg, (par.seg.usuarios.find(u => normE(u.nome) === normE(nome)) || {}).id, senha);   // confere que a senha abre os dados
  await nuvemTrocarLocal(par); msg('Pronto. Abrindo…'); setTimeout(() => location.reload(), 600);
}

/* ---------- telas ---------- */
function nuvemCartaoHtml() {
  if (!SEG.on) return '<div class="card pad" style="margin-top:16px" id="nuvCard"><h3>Nuvem</h3><p class="hint">Ative o login primeiro: só dados criptografados sobem para a nuvem.</p></div>';
  if (NUV.sess && NUV.contaArea === undefined) nuvemContaArea().then(() => nuvemUI()).catch(() => {});
  const outra = nuvemAtiva() && NUV.contaArea && NUV.contaArea !== SEG.meta.nuvem.area;
  const on = nuvemAtiva(), adm = segAdmin(), est = !on ? 'Desligada' : outra ? 'Este PC está ligado a uma nuvem antiga — os PCs não estão vendo os mesmos dados' : !NUV.sess ? 'Ligada — sem acesso agora (' + esc(NUV.erro || 'entre de novo') + ')' : NUV.erro ? 'Ligada — erro: ' + esc(NUV.erro) : 'Ligada e sincronizando' + (NUV.ult ? ' · última troca ' + NUV.ult : '');
  return '<div class="card pad" style="margin-top:16px" id="nuvCard"><h3>Nuvem (Firebase)</h3><p class="hint">Os dados sobem criptografados — o Google guarda mas não lê. Cada pessoa entra com o próprio nome e senha em qualquer PC; nada fica salvo no Chrome.</p>' +
    '<p><b>Situação:</b> <span id="nuvEst">' + est + '</span></p>' + (on && nuvemCod() ? '<p><b>Código da equipe:</b> <code>' + esc(nuvemCod()) + '</code> <span class="hint">— anote: um PC novo pede esse código junto com nome e senha.</span></p>' : '') + '<div class="bar">' +
    (!on && adm ? '<button class="bt pri" id="nuvLiga">Ligar a nuvem</button>' : '') + (on && !outra ? '<button class="bt" id="nuvEnvia">Enviar tudo agora</button><button class="bt" id="nuvPuxa">Receber da nuvem agora</button>' : '') + '</div>' +
    '<div class="nuvJunta"><b>Juntar os PCs na mesma nuvem</b><p class="hint">Use quando um PC tem lançamentos que o outro não vê. No PC que tem os lançamentos certos, clique em <b>Usar os dados deste PC como principais</b>; depois, em cada outro PC, clique em <b>Baixar tudo da nuvem</b> (ele guarda uma cópia antes).</p><div class="bar">' +
    (adm ? '<button class="bt' + (outra ? ' pri' : '') + '" id="nuvPrinc">Usar os dados deste PC como principais</button>' : '') + '<button class="bt" id="nuvBaixa">Baixar tudo da nuvem para este PC</button></div></div></div>';
}
function nuvemUI() { const e = $('nuvEst'); if (e && typeof TELAS !== 'undefined' && telaAtual === 'seguranca') { try { desenhar(); } catch (x) {} } }
function nuvemEntrarHtml() {
  return '<div class="card pad" style="margin-top:16px;max-width:720px"><h3>Já uso o NOX P2 em outro PC</h3><p class="hint">Entre pela nuvem com o seu nome e senha do NOX P2: o app traz os dados (criptografados) e abre o login deste PC. Nada fica salvo no Chrome.</p>' +
    '<div class="flds"><label class="f">Nome<input class="in" id="nvNome" autocomplete="off" placeholder="como está no NOX P2"></label><label class="f">Senha<input class="in" type="password" id="nvSenha" autocomplete="off"></label><label class="f">Código da equipe (se tiver)<input class="in" id="nvCod" autocomplete="off" placeholder="em branco nas nuvens antigas"></label><label class="f">&nbsp;<button class="bt pri" id="nvEntrar">Entrar pela nuvem</button></label></div><p class="hint" id="nvMsg"></p></div>';
}
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('#nuvLiga,#nuvEnvia,#nuvPuxa,#nvEntrar,#nuvPrinc,#nuvBaixa'); if (!t) return;
  if (t.id === 'nuvPrinc') {
    janela('Usar os dados deste PC como principais', '<p>A nuvem passa a ter <b>exatamente os dados deste PC</b>, e a conta de todo mundo aponta para ela. Faça isto <b>no PC que tem os lançamentos certos</b>.</p><p class="hint">Os dados que estão só no outro PC não sobem: depois, no outro PC, use “Baixar tudo da nuvem” (ele guarda uma cópia antes de trocar).</p><label class="f">Sua senha de administrador<input class="in" type="password" id="nvPS" autocomplete="off"></label><p class="hint" id="nvPMsg"></p>',
      [['Usar este PC', 'pri', () => { $('nvPMsg').textContent = 'Enviando os dados deste PC (pode levar um minuto)…'; nuvemTornarPrincipal($('nvPS').value).then(() => { fecharJanela(); aviso('Pronto: a nuvem tem os dados deste PC. Nos outros PCs, use “Baixar tudo da nuvem”.'); desenhar(); }).catch(er => { $('nvPMsg').textContent = 'Não deu: ' + er.message; }); return false; }], ['Cancelar', '', null]]);
    if (typeof acJanelaLivre === 'function') acJanelaLivre(); return; }
  if (t.id === 'nuvBaixa') {
    janela('Baixar tudo da nuvem para este PC', '<p>Os dados <b>deste PC</b> são trocados pelos da nuvem. Antes, o app guarda uma cópia daqui (Cadastros → Backup e importação → cópias do navegador).</p><p class="hint">Faça isto no PC que <b>não</b> tem os lançamentos certos.</p><div class="flds"><label class="f">Seu nome<input class="in" id="nvBN" value="' + esc(SEG.user ? SEG.user.nome : '') + '" autocomplete="off"></label><label class="f">Senha<input class="in" type="password" id="nvBS" autocomplete="off"></label></div><p class="hint" id="nvBMsg"></p>',
      [['Baixar e trocar', 'dng', () => { const m = x => { $('nvBMsg').textContent = x; }; nuvemBaixarTudo($('nvBN').value.trim(), $('nvBS').value, m).catch(er => m('Não deu: ' + er.message)); return false; }], ['Cancelar', '', null]]);
    if (typeof acJanelaLivre === 'function') acJanelaLivre(); return; }
  if (t.id === 'nvEntrar') { const m = x => { $('nvMsg').textContent = x; }; t.disabled = true; try { await nuvemPrimeiroAcesso($('nvNome').value.trim(), $('nvSenha').value, m, $('nvCod').value); } catch (er) { m('Não deu: ' + er.message); t.disabled = false; } return; }
  if (t.id === 'nuvLiga') {
    janela('Ligar a nuvem', '<p>O app cria a sua conta na nuvem e a de cada pessoa da equipe (com as senhas que já existem) e envia os dados criptografados.</p><p class="hint">Antes, cole as regras de segurança no Firestore (arquivo de regras que te passei).</p><label class="f">Sua senha de administrador<input class="in" type="password" id="nvAdmS" autocomplete="off"></label><p class="hint" id="nvAdmMsg"></p>',
      [['Ligar', 'pri', () => { const sn = $('nvAdmS').value; $('nvAdmMsg').textContent = 'Conferindo a senha…';
        segConferirReg(SEG.user.id, sn, 'ligar a nuvem recusado').then(() => { $('nvAdmMsg').textContent = 'Ligando a nuvem e enviando os dados (pode levar um minuto)…'; return nuvemAtivar(sn); })
          .then(() => { fecharJanela(); aviso('Nuvem ligada: os dados estão na nuvem, criptografados.'); desenhar(); })
          .catch(er => { $('nvAdmMsg').innerHTML = er.jaTem ? 'A sua conta <b>já tem uma nuvem</b>, ligada em outro PC. Para não separar os dados, feche esta janela e use, logo abaixo, <b>Usar os dados deste PC como principais</b> (se este PC tem os lançamentos certos) ou <b>Baixar tudo da nuvem</b> (se o outro PC tem).' : 'Não deu: ' + esc(er.message); }); return false; }], ['Cancelar', '', null]]);
    if (typeof acJanelaLivre === 'function') acJanelaLivre(); return; }
  if (t.id === 'nuvEnvia') { t.disabled = true; try { await nuvemEnviarTudo(); aviso(NUV.erro ? 'Nuvem: ' + NUV.erro : 'Tudo enviado para a nuvem.', NUV.erro ? 'bad' : ''); } finally { t.disabled = false; } return; }
  if (t.id === 'nuvPuxa') { t.disabled = true; try { const n = await nuvemPuxar(true); if (!n && !NUV.erro) aviso('Nada novo na nuvem.'); } finally { t.disabled = false; } }
});
