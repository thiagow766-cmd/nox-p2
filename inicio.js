/* NOX P2 — início. */
'use strict';
let temaIni = 'light'; try { temaIni = localStorage.getItem('noxp2-tema') || 'light'; } catch (e) {} document.querySelectorAll('#temaSeg button').forEach(b => b.classList.toggle('on', b.dataset.t === temaIni)); document.documentElement.dataset.theme = temaIni;
carregar();
if (M.resp && (!S.resp || S.resp === 'Thiago')) S.resp = M.resp;
rota();
if (window.claude && claude.use) claude.use('downloads').then(x => { DL = x; }).catch(() => {});
