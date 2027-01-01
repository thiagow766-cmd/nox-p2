/* NOX P2 — trava de versão (D-049, pedido do dono em 01/01/2027).
   Saiu versão nova: o app avisa, espera a pessoa terminar, sai do ar, atualiza e volta. PC desatualizado não trabalha nem troca nada com a nuvem.
   Quem diz qual é a versão no ar é o próprio index.html publicado. É o mesmo arquivo que o recarregar traz: uma publicação esquecida pela metade não tranca ninguém.
   Sem internet não há como atualizar: o PC continua guardando aqui, e a conferência vem antes da primeira troca quando a internet volta. */
'use strict';
const VERS = { on: /^https?:$/.test(location.protocol) && !window.claude && !window.NOX_NS, cada: 60000, prazo: 60000, limite: 300000, nova: '', olhou: -1e9, tentou: -1e9, anda: null, saiu: 0, fora: false, t: null, veio: '', vezes: 0 };
const versMinha = () => nuvemVersao();
/** a é mais nova que b? Compara número por número: 0.29.46 vem depois de 0.29.45.2. */
function versMaior(a, b) { const x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number); if (!a || !b || x.concat(y).some(isNaN)) return false; for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; }
const versDoTexto = t => (String(t).match(/class="foot">\s*v([\d.]+)/) || [])[1] || '';
/** Pergunta ao site qual é a versão no ar. Devolve a nova, ou '' se este PC está em dia ou se não deu para saber. `max`: vale a resposta de até tantos ms atrás. */
function versOlhar(max) {
  const t = nuvemCrono(); if (!VERS.on || VERS.nova || !navigator.onLine || t - VERS.olhou < (max || 0) || (max && t - VERS.tentou < 15000)) return Promise.resolve(VERS.nova);
  return VERS.anda || (VERS.anda = (async () => { VERS.tentou = t; const c = new AbortController(), fim = setTimeout(() => c.abort(), 8000);
    try { const r = await fetch('index.html?ver', { cache: 'no-cache', signal: c.signal }), v = r.ok ? versDoTexto(await r.text()) : ''; if (v) { VERS.olhou = nuvemCrono(); if (versMaior(v, versMinha()) && !VERS.nova) { VERS.nova = v; VERS.saiu = nuvemCrono(); versPasso(); } } } catch (e) { /* o site não respondeu: segue, e pergunta de novo logo */ }
    clearTimeout(fim); VERS.anda = null; return VERS.nova; })());
}
/** A nuvem pergunta antes de cada troca. Site lento não prende a troca por mais de 4 segundos. */
const versParada = () => Promise.race([versOlhar(VERS.cada), new Promise(r => setTimeout(() => r(VERS.nova), 4000))]);

/* ---------- 1. avisa ---------- */
function versFaixa(txt) {
  let f = $('verFaixa'); if (!txt) { if (f) f.remove(); return; }
  if (!f) { f = document.createElement('div'); f.id = 'verFaixa'; f.innerHTML = '<b role="status">Saiu a versão ' + esc(VERS.nova) + '.</b><span></span><button type="button" class="bt pri">Atualizar agora<i> (F5)</i></button>'; f.querySelector('button').onclick = () => versForaDoAr(); document.body.appendChild(f); }
  const s = f.querySelector('span'); if (s.textContent !== txt) s.textContent = txt;
}
/** De segundo em segundo: conta o prazo e espera a pessoa terminar o número ou fechar a janela (no máximo 5 minutos). */
function versPasso() {
  clearTimeout(VERS.t); if (!VERS.nova || VERS.fora) return; VERS.t = setTimeout(versPasso, 1000);
  if (typeof janelaParada !== 'undefined' && janelaParada && !emModoTV()) { versFaixa(''); return; }   // janela que parou de gravar: recarregar tomaria a vez da outra
  if (!navigator.onLine) { VERS.nova = ''; VERS.olhou = VERS.tentou = -1e9; versFaixa(''); return; }   // caiu a internet: trabalha aqui, e confere de novo quando ela voltar
  const t = nuvemCrono(), foi = t - VERS.saiu, falta = Math.ceil((VERS.prazo - foi) / 1000), senha = document.body.classList.contains('segon'), tv = emModoTV(), jan = !senha && !tv && !$('modal').hidden, dig = !senha && !tv && (nuvemDigita() || (NUV.meio && chaveFoco(document.activeElement) === NUV.meio.k));
  const livre = senha ? !($('segS') || {}).value : tv || (!jan && !dig && t - NUV.tecla > 1500);
  if (!semGravar && ((livre && (falta <= 0 || senha || tv)) || (foi > VERS.limite && t - NUV.tecla > 3000))) { versForaDoAr(); return; }
  const min = Math.max(1, Math.ceil((VERS.limite - foi) / 60000)), ate = ' Em até ' + min + ' min o app atualiza de qualquer jeito.';
  versFaixa(falta > 0 ? 'Termine de digitar: em ' + falta + ' s o app sai do ar, atualiza e volta sozinho.' : senha ? 'O app atualiza antes de entrar.' : jan ? 'Salve e feche a janela para atualizar.' + ate : 'Termine o número para atualizar.' + ate);
}

/* ---------- 2. sai do ar e atualiza ---------- */
function versTela(txt, botao) {
  let d = $('verFora'); if (!d) { d = document.createElement('div'); d.id = 'verFora'; d.tabIndex = -1; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'verTit');
    d.innerHTML = '<b id="verTit">O app está fora do ar para atualizar</b><span role="status"></span><button type="button" class="bt pri" hidden>Tentar agora</button>'; d.querySelector('button').onclick = () => { clearTimeout(VERS.t); versBaixar(); };
    document.querySelectorAll('body > *:not(script)').forEach(x => { if (!x.inert) { x.inert = true; x.dataset.verInert = '1'; } }); document.body.appendChild(d); }
  d.querySelector('span').textContent = txt; const b = d.querySelector('button'); b.hidden = !botao; (botao ? b : d).focus();
}
function versVolta() { const d = $('verFora'); if (d) d.remove(); document.querySelectorAll('[data-ver-inert]').forEach(x => { x.inert = false; delete x.dataset.verInert; }); VERS.fora = false; }
const versGuardou = () => !S || !M || ARMAZ !== 'idb' || (!!SAIDA.gravado && SAIDA.gravado.S === JSON.stringify(S) && SAIDA.gravado.M === JSON.stringify(M));
async function versForaDoAr() {
  if (VERS.fora || !VERS.nova) return; VERS.fora = true; clearTimeout(VERS.t); versFaixa(''); const so = typeof janelaParada !== 'undefined' && janelaParada;
  if (!so && S && M) { if (typeof segGuardaLugar === 'function') segGuardaLugar(); const a = document.activeElement; if (a && a.blur && a !== document.body) a.blur(); salvarJa(); }   // o número que está no campo é gravado antes
  versTela('Guardando o que foi lançado neste PC…');
  await Promise.race([Promise.all([_gravando, NUV.anda]).catch(() => {}), new Promise(r => setTimeout(r, 10000))]);
  // não conseguiu guardar (disco cheio): recarregar perderia o que está na tela. Fica no ar, sem nuvem, até a pessoa baixar o backup
  if (!so && !versGuardou()) { salvarJa(); await Promise.race([_gravando, new Promise(r => setTimeout(r, 5000))]); if (!versGuardou()) { versVolta(); versFaixa('Este PC não está conseguindo guardar os dados. Baixe um backup em Cadastros antes de atualizar.'); aviso('Não atualizei: este PC não está conseguindo guardar os dados. Baixe um backup em Cadastros agora.', 'bad'); return; } }
  await versBaixar();
}
/** Com o app instalado, a versão nova entra inteira na cópia deste PC antes de recarregar: internet ruim no meio não deixa arquivo novo misturado com velho. */
async function versBaixar() {
  versTela('Baixando a versão ' + VERS.nova + '. O que você lançou está guardado neste PC. O app volta sozinho.'); let ok = navigator.onLine;
  try { const g = ok && navigator.serviceWorker && navigator.serviceWorker.getRegistration && await navigator.serviceWorker.getRegistration();
    if (g && g.active) { await Promise.race([g.update(), new Promise((r, x) => setTimeout(() => x(new Error('demorou')), 30000))]); const w = g.installing || g.waiting;
      if (w) ok = await new Promise(r => { const ve = () => { if (w.state === 'activated') r(true); else if (w.state === 'redundant') r(false); }; w.addEventListener('statechange', ve); ve(); setTimeout(() => r(w.state === 'activated'), 120000); }); }
    else if (ok) { const h = await (await fetch('index.html', { cache: 'reload' })).text(), L = [...h.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))"/g)].map(m => m[1]); ok = (await Promise.all(L.map(u => fetch(u, { cache: 'reload' })))).every(r => r.ok); } }   // sem o app instalado o navegador juntaria a página nova com arquivos guardados há menos de 10 minutos
  catch (e) { console.warn('Atualizar:', e); ok = false; }
  if (!navigator.onLine) { versVolta(); VERS.nova = ''; VERS.olhou = VERS.tentou = -1e9; aviso('A internet caiu antes de atualizar. Pode continuar: o que você lança fica guardado neste PC, e o app atualiza quando ela voltar.', 'bad'); return; }
  if (!ok || VERS.vezes >= 2) { VERS.vezes = 0; versTela('A versão ' + VERS.nova + ' ainda não chegou inteira neste PC. O que você lançou está guardado. Tento de novo em 30 segundos.', true); clearTimeout(VERS.t); VERS.t = setTimeout(versBaixar, 30000); return; }
  if (emModoTV()) history.replaceState(null, '', '#tv');   // a TV volta como TV: como janela comum ela tomava a vez da principal
  try { sessionStorage.setItem('noxp2-atualizou', JSON.stringify({ para: VERS.nova, n: VERS.vezes + 1 })); } catch (e) {} location.reload();
}

/* ---------- 3. volta ---------- */
(function () {
  if (!VERS.on) return; let j = null; try { j = JSON.parse(sessionStorage.getItem('noxp2-atualizou')); sessionStorage.removeItem('noxp2-atualizou'); } catch (e) {}
  if (j && j.para) { if (versMaior(j.para, versMinha())) VERS.vezes = j.n || 1; else VERS.veio = versMinha(); }   // recarregou e continua na velha: na terceira vez espera, em vez de recarregar sem parar
  const sempre = () => { versOlhar(); }, zera = () => { VERS.olhou = VERS.tentou = -1e9; };
  window.addEventListener('offline', zera); window.addEventListener('online', () => { zera(); versOlhar(); }); window.addEventListener('focus', () => versOlhar(15000)); document.addEventListener('visibilitychange', () => { if (!document.hidden) versOlhar(15000); });
  // fora do ar nenhuma tecla chega ao app; com a versão nova avisada, F5 já atualiza do jeito certo
  window.addEventListener('keydown', e => { const f5 = e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.code === 'KeyR');
    if (VERS.fora) { const b = $('verFora'), noBotao = b && !b.querySelector('button').hidden && (e.key === 'Enter' || e.key === ' '); if (!noBotao) { e.preventDefault(); e.stopImmediatePropagation(); } } else if (f5 && VERS.nova && $('verFaixa')) { e.preventDefault(); e.stopImmediatePropagation(); versForaDoAr(); } }, true);
  setTimeout(sempre, 0); setInterval(sempre, VERS.cada);
  if (VERS.veio && window.addEventListener) window.addEventListener('load', () => { if (window.NOX_PRONTO) window.NOX_PRONTO.then(() => { if (!SEG.on) aviso('App atualizado para a versão ' + VERS.veio + '.'); }); });
})();
