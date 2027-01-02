/* NOX P2 — início. */
'use strict';
let temaIni = 'light'; try { temaIni = localStorage.getItem('noxp2-tema') === 'dark' ? 'dark' : 'light'; } catch (e) {} document.documentElement.dataset.theme = temaIni; if (typeof temaBotao === 'function') temaBotao(temaIni);
/* menu lateral recolhido (só ícones) — lembrado neste navegador */
/* menu lateral (13/12): três jeitos — aberto, só ícones e escondido (aparece com o mouse na borda). O ☰ passa de um para o outro. */
(function () { const app = document.querySelector('.app'), MODOS = ['', 'icones', 'mini'], NOME = { '': 'aberto', icones: 'só ícones', mini: 'escondido (aparece com o mouse na borda esquerda)' };
  let m = ''; try { m = localStorage.getItem('noxp2-menu') || ''; } catch (e) {} if (MODOS.indexOf(m) < 0) m = '';
  const aplicar = () => { MODOS.forEach(x => { if (x) app.classList.toggle(x, x === m); }); const prox = MODOS[(MODOS.indexOf(m) + 1) % 3]; $('menuTog').title = 'Menu: ' + NOME[m] + ' — clique para deixar ' + NOME[prox]; };
  aplicar();
  // ao clicar numa tela com o menu escondido / só ícones, o link perde o foco: o menu fecha assim que o mouse sai
  document.querySelector('.side').addEventListener('click', e => { if (m && e.target.closest('.nav a')) setTimeout(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }, 0); });
  // no celular o ☰ abre o menu por cima da tela; escolher uma tela, tocar fora ou Esc fecha
  const fone = () => window.matchMedia('(max-width:860px)').matches, bt = $('menuTog');
  const gaveta = v => { app.classList.toggle('gaveta', v); bt.setAttribute('aria-expanded', v ? 'true' : 'false'); if (!v) return; $('gavFone').querySelectorAll('[data-gv]').forEach(b => { const o = $(b.dataset.gv); b.hidden = !o || o.hidden; }); const a = document.querySelector('.nav a.on') || document.querySelector('.nav a:not([hidden])'); if (a) { a.scrollIntoView({ block: 'center' }); a.focus({ preventScroll: true }); } };
  $('gavFundo').addEventListener('click', () => gaveta(false)); window.addEventListener('hashchange', () => gaveta(false)); window.addEventListener('resize', () => { if (!fone()) gaveta(false); });
  document.querySelector('.side').addEventListener('click', e => { const b = e.target.closest('[data-gv]'); if (b) { gaveta(false); const o = $(b.dataset.gv); if (o) o.click(); } else if (e.target.closest('.nav a')) gaveta(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && app.classList.contains('gaveta')) { e.stopPropagation(); e.preventDefault(); gaveta(false); bt.focus(); } }, true);
  bt.addEventListener('click', () => { if (fone()) { gaveta(!app.classList.contains('gaveta')); return; } m = MODOS[(MODOS.indexOf(m) + 1) % 3]; aplicar(); try { localStorage.setItem('noxp2-menu', m); } catch (e) {} if (typeof aviso === 'function') aviso('Menu ' + NOME[m] + '.'); window.dispatchEvent(new Event('resize')); }); })();
// os dados vêm do banco do navegador (assíncrono): a tela só é desenhada depois
window.NOX_PRONTO = carregar().then(() => { if (typeof undoZerar === "function") undoZerar();
  if (typeof portaoEntrada === 'function') portaoEntrada();
  if (!M.resp) M.resp = RESP_PADRAO; if (!S.resp) S.resp = M.resp;
  // divergências: nomes novos dos status (Aceita — erro do CD / Recusada — CD correto)
  if (typeof divStNovo === 'function' && Array.isArray(M.div)) { let n = 0; M.div.forEach(x => { const v = divStNovo(x.status); if (v !== x.status) { x.status = v; n++; } }); if (n) salvar(); }
  // a Expedição do dia do turno se refaz pela Separação/Pesagem (só preenche o que está vazio ou ainda automático)
  try { if (typeof syncExpTurno === 'function' && syncExpTurno()) salvar(); } catch (e) { console.warn('Ligação Expedição ao abrir:', e); }
  // pallets descidos com a conta nova (fração do pallet incompleto) também nos dias já lançados — uma vez só
  if (typeof recalcularDescidos === 'function') recalcularDescidos().then(n => { salvar(); if (n) { aviso('Pallets descidos recalculados em ' + n + ' dia(s): pallet incompleto agora conta só a fração.'); desenhar(); } }).catch(e => console.warn('Recalcular descidos:', e));
  if (typeof segMenu === 'function') segMenu();
  rota(); document.documentElement.classList.remove('ab'); if (typeof segFocoVolta === 'function') segFocoVolta(); carregarBibliotecas();
  const perg = () => { if (S.turnoPerg && typeof perguntarTurno === 'function') quandoLivre(perguntarTurno); };
  if (typeof bkVigia === 'function') bkVigia().then(perg, perg); else perg(); })
  .catch(e => { document.documentElement.classList.remove('ab'); console.error(e); aviso('Não consegui abrir os dados do navegador: ' + e.message, 'bad'); });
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
