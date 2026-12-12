/* NOX P2 — início. */
'use strict';
let temaIni = 'light'; try { temaIni = localStorage.getItem('noxp2-tema') || 'light'; } catch (e) {} document.querySelectorAll('#temaSeg button').forEach(b => b.classList.toggle('on', b.dataset.t === temaIni)); document.documentElement.dataset.theme = temaIni;
/* menu lateral recolhido (só ícones) — lembrado neste navegador */
(function () { const app = document.querySelector('.app'); let mini = false; try { mini = localStorage.getItem('noxp2-menu') === 'mini'; } catch (e) {} app.classList.toggle('mini', mini);
  $('menuTog').addEventListener('click', () => { mini = !app.classList.contains('mini'); app.classList.toggle('mini', mini); try { localStorage.setItem('noxp2-menu', mini ? 'mini' : ''); } catch (e) {} window.dispatchEvent(new Event('resize')); }); })();
// os dados vêm do banco do navegador (assíncrono): a tela só é desenhada depois
window.NOX_PRONTO = carregar().then(() => {
  // responsável: o nome curto antigo vira o nome completo
  if (!M.resp || /^thiago$/i.test(M.resp.trim())) M.resp = RESP_PADRAO; if (!S.resp || /^thiago$/i.test(S.resp.trim())) S.resp = M.resp;
  if (M.inv && M.inv.atual && /^thiago$/i.test(s_(M.inv.atual.resp).trim())) M.inv.atual.resp = RESP_PADRAO;
  // divergências: nomes novos dos status (Aceita — erro do CD / Recusada — CD correto)
  if (typeof divStNovo === 'function' && Array.isArray(M.div)) { let n = 0; M.div.forEach(x => { const v = divStNovo(x.status); if (v !== x.status) { x.status = v; n++; } }); if (n) salvar(); }
  // a Expedição do dia do turno se refaz pela Separação/Pesagem (só preenche o que está vazio ou ainda automático)
  try { if (typeof syncExpTurno === 'function' && syncExpTurno()) salvar(); } catch (e) { console.warn('Ligação Expedição ao abrir:', e); }
  // pallets descidos com a conta nova (fração do pallet incompleto) também nos dias já lançados — uma vez só
  if (typeof recalcularDescidos === 'function') recalcularDescidos().then(n => { salvar(); if (n) { aviso('Pallets descidos recalculados em ' + n + ' dia(s): pallet incompleto agora conta só a fração.'); desenhar(); } }).catch(e => console.warn('Recalcular descidos:', e));
  if (typeof segMenu === 'function') segMenu();
  rota(); carregarBibliotecas(); })
  .catch(e => { console.error(e); aviso('Não consegui abrir os dados do navegador: ' + e.message, 'bad'); });
/** Bibliotecas pesadas (leitor e gerador de PDF, planilha, 3D, ZIP ≈ 4 MB): entram depois que o app já abriu, uma após a outra.
    Antes elas eram lidas ANTES do login e deixavam a abertura lenta nos PCs mais fracos (11/12). */
function carregarBibliotecas() {
  if (window.NOX_LIBS) return window.NOX_LIBS;
  const L = [...document.querySelectorAll('script[data-tarde]')].map(s => s.getAttribute('src'));
  window.NOX_LIBS = L.reduce((p, src) => p.then(() => new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { console.warn('Biblioteca não carregou:', src); ok(); }; document.head.appendChild(s); })), Promise.resolve())
    .then(() => { window._libsOk = true; try { if (['folhas', 'exppainel', 'pallets'].indexOf(telaAtual) >= 0) desenhar(); } catch (e) {} });
  return window.NOX_LIBS;
}
/** Para quem precisa de uma biblioteca antes dela chegar: espera e segue. */
function precisaBibliotecas() { return window.NOX_LIBS || carregarBibliotecas(); }
if (window.claude && claude.use) claude.use('downloads').then(x => { DL = x; }).catch(() => {});

/* Modo offline (PWA): o app abre e funciona sem internet. Só roda no endereço do
   GitHub Pages (ou localhost); no preview do artefato é ignorado. */
(function () {
  const net = $('net'), pronto = $('offPronto');
  const marcarRede = ev => { net.hidden = navigator.onLine;
    if (!ev) { if (!navigator.onLine) setTimeout(() => aviso('Sem internet. O app continua funcionando e os dados ficam salvos neste PC; o envio ao Drive espera a internet voltar.', 'bad'), 800); return; }
    if (ev.type === 'offline') aviso('Sem internet. O app continua funcionando e os dados ficam salvos neste PC; o envio ao Drive espera a internet voltar.', 'bad');
    else aviso('Internet de volta.'); };
  window.addEventListener('online', marcarRede); window.addEventListener('offline', marcarRede); marcarRede();
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || window.claude || window.NOX_NS) return;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const ok = () => { pronto.textContent = ' · funciona sem internet'; };
    if (reg.active) ok();
    navigator.serviceWorker.ready.then(ok);
    reg.update().catch(() => {});
  }).catch(e => console.warn('Modo offline indisponível:', e));
  // Pede ao navegador para não apagar os dados guardados (turno, cadastros) quando faltar espaço.
  if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => { if (!p) navigator.storage.persist().catch(() => {}); }).catch(() => {});
})();
