/* NOX P2 — login e segurança (pedido do dono, 06/12/2026).
   - Administrador (Responsável) + encarregados. Encarregado só usa o turno (Triagem, Separação, Pesagem, folhas, Expedição do dia, Contagem).
   - Os dados do navegador (turno e cadastros) ficam CRIPTOGRAFADOS (AES-GCM 256). A chave dos dados (DEK) é guardada
     embrulhada pela senha de cada usuário (PBKDF2-SHA256, 600 mil voltas) e pelo código de recuperação do administrador.
   - O administrador vê e troca a senha dos encarregados: a senha deles fica cifrada com uma chave só do administrador (ADMK).
   - A tela trava depois de 15 minutos parado e pede a senha de novo.
   - Backups (cópias do navegador, pasta e Google Drive) saem criptografados; para abrir em outro PC basta a senha.
   Nada de senha em texto puro: no aparelho fica só o que é embrulhado/cifrado. Sem servidor: tudo acontece no navegador. */
'use strict';
const SEG = { on: false, meta: null, dek: null, dekRaw: null, admk: null, admkRaw: null, user: null, ultAcao: Date.now(), travado: false, erros: 0, esperaAte: 0 };
const SEG_ITER = 600000, SEG_MIN = 15;
// o que o administrador pode liberar para um encarregado (além do turno)
const SEG_EXTRA = [['exppainel', 'Painel da expedição'], ['pontos', 'Pontos, índice de acerto e “Quem mais fez”'], ['relatorios', 'Relatórios'], ['divergencias', 'Divergências'], ['cpedidos', 'Controle de pedidos'], ['rendimento', 'Rendimento carne'], ['inventario', 'Inventário']];
const SEG_TURNO = ['painel', 'triagem', 'atacado', 'empilhador', 'separacao', 'peso', 'memoria', 'pallets', 'folhas', 'expedicao', 'contagem'];
/* ---------- criptografia (Web Crypto do navegador) ---------- */
function b64e(buf) { const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
function b64d(t) { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
const segRnd = n => crypto.getRandomValues(new Uint8Array(n));
const segTxtB = s => new TextEncoder().encode(s), segBTxt = b => new TextDecoder().decode(b);
async function segKek(senha, salt, iter) {
  const base = await crypto.subtle.importKey('raw', segTxtB(String(senha).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: typeof salt === 'string' ? b64d(salt) : salt, iterations: iter || SEG_ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const segAes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function segCifra(key, bytes) { const iv = segRnd(12); return { iv: b64e(iv), ct: b64e(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes)) }; }
async function segDecifra(key, o) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(o.iv) }, key, b64d(o.ct))); }
/** Código de recuperação: 12 letras/números sem os que confundem (0/O, 1/I/L), em 3 grupos. */
function segCodigo() { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = segRnd(12); let s = ''; for (let i = 0; i < 12; i++) s += A[r[i] % A.length]; return s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8); }
const segNormCod = c => s_(c).toUpperCase().replace(/[^A-Z0-9]/g, '');
/** Embrulha a DEK (e a ADMK, para o administrador) com a senha do usuário. */
async function segEmbrulhar(u, senha, dekRaw, admkRaw) {
  const salt = segRnd(16), K = await segKek(senha, salt, SEG_ITER);
  u.salt = b64e(salt); u.iter = SEG_ITER; u.dek = await segCifra(K, dekRaw);
  if (u.papel === 'admin') u.admk = await segCifra(K, admkRaw); else delete u.admk;
}
/** Cria a segurança do zero (sem gravar): devolve meta, chaves e o código de recuperação. */
async function segCriarMeta(nomeAdm, senha) {
  const dekRaw = segRnd(32), admkRaw = segRnd(32), codigo = segCodigo();
  const adm = { id: 'u' + Date.now().toString(36), nome: s_(nomeAdm).trim() || RESP_PADRAO, papel: 'admin', criado: new Date().toISOString() };
  await segEmbrulhar(adm, senha, dekRaw, admkRaw);
  const salt = segRnd(16), K = await segKek(segNormCod(codigo), salt, SEG_ITER);
  const meta = { v: 1, id: b64e(segRnd(9)), min: SEG_MIN, usuarios: [adm], rec: { salt: b64e(salt), iter: SEG_ITER, dek: await segCifra(K, dekRaw), admk: await segCifra(K, admkRaw) }, log: [] };
  return { meta, dekRaw, admkRaw, codigo, user: adm };
}
/** Confere a senha: devolve as chaves (ou lança erro). */
async function segAbrirComSenha(meta, userId, senha) {
  const u = meta.usuarios.find(x => x.id === userId); if (!u) throw new Error('usuário não existe');
  const K = await segKek(senha, u.salt, u.iter);
  let dekRaw; try { dekRaw = await segDecifra(K, u.dek); } catch (e) { throw new Error('senha errada'); }
  const admkRaw = u.papel === 'admin' && u.admk ? await segDecifra(K, u.admk) : null;
  return { user: u, dekRaw, admkRaw };
}
async function segAbrirComCodigo(meta, codigo) {
  const K = await segKek(segNormCod(codigo), meta.rec.salt, meta.rec.iter);
  try { return { dekRaw: await segDecifra(K, meta.rec.dek), admkRaw: await segDecifra(K, meta.rec.admk) }; } catch (e) { throw new Error('código errado'); }
}
async function segAtivarSessao(r) {
  SEG.dekRaw = r.dekRaw; SEG.dek = await segAes(r.dekRaw); SEG.admkRaw = r.admkRaw || null; SEG.admk = r.admkRaw ? await segAes(r.admkRaw) : null;
  if (SEG.ultUser && SEG.ultUser !== r.user.id && typeof undoZerar === 'function') undoZerar();   // S-001 (25/12): o Ctrl+Z de um usuário não passa para outro
  if (typeof TROCA !== 'undefined') { if (TROCA.eu && TROCA.eu !== r.user.id) ['exp', 'cont', 'mex'].forEach(k => trocaGuardar(k)); trocaGuardar('eu', r.user.id); }   // F-563: a faixa "Voltar para dd/mm" é de quem estava lançando
  SEG.ultUser = r.user.id;
  SEG.user = r.user; SEG.on = true; SEG.travado = false; SEG.ultAcao = Date.now(); SEG.erros = 0;
}
/** Dados ⇄ envelope cifrado (o que vai para o IndexedDB). */
async function segFechar(obj) { if (!SEG.on || !SEG.dek) return obj; return Object.assign({ enc: 1 }, await segCifra(SEG.dek, segTxtB(JSON.stringify(obj)))); }
async function segAbrir(v, key) { if (!v || !v.enc) return v; return JSON.parse(segBTxt(await segDecifra(key || SEG.dek, v))); }
const segAdmin = () => !SEG.on || (SEG.user && SEG.user.papel === 'admin');
// permissões por cargo e pessoa: acesso.js (0 não vê · 1 só vê · 2 vê e mexe)
const segPerm = k => typeof acNivel === 'function' ? acNivel(k) >= 1 : !!(SEG.user && (SEG.user.perm || []).indexOf(k) >= 0);
const segPode = v => !SEG.on || segAdmin() || v === 'seguranca' || (typeof acNivel === 'function' ? acNivel(v) >= 1 : SEG_TURNO.indexOf(v) >= 0);
/** Pontos, índice de acerto e "Quem mais fez": só o administrador ou quem ele liberou. Sem login ativado, o app é de uma pessoa só. */
const segVePontos = () => !SEG.on || segAdmin() || segPerm('pontos');
let segAba = 'pessoas';
function segLog(tipo, nome) { if (!SEG.meta) return; SEG.meta.log = (SEG.meta.log || []).concat({ em: new Date().toISOString(), tipo, nome: nome || (SEG.user && SEG.user.nome) || '' }).slice(-200); }
/* ---------- envelope de backup (cópias do navegador, pasta e Drive) ---------- */
function segMetaPublica() { const m = JSON.parse(JSON.stringify(SEG.meta)); delete m.log; return m; }
async function segEnvelope(dia, cad, turnos) {
  const base = { app: 'NOX P2', versao: 1, em: new Date().toISOString() }, extra = turnos && turnos.length ? { turnos } : {};
  if (!SEG.on) return JSON.stringify(Object.assign(base, { dia, cad }, extra));
  return JSON.stringify(Object.assign(base, { versao: 2, enc: 1, seg: segMetaPublica(), dados: await segCifra(SEG.dek, segTxtB(JSON.stringify(Object.assign({ dia, cad }, extra)))) }));
}
/** Abre um backup (texto ou objeto). Cifrado: usa a chave aberta (mesmo login) ou pede a senha de um usuário daquele backup. */
/** F-258/F-275 (25/12): só entra o que tem o formato de um dia e de cadastros; arquivo vazio ou torto é recusado antes de trocar qualquer coisa. */
function bkFormato(o) {
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), L = a => Array.isArray(a) && a.every(obj);
  if (!(obj(o.dia) && L(o.dia.recs) && obj(o.cad) && obj(o.cad.banco) && Object.values(o.cad.banco).every(L) && (o.cad.hm === undefined || Array.isArray(o.cad.hm)) && ['dec', 'peso', 'colab'].every(k => o.dia[k] === undefined || obj(o.dia[k]))))
    throw new Error('o arquivo está incompleto ou não tem os dados do NOX P2. Nada foi alterado');
  return o;
}
async function segAbrirBackup(j) {
  if (typeof j === 'string') j = JSON.parse(j);
  if (!j.enc) return bkFormato({ dia: j.dia, cad: j.cad, em: j.em, turnos: j.turnos });
  let key = SEG.on && SEG.meta && j.seg && j.seg.id === SEG.meta.id ? SEG.dek : null, abriu = null;
  if (!key) { abriu = await segPedirSenhaBackup(j.seg); key = await segAes(abriu.dekRaw); }
  const o = JSON.parse(segBTxt(await segDecifra(key, j.dados)));
  // backup de outro PC: este PC só passa a usar o mesmo login quando a pessoa confirma a restauração (F-374, 26/12)
  return bkFormato({ dia: o.dia, cad: o.cad, em: j.em, turnos: o.turnos, login: abriu ? { meta: j.seg, abriu } : null });
}
/** Depois do "Restaurar": liga neste PC o login que veio com o backup (se aqui ainda não há login). */
async function segUsarLogin(j) { if (!j || !j.login || SEG.on) return; SEG.meta = j.login.meta; SEG.meta.log = []; await segAtivarSessao(j.login.abriu); segMenu(); }
/* A janela do backup tem a mesma espera das outras depois de 5 senhas erradas. A conta é por login do arquivo e separada da de entrar no app. */
function segBkErros(id, novo) {
  let T = {}; try { T = JSON.parse(localStorage.getItem('noxp2-segerro-bk')) || {}; } catch (e) {} if (novo === undefined) return T[id] || { n: 0, ate: 0 };
  delete T[id]; if (novo) T[id] = novo; Object.keys(T).slice(0, -20).forEach(k => delete T[k]); try { localStorage.setItem('noxp2-segerro-bk', JSON.stringify(T)); } catch (e) {} return novo;
}
const segEspera = n => n >= 5 ? Date.now() + Math.min(300, 15 * Math.pow(2, n - 5)) * 1000 : 0;
function segPedirSenhaBackup(meta) {
  return new Promise((ok, falha) => {
    let vendo = false;
    janela('Backup protegido por senha', '<p>Este backup foi feito com login. Escolha o usuário e digite a senha (a mesma do PC onde ele foi feito).</p><div class="flds"><label class="f">Usuário<select class="in" id="sbU">' + meta.usuarios.map(u => '<option value="' + esc(u.id) + '">' + esc(u.nome) + '</option>').join('') + '</select></label><label class="f">Senha<input class="in" type="password" id="sbS" autocomplete="current-password"></label></div><p class="hint" id="sbMsg"></p>',
      [['Abrir', 'pri', () => { if (vendo) return false; const E = segBkErros(meta.id); if (Date.now() < E.ate) { $('sbMsg').textContent = 'Muitas tentativas. Espere ' + Math.ceil((E.ate - Date.now()) / 1000) + ' s.'; return false; }
        vendo = true; $('sbMsg').textContent = 'Conferindo…'; segAbrirComSenha(meta, $('sbU').value, $('sbS').value).then(r => { segBkErros(meta.id, null); if (!$('sbS')) return; fecharJanela(); ok(r); }).catch(() => { vendo = false; const n = segBkErros(meta.id).n + 1; segBkErros(meta.id, { n, ate: segEspera(n) }); if ($('sbMsg')) $('sbMsg').textContent = 'Senha errada.'; }); return false; }], ['Cancelar', '', () => { falha(new Error('cancelado')); }]]);
    const olho = setInterval(() => { if ($('sbS')) return; clearInterval(olho); falha(new Error('cancelado')); }, 300);   // fechou com Esc: vale como Cancelar. Sem isso quem espera a senha esperava para sempre, e as cópias automáticas paravam (F-616)
    setTimeout(() => { const i = $('sbS'), b = $('mbox').querySelector('[data-mb="0"]'); if (!i || !b) return; i.focus(); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) b.click(); } }); }, 30);   // F-376 (26/12): Enter abre
  });
}
/* ---------- tela de login / trava ---------- */
/* O desenho ao lado da senha é a doca viva, que muda com o horário (doca.js, 31/12). */
const segCena = () => typeof docaHtml === 'function' ? docaHtml() : '';
/** "Boa noite, Carlos" — pela hora do PC e o primeiro nome de quem estava usando. */
function segSaudacao(nome) {
  const h = new Date().getHours(), oi = h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite';
  const p = s_(nome).trim().split(/\s+/)[0] || ''; return oi + (p ? ', ' + p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : '');
}
/* S-002 (25/12): com a tela de senha na frente, o resto do app fica inerte — nem Tab nem Enter chegam atrás dela. */
function segInerte(liga) { [...document.body.children].forEach(x => { if (x.id === 'segTela' || x.tagName === 'SCRIPT') return; if (liga) { if (!x.inert) { x.inert = true; x.dataset.segInerte = 1; } } else if (x.dataset.segInerte) { x.inert = false; delete x.dataset.segInerte; } }); }
/* S-003 (25/12): a espera por senha errada continua depois do F5. */
function segErrosLer() { try { const e = JSON.parse(localStorage.getItem('noxp2-segerro')) || {}; SEG.erros = Number(e.n) || 0; SEG.esperaAte = Number(e.ate) || 0; } catch (x) {} }
function segErrosGravar() { try { if (SEG.erros) localStorage.setItem('noxp2-segerro', JSON.stringify({ n: SEG.erros, ate: SEG.esperaAte })); else localStorage.removeItem('noxp2-segerro'); } catch (x) {} }
/** Confere a senha com o mesmo limite de tentativas da tela de entrar (qualquer um dos usuários em "ids"). */
async function segConferir(ids, senha) {
  if (SEG.conferindo) throw new Error('Já estou conferindo a senha. Espere um instante.');
  SEG.conferindo = true; try { return await segConferir1(ids, senha); } finally { SEG.conferindo = false; }
}
/** segConferir, com a senha errada anotada no Registro de acesso (oque = o que a pessoa tentou). */
async function segConferirReg(id, senha, oque) { try { return await segConferir(id, senha); } catch (e) { if (e.message === 'Senha errada.') { segLog(oque + ' (senha errada)'); salvarJa(); } throw e; } }
async function segConferir1(ids, senha) {
  segErrosLer(); if (Date.now() < SEG.esperaAte) throw new Error('Muitas tentativas. Espere ' + Math.ceil((SEG.esperaAte - Date.now()) / 1000) + ' s.');
  for (const id of [].concat(ids)) { try { const r = await segAbrirComSenha(SEG.meta, id, senha); SEG.erros = 0; SEG.esperaAte = 0; segErrosGravar(); return r; } catch (e) {} }
  SEG.erros++; SEG.esperaAte = segEspera(SEG.erros) || SEG.esperaAte; segErrosGravar(); throw new Error('Senha errada.');
}
/* senhas erradas na tela de entrar: ficam guardadas até alguém entrar, para o registro não perder com o F5 */
function segFalha(nome) { try { const L = JSON.parse(localStorage.getItem('noxp2-segfalhas')) || []; L.push({ em: new Date().toISOString(), tipo: 'senha errada', nome: nome || '' }); localStorage.setItem('noxp2-segfalhas', JSON.stringify(L.slice(-50))); } catch (e) {} }
function segFalhasTrazer() { try { const L = JSON.parse(localStorage.getItem('noxp2-segfalhas')) || []; if (L.length) SEG.meta.log = (SEG.meta.log || []).concat(L).slice(-200); localStorage.removeItem('noxp2-segfalhas'); } catch (e) {} }
function segTela(modo) {
  return new Promise(ok => {
    let el = $('segTela'); if (!el) { el = document.createElement('div'); el.id = 'segTela'; document.body.appendChild(el); }
    const us = SEG.meta.usuarios, ult = (() => { try { return localStorage.getItem('noxp2-ultuser'); } catch (e) { return null; } })(), sel = SEG.user ? SEG.user.id : (us.find(u => u.id === ult) || us[0]).id;
    const quem = (us.find(u => u.id === sel) || {}).nome;
    el.innerHTML = segCena() + '<div class="segbox"><div class="segmarca">' + (typeof svgLogo === 'function' ? svgLogo(true).replace('width="192" height="192"', 'width="56" height="56"') : '') + '<b>NOX<i> P2</i></b></div>' +
      '<h2 class="segOi" id="segOi">' + esc(segSaudacao(quem)) + '</h2><p class="hint">' + (typeof VERS !== 'undefined' && VERS.veio ? 'App atualizado para a versão ' + esc(VERS.veio) + '. Digite a senha para continuar.' : modo === 'trava' ? 'Tela travada. ' + (sessionStorage.getItem('noxp2-travou-uso') ? 'Ficou ' + (SEG.meta.min || SEG_MIN) + ' minutos sem uso. ' : '') + 'Digite a senha para continuar.' : 'Os dados deste PC estão protegidos.') + '</p>' +
      '<form id="segForm" autocomplete="on"><label class="f">Usuário<select class="in" id="segU">' + us.map(u => '<option value="' + esc(u.id) + '"' + (u.id === sel ? ' selected' : '') + '>' + esc(u.nome) + '</option>'   /* tela de login: só o nome (pedido do dono, 09/12) */).join('') + '</select></label>' +
      '<label class="f">Senha<input class="in" type="password" id="segS" autocomplete="current-password" required></label><button class="bt pri" type="submit" id="segOk">Entrar</button><p class="segmsg" id="segMsg"></p></form>' +
      '<button class="lk" type="button" id="segEsq">Esqueci a senha</button></div>';
    el.hidden = false; document.body.classList.add('segon'); segInerte(true); segErrosLer(); if (typeof docaLigar === 'function') docaLigar(el);
    if (typeof TV !== 'undefined' && TV.on) tvSair();
    setTimeout(() => $('segS').focus(), 30);
    $('segU').onchange = () => { const u = us.find(x => x.id === $('segU').value); $('segOi').textContent = segSaudacao(u && u.nome); };
    $('segForm').onkeydown = ev => { if (ev.key === 'Enter' && ev.repeat) ev.preventDefault(); };   // uma tentativa por toque
    $('segForm').onsubmit = async ev => {
      ev.preventDefault(); if ($('segOk').disabled) return; const msg = $('segMsg');
      if (Date.now() < SEG.esperaAte) { msg.textContent = 'Muitas tentativas. Espere ' + Math.ceil((SEG.esperaAte - Date.now()) / 1000) + ' s.'; return; }
      $('segOk').disabled = true; msg.textContent = 'Conferindo…'; const senhaDig = $('segS').value;
      try { const r = await segAbrirComSenha(SEG.meta, $('segU').value, senhaDig); await segAtivarSessao(r); segErrosGravar(); segFalhasTrazer(); segLog(modo === 'trava' ? 'destravou' : 'entrou');
        if (typeof nuvemAoEntrar === 'function') nuvemAoEntrar(r.user, senhaDig);   /* nuvem: mesma senha, traz o que mudou em outro PC */
        try { localStorage.setItem('noxp2-ultuser', r.user.id); } catch (e) {}
        if (typeof docaSair === 'function') docaSair(el);
        el.hidden = true; el.innerHTML = ''; document.body.classList.remove('segon'); segInerte(false); segMenu(); ok(r); }
      catch (e) { SEG.erros++; SEG.esperaAte = segEspera(SEG.erros) || SEG.esperaAte; segErrosGravar(); segFalha((SEG.meta.usuarios.find(u => u.id === $('segU').value) || {}).nome);
        msg.textContent = 'Senha errada.' + (SEG.erros >= 5 ? ' Espere um pouco para tentar de novo.' : ''); $('segOk').disabled = false; $('segS').select(); }
    };
    $('segEsq').onclick = () => segEsqueci(el, ok);
  });
}
function segEsqueci(el, ok) {
  el.querySelector('.segbox').innerHTML = '<h2>Esqueci a senha</h2><p class="hint"><b>Encarregado:</b> peça ao administrador — ele vê e troca a sua senha.<br><b>Administrador:</b> use o código de recuperação que o app mostrou ao ativar o login (impresso/guardado).</p>' +
    '<form id="segRec"><label class="f">Código de recuperação<input class="in" id="srC" placeholder="XXXX-XXXX-XXXX" autocomplete="off" required></label><label class="f">Nova senha do administrador<input class="in" type="password" id="srS" autocomplete="new-password" minlength="8" required></label><label class="f">Repita a nova senha<input class="in" type="password" id="srS2" autocomplete="new-password" required></label>' +
    '<button class="bt pri" type="submit">Trocar a senha e entrar</button><p class="segmsg" id="srMsg"></p></form><button class="lk" type="button" id="srVolta">Voltar</button>';
  $('srVolta').onclick = () => segTela(SEG.user ? 'trava' : 'entrar').then(ok);
  $('srC').focus();   // F-263
  $('segRec').onsubmit = async ev => {
    ev.preventDefault(); const m = $('srMsg');
    if ($('srS').value !== $('srS2').value) { m.textContent = 'As senhas não são iguais.'; return; }
    if ($('srS').value.length < 8) { m.textContent = 'A senha precisa de 8 caracteres ou mais.'; return; }
    m.textContent = 'Conferindo o código…';
    try { const r = await segAbrirComCodigo(SEG.meta, $('srC').value), adm = SEG.meta.usuarios.find(u => u.papel === 'admin');
      await segEmbrulhar(adm, $('srS').value, r.dekRaw, r.admkRaw); await segAtivarSessao({ user: adm, dekRaw: r.dekRaw, admkRaw: r.admkRaw }); segLog('trocou a senha pelo código de recuperação');
      el.hidden = true; el.innerHTML = ''; document.body.classList.remove('segon'); segInerte(false); segMenu(); if (S && M) salvarJa(); aviso('Senha do administrador trocada.'); ok({ user: adm }); }
    catch (e) { m.textContent = 'Código errado.'; }
  };
}
/** Chamado pelo carregar(): se há login, pede antes de abrir os dados. */
async function segLoginInicial(meta) { SEG.meta = meta; SEG.on = true; let travou = false; try { travou = sessionStorage.getItem('noxp2-travou') === '1'; sessionStorage.removeItem('noxp2-travou'); } catch (e) {} await segTela(travou ? 'trava' : 'entrar'); }
/* S-008 (25/12, decisão do dono): travar = gravar e recarregar a página. Assim chaves e dados não ficam na memória.
   Volta na mesma tela, depois da senha. */
const segCampos = () => { const v = $('v-' + telaAtual); return v ? [...v.querySelectorAll('input, select, textarea, button, a[href]')].filter(x => !x.disabled && x.offsetParent !== null) : []; };
/** Depois da senha: o cursor volta ao campo em que a pessoa estava; sem isso, vai para a tela, e não para o começo da página (F-263). */
function segFocoVolta() {
  if (!SEG.on || SEG.travado || !$('modal').hidden) return; let v = ''; try { v = sessionStorage.getItem('noxp2-travou-campo') || ''; sessionStorage.removeItem('noxp2-travou-campo'); } catch (e) {}
  const [tela, i, n] = v.split(':'), L = segCampos(), t = tela === telaAtual && L.length === Number(n) ? L[Number(i)] : null;
  if (!t) { focarTela(); return; } t.focus({ preventScroll: true }); t.scrollIntoView({ block: 'center' }); try { if (t.select) t.select(); } catch (e) {}
}
/** O que estava digitado no campo é gravado antes. Fica só a posição do campo na tela (um número), para o cursor voltar a ele depois da senha (F-263). */
function segGuardaLugar() { const a = document.activeElement, k = a && a.closest && a.closest('main') ? chaveDe(a) : null; if (a && a.blur && a !== document.body) a.blur();
  try { const L = segCampos(), i = k ? L.indexOf(document.querySelector(k)) : -1; sessionStorage.setItem('noxp2-travou-campo', i >= 0 ? telaAtual + ':' + i + ':' + L.length : ''); } catch (e) {} }
function segTravar(semUso) { if (!SEG.on || SEG.travado || document.body.classList.contains('segon')) return;   // já está na tela de senha: travar de novo recarregava a página e perdia o lugar (F-263)
  try { sessionStorage.setItem('noxp2-travou-uso', semUso === true ? '1' : ''); } catch (e) {}
  segGuardaLugar();
  SEG.travado = true; if (typeof driveEsquecerAcesso === 'function') driveEsquecerAcesso();   /* travou: o acesso ao Google deste PC é desfeito */
  const envio = typeof nuvemSair === 'function' ? nuvemSair() : null; segLog('travou');
  segInerte(true); document.body.classList.add('segon');
  if (typeof salvarJa === 'function' && S && M) salvarJa();
  try { sessionStorage.setItem('noxp2-travou', '1'); } catch (e) {}
  // espera gravar no PC e, com a nuvem ligada, o envio pendente (no máximo 5 s) antes de recarregar
  const vai = () => location.reload(), pronto = Promise.all([typeof _gravando !== 'undefined' ? _gravando : null, Promise.race([envio, new Promise(r => setTimeout(r, 5000))])]); pronto.then(vai, vai); }
['mousemove', 'mousedown', 'keydown', 'touchstart', 'wheel'].forEach(t => document.addEventListener(t, () => { SEG.ultAcao = Date.now(); }, { passive: true, capture: true }));
setInterval(() => { if (SEG.on && !SEG.travado && !(typeof janelaParada !== 'undefined' && janelaParada) && Date.now() - SEG.ultAcao > (SEG.meta.min || SEG_MIN) * 60000) segTravar(true); }, 20000);
/* ---------- menu, permissões e quem está entrado ---------- */
function segMenu() { if (typeof acMigrar === 'function') acMigrar();
  document.querySelectorAll('#nav a[data-v]').forEach(a => { a.hidden = !segPode(a.dataset.v); });
  document.querySelectorAll('#nav h4').forEach(h => { let n = h.nextElementSibling, vis = false; while (n && n.tagName !== 'H4') { if (n.tagName === 'A' && !n.hidden) vis = true; n = n.nextElementSibling; } h.hidden = !vis; });
  const w = document.querySelector('.who'); if (w) { const nome = SEG.on && SEG.user ? SEG.user.nome : (M && M.resp) || RESP_PADRAO, ini = nome.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
    w.innerHTML = '<div class="av">' + esc(ini) + '</div>' + esc(nome) + (SEG.on ? ' <button class="bt sm" id="segSair" title="Trava a tela (pede a senha para voltar)">Travar</button>' : ' <a class="st w" href="#seguranca" title="Os dados deste aparelho estão sem proteção">Sem senha · Ativar</a>'); }
  if (typeof treinoChecar === 'function') setTimeout(treinoChecar, 500);   // login novo: boas-vindas do treinamento
}
document.addEventListener('click', e => { if (e.target && e.target.id === 'segSair') segTravar(); });
document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target || (e.target.id !== 'saS' && e.target.id !== 'saS2')) return; e.preventDefault();
  if (e.target.id === 'saS') $('saS2').focus(); else if (!e.repeat) $('saAtivar').click(); });
/* ---------- primeira tela quando o login está desligado (pedido do dono, 26/12) ----------
   Não é cofre: o código do site é público. Serve para quem só abriu o link não cair direto nas telas sem pensar. */
function portaoEntrada() {
  if (SEG.on || window.NOX_SEM_PORTAO || window.NOX_TESTE || location.hash === '#tv') return;
  try { if (sessionStorage.getItem('noxp2-portao') === '1') return; } catch (e) {}
  const el = document.createElement('div'); el.id = 'segTela';
  el.innerHTML = segCena() + '<div class="segbox"><div class="segmarca">' + (typeof svgLogo === 'function' ? svgLogo(true).replace('width="192" height="192"', 'width="56" height="56"') : '') + '<b>NOX<i> P2</i></b></div>' +
    '<h2>Este aparelho está sem senha</h2><p class="hint">Crie uma senha para proteger os dados, ou traga o que você já tem.</p><div style="display:grid;gap:10px;margin-top:14px">' +
    '<button class="bt pri" type="button" data-pt="senha">Criar senha</button><button class="bt" type="button" data-pt="restaurar">Restaurar backup</button><button class="bt" type="button" data-pt="nuvem">Trazer de outro PC</button></div>' +
    '<button class="lk" type="button" data-pt="sem">Continuar sem senha</button></div>';
  document.body.appendChild(el); document.body.classList.add('segon', 'portao'); segInerte(true); if (typeof docaLigar === 'function') docaLigar(el);
  el.querySelector('[data-pt="senha"]').focus();
  el.addEventListener('click', e => { const b = e.target.closest('[data-pt]'); if (!b) return; const o = b.dataset.pt;
    try { sessionStorage.setItem('noxp2-portao', '1'); } catch (x) {}
    if (typeof docaSair === 'function') docaSair(el);
    el.remove(); document.body.classList.remove('segon', 'portao'); segInerte(false);
    if (o === 'sem') return;
    if (o === 'restaurar') cadAba = 'backup';
    location.hash = o === 'restaurar' ? '#cadastros' : '#seguranca';
    setTimeout(() => { const f = o === 'restaurar' ? document.querySelector('label[for=bkArq]') : $(o === 'senha' ? 'saNome' : 'nvNome'); if (!f || !$('modal').hidden) return; f.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); }, 400); });   // F-347 (26/12): o cursor já vai no botão de restaurar
}
// item 10 (dono, 25/12): Alt+L trava a tela na hora (PC dividido)
window.addEventListener('keydown', e => { if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyL') return; e.preventDefault();
  if (!SEG.on) { aviso('Para travar a tela é preciso ligar a senha em Segurança e login.'); return; } segTravar(); }, true);
/* ---------- tela "Segurança e login" ---------- */
TELAS.seguranca = function () {
  let h = topo('Segurança e login', 'Login de cada pessoa da equipe, cargos e permissões, dados criptografados neste PC e trava automática.');
  if (!SEG.on) {
    h += '<div class="card pad" style="max-width:720px"><h3>Ativar o login</h3><p>Ao ativar:</p><ul class="hint"><li>o app pede usuário e senha ao abrir e trava depois de ' + SEG_MIN + ' minutos parado;</li><li>os dados deste navegador (turno e cadastros) ficam <b>criptografados</b> — sem a senha ninguém lê, nem olhando os arquivos do navegador;</li><li>os backups (cópias, pasta e Google Drive) também saem criptografados;</li><li>cada pessoa entra com o próprio login e só vê o que o cargo dela permite (Encarregado, Expedição, Separação ou Conferente — você escolhe as permissões);</li><li>quem entra pela primeira vez ganha um treinamento das telas que pode usar.</li></ul>' +
      '<div class="flds"><label class="f">Administrador<input class="in" id="saNome" value="' + esc((M && M.resp) || RESP_PADRAO) + '"></label><label class="f">Senha (8 ou mais)<input class="in" type="password" id="saS" autocomplete="new-password"></label><label class="f">Repita a senha<input class="in" type="password" id="saS2" autocomplete="new-password"></label></div>' +
      '<div class="bar"><button class="bt pri" id="saAtivar">Ativar login e criptografar</button></div><p class="hint">Depois de ativar, o app mostra um <b>código de recuperação</b>. Guarde (imprima): é o único jeito de entrar se o administrador esquecer a senha.</p></div>';
    if (typeof nuvemEntrarHtml === 'function') h += nuvemEntrarHtml();   // PC novo: traz os dados da nuvem
    if (typeof acCargosHtml === 'function') h += '<div style="margin-top:16px">' + acCargosHtml() + '</div>';
    $('v-seguranca').innerHTML = h; return;
  }
  if (!segAdmin()) { h += '<div class="card pad"><p>Entrado como <b>' + esc(SEG.user.nome) + '</b> (' + esc(acNomeCargo(acUsuario(SEG.user).cargo)) + ').</p><div class="bar"><button class="bt" id="suMinha">Trocar a minha senha</button><button class="bt" id="suTrein">Meu treinamento</button></div></div>'; $('v-seguranca').innerHTML = h; return; }
  const us = SEG.meta.usuarios; us.forEach(acUsuario);
  h += '<div class="tabs">' + [['pessoas', 'Pessoas (' + us.length + ')'], ['cargos', 'Cargos e permissões'], ['protecao', 'Proteção e registro']].map(a => '<button data-sab="' + a[0] + '" class="' + (segAba === a[0] ? 'on' : '') + '">' + a[1] + '</button>').join('') + '</div>';
  if (segAba === 'cargos') { h += acCargosHtml(); $('v-seguranca').innerHTML = h; return; }
  if (segAba === 'pessoas') {
  h += '<div class="card"><div class="hd"><h3>Pessoas</h3><span class="sub">Cada uma entra com o próprio login. Administrador vê e troca as senhas.</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Nome</th><th>Cargo</th><th title="De quem são os pontos na tela Meus pontos">Na equipe</th><th>Pode usar</th><th>Treinamento</th><th>Senha</th><th></th></tr></thead><tbody>' +
    us.map(u => { const adm = u.papel === 'admin', aj = !adm && Object.keys(u.ajuste || {}).length, T = u.trein || {}, nM = adm ? 0 : AC_FUN.filter(f => f[0] !== 'pontos' && acNivelDe(u, f[0]) >= 1 && TREINO[f[0]]).length, nF = adm ? 0 : AC_FUN.filter(f => acNivelDe(u, f[0]) >= 1 && (Number(T[f[0]]) || 0) >= acNivelDe(u, f[0]) && TREINO[f[0]]).length;
      return '<tr><td><b>' + esc(u.nome) + '</b>' + (SEG.user.id === u.id ? ' <span class="st ok">entrado</span>' : '') + '</td><td>' + (adm ? 'Administrador' : '<select class="in" data-scargo="' + esc(u.id) + '">' + AC_CARGO_NOMES.map(c => '<option value="' + c[0] + '"' + (c[0] === u.cargo ? ' selected' : '') + '>' + esc(c[1]) + '</option>').join('') + '</select>') + '</td><td>' + (adm ? '' : segEquipeSel(u)) + '</td>' +
        '<td>' + (adm ? '<span class="hint">tudo</span>' : esc(acResumo(u)) + (aj ? ' <span class="st w" title="Tem permissões diferentes do cargo">ajustado</span>' : '')) + '</td>' +
        '<td>' + (adm ? '' : (nF >= nM && nM ? '<span class="st ok">concluído</span>' : nF + ' de ' + nM) + (nF ? ' <button class="ac" data-strz="' + esc(u.id) + '" title="Mostra o treinamento de novo no próximo login">Refazer</button>' : '')) + '</td>' +
        '<td>' + (adm ? '<span class="hint">só você (e o código)</span>' : '<span class="mono" id="sv_' + esc(u.id) + '">••••••••</span> <button class="ac" data-sver="' + esc(u.id) + '">Ver</button>') + '</td>' +
        '<td>' + (adm ? '' : '<button class="ac" data-sperm2="' + esc(u.id) + '">Permissões</button> ') + '<button class="ac" data-stroca="' + esc(u.id) + '">Trocar senha</button>' + (!adm ? ' <button class="ac" data-stira="' + esc(u.id) + '">Tirar</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
    '<div class="bd"><div class="flds"><label class="f">Nova pessoa<input class="in" id="snNome" placeholder="nome" list="dlSegEq"></label><label class="f">Cargo<select class="in" id="snCargo">' + AC_CARGO_NOMES.map(c => '<option value="' + c[0] + '">' + esc(c[1]) + '</option>').join('') + '</select></label><label class="f">Senha (8 ou mais)<input class="in" id="snS" autocomplete="off" placeholder="ou deixe vazio para gerar"></label><label class="f">&nbsp;<button class="bt pri" id="snAdd">Adicionar</button></label></div>' +
    '<p class="hint" style="margin:6px 0 0">A pessoa recebe as permissões do cargo. Para mudar só dela, clique em <b>Permissões</b>. No primeiro login o app mostra o treinamento das telas que ela pode usar.</p>' +
    '<datalist id="dlSegEq">' + (typeof expM === 'function' ? expM().equipe : []).map(n => '<option value="' + esc(n) + '">').join('') + '</datalist></div></div>';
  $('v-seguranca').innerHTML = h; return;
  }
  if (typeof nuvemCartaoHtml === 'function') h += nuvemCartaoHtml();
  h += '<div class="card pad" style="margin-top:16px"><h3>Proteção</h3><p class="hint">Dados criptografados neste navegador (AES-256). Trava depois de ' + (SEG.meta.min || SEG_MIN) + ' minutos parado. Depois de 5 senhas erradas, espera antes de tentar de novo.</p><div class="bar"><button class="bt" id="srNovo">Gerar novo código de recuperação</button><button class="bt" id="srTravar">Travar agora</button><button class="bt dng" id="srDesl">Desligar o login</button></div></div>';
  const lg = (SEG.meta.log || []).slice(-40).reverse();
  h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Registro de acesso</h3><span class="sub">Últimas entradas, travas e senhas erradas neste PC</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th></tr></thead><tbody>' + (lg.length ? lg.map(x => '<tr' + (/errada/.test(x.tipo) ? ' class="pz"' : '') + '><td>' + esc(new Date(x.em).toLocaleString('pt-BR')) + '</td><td>' + esc(x.nome) + '</td><td>' + esc(x.tipo) + '</td></tr>').join('') : '<tr><td colspan="3" class="hint">Nada ainda.</td></tr>') + '</tbody></table></div></div>';
  $('v-seguranca').innerHTML = h;
};
/** A quem da equipe este login corresponde (tela Meus pontos). O nome igual liga sozinho. */
function segEquipeSel(u) {
  const E = typeof expM === 'function' ? expM().equipe || [] : [], igual = E.find(n => normE(n) === normE(u.nome)), fixo = E.find(n => normE(n) === normE(u.eq || ''));
  return '<select class="in" style="width:120px" data-seq="' + esc(u.id) + '" aria-label="Nome na equipe de ' + esc(u.nome) + '"><option value="">' + (igual ? esc(igual) : 'sem ligação') + '</option>' + (igual ? '<option value="-"' + (u.eq === '-' ? ' selected' : '') + '>ninguém</option>' : '') + E.filter(n => n !== igual).map(n => '<option value="' + esc(n) + '"' + (n === fixo ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>';
}
async function segCodigoNovo() { const cod = segCodigo(), salt = segRnd(16), K = await segKek(segNormCod(cod), salt, SEG_ITER); SEG.meta.rec = { salt: b64e(salt), iter: SEG_ITER, dek: await segCifra(K, SEG.dekRaw), admk: await segCifra(K, SEG.admkRaw) }; segLog('gerou novo código de recuperação'); salvarJa(); segMostrarCodigo(cod); }   // F-262: só depois de confirmar
function segMostrarCodigo(codigo) {
  let impresso = 0;   // uma impressão a cada 5 s: Enter repetido não abre uma janela por toque (F-377, 26/12)
  janela('Código de recuperação', '<p>Guarde este código num lugar seguro (imprima ou anote). Ele é o <b>único jeito</b> de entrar se o administrador esquecer a senha. Ele não aparece de novo.</p><p style="font:700 26px/1.4 ui-monospace,Consolas,monospace;letter-spacing:3px;text-align:center;margin:16px 0">' + esc(codigo) + '</p>',
    [['Imprimir', '', () => { if (Date.now() - impresso < 5000) return false; impresso = Date.now(); const w = window.open('', '_blank', 'width=480,height=320'); if (w) { const d = w.document, p = (txt, css) => { const e = d.createElement('p'); e.textContent = txt; e.style.cssText = css; d.body.appendChild(e); };
      d.title = 'NOX P2'; p('NOX P2 — código de recuperação do administrador', 'font:16px sans-serif'); p(codigo, 'font:700 28px monospace;letter-spacing:3px'); p('Gerado em ' + new Date().toLocaleString('pt-BR'), 'font:12px sans-serif'); w.print(); } return false; }], ['Já guardei', 'pri', () => { setTimeout(() => { if (document.activeElement === document.body) focarTela(); }, 60); }   /* F-263: o cursor não fica no começo da página */]]);
  janelaCalma(); $('modal').dataset.preso = '1';   // F-262: só fecha pelo "Já guardei" (Esc ou clique fora não somem com o código)
}
async function segAtivar(nome, senha) {
  const r = await segCriarMeta(nome, senha);
  SEG.meta = r.meta; await segAtivarSessao({ user: r.user, dekRaw: r.dekRaw, admkRaw: r.admkRaw }); segLog('ativou o login');
  try { localStorage.removeItem(KEY_DIA); localStorage.removeItem(KEY_CAD); } catch (e) {} saidaTira(); await saidaBloco();   // nada em texto puro na reserva
  salvarJa(); await _gravando;
  if (typeof bkCifrarCopias === 'function') await bkCifrarCopias();
  if (typeof turnosLer === 'function') await turnosGravar(await turnosLer());
  for (const k of await idbChaves('df_')) { const v = (await idbLer([k]))[k]; if (v && !v.enc) await idbGravar({ [k]: await segFechar(v) }); }   // S-009 (25/12): fotos anexadas antes também
  return r.codigo;
}
$('v-seguranca').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.seq && segAdmin()) { const u = SEG.meta.usuarios.find(x => x.id === t.dataset.seq); if (!u) return; if (t.value) u.eq = t.value; else delete u.eq; const nm = mpNomeDe(u); segLog(u.nome + (nm ? ' ligado a ' + nm + ' na equipe' : ' sem ligação na equipe')); salvarJa(); desenhar(); return; }
  if (t.dataset && t.dataset.scargo && segAdmin()) { const u = SEG.meta.usuarios.find(x => x.id === t.dataset.scargo); if (!u) return; u.cargo = t.value; u.ajuste = {}; segLog(u.nome + ' passou para o cargo ' + acNomeCargo(u.cargo)); salvarJa(); desenhar(); return; }
  if (!t.dataset || !t.dataset.sperm || !segAdmin()) return;
  const [id, k] = t.dataset.sperm.split('|'), u = SEG.meta.usuarios.find(x => x.id === id); if (!u) return;
  u.perm = (u.perm || []).filter(x => x !== k).concat(t.checked ? [k] : []);
  if (k === 'pontos' && t.checked && u.perm.indexOf('exppainel') < 0) u.perm.push('exppainel');   // os pontos ficam no Painel da expedição
  segLog((t.checked ? 'liberou ' : 'tirou ') + (SEG_EXTRA.find(p => p[0] === k) || [k, k])[1] + ' para ' + u.nome); salvarJa(); desenhar();
});
$('v-seguranca').addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'saAtivar') { const n = $('saNome').value.trim(), s1 = $('saS').value, s2 = $('saS2').value;
    if (s1.length < 8) { aviso('A senha precisa de 8 caracteres ou mais.', 'bad'); return; } if (s1 !== s2) { aviso('As senhas não são iguais.', 'bad'); return; }
    t.disabled = true; t.textContent = 'Criptografando…'; try { const cod = await segAtivar(n, s1); segMenu(); desenhar(); segMostrarCodigo(cod); aviso('Login ativado. Os dados deste PC estão criptografados.'); } catch (er) { console.error(er); aviso('Não consegui ativar: ' + er.message, 'bad'); desenhar(); } return; }
  if (t.id === 'suMinha') { segTrocarSenha(SEG.user); return; }
  if (t.id === 'suTrein') { trPainel(false); return; }
  if (!segAdmin()) return;
  if (t.dataset.sab) { segAba = t.dataset.sab; desenhar(); return; }
  if (t.dataset.sperm2) { acPessoa(SEG.meta.usuarios.find(x => x.id === t.dataset.sperm2)); return; }
  if (t.dataset.strz) { const u = SEG.meta.usuarios.find(x => x.id === t.dataset.strz); u.trein = {}; segLog('zerou o treinamento de ' + u.nome); salvarJa(); desenhar(); aviso('No próximo login, ' + u.nome + ' vê o treinamento de novo.'); return; }
  if (t.dataset.sver) { const u = SEG.meta.usuarios.find(x => x.id === t.dataset.sver), el = $('sv_' + u.id); if (el.dataset.vis) { el.textContent = '••••••••'; delete el.dataset.vis; t.textContent = 'Ver'; return; }
    if (!u.senha) { aviso(u.nome + ' trocou a própria senha: não dá para ver. Se precisar, use "Trocar senha".', 'bad'); return; }
    try { el.textContent = segBTxt(await segDecifra(SEG.admk, u.senha)); el.dataset.vis = 1; t.textContent = 'Esconder'; segLog('viu a senha de ' + u.nome); } catch (er) { aviso('Não consegui abrir a senha.', 'bad'); } return; }
  if (t.dataset.stroca) { segTrocarSenha(SEG.meta.usuarios.find(x => x.id === t.dataset.stroca)); return; }
  if (t.dataset.stira) { const u = SEG.meta.usuarios.find(x => x.id === t.dataset.stira); janela('Tirar ' + u.nome + '?', '<p>' + esc(u.nome) + ' não consegue mais entrar neste PC.</p>', [['Tirar', 'dng', () => { (async () => { if (typeof nuvemAtiva === 'function' && nuvemAtiva()) await nuvemTirarMembro(u); SEG.meta.usuarios = SEG.meta.usuarios.filter(x => x !== u); segLog('tirou o usuário ' + u.nome); salvarJa(); desenhar(); })()
    .catch(er => aviso(u.nome + ' NÃO foi tirado(a): ' + er.message + '. Continuaria com acesso à nuvem. Conecte e tente de novo.', 'bad')); }], ['Cancelar', '', null]]); return; }
  if (t.id === 'snAdd') { const nome = $('snNome').value.trim().toUpperCase(); let s = $('snS').value; if (!nome) { aviso('Digite o nome.', 'bad'); return; }
    if (SEG.meta.usuarios.some(u => normE(u.nome) === normE(nome))) { aviso('Já existe um usuário com esse nome.', 'bad'); return; }
    if (!s) s = segCodigo().slice(0, 4).toLowerCase() + String(segRnd(1)[0] % 9000 + 1000); if (s.length < 8) { aviso('A senha precisa de 8 caracteres ou mais.', 'bad'); return; }
    const u = { id: 'u' + Date.now().toString(36), nome, papel: 'turno', cargo: $('snCargo').value, ajuste: {}, criado: new Date().toISOString(), por: SEG.user.nome };
    await segEmbrulhar(u, s, SEG.dekRaw, null); u.senha = await segCifra(SEG.admk, segTxtB(s)); SEG.meta.usuarios.push(u); segLog('criou o usuário ' + nome + ' (' + acNomeCargo(u.cargo) + ')'); salvarJa(); desenhar();
    if (typeof nuvemAtiva === 'function' && nuvemAtiva()) nuvemNovoMembro(u, s).then(() => { salvarJa(); aviso(nome + ' também já entra pela nuvem.'); }).catch(er => aviso('Nuvem: não consegui criar ' + nome + ' (' + er.message + ').', 'bad'));
    janela('Pessoa criada', '<p><b>' + esc(nome) + '</b> (' + esc(acNomeCargo(u.cargo)) + ') já pode entrar neste PC com a senha:</p><p style="font:700 22px ui-monospace,Consolas,monospace;text-align:center">' + esc(s) + '</p><p class="hint">Você vê essa senha de novo em Usuários → Ver.</p>'); return; }
  if (t.id === 'srNovo') { janela('Gerar um código novo?', '<p>O código que você guardou <b>deixa de valer</b>. Só gere se for anotar o novo agora.</p>', [['Gerar código novo', 'dng', () => { segCodigoNovo(); return false; }], ['Cancelar', '', null]], 1); return; }
  if (t.id === 'srTravar') { segTravar(); return; }
  if (t.id === 'srDesl') { janela('Desligar o login?', '<p>Os dados deste PC voltam a ficar <b>sem criptografia</b> e o app abre sem senha. Os backups novos também saem sem proteção.</p>', [['Desligar', 'dng', () => { segDesligar().catch(er => { console.error(er); aviso('Não desliguei o login: não consegui ler os dados guardados (' + er.message + '). Nada foi apagado.', 'bad'); }); }], ['Cancelar', '', null]]); return; }
});
/* S-007 (25/12): desligar o login. Primeiro LÊ tudo o que está criptografado (turnos guardados e fotos) e só depois
   descarta a chave; tudo é regravado numa transação só. Se qualquer leitura falhar, nada muda e o login continua ligado. */
async function segDesligar() {
  salvarJa(); await _gravando;
  const claro = {};
  for (const ym of await turnosMeses()) { const v = (await idbLer(['turnos-' + ym]))['turnos-' + ym]; if (v) claro['turnos-' + ym] = await segAbrir(v); }
  for (const k of await idbChaves('df_')) { const v = (await idbLer([k]))[k]; if (v) claro[k] = await segAbrir(v); }
  segLog('desligou o login');
  await idbGravar(Object.assign(claro, { seg: null, dia: JSON.parse(JSON.stringify(S)), cad: JSON.parse(JSON.stringify(M)) }));
  SEG.on = false; SEG.meta = null; SEG.dek = SEG.dekRaw = SEG.admk = SEG.admkRaw = null; SEG.user = null;
  salvarJa(); segMenu(); desenhar(); aviso('Login desligado.');
}
function segTrocarSenha(u) {
  const proprio = SEG.user && SEG.user.id === u.id, min = 8;
  janela('Trocar a senha de ' + u.nome, '<div class="flds">' + (proprio ? '<label class="f">Senha atual<input class="in" type="password" id="stA" autocomplete="current-password"></label>' : '') + '<label class="f">Nova senha (' + min + ' ou mais)<input class="in" type="password" id="stS" autocomplete="new-password"></label><label class="f">Repita<input class="in" type="password" id="stS2" autocomplete="new-password"></label></div>',
    [['Trocar', 'pri', () => { const s = $('stS').value, atual = proprio ? $('stA').value : ''; if (proprio && !atual) { aviso('Digite a senha atual.', 'bad'); return false; } if (s.length < min) { aviso('A senha precisa de ' + min + ' caracteres ou mais.', 'bad'); return false; } if (s !== $('stS2').value) { aviso('As senhas não são iguais.', 'bad'); return false; }
      (async () => { if (proprio) { try { await segConferirReg(u.id, atual, 'troca de senha recusada'); } catch (e) { aviso(e.message === 'Senha errada.' ? 'A senha atual está errada. Nada mudou.' : e.message, 'bad'); return; } }
        if (typeof nuvemAtiva === 'function' && nuvemAtiva()) { const antiga = !proprio && u.senha && SEG.admk ? segBTxt(await segDecifra(SEG.admk, u.senha)) : ''; if (u.papel !== 'admin' && !segAdmin()) throw new Error('com a nuvem ligada, quem troca a sua senha é o administrador'); await nuvemTrocarSenha(u, antiga, s); }
        await segEmbrulhar(u, s, SEG.dekRaw, u.papel === 'admin' ? SEG.admkRaw : null); if (u.papel !== 'admin') { if (SEG.admk) u.senha = await segCifra(SEG.admk, segTxtB(s)); else delete u.senha; } segLog('trocou a senha de ' + u.nome); salvarJa(); desenhar(); aviso('Senha ' + (proprio ? 'trocada.' : 'de ' + u.nome + ' trocada.')); })().catch(er => aviso('Não consegui trocar: ' + er.message, 'bad')); }], ['Cancelar', '', null]]);
  // F-264 (25/12): abre no campo; Enter passa para "Repita" e depois confirma
  $(proprio ? 'stA' : 'stS').focus(); (proprio ? [['stA', () => $('stS').focus()]] : []).concat([['stS', () => $('stS2').focus()], ['stS2', () => { const b = $('mbox').querySelector('.mbtn [data-mb="0"]'); if (b) b.click(); }]]).forEach(([id, f]) => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) f(); } }));
}
