/* NOX P2 — turnos guardados por inteiro (pedidos do dono, 06 e 07/12/2026).
   Antes de o turno ser apagado (Novo dia, Usar pedido de exemplo, restaurar backup, abrir outro turno), o app guarda uma cópia
   COMPLETA dele (pedidos, triagem, separação, pesagem, observações, quem fez…) no navegador — criptografada se o login estiver ligado.
   Guardado SEPARADO POR MÊS (chave "turnos-AAAA-MM" no IndexedDB + índice "turnosIdx"): o Histórico abre só o mês escolhido,
   então o app continua rápido mesmo com anos de turnos. Só sai com autorização: senha do administrador (com login) ou DESCARTAR.
   O "Baixar backup" pergunta quais meses de turnos levar. */
'use strict';
const _tMes = {}, _tFalha = {}; let _tIdx = null, _tMesSel = null;
const ymTurno = x => (s_(x && x.turno).slice(0, 7) || 'sem-data');
const nomeMesCurto = ym => ym === 'sem-data' ? 'Sem data' : (typeof nomeMes === 'function' ? nomeMes(ym) : ym);
/** Índice { 'AAAA-MM': quantidade }. Na primeira vez leva os turnos do formato antigo (uma chave só) para os meses. */
async function turnosIndice() {
  if (_tIdx) return _tIdx;
  const r = await idbLer(['turnosIdx', 'turnos']); _tIdx = r.turnosIdx || {};
  if (r.turnos) {   // migração do formato de 06/12 (tudo numa chave)
    let L = null; try { L = typeof segAbrir === 'function' ? await segAbrir(r.turnos) : r.turnos; } catch (e) { L = null; }
    if (Array.isArray(L) && L.length) await turnosJuntar(L);
    if (Array.isArray(L)) await idbGravar({ turnos: null });
  }
  return _tIdx;
}
async function turnosMeses() { const I = await turnosIndice(); return Object.keys(I).filter(k => I[k] > 0).sort().reverse(); }
async function turnosLerMes(ym) {
  if (_tMes[ym]) return _tMes[ym];
  let v = null; try { v = (await idbLer(['turnos-' + ym]))['turnos-' + ym] || null; v = typeof segAbrir === 'function' ? await segAbrir(v) : v; } catch (e) { console.warn('Turnos de ' + ym + ':', e); _tFalha[ym] = 1; return []; }   // 25/12: não guarda a falha como "mês vazio"
  delete _tFalha[ym];
  return (_tMes[ym] = Array.isArray(v) ? v : []);
}
async function turnosGravarMes(ym, L) {
  if (_tFalha[ym]) throw new Error('não consegui ler os turnos de ' + ym + ', então não gravo por cima');
  _tMes[ym] = L; const I = await turnosIndice(); if (L.length) I[ym] = L.length; else delete I[ym];
  await idbGravar({ ['turnos-' + ym]: L.length ? (typeof segFechar === 'function' ? await segFechar(L) : L) : null, turnosIdx: I });
}
/** Todos os turnos guardados (todos os meses) — para backup e para cifrar/decifrar ao ligar/desligar o login. */
async function turnosLer() { const out = []; for (const ym of await turnosMeses()) out.push(...await turnosLerMes(ym)); return out; }
/** Regrava tudo (usado ao ligar/desligar o login e nos testes): agrupa por mês. */
async function turnosGravar(L) {
  const g = {}; (L || []).forEach(x => { (g[ymTurno(x)] = g[ymTurno(x)] || []).push(x); });
  for (const ym of new Set((await turnosMeses()).concat(Object.keys(g)))) await turnosGravarMes(ym, g[ym] || []);
}
/* Também conta o que foi anotado antes de o pedido chegar (quem separou, quem desceu, ajudante, conferência…): sem isso, abrir um
   turno antigo ou restaurar um backup trocava o dia sem guardar cópia, e a anotação sumia (27/12). */
const TURNO_NOTAS = ['recs', 'fora', 'atac', 'colab', 'colabP', 'sepq', 'confU', 'confT', 'desceu', 'desceuMais', 'ajuda', 'nf', 'obs', 'peso', 'emp', 'empQ', 'desceuQ', 'excl', 'lojasExtra'];
const temAlgo = v => Array.isArray(v) ? v.some(temAlgo) : v && typeof v === 'object' ? Object.values(v).some(temAlgo) : v === true || typeof v === 'number' ? !!v : typeof v === 'string' && v.trim() !== '';
const turnoTemDados = s => !!s && TURNO_NOTAS.some(k => temAlgo(s[k]));
/** Guarda a cópia completa do turno que está na tela (antes de ele ser trocado). */
function guardarTurno(motivo) {
  if (!turnoTemDados(S)) return Promise.resolve(false);
  const e = turnoFicha(S, motivo);
  _gravando = _gravando.then(async () => { const ym = ymTurno(e), L = await turnosLerMes(ym); L.push(e); await turnosGravarMes(ym, L); }).catch(er => { console.error(er); aviso('Não consegui guardar o turno completo: ' + er.message, 'bad'); });
  return _gravando.then(() => true);
}
/** Ficha de um turno inteiro, como fica guardada no Histórico. */
function turnoFicha(s, motivo) {
  const snap = JSON.parse(JSON.stringify(s));
  return { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), turno: snap.turno, em: new Date().toISOString(), por: quemAgora(), motivo: motivo || '',
    linhas: snap.recs.length, produtos: new Set(snap.recs.map(r => r.cod)).size, lojas: new Set(snap.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest)).size, S: snap };
}
/** Junta turnos vindos de um backup (sem repetir), cada um no seu mês. */
async function turnosJuntar(lista) {
  if (!Array.isArray(lista) || !lista.length) return 0; const g = {}; let n = 0;
  lista.forEach(x => { if (x && x.id) (g[ymTurno(x)] = g[ymTurno(x)] || []).push(x); });
  for (const ym of Object.keys(g)) { const L = await turnosLerMes(ym), tem = new Set(L.map(x => x.id)); let k = 0; g[ym].forEach(x => { if (!tem.has(x.id)) { L.push(x); k++; } }); if (k) { n += k; await turnosGravarMes(ym, L); } }
  return n;
}
/* F-045/F-038 (D-011, 20/12): dia já fechado (com Novo dia) só volta a ser mexido com a senha do administrador.
   Sem login ligado não há senha para conferir: o app avisa e não mexe. */
const diaFechado = iso => !!(M && (M.hist || []).some(h => h.turno === br(iso)));
function autorizarDiaFechado(iso) {
  if (!diaFechado(iso)) return Promise.resolve(true);
  const dia = br(iso);
  if (!(typeof SEG !== 'undefined' && SEG.on)) { aviso('O dia ' + dia + ' já foi fechado e não pode ser mudado. Para liberar, ligue o login (Segurança) e use a senha do administrador. Se o Novo dia foi por engano, veja Histórico → Turnos guardados por inteiro.', 'bad'); return Promise.resolve(false); }
  const adms = SEG.meta.usuarios.filter(u => u.papel === 'admin');
  return new Promise(ok => {
    janela('Dia ' + dia + ' já fechado', '<p>O dia <b>' + esc(dia) + '</b> já foi fechado. Mexer nele muda a Expedição, a memória de cálculo e as médias daquele dia. Só com a senha do administrador.</p>' +
      '<p class="hint">Se o Novo dia foi por engano: o turno inteiro está em <b>Histórico → Turnos guardados por inteiro → Abrir</b>.</p>' +
      '<label class="f">Senha do administrador<input class="in" type="password" id="dfS" autocomplete="current-password"></label><p class="segmsg" id="dfMsg"></p>',
      [['Liberar', 'dng', () => { if (SEG.conferindo) return false; const v = $('dfS').value; $('dfMsg').textContent = 'Conferindo…';
        (async () => { try { await segConferir(adms.map(u => u.id), v); fecharJanela(); segLog('liberou o dia fechado ' + dia); salvarJa(); ok(true); return; } catch (e) { if ($('dfMsg')) $('dfMsg').textContent = e.message; } segLog('dia fechado ' + dia + ' recusado (senha errada)'); salvarJa(); })();
        return false; }], ['Cancelar', '', () => ok(false)]]);
    setTimeout(() => { const i = $('dfS'), b = $('mbox').querySelector('.mbtn [data-mb="0"]'); if (!i || !b) return; i.focus(); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) b.click(); } }); b.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); }); }, 30);
  });
}
/** Autorização para descartar: senha do administrador (login ligado) ou digitar DESCARTAR. */
function autorizarDescarte(oque) {
  return new Promise((ok, falha) => {
    const comLogin = typeof SEG !== 'undefined' && SEG.on, adm = comLogin ? SEG.meta.usuarios.find(u => u.papel === 'admin') : null;
    janela('Autorizar descarte', '<p>Descartar <b>' + esc(oque) + '</b> apaga de vez a cópia completa deste turno neste PC.</p>' +
      (comLogin ? '<label class="f">Senha do administrador (' + esc(adm.nome) + ')<input class="in" type="password" id="adS" autocomplete="current-password"></label>' : '<label class="f">Para confirmar, digite DESCARTAR<input class="in" id="adS" autocomplete="off"></label>') + '<p class="segmsg" id="adMsg"></p>',
      [['Descartar', 'dng', () => {
        const v = $('adS').value;
        if (!comLogin) { if (v.trim().toUpperCase() === 'DESCARTAR') { fecharJanela(); ok(); } else $('adMsg').textContent = 'Digite DESCARTAR.'; return false; }
        $('adMsg').textContent = 'Conferindo…'; segConferir(adm.id, v).then(() => { fecharJanela(); ok(); }).catch(e => { $('adMsg').textContent = e.message; if (typeof segLog === 'function') segLog('descarte recusado (senha errada)'); });
        return false; }], ['Cancelar', '', () => falha(new Error('cancelado'))]]);
    // F-256 (25/12): Enter no campo aciona o Descartar (segurar o Enter que abriu a janela não conta)
    setTimeout(() => { const i = $('adS'); if (!i) return; i.focus(); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { const b = $('mbox').querySelector('.mbtn [data-mb="0"]'); if (b) b.click(); } } }); }, 30);
  });
}
/** Escolher quais meses de turnos vão no backup (padrão: os 2 mais recentes). Resolve com a lista de turnos. */
async function escolherMesesBackup() {
  const ms = await turnosMeses(), I = await turnosIndice(); if (!ms.length) return [];
  return new Promise(ok => {
    janela('Turnos guardados no backup', '<p>Marque os meses de turnos guardados por inteiro que vão junto neste backup. Os cadastros e o turno aberto vão sempre.</p><div class="perms">' +
      ms.map((ym, k) => '<label class="perm"><input type="checkbox" data-bkm="' + ym + '"' + (k < 2 ? ' checked' : '') + '> ' + esc(nomeMesCurto(ym)) + ' <span class="hint">(' + I[ym] + ' turno' + (I[ym] > 1 ? 's' : '') + ')</span></label>').join('') + '</div>',
      [['Baixar backup', 'pri', () => { const sel = [...document.querySelectorAll('#mbox [data-bkm]')].filter(c => c.checked).map(c => c.dataset.bkm);
        (async () => { const out = []; for (const ym of sel) out.push(...await turnosLerMes(ym)); ok(out); })(); }], ['Sem turnos', '', () => ok([])]]);
  });
}
/* ---------- no Histórico de dias ---------- */
async function desenharTurnosGuardados() {
  const box = $('hsTurnos'); if (!box) return;
  const ms = await turnosMeses(), I = await turnosIndice(); if (!_tMesSel || ms.indexOf(_tMesSel) < 0) _tMesSel = ms[0] || null;
  const L = _tMesSel ? (await turnosLerMes(_tMesSel)).slice().sort((a, b) => (b.turno || '').localeCompare(a.turno || '') || b.em.localeCompare(a.em)) : [];
  box.innerHTML = '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Turnos guardados por inteiro</h3><span class="sub">cópia completa de cada turno (pedidos, triagem, separação, pesagem, observações e quem fez) · separados por mês · só saem com autorização</span>' +
    (ms.length ? '<div class="r"><select class="in" id="hsMes">' + ms.map(ym => '<option value="' + ym + '"' + (ym === _tMesSel ? ' selected' : '') + '>' + esc(nomeMesCurto(ym)) + ' (' + I[ym] + ')</option>').join('') + '</select></div>' : '') + '</div>' +
    (L.length ? '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Turno</th><th>Guardado em</th><th>Por</th><th>Quando</th><th class="n">Linhas</th><th class="n">Produtos</th><th class="n">Lojas</th><th></th></tr></thead><tbody>' +
      L.map(x => '<tr><td><b>' + esc(br(x.turno)) + '</b></td><td>' + esc(new Date(x.em).toLocaleString('pt-BR')) + '</td><td>' + esc(x.por || '') + '</td><td>' + esc(x.motivo || '') + '</td><td class="n">' + x.linhas + '</td><td class="n">' + x.produtos + '</td><td class="n">' + x.lojas + '</td><td><button class="ac" data-tabre="' + esc(x.id) + '">Abrir</button> <button class="ac" data-tdx="' + esc(x.id) + '">Descartar</button></td></tr>').join('') + '</tbody></table></div>'
      : '<div class="bd hint">Nenhum turno guardado ainda. O próximo "Novo dia" guarda o turno inteiro aqui.</div>') + '</div>';
}
document.addEventListener('change', e => { if (e.target && e.target.id === 'hsMes') { const tinha = document.activeElement === e.target; _tMesSel = e.target.value;
  desenharTurnosGuardados().then(() => { if (tinha && $('hsMes')) $('hsMes').focus(); }); } });   // F-255 (25/12): as setas no mês não tiram o cursor do seletor
document.addEventListener('click', async e => {
  const a = e.target.closest && e.target.closest('#hsTurnos [data-tabre]'), d = e.target.closest && e.target.closest('#hsTurnos [data-tdx]'); if (!a && !d || !_tMesSel) return;
  const ym = _tMesSel, L = await turnosLerMes(ym), x = L.find(t => t.id === (a ? a.dataset.tabre : d.dataset.tdx)); if (!x) return;
  if (a) { const pediuSenha = diaFechado(x.turno); if (!await autorizarDiaFechado(x.turno)) return;   // F-038 (D-011): reabrir um dia fechado pede o administrador
    janela('Abrir o turno de ' + br(x.turno) + '?', '<p>O turno de ' + br(x.turno) + ' volta para a tela (Triagem, Separação, Pesagem…).' + (turnoTemDados(S) ? ' O turno que está aberto agora (' + esc(br(S.turno)) + ') é guardado antes, aqui no Histórico.' : '') + '</p>',
      [['Abrir', 'pri', () => lendo((async () => { await guardarTurno('antes de abrir o turno de ' + br(x.turno)); S = JSON.parse(JSON.stringify(x.S)); ['peso', 'emp', 'fs', 'dec'].forEach(k => { if (!S[k]) S[k] = {}; }); S.turnoFixo = true; delete S.diaAntes; S.reaberto = x.turno; if (diaFechado(x.turno)) S.diaLiberado = x.turno; if (M.mediasDias && M.mediasDias[x.turno]) S.mediasEm = M.mediasDias[x.turno]; mudou(); undoZerar(); location.hash = '#triagem'; setTimeout(() => { const v = $('v-triagem'), a = document.activeElement; if (v && (!a || a === document.body || !a.getClientRects().length)) { v.tabIndex = -1; v.focus(); } }, 50); aviso('Turno de ' + br(x.turno) + ' aberto.'); })())], ['Cancelar', '', null]], 1); if (pediuSenha) janelaCalma(); return; }
  autorizarDescarte('o turno de ' + br(x.turno) + ' (guardado em ' + new Date(x.em).toLocaleString('pt-BR') + ')').then(async () => {
    const k = [...document.querySelectorAll('#hsTurnos [data-tdx]')].indexOf(d); await turnosGravarMes(ym, L.filter(t => t !== x)); if (typeof segLog === 'function' && SEG.on) { segLog('descartou o turno guardado de ' + br(x.turno)); salvarJa(); }
    await desenharTurnosGuardados(); aviso('Turno de ' + br(x.turno) + ' descartado.');
    // F-257 (25/12): o cursor para na linha seguinte (não no botão dela: Enter repetido não descarta outro)
    const R = document.querySelectorAll('#hsTurnos [data-tdx]'), n = R.length ? R[Math.min(k, R.length - 1)].closest('tr') : $('v-historico'); if (n) { n.tabIndex = -1; n.focus(); } }).catch(() => {});
});
