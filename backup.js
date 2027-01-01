/* NOX P2 — backup automático.
   1) Cópias dentro do navegador (IndexedDB): uma por dia, atualizada a cada 10 min de uso (guarda 30 dias),
      e uma "antes de…" sempre que algo grande vai mudar (Novo dia, restaurar backup, zerar cadastros).
   2) Arquivo na pasta escolhida (ex.: Documentos ou OneDrive): NOX-P2_backup_AAAA-MM-DD.json, um por dia,
      reescrito a cada 10 min. Protege mesmo se os dados do navegador forem apagados.
   Funciona sem internet e sem instalar nada. */
'use strict';
const BK_DB = 'noxp2-backup' + NS_, BK_INT = 30 * 1000, BK_DIAS = 30, BK_ANTES = 15;
let _bkUlt = 0, _bkT = null, bkEstado = { pasta: null, perm: '', ultArq: '', ultCopia: '', erro: '' };

function bkDb() {
  return new Promise((ok, falha) => {
    if (!window.indexedDB) { falha(new Error('sem IndexedDB')); return; }
    const r = indexedDB.open(BK_DB, 1);
    r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains('copias')) db.createObjectStore('copias', { keyPath: 'id' }); if (!db.objectStoreNames.contains('cfg')) db.createObjectStore('cfg'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => falha(r.error);
  });
}
async function bkTx(loja, modo, fn) { const db = await bkDb(); return new Promise((ok, falha) => { const tx = modo === 'readwrite' && typeof idbTxForte === 'function' ? idbTxForte(db, loja) : db.transaction(loja, modo), st = tx.objectStore(loja); let res; const q = fn(st); if (q) q.onsuccess = () => { res = q.result; }; tx.oncomplete = () => { db.close(); ok(res); }; tx.onerror = () => { db.close(); falha(tx.error); }; }); }
const bkCfgGet = k => bkTx('cfg', 'readonly', st => st.get(k));
const bkCfgSet = (k, v) => bkTx('cfg', 'readwrite', st => (v === undefined ? st.delete(k) : st.put(v, k)));
const bkHoje = () => isoHoje();
const bkConteudo = () => JSON.stringify({ app: 'NOX P2', versao: 1, em: new Date().toISOString(), dia: S, cad: M });
/** Conteúdo do backup: com login ativado sai criptografado (só abre com a senha). */
const bkConteudoA = () => typeof segEnvelope === 'function' ? segEnvelope(S, M) : Promise.resolve(bkConteudo());
/** Ao ativar o login: as cópias antigas deste navegador (em texto puro) passam a ficar criptografadas. */
async function bkCifrarCopias() {
  if (typeof SEG === 'undefined' || !SEG.on) return 0; let n = 0;
  const L = await bkTx('copias', 'readonly', st => st.getAll());
  for (const c of L || []) { let j; try { j = JSON.parse(c.txt); } catch (e) { continue; } if (j.enc) continue;
    const txt = await segEnvelope(j.dia, j.cad); await bkTx('copias', 'readwrite', st => st.put(Object.assign({}, c, { txt, tam: txt.length }))); n++; }
  return n;
}

/** Cópia do dia (sobrescreve a de hoje) e limpeza das antigas. */
/** Tamanho do turno (para comparar cópias sem abrir o conteúdo, que pode estar criptografado). */
function bkPesoTurno(d) { d = d || S || {}; return (d.recs || []).length + Object.keys(d.peso || {}).length + Object.keys(d.emp || {}).length + Object.keys(d.dec || {}).length; }
async function bkCopiaDia() {
  if (!bkVigiaOk) return null;   // ao abrir, só grava depois de conferir se o turno não sumiu
  const txt = await bkConteudoA(), id = 'dia-' + bkHoje(), n = bkPesoTurno(), turno = S.turno;
  // nunca troca uma cópia com o turno cheio por uma com o turno menor: a antiga vira uma cópia "antes de…"
  const ant = await bkTx('copias', 'readonly', st => st.get(id));
  if (ant && ant.n > 0 && ((ant.turno && ant.turno !== turno) || n < ant.n * 0.6)) await bkTx('copias', 'readwrite', st => st.put(Object.assign({}, ant, { id: 'antes-' + Date.parse(ant.em), tipo: 'antes', motivo: 'Cópia guardada: o turno ' + (ant.turno ? br(ant.turno) + ' ' : '') + 'tinha mais dados (' + ant.n + ' registros)' })));
  await bkTx('copias', 'readwrite', st => st.put({ id, tipo: 'dia', em: new Date().toISOString(), motivo: 'Cópia automática do dia', tam: txt.length, txt, n, turno }));
  bkEstado.ultCopia = new Date().toISOString();
  // limpeza das antigas: lê todas as cópias (pesado), então só a cada hora
  if (Date.now() - bkLimpo < 3600e3) return txt; bkLimpo = Date.now();
  const todas = await bkListar();
  const dias = todas.filter(c => c.tipo === 'dia'), antes = todas.filter(c => c.tipo === 'antes');
  const apagar = dias.slice(BK_DIAS).concat(antes.slice(BK_ANTES)).map(c => c.id);
  if (apagar.length) await bkTx('copias', 'readwrite', st => { apagar.forEach(id => st.delete(id)); });
  return txt;
}
/** Cópia antes de uma mudança grande. Chamar ANTES de mexer em S/M. */
async function copiaAntes(motivo, comTurnos) {
  try { salvarJa(); const txt = comTurnos && typeof turnosLer === 'function' ? await segEnvelope(S, M, await turnosLer()) : await bkConteudoA(); await bkTx('copias', 'readwrite', st => st.put({ id: 'antes-' + Date.now(), tipo: 'antes', em: new Date().toISOString(), motivo: 'Antes de: ' + motivo, tam: txt.length, txt, n: bkPesoTurno(), turno: S.turno })); }
  catch (e) { console.warn('Cópia antes de ' + motivo + ' falhou:', e); }
}
/** Lista sem o conteúdo (mais recente primeiro). */
async function bkListar() {
  const L = (await bkTx('copias', 'readonly', st => st.getAll())) || [];
  return L.map(c => ({ id: c.id, tipo: c.tipo, em: c.em, motivo: c.motivo, tam: c.tam, n: c.n, turno: c.turno })).sort((a, b) => (a.em < b.em ? 1 : -1));
}
const bkPegar = id => bkTx('copias', 'readonly', st => st.get(id));

/* ---------- pasta de backup (File System Access API do Chrome) ---------- */
const bkPastaSuportada = () => typeof window.showDirectoryPicker === 'function';
async function bkEscolherPasta() {
  if (!bkPastaSuportada()) { aviso('Este navegador não deixa escolher pasta. Use o Chrome ou o Edge.', 'bad'); return; }
  try {
    const h = await window.showDirectoryPicker({ id: 'noxp2-backup', mode: 'readwrite', startIn: 'documents' });
    await bkCfgSet('pasta', h); bkEstado.pasta = h; bkEstado.perm = 'granted';
    await bkGravarArquivo(true); desenhar();
  } catch (e) { if (e && e.name !== 'AbortError') aviso('Não consegui usar a pasta: ' + e.message, 'bad'); }
}
async function bkEsquecerPasta() { await bkCfgSet('pasta', undefined); bkEstado.pasta = null; bkEstado.perm = ''; bkEstado.ultArq = ''; desenhar(); aviso('Pasta de backup desligada.'); }
/** O Chrome pede de novo a permissão da pasta depois de fechar; só dá para pedir com um clique. */
async function bkLiberarPasta() {
  const h = bkEstado.pasta; if (!h) return;
  try { bkEstado.perm = await h.requestPermission({ mode: 'readwrite' }); } catch (e) { bkEstado.perm = 'denied'; }
  if (bkEstado.perm === 'granted') await bkGravarArquivo(true);
  bkAvisoPasta(); desenhar();
}
async function bkGravarArquivo(avisar) {
  const h = bkEstado.pasta; if (!h || window.NOX_NS) return false;
  try {
    bkEstado.perm = await h.queryPermission({ mode: 'readwrite' });
    if (bkEstado.perm !== 'granted') { bkAvisoPasta(); return false; }
    const nome = 'NOX-P2_backup_' + bkHoje() + '.json', arq = await h.getFileHandle(nome, { create: true }), w = await arq.createWritable();
    await w.write(await bkConteudoA()); await w.close();
    bkEstado.ultArq = new Date().toISOString(); bkEstado.erro = '';
    if (avisar) aviso('Backup salvo na pasta “' + h.name + '”: ' + nome);
    return true;
  } catch (e) { bkEstado.erro = e.message; console.warn('Backup na pasta falhou:', e); return false; }
}
/** Faixa na barra de cima quando a pasta precisa ser liberada de novo. */
function bkAvisoPasta() {
  const b = $('bkPede'); if (!b) return;
  b.hidden = !(bkEstado.pasta && bkEstado.perm && bkEstado.perm !== 'granted');
}

/** Roda depois de cada salvamento: no máximo a cada 10 min (e logo na primeira vez do dia). */
function bkAgendar() {
  clearTimeout(_bkT);
  const falta = Math.max(0, BK_INT - (Date.now() - _bkUlt));
  _bkT = setTimeout(bkAgora, _bkUlt ? falta : 3000);
}
async function bkAgora() {
  if (window.NOX_NS) return;   // página de testes: sem backup automático
  if (!S || !M) { _bkUlt = 0; bkAgendar(); return; }   // dados ainda carregando
  if (!bkVigiaOk && !bkEspera && $('modal').hidden) bkVigiaOk = true;   // fechou a pergunta do vigia sem escolher: a cópia antiga continua guardada (vira “antes de…”)
  if (!bkVigiaOk) { _bkUlt = Date.now(); return; }   // esperando a resposta: não grava nada por cima
  _bkUlt = Date.now();
  try { await bkCopiaDia(); } catch (e) { bkEstado.erro = e.message; console.warn('Cópia do dia falhou:', e); }
  await bkGravarArquivo(false);
  if (telaAtual === 'cadastros' && typeof cadAba !== 'undefined' && cadAba === 'backup') bkDesenharLista();
}

/* ---------- tela (aba Backup em Cadastros) ---------- */
/** As três cópias que saem a cada mudança: backup no PC, Google Drive e nuvem. */
function bkTresCopias() {
  const hm = iso => iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  const dr = typeof driveM === 'function' && M ? (driveM().ligado ? (typeof drv !== 'undefined' && drv.erro ? '<span class="st bad">erro</span>' : hm(driveM().ultimo) || 'aguardando') : 'desligado') : 'indisponível';
  const nv = typeof nuvemAtiva === 'function' && nuvemAtiva() ? (NUV.erro ? '<span class="st bad">erro</span>' : NUV.ult || 'aguardando') : 'desligada (precisa do login ativado)';
  return '<p class="hint" id="bkTres">A cada mudança: <b>backup no PC</b> ' + (hm(bkEstado.ultCopia) || 'aguardando') + ' · <b>Google Drive</b> ' + dr + ' · <b>nuvem</b> ' + nv + '</p>';
}
const bkQuando = iso => { if (!iso) return '—'; const d = new Date(iso); return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
function bkCartao() {
  const p = bkEstado.pasta, sup = bkPastaSuportada();
  let st;
  if (!sup) st = '<span class="st w">Este navegador não deixa gravar em pasta</span>';
  else if (!p) st = '<span class="st w">Nenhuma pasta escolhida</span>';
  else if (bkEstado.perm !== 'granted') st = '<span class="st w">Pasta “' + esc(p.name) + '” precisa ser liberada</span>';
  else st = '<span class="st ok">Gravando em “' + esc(p.name) + '”</span>' + (bkEstado.ultArq ? ' <span class="hint">último arquivo: ' + bkQuando(bkEstado.ultArq) + '</span>' : '');
  return '<div class="card pad"><h3>Backup automático</h3>' +
    '<p class="hint">O app guarda sozinho uma cópia por dia dentro do navegador (últimos ' + BK_DIAS + ' dias) e uma cópia antes de Novo dia, restaurar ou zerar. ' +
    'Para proteger também contra limpeza do navegador, escolha uma pasta (ex.: Documentos ou OneDrive): o arquivo <b>NOX-P2_backup_AAAA-MM-DD.json</b> é gravado lá a cada mudança (no máximo a cada 30 s).</p>' + bkTresCopias() +
    '<div class="bar" style="flex-wrap:wrap">' + st + '</div><div class="bar">' +
    (sup ? '<button class="bt pri" id="bkPasta">' + (p ? 'Trocar pasta' : 'Escolher pasta de backup') + '</button>' : '') +
    (p && bkEstado.perm !== 'granted' ? '<button class="bt pri" id="bkLiberar">Liberar a pasta</button>' : '') +
    (p ? '<button class="bt" id="bkAgora">Salvar agora</button><button class="bt" id="bkSemPasta">Desligar pasta</button>' : '<button class="bt" id="bkAgora">Fazer cópia agora</button>') + '</div>' +
    '<p class="hint" id="bkEsp">Calculando o espaço usado…</p><h4 style="margin:14px 0 6px;font-size:13px">Cópias guardadas neste navegador</h4><div id="bkLista"><p class="hint">Carregando…</p></div></div>';
}
async function bkDesenharLista() {
  bkEspaco();
  const el = $('bkLista'); if (!el) return;
  let L = []; try { L = await bkListar(); } catch (e) { el.innerHTML = '<p class="hint">Não consegui ler as cópias: ' + esc(e.message) + '</p>'; return; }
  if (!L.length) { el.innerHTML = '<p class="hint">Ainda não há cópias. A primeira é feita alguns segundos depois de qualquer alteração.</p>'; return; }
  el.innerHTML = '<div class="tw"><table class="lt"><thead><tr><th>Quando</th><th>O quê</th><th class="n">Tamanho</th><th></th></tr></thead><tbody>' +
    L.map(c => '<tr><td>' + bkQuando(c.em) + '</td><td>' + esc(c.motivo) + '</td><td class="n">' + nf((c.tam || 0) / 1024, 0) + ' KB</td><td style="white-space:nowrap"><button class="ac" data-bkr="' + esc(c.id) + '">Restaurar</button> <button class="ac" data-bkb="' + esc(c.id) + '">Baixar</button></td></tr>').join('') + '</tbody></table></div>';
}
/** Espaço usado pelo app neste navegador e onde os dados ficam. */
async function bkEspaco() {
  const el = $('bkEsp'); if (!el) return; const mb = b => b < 1048576 ? nf(b / 1024, 0) + ' KB' : nf(b / 1048576, 1) + ' MB';
  const dados = JSON.stringify(S).length + JSON.stringify(M).length;
  let txt = 'Dados do app: ' + mb(dados) + ' guardados no ' + (ARMAZ === 'idb' ? 'banco do navegador (IndexedDB)' : 'armazenamento reserva (localStorage, limite de uns 5 MB — faça backups)') + '.';
  try { if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); txt += ' Este site usa ' + mb(e.usage || 0) + (e.quota ? ' de ' + mb(e.quota) + ' disponíveis' : '') + ' (contando as cópias de backup e o modo sem internet).'; } } catch (err) {}
  el.textContent = txt; el.classList.toggle('st', ARMAZ !== 'idb'); el.classList.toggle('w', ARMAZ !== 'idb');
}
async function bkRestaurar(id) {
  const c = await bkPegar(id); if (!c) { aviso('Cópia não encontrada.', 'bad'); return; }
  janela('Restaurar a cópia de ' + bkQuando(c.em) + '?', '<p>Substitui o dia e os cadastros deste navegador por essa cópia (' + esc(c.motivo) + ').</p><p class="hint">Antes, o app guarda uma cópia do estado atual — dá para voltar.</p>',
    [['Restaurar', 'pri', () => lendo((async () => { let j; try { j = await segAbrirBackup(c.txt); await segUsarLogin(j); } catch (er) { if (er.message !== 'cancelado') aviso('Não consegui abrir a cópia: ' + er.message, 'bad'); return; } await copiaAntes('restaurar cópia de ' + bkQuando(c.em)); if (typeof nuvemSoltar === 'function') await nuvemSoltar('aqui'); S = j.dia; M = j.cad; if (j.turnos && typeof turnosJuntar === 'function') await turnosJuntar(j.turnos); M.bkIgnorar = new Date().toISOString(); mudou(); undoZerar(); desenhar(); aviso('Cópia restaurada.'); })())], ['Cancelar', '', null]], 1);   // F-093: abre no Cancelar
}

document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id === 'bkPasta') { bkEscolherPasta(); return; }
  if (t.id === 'bkLiberar' || t.id === 'bkPede') { bkLiberarPasta(); return; }
  if (t.id === 'bkSemPasta') { bkEsquecerPasta(); return; }
  if (t.id === 'bkAgora') { salvarJa(); await bkAgora(); aviso(bkEstado.pasta && bkEstado.perm === 'granted' ? 'Backup salvo na pasta e no navegador.' : 'Cópia guardada no navegador.'); desenhar(); return; }
  if (t.dataset.bkr) { bkRestaurar(t.dataset.bkr); return; }
  if (t.dataset.bkb) { const c = await bkPegar(t.dataset.bkb); if (c) baixarArquivo('NOX-P2_backup_' + c.em.slice(0, 16).replace(/[:T]/g, '-') + '.json', c.txt); return; }
});

/* ---------- vigia ao abrir: o turno sumiu? (PC desligou, navegador limpou, banco corrompido) ---------- */
let bkVigiaOk = false, bkLimpo = 0, bkEspera = false;   // bkEspera: a pergunta "O turno anterior não está no app" está na fila ou na tela
/** Acha a cópia mais nova que tem mais do turno do que o app abriu. Só olha as últimas 36 h. */
async function bkTurnoPerdido(pula) {
  const L = await bkListar(), agora = Date.now(), n = bkPesoTurno();
  const ign = Date.parse((M && M.bkIgnorar) || '') || 0, criado = Number(S && S.criado) || 0;
  return L.find(c => { const em = Date.parse(c.em); if (pula && pula.includes(c.id)) return false;
    if (!(c.n > 0) || agora - em > 36 * 3600e3 || em <= ign || /^Antes de: (Novo dia|restaurar|recuperar|começar)/.test(c.motivo || '')) return false;
    if (SALVO_EM > em) return false;   // o que abriu é mais novo que a cópia: se tem menos coisa, foi a pessoa que tirou (F-446, 26/12)
    if (criado > em) return false;   // o turno de agora foi aberto (Novo dia) depois dessa cópia, mesmo que seja na mesma data: não sumiu nada
    return n === 0 || (SALVO_EM > 0 && c.turno === S.turno && n < c.n * 0.6); }) || null;
}
/** A cópia é de um turno que já foi fechado (em outro PC, com a nuvem) e está no Histórico? Então ele não sumiu, e recuperar traria de volta
    um turno fechado por cima do novo (27/12). O que este PC tinha a mais do que a versão do Histórico é guardado lá também. */
async function bkTurnoFechado(c) {
  if (!c.turno || typeof turnosLer !== 'function' || typeof nuvemGuardarTurno !== 'function') return false;
  const L = (await turnosLer()).filter(x => x.turno === c.turno && x.S); if (!L.length) return false;
  const o = JSON.parse((await bkPegar(c.id)).txt); if (o.enc && !(SEG.on && SEG.meta && o.seg && o.seg.id === SEG.meta.id)) return false;   // cópia de outro login: abriria um pedido de senha
  const d = (await segAbrirBackup(o)).dia, q = Number(d && d.criado) || 0;
  const eu = Number(S && S.criado) || 0; if (!q || !eu || eu === q || !L.some(x => Number(x.S.criado) === q)) return false;   // 0 = o app abriu sem turno: aí pergunta. Não compara horas: o relógio do PC pode ter sido acertado para trás
  if (!L.some(x => jtIgual(x.S, d))) { await nuvemGuardarTurno(d); aviso('O turno de ' + br(c.turno) + ' foi fechado em outro PC. Guardei a versão deste PC no Histórico de dias.', 'bad'); }
  return true;
}
/** Chamado pelo início do app, com os dados já carregados (F-345, 26/12: antes rodava cedo demais e nunca achava nada).
    Só termina quando a pessoa responde: a pergunta do turno vem depois. */
async function bkVigia() {
  if (window.NOX_NS || (typeof emModoTV === 'function' && emModoTV())) { bkVigiaOk = true; return; }
  bkEspera = true;
  let c = null; const vistos = []; try { while ((c = await bkTurnoPerdido(vistos)) && await bkTurnoFechado(c).catch(e => { console.warn('Vigia do backup:', e); return false; })) vistos.push(c.id); } catch (e) { console.warn('Vigia do backup:', e); }
  if (c) { bkVigiaOk = false; await new Promise(ok => quandoLivre(() => bkOferecer(c, ok))); return; }
  bkVigiaOk = true; bkEspera = false; bkAgendar();
}
function bkOferecer(c, pronto) {
  let andando = false; const fim = () => { bkVigiaOk = true; bkEspera = false; bkAgendar(); if (pronto) pronto(); };
  const olho = setInterval(() => { if (andando || !bkEspera) clearInterval(olho); else if ($('modal').hidden) { clearInterval(olho); fim(); } }, 400);   // fechou com Esc: segue sem recuperar, e a cópia antiga fica guardada
  janela('O turno anterior não está no app', '<p>Achei uma cópia de <b>' + bkQuando(c.em) + '</b>' + (c.turno ? ' do turno <b>' + br(c.turno) + '</b>' : '') + ' com <b>' + c.n + ' registros</b> (pedidos, pesagem, conferências). O app abriu com ' + (bkPesoTurno() ? bkPesoTurno() + ' registros' : 'o turno vazio') + '.</p>' +
    '<p class="hint">Isso acontece quando o PC desliga de repente ou o navegador apaga os dados. Recuperar traz o turno e os cadastros dessa cópia (antes, o app guarda o estado de agora — dá para voltar em Cadastros → Backup). Esc só fecha por agora: se nada mudar no turno, o app pergunta de novo ao abrir.</p>',
    [['Recuperar o turno', 'pri', () => lendo((async () => { andando = true; fecharJanela(); let j; try { j = await segAbrirBackup((await bkPegar(c.id)).txt); await segUsarLogin(j); } catch (er) { if (er.message !== 'cancelado') aviso('Não consegui abrir a cópia: ' + er.message, 'bad'); fim(); return; }
        await copiaAntes('recuperar o turno de ' + bkQuando(c.em)); if (typeof nuvemSoltar === 'function') await nuvemSoltar('aqui'); S = j.dia; M = j.cad; ['peso', 'emp', 'fs', 'dec'].forEach(k => { if (!S[k]) S[k] = {}; }); mudou(); undoZerar(); salvarJa(); desenhar(); aviso('Turno recuperado da cópia de ' + bkQuando(c.em) + '.'); fim(); })())],
     ['Começar sem recuperar', '', () => { andando = true; fecharJanela(); M.bkIgnorar = c.em; salvar(); copiaAntes('começar sem recuperar (a cópia de ' + bkQuando(c.em) + ' continua na lista)').then(fim); }]]);
}

/* ---------- ligar no app ---------- */
(function () {
  // Cada salvamento agenda o backup.
  const salvarOrig = salvarJa;
  salvarJa = function () { salvarOrig(); bkAgendar(); };
  // Cópia antes do Novo dia.
  if (typeof novoDia === 'function') { const nd = novoDia; novoDia = function () { copiaAntes('Novo dia (' + turnoBR() + ')'); return nd.apply(this, arguments); }; }
  // Pasta guardada de outra vez.
  bkCfgGet('pasta').then(async h => {
    if (!h) return; bkEstado.pasta = h;
    try { bkEstado.perm = await h.queryPermission({ mode: 'readwrite' }); } catch (e) { bkEstado.perm = 'denied'; }
    bkAvisoPasta(); if (telaAtual === 'cadastros') desenhar();
  }).catch(() => {});
  // Ao fechar ou trocar de janela, tenta gravar o que faltou.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && Date.now() - _bkUlt > 60 * 1000) bkAgora(); });
})();
