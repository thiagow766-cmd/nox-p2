/* NOX P2 — trava de versão (D-049, pedido do dono em 01/01/2027).
   Saiu versão nova: o app avisa, baixa a versão por trás, espera a pessoa terminar, sai do ar, atualiza e volta. Desde o aviso este PC não troca nada com a nuvem.
   Quem diz qual é a versão no ar é o próprio index.html publicado, e só vale quando o sw.js do site já é da mesma versão: publicação pela metade não tranca ninguém (F-606).
   O app só sai do ar com a versão inteira neste PC. Sem internet, ou com um arquivo que não chega, a pessoa continua trabalhando, e o que ela lança espera aqui (F-604). */
'use strict';
const VERS = { on: /^https?:$/.test(location.protocol) && !window.claude && !window.NOX_NS, cada: 60000, prazo: 60000, limite: 300000,
  nova: '', alvo: '', olhou: -1e9, tentou: -1e9, falhou: false, anda: null,      // nova: versão que está travando agora; alvo: versão mais nova já vista, que continua segurando a nuvem se a internet cair
  pronta: '', baixa: null, falhas: 0, proxima: 0,                                // pronta: 'pc' (inteira na cópia deste PC) ou 'rede'
  saiu: 0, passou: 0, voltou: -1e9, fora: false, lugar: false, disco: 0, t: null, veio: '', perdeu: '', vezes: 0 };
const versMinha = () => nuvemVersao();
/** a é mais nova que b? Compara número por número: 0.29.46 vem depois de 0.29.45.2. */
function versMaior(a, b) { const x = String(a || '').split('.').map(Number), y = String(b || '').split('.').map(Number); if (!a || !b || x.concat(y).some(isNaN)) return false; for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; }
const versDoTexto = t => (String(t).match(/class="foot">\s*v([\d.]+)/) || [])[1] || '';
const versEspera = (p, ms, senao) => Promise.race([p, new Promise(r => setTimeout(() => r(senao), ms))]);
/** Pergunta ao site qual é a versão no ar. Devolve a nova, ou '' se este PC está em dia ou se não deu para saber. `max`: vale a resposta de até tantos ms atrás.
    Pergunta que falhou não vale como resposta: a próxima troca pergunta de novo, para o PC que ficou sem internet não mandar nada antes de conferir (F-605). Se a nuvem trocou e só o site não responde, espera 15 s entre uma pergunta e outra. */
function versOlhar(max) {
  const t = nuvemCrono(); if (!VERS.on || VERS.nova || !navigator.onLine || t - VERS.olhou < (max || 0) || (max && !VERS.falhou && t - VERS.tentou < 15000)) return Promise.resolve(VERS.nova);
  return VERS.anda || (VERS.anda = (async () => { VERS.tentou = t; const c = new AbortController(), fim = setTimeout(() => c.abort(), 8000), pega = async u => { const r = await fetch(u + '?ver', { cache: 'no-cache', signal: c.signal }); return r.ok ? r.text() : ''; };
    try { const v = versDoTexto(await pega('index.html')); if (!v) throw new Error('o site não disse a versão');
      if (!versMaior(v, versMinha())) VERS.alvo = ''; else if ((await pega('sw.js')).indexOf("'noxp2-" + v + "'") >= 0) versAchou(v);
      VERS.olhou = nuvemCrono(); VERS.falhou = false; }
    catch (e) { VERS.falhou = true; }
    clearTimeout(fim); VERS.anda = null; return VERS.nova; })());
}
function versAchou(v, pronta) { if (VERS.nova) return; const t = nuvemCrono(), presa = VERS.vezes >= 2;   // duas recargas e continua na velha: para de recarregar e tenta de novo daqui a meia hora
  Object.assign(VERS, { nova: v, alvo: v, saiu: t, passou: 0, pronta: pronta || '', falhas: presa ? 1 : 0, proxima: presa ? t + 1800000 : 0, vezes: presa ? 0 : VERS.vezes }); versPasso(); }
/** A nuvem pergunta antes de cada troca. Site lento não prende a troca por mais de 4 segundos. */
const versParada = async () => { await versEspera(versOlhar(VERS.cada), 4000); return !!(VERS.nova || VERS.alvo); };

/* ---------- 1. baixa por trás ---------- */
/** Traz a versão nova sem tirar o app do ar. Com o app instalado ela entra inteira na cópia deste PC (sw.js), ou não entra. */
async function versTraz() {
  const S_ = navigator.serviceWorker, g = S_ && S_.getRegistration && await S_.getRegistration();
  if (g && g.active) { const r = await versEspera(g.update().then(() => 1), 30000, 0), w = g.installing || g.waiting; if (!r && !w) return '';
    if (w && !await new Promise(r => { const ve = () => { if (w.state === 'activated') r(true); else if (w.state === 'redundant') r(false); }; w.addEventListener('statechange', ve); ve(); setTimeout(() => r(w.state === 'activated'), 120000); })) return '';
    return (await caches.keys()).some(k => { const v = (k.match(/^noxp2-([\d.]+)-app$/) || [])[1]; return v && !versMaior(VERS.nova, v); }) ? 'pc' : ''; }
  const h = await (await fetch('index.html', { cache: 'reload' })).text(), v = versDoTexto(h), L = [...h.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))"/g)].map(m => m[1]); if (!v || versMaior(VERS.nova, v)) return '';   // sem o app instalado, o navegador juntaria a página nova com arquivos guardados há menos de 10 minutos
  return (await Promise.all(L.map(u => fetch(u, { cache: 'reload' })))).every(r => r.ok) ? 'rede' : '';
}
/** Uma baixada por vez. Devolve se a versão nova já está neste PC. */
function versBaixar() {
  if (VERS.pronta) return Promise.resolve(true);
  return VERS.baixa || (VERS.baixa = (async () => { let ok = ''; try { ok = navigator.onLine ? await versTraz() : ''; } catch (e) { console.warn('Atualizar:', e); }
    VERS.baixa = null; if (!VERS.nova) return false; const t = nuvemCrono();
    if (ok) { VERS.pronta = ok; VERS.falhas = 0; VERS.saiu = Math.max(VERS.saiu, t - Math.max(0, VERS.prazo - 15000)); }   // demorou para chegar: a pessoa ainda tem 15 s, e os 5 minutos contam daqui
    else { VERS.falhas++; VERS.proxima = t + (VERS.falhas < 5 ? 30000 : 120000); }
    return !!ok; })());
}

/* ---------- 2. avisa e espera ---------- */
function versFaixa(txt) {
  let f = $('verFaixa'); if (!txt) { if (f) f.remove(); return; }
  if (!f) { f = document.createElement('div'); f.id = 'verFaixa'; f.innerHTML = '<b role="status">Saiu a versão ' + esc(VERS.nova) + '.</b><span></span><button type="button" class="bt pri">Atualizar agora<i> (F5)</i></button>'; f.querySelector('button').onclick = () => versForaDoAr(true); document.body.appendChild(f); }
  const s = f.querySelector('span'); if (s.textContent !== txt) s.textContent = txt;
}
/** O que a pessoa está fazendo e o app não consegue guardar sozinho. */
function versFazendo() {
  const senha = document.body.classList.contains('segon'), tv = emModoTV(); if (tv) return {};
  if (senha) return { senha, campo: [...document.querySelectorAll('#segTela input')].some(e => e.value !== e.defaultValue) };
  return { lendo: lendoArquivo > 0, jan: !$('modal').hidden, rasc: nuvemRascunhos().some(r => { const e = $(r.id); return e.tagName !== 'SELECT' && e.offsetParent; }), num: !!nuvemDigita() || !!(NUV.meio && chaveFoco(document.activeElement) === NUV.meio.k) };
}
/** De segundo em segundo: conta o prazo e espera a pessoa terminar (no máximo 5 minutos). */
function versPasso() {
  clearTimeout(VERS.t); if (!VERS.nova || VERS.fora) return; VERS.t = setTimeout(versPasso, 1000); const t = nuvemCrono();
  if (VERS.passou && t - VERS.passou > 5000) VERS.voltou = t; VERS.passou = t;   // tela que estava dormindo (celular no bolso): quem volta tem 1 minuto, mesmo com os 5 já passados (F-610)
  const tv = emModoTV(); if (typeof janelaParada !== 'undefined' && janelaParada && !tv) { versFaixa(''); return; }   // janela que parou de gravar: recarregar tomaria a vez da outra
  if (!navigator.onLine && VERS.pronta !== 'pc') { Object.assign(VERS, { nova: '', pronta: '', olhou: -1e9, tentou: -1e9 }); versFaixa(''); return; }   // caiu a internet: trabalha aqui, e confere de novo quando ela voltar
  if (VERS.disco) { if (t - VERS.disco < 15000) return; VERS.disco = t; if (!versGuardou()) { salvarJa(); return; } VERS.disco = 0; versFaixa(''); }   // não conseguia guardar: tenta de 15 em 15 s, e atualiza quando conseguir (F-611)
  if (!VERS.pronta && !VERS.baixa && t >= VERS.proxima) versBaixar();
  const f = versFazendo(), ocupada = f.lendo || f.jan || f.rasc || f.num || f.campo, foi = t - VERS.saiu, falta = Math.ceil((VERS.prazo - foi) / 1000), livre = tv || (!ocupada && (f.senha || t - NUV.tecla > 1500));
  if (!semGravar && VERS.pronta && ((livre && (falta <= 0 || f.senha || tv)) || (foi > VERS.limite && t - NUV.tecla > 3000 && t - VERS.voltou > 60000))) { versForaDoAr(); return; }
  if (!VERS.pronta && f.senha && livre && !VERS.falhas) { versForaDoAr(); return; }   // ninguém entrou ainda: atualiza antes de entrar
  const min = Math.max(1, Math.ceil((VERS.limite - foi) / 60000)), ate = VERS.pronta ? ' Em até ' + min + ' min o app atualiza de qualquer jeito.' : '';
  versFaixa(VERS.falhas ? 'Ela ainda não chegou inteira neste PC. Pode continuar: o que você lança fica guardado aqui e sobe para a nuvem depois de atualizar.'
    : falta > 0 ? 'Termine de digitar: em ' + falta + ' s o app sai do ar, atualiza e volta sozinho.' : !VERS.pronta && !ocupada ? 'Baixando. O app atualiza assim que ela chegar.'
    : f.senha ? 'O app atualiza antes de entrar.' : f.lendo ? 'O app atualiza quando a importação ou a restauração terminar.' : f.jan ? 'Salve e feche a janela para atualizar.' + ate : f.rasc ? 'Salve o que você escreveu para atualizar.' + ate : 'Termine o número para atualizar.' + ate);
}

/* ---------- 3. sai do ar e recarrega ---------- */
function versTela(txt) {
  let d = $('verFora'); if (!d) { d = document.createElement('div'); d.id = 'verFora'; d.tabIndex = -1; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'verTit');
    d.innerHTML = '<b id="verTit">O app está fora do ar para atualizar</b><span role="status"></span>';
    document.querySelectorAll('body > *:not(script)').forEach(x => { if (!x.inert) { x.inert = true; x.dataset.verInert = '1'; } }); document.body.appendChild(d); }
  d.querySelector('span').textContent = txt; d.focus();
}
function versVolta() { const d = $('verFora'); if (d) d.remove(); document.querySelectorAll('[data-ver-inert]').forEach(x => { x.inert = false; delete x.dataset.verInert; }); VERS.fora = false; VERS.passou = 0; versPasso(); }
const versGuardou = () => !S || !M || ARMAZ !== 'idb' || (!!SAIDA.gravado && SAIDA.gravado.S === JSON.stringify(S) && SAIDA.gravado.M === JSON.stringify(M));
/** O que se perde ao sair do ar agora: vai escrito no aviso da volta (F-610). */
function versPerde() { const f = versFazendo(), h = $('modal').querySelector('h2, h3'); return f.lendo ? 'Uma importação ou restauração não tinha terminado. Confira e faça de novo.' : f.jan ? 'A janela “' + ((h && h.textContent.trim()) || 'aberta') + '” estava aberta e não foi salva. Confira e faça de novo.' : f.rasc ? 'Havia um texto escrito na tela e ainda não salvo no botão. Confira e escreva de novo.' : ''; }
/** `pediu`: a pessoa apertou F5 ou o botão. Ninguém fica preso aqui: são no máximo 20 s para baixar e 15 s para guardar. */
async function versForaDoAr(pediu) {
  if (VERS.fora || !VERS.nova) return; if (pediu && lendoArquivo > 0) { aviso('Espere a importação ou a restauração terminar. Depois o app atualiza.', 'bad'); return; }
  VERS.fora = true; VERS.lugar = false; clearTimeout(VERS.t); versFaixa(''); const so = typeof janelaParada !== 'undefined' && janelaParada, foco = document.activeElement, campo = nuvemCampo(), perdeu = so ? '' : versPerde(), guarda = () => { if (so || !S || !M) return; if (!VERS.lugar) { VERS.lugar = true; segGuardaLugar(); } salvarJa(); };   // o lugar do cursor é guardado uma vez só: na segunda o campo já perdeu o foco (F-612)
  guarda();   // o número que está no campo é gravado antes
  const naoDeu = () => { VERS.pronta = ''; VERS.falhas = VERS.falhas || 1; VERS.proxima = Math.max(VERS.proxima, nuvemCrono() + 30000); versVolta(); if (campo) { NUV.meio = campo; nuvemRepoe(campo); } else if (foco && foco.isConnected && foco.focus) foco.focus();
    if (pediu) aviso('A versão ' + VERS.alvo + ' ainda não chegou inteira neste PC. Pode continuar: o app atualiza quando ela chegar.', 'bad'); };
  if (!VERS.pronta) { versTela('Baixando a versão ' + VERS.nova + '. O que você lançou está guardado neste PC. O app volta sozinho.'); if (!await versEspera(versBaixar(), 20000, false)) { naoDeu(); return; } }
  if (VERS.pronta === 'rede' && !await versEspera(fetch('index.html?ver', { cache: 'no-cache' }).then(r => r.ok, () => false), 5000, false)) { naoDeu(); return; }   // sem o app instalado, recarregar depende do site: sem resposta, a pessoa cairia na tela "sem internet" do navegador
  guarda();
  versTela('Guardando o que foi lançado neste PC. O app volta sozinho na versão ' + VERS.nova + '.');
  await versEspera(Promise.all([_gravando, NUV.anda]).catch(() => {}), 10000);
  // não conseguiu guardar (disco cheio): recarregar perderia o que está na tela. Fica no ar, sem nuvem, até a pessoa baixar o backup ou a gravação terminar
  if (!so && !versGuardou()) { salvarJa(); await versEspera(_gravando.catch(() => {}), 5000); if (!versGuardou()) { VERS.disco = nuvemCrono(); versVolta(); versFaixa('Este PC não está conseguindo guardar os dados. Baixe um backup em Cadastros antes de atualizar.'); aviso('Não atualizei: este PC não está conseguindo guardar os dados. Baixe um backup em Cadastros agora.', 'bad'); return; } }
  if (emModoTV()) history.replaceState(null, '', '#tv');   // a TV volta como TV: como janela comum ela tomava a vez da principal
  try { sessionStorage.setItem('noxp2-atualizou', JSON.stringify({ para: VERS.nova, n: VERS.vezes + 1, perdeu })); } catch (e) {} location.reload();
}

/* ---------- 4. volta ---------- */
(function () {
  if (!VERS.on) return; let j = null; try { j = JSON.parse(sessionStorage.getItem('noxp2-atualizou')); sessionStorage.removeItem('noxp2-atualizou'); } catch (e) {}
  if (j && j.para) { VERS.perdeu = j.perdeu || ''; if (versMaior(j.para, versMinha())) VERS.vezes = j.n || 1; else VERS.veio = versMinha(); }
  // A cópia do app neste PC trocou com a página aberta (outra janela atualizou, ou o PC veio de uma versão sem a trava e abriu com arquivos das duas): esta página passa para ela pelo mesmo caminho (F-614)
  const S_ = navigator.serviceWorker; if (S_ && S_.controller) S_.addEventListener('controllerchange', async () => {
    try { const v = (await caches.keys()).map(k => (k.match(/^noxp2-([\d.]+)-app$/) || [])[1]).filter(v => v && !versMaior(versMinha(), v)).sort((a, b) => versMaior(a, b) ? -1 : 1)[0]; if (v && !VERS.nova && !VERS.fora) versAchou(v, 'pc'); }
    catch (e) { console.warn('Atualizar:', e); if (![...document.querySelectorAll('input')].some(x => x.type !== 'checkbox' && x.type !== 'radio' && x.value !== x.defaultValue)) location.reload(); } });   // a página misturada pode estar sem uma função: recarrega, se ninguém digitou nada
  const sempre = () => { versOlhar(); }, zera = () => { VERS.olhou = VERS.tentou = -1e9; };
  window.addEventListener('offline', zera); window.addEventListener('online', () => { zera(); versOlhar(); }); window.addEventListener('focus', () => versOlhar(15000)); document.addEventListener('visibilitychange', () => { if (!document.hidden) versOlhar(15000); });
  // fora do ar nenhuma tecla chega ao app; com a versão nova avisada, F5 já atualiza do jeito certo. Se ela não está chegando, F5 é o de sempre
  window.addEventListener('keydown', e => { const f5 = e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.code === 'KeyR');
    if (VERS.fora) { e.preventDefault(); e.stopImmediatePropagation(); } else if (f5 && VERS.nova && $('verFaixa') && !VERS.falhas) { e.preventDefault(); e.stopImmediatePropagation(); versForaDoAr(true); } }, true);
  setTimeout(sempre, 0); setInterval(sempre, VERS.cada);
  window.addEventListener('load', () => { if (window.NOX_PRONTO && (VERS.veio || VERS.perdeu)) window.NOX_PRONTO.then(() => { if (!SEG.on && VERS.veio) aviso('App atualizado para a versão ' + VERS.veio + '.');
    if (VERS.perdeu) quandoLivre(() => { janela('O app atualizou', '<p>' + esc(VERS.perdeu) + '</p>', [['Entendi', 'pri', null]]); $('modal').dataset.solta = '1'; }); }); });
})();
