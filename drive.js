/* NOX P2 — cópias no Google Drive (o app continua sendo o principal; o Drive guarda as planilhas e o backup).
   Login com o Google Identity Services, permissão "drive.file": o app só vê os arquivos que ele mesmo criou.
   Pasta "NOX P2 / Segurança" (27/12): a cada envio, um backup completo novo, com os turnos inteiros. Nenhum é trocado ou apagado pelo app.
   Um PC atrasado não troca a planilha nem o backup de um PC mais adiantado (F-487).
   Pasta "NOX P2" no Drive com: Expedição do mês, Controle de pedidos, Divergências, Inventário (como Google Planilhas)
   e o backup do dia (.json). Só reenvia o que mudou. O acesso do Google vale ~1 hora: enquanto vale, envia sozinho;
   depois aparece "Enviar ao Drive" na barra de cima (um clique pede o acesso de novo e envia).
   Só funciona no endereço do GitHub Pages (é o endereço autorizado no Google Cloud). */
'use strict';
const DRIVE_CLIENT = '64608756044-d7b83anpdvos0okdieaj0cr2gd870jfs.apps.googleusercontent.com';
const DRIVE_ESCOPO = 'https://www.googleapis.com/auth/drive.file';
const DRIVE_PASTA = 'NOX P2', DRIVE_SEG = 'Segurança', DRIVE_SEG_MIN = 2 * 60 * 60 * 1000;   // no envio automático, uma cópia de segurança a cada 2 h; no clique, sempre
const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', PLAN_MIME = 'application/vnd.google-apps.spreadsheet';
let drv = { token: '', expira: 0, enviando: false, erro: '', t: null, ultBackup: 0 };

function driveDisponivel() { return location.hostname === 'thiagow766-cmd.github.io' && !window.claude && !window.NOX_NS; }
function driveM() { if (!M.drive) M.drive = { ligado: false, pasta: '', arq: {}, hash: {}, ultimo: '' }; const D = M.drive; D.arq = D.arq || {}; D.hash = D.hash || {}; return D; }
const tokenValido = () => !!drv.token && Date.now() < drv.expira;

/* ---------- login (Google Identity Services) ---------- */
let _gis = null;
function carregarGis() {
  if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
  if (_gis) return _gis;
  _gis = new Promise((ok, falha) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => ok(); s.onerror = () => { _gis = null; falha(new Error('sem internet ou o Google não respondeu')); }; document.head.appendChild(s); });
  return _gis;
}
/** Pede o acesso ao Google (abre a janelinha do Google). Precisa ser chamado num clique. */
async function pedirAcessoDrive() {
  await carregarGis();
  return new Promise((ok, falha) => {
    const c = google.accounts.oauth2.initTokenClient({ client_id: DRIVE_CLIENT, scope: DRIVE_ESCOPO,
      callback: r => { if (r.error) { falha(new Error(r.error_description || r.error)); return; } drv.token = r.access_token; drv.expira = Date.now() + (Number(r.expires_in || 3600) - 60) * 1000; ok(); },
      error_callback: e => falha(new Error(e && e.type === 'popup_closed' ? 'janela do Google fechada antes de terminar' : (e && e.type) || 'acesso não concedido')) });
    c.requestAccessToken({ prompt: driveM().ligado ? 'select_account' : 'consent' });   // sempre pergunta a conta: num PC dividido, ninguém entra direto na sua
  });
}

/* ---------- chamadas ao Drive ---------- */
async function driveApi(metodo, url, corpo, tipo) {
  const r = await fetch(url, { method: metodo, headers: Object.assign({ Authorization: 'Bearer ' + drv.token }, tipo ? { 'Content-Type': tipo } : {}), body: corpo });
  if (r.status === 401) { drv.token = ''; drv.expira = 0; throw Object.assign(new Error('o acesso ao Google expirou'), { expirou: true }); }
  if (!r.ok) { let m = r.status + ''; try { const j = await r.json(); m = (j.error && j.error.message) || m; } catch (e) {} throw Object.assign(new Error(m), { status: r.status }); }
  return r.status === 204 ? null : r.json();
}
/** Envio multipart (metadados + conteúdo). */
function corpoMultipart(meta, dados, tipo) {
  const b = 'nox' + Date.now().toString(36) + Math.random().toString(36).slice(2);
  return { tipo: 'multipart/related; boundary=' + b, corpo: new Blob(['--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + b + '\r\nContent-Type: ' + tipo + '\r\n\r\n', dados, '\r\n--' + b + '--']) };
}
/** Pasta "NOX P2" (criada pelo app). */
async function pastaDrive() {
  const D = driveM();
  if (D.pasta && drv.pastaOk) return D.pasta;
  if (D.pasta) { try { const f = await driveApi('GET', 'https://www.googleapis.com/drive/v3/files/' + D.pasta + '?fields=id,trashed'); if (f && !f.trashed) { drv.pastaOk = true; return D.pasta; } } catch (e) { if (e.expirou) throw e; } }
  const q = encodeURIComponent("name='" + DRIVE_PASTA + "' and mimeType='application/vnd.google-apps.folder' and trashed=false");
  const l = await driveApi('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)&spaces=drive');
  D.pasta = l.files && l.files[0] ? l.files[0].id : (await driveApi('POST', 'https://www.googleapis.com/drive/v3/files?fields=id', JSON.stringify({ name: DRIVE_PASTA, mimeType: 'application/vnd.google-apps.folder' }), 'application/json')).id;
  D.arq = {}; drv.pastaOk = true; return D.pasta;   // pasta nova: os arquivos serão criados de novo
}
/** Pasta "Segurança", dentro da "NOX P2". */
async function pastaSeguranca() {
  const D = driveM(), pai = await pastaDrive();
  if (D.pastaSeg) { if (drv.segOk === D.pastaSeg) return D.pastaSeg; try { const f = await driveApi('GET', 'https://www.googleapis.com/drive/v3/files/' + D.pastaSeg + '?fields=id,trashed'); if (f && !f.trashed) { drv.segOk = D.pastaSeg; return D.pastaSeg; } } catch (e) { if (e.expirou || e.status !== 404) throw e; } }
  const q = encodeURIComponent("name='" + DRIVE_SEG + "' and mimeType='application/vnd.google-apps.folder' and '" + pai + "' in parents and trashed=false");
  const l = await driveApi('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)&spaces=drive');
  D.pastaSeg = l.files && l.files[0] ? l.files[0].id : (await driveApi('POST', 'https://www.googleapis.com/drive/v3/files?fields=id', JSON.stringify({ name: DRIVE_SEG, mimeType: 'application/vnd.google-apps.folder', parents: [pai] }), 'application/json')).id;
  drv.segOk = D.pastaSeg; return D.pastaSeg;
}
/** Backup completo num arquivo novo, com dia e hora no nome: nunca troca um que já está lá. Leva os turnos guardados por inteiro dos dois últimos
    meses e, uma vez por semana, os de todos os meses (para o arquivo não crescer sem parar). */
async function copiaSeguranca(motivo) {
  if (typeof segEnvelope !== 'function') return false; const D = driveM(), agora = new Date();
  if (motivo !== 'manual' && D.segEm && Date.now() - Date.parse(D.segEm) < DRIVE_SEG_MIN) return false;
  const semDrive = Object.assign({}, M); delete semDrive.drive; const impr = resumo(JSON.stringify(S) + JSON.stringify(semDrive)); if (D.segImpr === impr) return false;   // nada mudou desde a última
  const meses = typeof turnosMeses === 'function' ? (await turnosMeses()).slice().sort() : [], todos = !D.segTodos || Date.now() - Date.parse(D.segTodos) > 7 * 864e5 || meses.length <= 2, T = [];
  for (const ym of todos ? meses : meses.slice(-2)) T.push(...await turnosLerMes(ym));
  const pasta = await pastaSeguranca(), p2 = n => String(n).padStart(2, '0'), nome = 'NOX-P2_seguranca_' + isoHoje() + '_' + p2(agora.getHours()) + 'h' + p2(agora.getMinutes()) + 'm' + p2(agora.getSeconds()) + (todos ? '_todos-os-meses' : '') + '.json';
  const m = corpoMultipart({ name: nome, parents: [pasta], mimeType: 'application/json', appProperties: driveMarca() }, new Blob([await segEnvelope(S, semDrive, T)], { type: 'application/json' }), 'application/json');
  const f = await driveApi('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', m.corpo, m.tipo);
  D.segEm = agora.toISOString(); D.segImpr = impr; if (todos) D.segTodos = D.segEm; D.segN = (D.segN || 0) + 1; D.segUlt = { id: f.id, nome }; return true;
}
/** Até onde este PC vai: o dia mais novo e quantos dias tem. Fica escrito no arquivo do Drive. */
function driveMarca(ym) { const ds = Object.keys(jtExp(M)).filter(d => jtCheio((jtExp(M)[d] || {}).L) && (!ym || d.slice(0, 7) === ym)).sort(); return { ult: (ym ? ds[ds.length - 1] : jtUltimoDia(M)) || '', dias: String(ds.length) }; }
/** Com a nuvem em dia, este PC já juntou o que os outros têm. Sem ela, quem está atrás não troca o arquivo de quem está na frente. */
const driveEmDia = () => typeof nuvemAtiva === 'function' && nuvemAtiva() && !!NUV.sess && !!NUV.ult && !NUV.erro && navigator.onLine;
const driveAtras = (daqui, dele) => !!dele && dele.dias !== undefined && ((daqui.ult || '') < (dele.ult || '') || Number(daqui.dias) < Number(dele.dias) - 1);
/** Cria ou atualiza um arquivo do app no Drive (mesmo link sempre). converter = vira Google Planilha. marca = driveMarca(). */
async function enviarArquivo(chave, nome, dados, tipo, converter, marca) {
  const D = driveM(), pasta = await pastaDrive(), id = D.arq[chave] && D.arq[chave].id;
  if (id && marca && !driveEmDia()) { let f = null; try { f = await driveApi('GET', 'https://www.googleapis.com/drive/v3/files/' + id + '?fields=id,appProperties'); } catch (e) { if (e.expirou || (e.status !== 404 && e.status !== 403)) throw e; }
    if (f && driveAtras(marca, f.appProperties)) throw Object.assign(new Error('a do Drive tem ' + f.appProperties.dias + ' dia(s), até ' + br(f.appProperties.ult) + ', e este PC tem ' + marca.dias + ', até ' + (marca.ult ? br(marca.ult) : 'nenhum') + '. Não troquei'), { atras: true }); }
  if (id) {
    const m = corpoMultipart(Object.assign({ name: nome }, converter ? { mimeType: PLAN_MIME } : {}, marca ? { appProperties: marca } : {}), dados, tipo);
    try { await driveApi('PATCH', 'https://www.googleapis.com/upload/drive/v3/files/' + id + '?uploadType=multipart&fields=id', m.corpo, m.tipo); D.arq[chave] = { id, nome, em: new Date().toISOString(), plan: !!converter }; return; }
    catch (e) { if (e.expirou || (e.status !== 404 && e.status !== 403)) throw e; }   // apagado no Drive: cria de novo
  }
  // já existe um arquivo do app com esse nome na pasta (de outro computador ou de antes)? Atualiza ele em vez de criar outro igual.
  const q = encodeURIComponent("name='" + nome.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "' and '" + pasta + "' in parents and trashed=false");
  const ex = await driveApi('GET', 'https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,mimeType)&spaces=drive');
  if (ex.files && ex.files[0]) { D.arq[chave] = { id: ex.files[0].id, nome, em: '', plan: !!converter }; return enviarArquivo(chave, nome, dados, tipo, converter, marca); }
  const m = corpoMultipart(Object.assign({ name: nome, parents: [pasta], mimeType: converter ? PLAN_MIME : tipo }, marca ? { appProperties: marca } : {}), dados, tipo);
  const f = await driveApi('POST', 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', m.corpo, m.tipo);
  D.arq[chave] = { id: f.id, nome, em: new Date().toISOString(), plan: !!converter };
}

/* ---------- o que vai para o Drive ---------- */
function resumo(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }
/** Lista do que deve existir no Drive agora, com uma "impressão digital" dos dados para saber se mudou. */
function itensDrive() {
  const L = [], E = typeof expM === 'function' ? expM() : null;
  if (E) { const meses = [...new Set(datasExp().map(d => d.slice(0, 7)))].sort().slice(-2);   // mês atual e o anterior
    meses.forEach(ym => { const ds = datasExp().filter(d => d.slice(0, 7) === ym); L.push({ chave: 'exp-' + ym, marca: () => driveMarca(ym), nome: 'NOX P2 — Expedição ' + nomeMes(ym), plan: true, impr: resumo(JSON.stringify(ds.map(d => E.dias[d])) + JSON.stringify(E.equipe)), gerar: () => planilhaMes(ym) }); }); }
  if ((M.cp || []).length) L.push({ chave: 'cp', nome: 'NOX P2 — Controle de pedidos', plan: true, impr: resumo(JSON.stringify(M.cp)), gerar: () => planilhaCp() });
  if (typeof divM === 'function' && divM().length) L.push({ chave: 'div', nome: 'NOX P2 — Divergências', plan: true, impr: resumo(JSON.stringify(divM())), gerar: () => planilhaDiv() });
  if (typeof invAtual === 'function') { const A = invAtual(); if (A.linhas.some(r => r.cod)) L.push({ chave: 'inv-' + A.data, nome: 'NOX P2 — Inventário ' + br(A.data), plan: true, impr: resumo(JSON.stringify(A)), gerar: () => planilhaInv(A) }); }
  return L;
}
const pendentesDrive = () => itensDrive().filter(x => driveM().hash[x.chave] !== x.impr);

/** Envia o que mudou (+ o backup do dia, no máximo a cada 30 min). */
/** Guarda a hora e a marca do envio. Isso não é mudança do turno: se contasse, o app enviaria tudo de novo a cada 30 s, para sempre (F-510, 27/12).
    Se havia algo da pessoa esperando para ser guardado, vai junto e conta. */
function drvAnotar() { drv.anotando = !_tSalvar; try { salvarJa(); } finally { drv.anotando = false; } }
async function sincronizarDrive(motivo) {
  if (typeof precisaBibliotecas === 'function') await precisaBibliotecas();   // a planilha (XLSX) chega depois que o app abre
  if (!driveDisponivel() || drv.enviando || !tokenValido() || !navigator.onLine) return false;
  if (!window.XLSX) { drv.erro = 'gerador de planilha não carregou'; return false; }
  drv.enviando = true; drv.erro = ''; drv.pastaOk = false; drv.segOk = ''; atualizarDriveUI();
  const D = driveM(); let n = 0;
  try {
    // cada planilha por conta própria: se uma falhar, as outras e o backup do turno vão mesmo assim
    const falhas = [];
    for (const x of pendentesDrive()) { try { await enviarArquivo(x.chave, x.nome, new Blob([x.gerar()], { type: XLSX_MIME }), XLSX_MIME, x.plan, x.marca && x.marca()); D.hash[x.chave] = x.impr; n++; }
      catch (e) { if (e.expirou) throw e; console.error(e); falhas.push(x.nome.replace(/^NOX P2 — /, '') + ': ' + e.message); } }
    if ((motivo === 'mudanca' || motivo === 'manual' || Date.now() - drv.ultBackup > 15 * 60 * 1000) && !(typeof bkVigiaOk !== 'undefined' && !bkVigiaOk)) {
      const semDrive = Object.assign({}, M); delete semDrive.drive;
const bk = new Blob([typeof segEnvelope === 'function' ? await segEnvelope(S, semDrive) : JSON.stringify({ app: 'NOX P2', versao: 1, em: new Date().toISOString(), dia: S, cad: semDrive })], { type: 'application/json' }), nomeBk = 'NOX-P2_backup_' + isoHoje();
      try { await enviarArquivo('backup-' + isoHoje(), nomeBk + '.json', bk, 'application/json', false, driveMarca()); }
      catch (e) { if (!e.atras) throw e; const pc = typeof nuvemDisp === 'function' ? nuvemDisp() : 'pc'; await enviarArquivo('backup-' + isoHoje() + '-' + pc, nomeBk + '_outro-pc-' + pc + '.json', bk, 'application/json', false); }   // o do PC mais adiantado fica; o deste vai ao lado
      drv.ultBackup = Date.now(); n++;
      try { if (await copiaSeguranca(motivo)) n++; } catch (e) { if (e.expirou) throw e; console.error(e); falhas.push('cópia de segurança: ' + e.message); }
    }
    D.ultimo = new Date().toISOString(); D.ligado = true;
    if (falhas.length) { const e = new Error('não enviei ' + falhas.join(' · ') + (n ? ' (os outros ' + n + ' foram)' : '')); drvAnotar(); throw e; }
    drvAnotar(); if (motivo === 'manual') aviso(n ? n + ' arquivo(s) enviados ao Google Drive.' : 'Google Drive já estava em dia.');
    return true;
  } catch (e) { console.error(e); drv.erro = e.message; if (motivo === 'manual' || !e.expirou) aviso('Google Drive: ' + e.message + (e.expirou ? '. Clique em “Enviar ao Drive”.' : ''), 'bad'); return false; }
  finally { drv.enviando = false; atualizarDriveUI(); }
}
/** Clique: pede o acesso (se precisar) e envia. */
async function conectarEEnviar() {
  if (!driveDisponivel()) { aviso('O Google Drive só funciona no endereço oficial do app (thiagow766-cmd.github.io/nox-p2).', 'bad'); return; }
  if (!navigator.onLine) { aviso('Sem internet agora. O app guarda tudo e envia ao Drive quando a internet voltar.', 'bad'); return; }
  try { if (!tokenValido()) await pedirAcessoDrive(); driveM().ligado = true; await sincronizarDrive('manual'); }
  catch (e) { drv.erro = e.message; aviso('Google Drive: ' + e.message, 'bad'); atualizarDriveUI(); }
}
/** Esquece o acesso do Google deste PC (ao travar a tela ou trocar de pessoa): o Drive só volta com um novo clique em "Enviar ao Drive". */
function driveEsquecerAcesso() {
  try { if (drv.token && window.google && google.accounts) google.accounts.oauth2.revoke(drv.token, () => {}); } catch (e) {}
  drv.token = ''; drv.expira = 0; try { atualizarDriveUI(); } catch (e) {}
}
function desligarDrive() {
  try { if (drv.token && window.google && google.accounts) google.accounts.oauth2.revoke(drv.token, () => {}); } catch (e) {}
  drv.token = ''; drv.expira = 0; const D = driveM(); D.ligado = false; salvar(); atualizarDriveUI(); desenhar(); aviso('Google Drive desligado. Os arquivos que já estão lá continuam.');
}

/* ---------- tela ---------- */
const quandoD = iso => { if (!iso) return '—'; const d = new Date(iso); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
function driveCartao() {
  const D = driveM(), disp = driveDisponivel(), pend = disp && D.ligado ? pendentesDrive().length : 0;
  let st;
  if (!disp) st = '<span class="st w">Só funciona no endereço oficial do app</span>';
  else if (!D.ligado) st = '<span class="st">Não conectado</span>';
  else if (drv.enviando) st = '<span class="st">Enviando…</span>';
  else if (tokenValido()) st = '<span class="st ok">Conectado · envia sozinho</span>';
  else st = '<span class="st w">Conectado · precisa de um clique para enviar' + (pend ? ' (' + pend + ' com mudança)' : '') + '</span>';
  const arqs = Object.keys(D.arq).filter(k => !/^backup-/.test(k) || k.indexOf('backup-' + isoHoje()) === 0).map(k => D.arq[k]).sort((a, b) => a.nome.localeCompare(b.nome));
  return '<div class="card pad"><h3>Google Drive</h3><p class="hint">Cópias no seu Google Drive, numa pasta “NOX P2”: Expedição do mês, Controle de pedidos, Divergências e Inventário (como Google Planilhas, sempre no mesmo link) e o backup do dia. Dentro dela, a pasta <b>“Segurança”</b> guarda um backup completo novo a cada envio (com os turnos inteiros), com dia e hora no nome; o app nunca troca nem apaga esses. Para voltar a um deles: baixe o arquivo e use “Restaurar backup” aqui embaixo. O app só enxerga os arquivos que ele mesmo criou. O acesso do Google vale cerca de 1 hora; depois, um clique em “Enviar ao Drive” renova.</p>' +
    '<div class="bar" style="flex-wrap:wrap">' + st + (D.ultimo ? ' <span class="hint">último envio: ' + quandoD(D.ultimo) + '</span>' : '') + (D.segEm ? ' <span class="hint">última cópia de segurança: ' + quandoD(D.segEm) + '</span>' : '') + (drv.erro ? ' <span class="st bad">' + esc(drv.erro) + '</span>' : '') + '</div>' +
    (disp ? '<div class="bar"><button class="bt pri" id="drvEnviar">' + (D.ligado ? 'Enviar ao Drive agora' : 'Conectar Google Drive') + '</button>' + (D.pasta ? '<a class="bt" href="https://drive.google.com/drive/folders/' + esc(D.pasta) + '" target="_blank" rel="noopener">Abrir a pasta no Drive</a>' : '') + (D.pastaSeg ? '<a class="bt" id="drvSeg" href="https://drive.google.com/drive/folders/' + esc(D.pastaSeg) + '" target="_blank" rel="noopener">Abrir a pasta Segurança</a>' : '') + (D.ligado ? '<button class="bt" id="drvDesligar">Desligar</button>' : '') + '</div>' : '') +
    (arqs.length ? '<div class="tw"><table class="lt"><thead><tr><th>Arquivo no Drive</th><th>Enviado em</th><th></th></tr></thead><tbody>' + arqs.map(a => '<tr><td class="w">' + esc(a.nome) + '</td><td>' + quandoD(a.em) + '</td><td><a class="ac" href="' + (a.plan ? 'https://docs.google.com/spreadsheets/d/' : 'https://drive.google.com/file/d/') + esc(a.id) + '" target="_blank" rel="noopener">Abrir</a></td></tr>').join('') + '</tbody></table></div>' : '') + '</div>';
}
/** Botão "Enviar ao Drive" na barra de cima: aparece quando está conectado, o acesso expirou e há mudança. */
function atualizarDriveUI() {
  const b = $('drvPede'); if (!b || !S || !M) return; const D = driveM();
  b.hidden = !(driveDisponivel() && D.ligado && !tokenValido() && navigator.onLine && pendentesDrive().length);
  if (telaAtual === 'cadastros' && typeof cadAba !== 'undefined' && cadAba === 'backup' && !document.activeElement.closest('#v-cadastros input')) { const c = document.getElementById('drvCard'); if (c) c.outerHTML = '<div id="drvCard">' + driveCartao() + '</div>'; }
}
document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'drvEnviar' || t.id === 'drvPede') { conectarEEnviar(); return; }
  if (t.id === 'drvDesligar') { janela('Desligar o Google Drive?', '<p>O app para de enviar cópias. Os arquivos que já estão no Drive continuam lá.</p>', [['Desligar', 'dng', desligarDrive], ['Cancelar', '', null]]); }
});
/* ---------- ligar no app ---------- */
(function () {
  if (!driveDisponivel()) return;
  // a cada mudança (lançamento, edição…): envia o que mudou e o backup do turno até 30 s depois (pedido do dono, 15/12).
  // Não reinicia o relógio a cada tecla: quem digita sem parar ainda envia a cada 30 s. Se o acesso expirou, só mostra o botão.
  const s0 = salvarJa; salvarJa = function () { s0.apply(this, arguments); if (drv.anotando) return; drv.mudou = true; if (drv.t) return; drv.t = setTimeout(() => { drv.t = null; if (!drv.mudou) return; drv.mudou = false; if (M && driveM().ligado) { if (tokenValido()) sincronizarDrive('mudanca'); else atualizarDriveUI(); } }, 30 * 1000); };
  window.addEventListener('online', () => { if (M && driveM().ligado && tokenValido()) sincronizarDrive('auto'); else atualizarDriveUI(); });
  setInterval(atualizarDriveUI, 60 * 1000);
  if (window.NOX_PRONTO) window.NOX_PRONTO.then(atualizarDriveUI);
})();
