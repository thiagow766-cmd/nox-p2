/* NOX P2 — turnos guardados por inteiro (pedido do Thiago, 06/12/2026).
   Antes de o turno ser apagado (Novo dia, Usar pedido de exemplo, abrir outro turno), o app guarda uma cópia COMPLETA dele
   (pedidos, triagem, separação, pesagem, observações, quem fez…) no navegador — criptografada se o login estiver ligado.
   Fica no Histórico de dias. Só sai de lá com autorização: senha do administrador (com login) ou digitando DESCARTAR.
   O "Baixar backup" (Cadastros → Backup) leva junto todos os turnos guardados. */
'use strict';
let _turnosCache = null;
async function turnosLer() {
  if (_turnosCache) return _turnosCache;
  let v = null; try { v = (await idbLer(['turnos'])).turnos || null; v = typeof segAbrir === 'function' ? await segAbrir(v) : v; } catch (e) { console.warn('Turnos guardados:', e); }
  _turnosCache = Array.isArray(v) ? v : []; return _turnosCache;
}
async function turnosGravar(L) { _turnosCache = L; await idbGravar({ turnos: typeof segFechar === 'function' ? await segFechar(L) : L }); }
const turnoTemDados = s => !!(s && ((s.recs && s.recs.length) || (s.fora && s.fora.length)));
/** Guarda a cópia completa do turno que está na tela (antes de ele ser trocado). */
function guardarTurno(motivo) {
  if (!turnoTemDados(S)) return Promise.resolve(false);
  const snap = JSON.parse(JSON.stringify(S));
  const e = { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), turno: snap.turno, em: new Date().toISOString(), por: quemAgora(), motivo: motivo || '',
    linhas: snap.recs.length, produtos: new Set(snap.recs.map(r => r.cod)).size, lojas: new Set(snap.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest)).size, S: snap };
  _gravando = _gravando.then(async () => { const L = await turnosLer(); L.push(e); await turnosGravar(L); }).catch(er => { console.error(er); aviso('Não consegui guardar o turno completo: ' + er.message, 'bad'); });
  return _gravando.then(() => true);
}
/** Junta turnos vindos de um backup (sem repetir). */
async function turnosJuntar(lista) { if (!Array.isArray(lista) || !lista.length) return 0; const L = await turnosLer(), tem = new Set(L.map(x => x.id)); let n = 0; lista.forEach(x => { if (x && x.id && !tem.has(x.id)) { L.push(x); n++; } }); if (n) await turnosGravar(L); return n; }
/** Autorização para descartar: senha do administrador (login ligado) ou digitar DESCARTAR. */
function autorizarDescarte(oque) {
  return new Promise((ok, falha) => {
    const comLogin = typeof SEG !== 'undefined' && SEG.on, adm = comLogin ? SEG.meta.usuarios.find(u => u.papel === 'admin') : null;
    janela('Autorizar descarte', '<p>Descartar <b>' + esc(oque) + '</b> apaga de vez a cópia completa deste turno neste PC.</p>' +
      (comLogin ? '<label class="f">Senha do administrador (' + esc(adm.nome) + ')<input class="in" type="password" id="adS" autocomplete="current-password"></label>' : '<label class="f">Para confirmar, digite DESCARTAR<input class="in" id="adS" autocomplete="off"></label>') + '<p class="segmsg" id="adMsg"></p>',
      [['Descartar', 'dng', () => {
        const v = $('adS').value;
        if (!comLogin) { if (v.trim().toUpperCase() === 'DESCARTAR') { fecharJanela(); ok(); } else $('adMsg').textContent = 'Digite DESCARTAR.'; return false; }
        $('adMsg').textContent = 'Conferindo…'; segAbrirComSenha(SEG.meta, adm.id, v).then(() => { fecharJanela(); ok(); }).catch(() => { $('adMsg').textContent = 'Senha errada.'; if (typeof segLog === 'function') segLog('descarte recusado (senha errada)'); });
        return false; }], ['Cancelar', '', () => falha(new Error('cancelado'))]]);
    setTimeout(() => $('adS') && $('adS').focus(), 30);
  });
}
/* ---------- no Histórico de dias ---------- */
async function desenharTurnosGuardados() {
  const box = $('hsTurnos'); if (!box) return;
  const L = (await turnosLer()).slice().sort((a, b) => (b.turno || '').localeCompare(a.turno || '') || b.em.localeCompare(a.em));
  box.innerHTML = '<div class="card" style="margin-bottom:16px"><div class="hd"><h3>Turnos guardados por inteiro</h3><span class="sub">cópia completa de cada turno (pedidos, triagem, separação, pesagem, observações e quem fez) · só sai com autorização</span></div>' +
    (L.length ? '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Turno</th><th>Guardado em</th><th>Por</th><th>Quando</th><th class="n">Linhas</th><th class="n">Produtos</th><th class="n">Lojas</th><th></th></tr></thead><tbody>' +
      L.map(x => '<tr><td><b>' + esc(br(x.turno)) + '</b></td><td>' + esc(new Date(x.em).toLocaleString('pt-BR')) + '</td><td>' + esc(x.por || '') + '</td><td>' + esc(x.motivo || '') + '</td><td class="n">' + x.linhas + '</td><td class="n">' + x.produtos + '</td><td class="n">' + x.lojas + '</td><td><button class="ac" data-tab="' + esc(x.id) + '">Abrir</button> <button class="ac" data-tdx="' + esc(x.id) + '">Descartar</button></td></tr>').join('') + '</tbody></table></div>'
      : '<div class="bd hint">Nenhum turno guardado ainda. O próximo "Novo dia" guarda o turno inteiro aqui.</div>') + '</div>';
}
document.addEventListener('click', async e => {
  const a = e.target.closest && e.target.closest('#hsTurnos [data-tab]'), d = e.target.closest && e.target.closest('#hsTurnos [data-tdx]'); if (!a && !d) return;
  const L = await turnosLer(), x = L.find(t => t.id === (a ? a.dataset.tab : d.dataset.tdx)); if (!x) return;
  if (a) { janela('Abrir o turno de ' + br(x.turno) + '?', '<p>O turno de ' + br(x.turno) + ' volta para a tela (Triagem, Separação, Pesagem…).' + (turnoTemDados(S) ? ' O turno que está aberto agora (' + esc(br(S.turno)) + ') é guardado antes, aqui no Histórico.' : '') + '</p>',
      [['Abrir', 'pri', async () => { await guardarTurno('antes de abrir o turno de ' + br(x.turno)); S = JSON.parse(JSON.stringify(x.S)); ['peso', 'emp', 'fs', 'dec'].forEach(k => { if (!S[k]) S[k] = {}; }); S.turnoFixo = true; mudou(); location.hash = '#triagem'; aviso('Turno de ' + br(x.turno) + ' aberto.'); }], ['Cancelar', '', null]]); return; }
  autorizarDescarte('o turno de ' + br(x.turno) + ' (guardado em ' + new Date(x.em).toLocaleString('pt-BR') + ')').then(async () => {
    await turnosGravar(L.filter(t => t !== x)); if (typeof segLog === 'function' && SEG.on) { segLog('descartou o turno guardado de ' + br(x.turno)); salvarJa(); }
    desenharTurnosGuardados(); aviso('Turno de ' + br(x.turno) + ' descartado.'); }).catch(() => {});
});
