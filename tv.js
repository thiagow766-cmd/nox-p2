/* NOX P2 — Modo TV, mapa de calor e barras 3D (pedidos de 06/12, itens 21, 23 e 24).
   - Modo TV: o Painel da expedição em tela cheia, letra grande, trocando sozinho de quadro a cada 20 s (para mostrar à equipe).
     Setas ← → trocam, espaço pausa, Esc sai. Abre também pelo atalho do app instalado (#tv).
   - Mapa de calor: lojas × dias do mês (itens); clicar num quadrado abre aquele dia na Expedição.
   - Barras 3D: kg por loja (three.js, o mesmo dos Pallets 3D); arraste para girar.
   - App instalado: botão "Instalar app" quando o Chrome oferece; atalhos no manifesto. */
'use strict';
/* ---------- mapa de calor lojas × dias ---------- */
function mapaCalor(datas, clicavel, colunas) {
  const ds = datas.slice().sort(), X = {}, lojas = new Set(); let max = 0;
  ds.forEach(d => calcExp(expDia(d)).L.forEach(x => { if (x.itens === '' && !x.kg) return; lojas.add(x.loja); (X[x.loja] = X[x.loja] || {})[d] = x; if (x.itens > max) max = x.itens; }));
  const L = [...lojas].sort((a, b) => Number(a) - Number(b));
  if (!L.length) return '<p class="hint">Sem lançamentos.</p>';
  const tab = L => '<table><thead><tr><th>Loja</th>' + ds.map(d => '<th title="' + esc(dataLonga(d)) + '">' + d.slice(8) + '</th>').join('') + '</tr></thead><tbody>' +
    L.map(l => '<tr><th>' + esc(l) + '</th>' + ds.map(d => { const x = (X[l] || {})[d]; if (!x) return '<td></td>';
      const p = max ? Math.max(0.12, (x.itens || 0) / max) : 0, al = x.alertas.length;
      return '<td' + (clicavel ? ' data-hm="' + d + '" tabindex="-1"' : '') + ' style="background:color-mix(in srgb,var(--acc) ' + Math.round(p * 100) + '%,transparent)' + (al ? ';outline:2px solid var(--bad);outline-offset:-2px' : '') + '" title="Loja ' + esc(l) + ' · ' + esc(br(d)) + ': ' + nf(x.itens || 0, 0) + ' itens · ' + nf(x.kg, 0) + ' kg' + (al ? ' · ' + al + ' alerta(s)' : '') + '">' + (x.itens || '') + '</td>'; }).join('') + '</tr>').join('') +
    '</tbody></table>';
  const meio = Math.ceil(L.length / 2), tabs = colunas === 2 && L.length > 16 ? tab(L.slice(0, meio)) + tab(L.slice(meio)) : tab(L);
  return '<div class="hm' + (colunas === 2 ? ' duas' : '') + '">' + tabs + '</div><p class="hint" style="margin:6px 0 0">Mais escuro = mais itens. Borda vermelha = loja com alerta naquele dia.' + (clicavel ? ' Clique para abrir o dia.' : '') + '</p>';
}
// F-157 (24/12): uma parada de Tab no mapa; setas andam entre os quadrados com lançamento, Enter abre o dia
function hmParada() { document.querySelectorAll('.hm').forEach(h => { if (!h.querySelector('td[data-hm][tabindex="0"]')) { const c = h.querySelector('td[data-hm]'); if (c) c.tabIndex = 0; } }); }
document.addEventListener('keydown', e => {
  const c = e.target; if (!c.matches || !c.matches('.hm td[data-hm]') || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); return; }
  const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (!mv) return; e.preventDefault();
  const T = [...c.closest('table').querySelectorAll('td[data-hm]')], col = x => x.cellIndex, lin = x => x.parentNode.sectionRowIndex; let n = null;
  if (mv[1]) n = T[T.indexOf(c) + mv[1]] || null;   // F-178: em ordem de leitura, nenhum quadrado fica de fora
  else { const L = T.filter(x => mv[0] > 0 ? lin(x) > lin(c) : lin(x) < lin(c)).sort((a, b) => Math.abs(lin(a) - lin(c)) - Math.abs(lin(b) - lin(c)) || Math.abs(col(a) - col(c)) - Math.abs(col(b) - col(c))); n = L[0] || null; }
  if (n) { c.tabIndex = -1; n.tabIndex = 0; n.focus(); }
});
/* ---------- barras 3D (kg por loja) ---------- */
const _b3d = new Map();
function barras3D(el, rot, val, opts) {
  pararBarras3D(el); if (!window.THREE || !el) return;
  const W = el.clientWidth || 600, H = el.clientHeight || 320, cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 500);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(W, H); el.innerHTML = ''; el.appendChild(r.domElement);
  cena.add(new THREE.AmbientLight(0xffffff, 0.65)); const luz = new THREE.DirectionalLight(0xffffff, 0.8); luz.position.set(8, 14, 10); cena.add(luz);
  const n = rot.length, max = Math.max(1, ...val), esp = 1.6, grupo = new THREE.Group(), cor = (opts && opts.cor) || 0xE0A030, fundo = (opts && opts.texto) || '#E6E9EE';
  const base = new THREE.Mesh(new THREE.BoxGeometry(n * esp + 1, 0.15, 2.4), new THREE.MeshLambertMaterial({ color: 0x1B2B4D })); base.position.y = -0.08; grupo.add(base);
  const rotulo = (txt, y, x, tam) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.font = '700 ' + (tam || 44) + 'px Inter, Arial, sans-serif'; const w = Math.min(248, g.measureText(txt).width + 30);
    g.fillStyle = 'rgba(15,27,51,.82)'; g.beginPath(); if (g.roundRect) g.roundRect(128 - w / 2, 18, w, 60, 14); else g.rect(128 - w / 2, 18, w, 60); g.fill();
    g.fillStyle = '#F5F6F8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 50);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false })); s.scale.set(1.9, 0.72, 1); s.position.set(x, y, 0); grupo.add(s); };
  rot.forEach((t, i) => { const h = Math.max(0.05, val[i] / max * 6), x = (i - (n - 1) / 2) * esp;
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, h, 1), new THREE.MeshLambertMaterial({ color: new THREE.Color(cor).lerp(new THREE.Color(0x5B8FD6), 1 - val[i] / max) })); m.position.set(x, h / 2, 0); m.userData.h = h; m.scale.y = 0.01; grupo.add(m);
    rotulo(t, -0.75, x, 40); rotulo((opts && opts.fmt ? opts.fmt(val[i]) : nf(val[i], 0)), h + 0.55, x, 36); });
  cena.add(grupo); const dist = Math.max(14, n * esp * 0.95); cam.position.set(0, 7.5, dist); cam.lookAt(0, 3, 0);
  let ang = -0.35, arr = null, t0 = performance.now(), raf = 0, vivo = true;
  const passo = () => { if (!vivo) return; if (!el.isConnected) { vivo = false; r.dispose(); _b3d.delete(el); return; } if (el.offsetParent === null) { raf = requestAnimationFrame(passo); return; } const t = (performance.now() - t0) / 900; grupo.children.forEach(m => { if (m.userData.h) m.scale.y = Math.min(1, t); });
    if (arr === null && (!opts || opts.gira !== false)) ang += 0.0025; grupo.rotation.y = Math.sin(ang) * 0.55; r.render(cena, cam); raf = requestAnimationFrame(passo); };
  const cv = r.domElement; cv.style.cursor = 'grab';
  cv.addEventListener('pointerdown', e => { arr = e.clientX; cv.style.cursor = 'grabbing'; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (arr === null) return; ang += (e.clientX - arr) / 260; arr = e.clientX; });
  cv.addEventListener('pointerup', () => { arr = null; cv.style.cursor = 'grab'; });
  passo(); _b3d.set(el, () => { vivo = false; cancelAnimationFrame(raf); r.dispose(); });
}
function pararBarras3D(el) { if (el && _b3d.has(el)) { _b3d.get(el)(); _b3d.delete(el); } }
/* ---------- Modo TV ---------- */
const TV = { on: false, i: 0, pausa: false, timer: null, relogio: null, seg: 20 };
function tvQuadros() {
  const ds = datasExp(); if (!ds.length) return [];
  const ult = ds[ds.length - 1], mes = ult.slice(0, 7), dm = ds.filter(d => d.slice(0, 7) === mes), Xd = calcExp(expDia(ult)), A = agregarExp(dm);
  const rk = A.C.filter(c => c.itens).sort((a, b) => b.itens - a.itens).slice(0, 8), rc = A.C.filter(c => c.totConf).sort((a, b) => b.totConf - a.totConf).slice(0, 8);
  const lj = A.porLoja.slice().sort((a, b) => b.kg - a.kg).slice(0, 10), Ld = Xd.L.filter(x => x.kg > 0).sort((a, b) => Number(a.loja) - Number(b.loja));
  const big = (rot, v, sub) => '<div class="tvk"><span>' + rot + '</span><b>' + v + '</b>' + (sub ? '<i>' + sub + '</i>' : '') + '</div>';
  const barras = (L, campo, fmt, cor) => '<div class="tvb">' + L.map((c, k) => '<div class="tvr"><span class="p">' + (k + 1) + 'º</span><span class="n">' + esc(c.nome || ('Loja ' + c.loja)) + '</span><div class="t"><i style="width:' + (L[0][campo] ? c[campo] / L[0][campo] * 100 : 0) + '%;background:' + (cor || 'var(--acc)') + '"></i></div><span class="v">' + fmt(c[campo]) + '</span></div>').join('') + '</div>';
  const Q = [
    { t: 'Turno de ' + dataLonga(ult), h: '<div class="tvks">' + big('Itens expedidos', nf(Xd.T.itens, 0)) + big('Peso', nf(Xd.T.kg / 1000, 1) + ' t', nf(Xd.T.kg, 0) + ' kg') + big('Lojas separadas', Xd.T.lojas) + big('Lojas conferidas', Xd.T.conf, 'conferência total') + big('Pendências', Xd.T.pend || '0', Xd.T.pend ? 'ver na Expedição' : 'nenhuma') + '</div>' },
    rk.length ? { t: 'Ranking de separação — ' + nomeMes(mes), h: barras(rk, 'itens', v => nf(v, 0) + ' itens') } : null,
    rc.length ? { t: 'Conferências — ' + nomeMes(mes), h: barras(rc, 'totConf', v => nf(v, 0), 'var(--ok)') } : null,
    (() => { if (typeof segVePontos === 'function' && !segVePontos()) return null; const rf = rankingFuncoes(A.C).slice(0, 8); return rf.length ? { t: 'Quem mais fez — ' + nomeMes(mes) + ' (itens, conferências e funções)', h: barras(rf.map(c => Object.assign({}, c, { nome: c.nome + '  ·  ' + c.nFunc + '/7 funções' })), 'pontos', v => nf(v, 0) + ' pts', 'var(--amb)') } : null; })(),
    (() => { if (typeof pontosPeriodo !== 'function' || (typeof segVePontos === 'function' && !segVePontos())) return null; const RP = pontosPeriodo(dm).L.map(p => Object.assign({}, p, { pt: Math.round((p.sepPal + p.puxPal) * 10) / 10 })).filter(p => p.pt > 0).sort((a, b) => b.pt - a.pt).slice(0, 8); return RP.length ? { t: 'Pallets — separados e descidos — ' + nomeMes(mes), h: barras(RP, 'pt', v => nf(v, 1) + ' pallets', 'var(--acc)') } : null; })(),
    lj.length ? { t: 'Lojas que mais recebem — ' + nomeMes(mes), h: barras(lj, 'kg', v => v >= 1000 ? nf(v / 1000, 1) + ' t' : nf(v, 0) + ' kg', 'var(--amb)') } : null,
    Ld.length ? { t: 'Kg por loja em 3D — turno de ' + br(ult), h: '<div class="tv3d" id="tv3d"></div>', depois: () => barras3D($('tv3d'), Ld.map(x => x.loja), Ld.map(x => x.kg), { fmt: v => v >= 1000 ? nf(v / 1000, 1) + 't' : nf(v, 0) }) } : null,
    { t: 'Mapa de calor — ' + nomeMes(mes), h: mapaCalor(dm, false, 2) },
    dm.length > 1 ? { t: 'Evolução diária — ' + nomeMes(mes), h: '<div class="tvg">' + graficoBarras(A.porDia.map(x => x.d.slice(8)), A.porDia.map(x => x.itens), A.porDia.map(x => x.kg / 1000), 'itens', 't') + '</div>' } : null
  ];
  return Q.filter(Boolean);
}
function tvDesenhar() {
  const el = $('tvTela'); if (!el || !TV.on) return; const Q = tvQuadros();
  if (!Q.length) { el.querySelector('.tvc').innerHTML = '<p class="tvvz">Ainda não há dias lançados na Expedição.</p>'; return; }
  TV.i = (TV.i + Q.length) % Q.length; const q = Q[TV.i];
  pararBarras3D($('tv3d'));
  el.querySelector('.tvt').textContent = q.t;
  const cx = el.querySelector('.tvc'); if (q.depois) cx.innerHTML = q.h; else { cx.innerHTML = '<div class="tvcaber">' + q.h + '</div>'; tvCaber(); }
  el.querySelector('.tvp').innerHTML = Q.map((_, k) => '<i class="' + (k === TV.i ? 'on' : '') + '"></i>').join('');
  const bar = el.querySelector('.tvbar'); bar.style.transition = 'none'; bar.style.width = '0'; if (!TV.pausa) { void bar.offsetWidth; bar.style.transition = 'width ' + TV.seg + 's linear'; bar.style.width = '100%'; }
  if (q.depois) setTimeout(q.depois, 50);
  clearTimeout(TV.timer); if (!TV.pausa) TV.timer = setTimeout(() => { TV.i++; tvDesenhar(); }, TV.seg * 1000);
}
/** item 19 (dono, 25/12): com muitas lojas o quadro passava da tela e as últimas sumiam; agora encolhe até caber. */
function tvCaber() { const cx = document.querySelector('#tvTela .tvc'), d = cx && cx.querySelector('.tvcaber'); if (!d) return; d.style.zoom = 1;
  for (let k = 0; k < 3 && d.getBoundingClientRect().height > cx.clientHeight + 1; k++) d.style.zoom = (Number(d.style.zoom) * cx.clientHeight / d.getBoundingClientRect().height * 0.99).toFixed(3); }
window.addEventListener('resize', () => { if (TV.on) tvCaber(); });
function tvAbrir(telaCheia) {
  let el = $('tvTela'); if (!el) { el = document.createElement('div'); el.id = 'tvTela'; document.body.appendChild(el); }
  el.innerHTML = '<div class="tvh"><div class="tvm">' + svgLogo(true).replace('width="192" height="192"', 'width="44" height="44"') + '<b>NOX<i> P2</i></b></div><div class="tvt"></div><div class="tvr2"><span class="tvclk"></span><button class="bt sm" id="tvPausa">Pausar</button><button class="bt sm" id="tvSair">Sair (Esc)</button></div></div><div class="tvbar"></div><div class="tvc"></div><div class="tvp"></div>';
  el.hidden = false; TV.on = true; TV.pausa = false; TV.i = 0; document.body.classList.add('tvon');
  const clk = () => { const c = el.querySelector('.tvclk'); if (c) c.textContent = new Date().toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  clk(); clearInterval(TV.relogio); TV.relogio = setInterval(clk, 15000);
  if (telaCheia && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  tvDesenhar();
  // F-156 (24/12)
  if (!TV.volta) TV.volta = document.activeElement; document.querySelectorAll('#pular, body > .app, #modal').forEach(x => { if (!x.inert) { x.inert = true; x.dataset.tvInert = '1'; } });
  const b = $('tvPausa'); if (b) b.focus();
}
function tvSair() {
  if (!TV.on) return; TV.on = false; clearTimeout(TV.timer); clearInterval(TV.relogio); pararBarras3D($('tv3d'));
  const el = $('tvTela'); if (el) { el.hidden = true; el.innerHTML = ''; } document.body.classList.remove('tvon');
  document.querySelectorAll('[data-tv-inert]').forEach(x => { x.inert = false; delete x.dataset.tvInert; });
  const v = TV.volta; TV.volta = null; if (v && v.isConnected && v.focus && !document.body.classList.contains('segon') && $('modal').hidden) v.focus();
  if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  if (location.hash === '#tv') history.replaceState(null, '', '#exppainel');
}
// F-175 (24/12): com a TV aberta nenhum atalho do app vale (o Ctrl+Z desfazia o turno sem ninguém ver)
window.addEventListener('keydown', e => { if (!TV.on) return; const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && ['z', 'y', 'k', 's'].indexOf(k) >= 0) { e.preventDefault(); e.stopImmediatePropagation(); } else if (k === 'delete' || k === 'backspace') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
// F-176/F-180 (24/12): trocou de tela (Voltar do navegador) ou apareceu janela por cima: a TV sai
window.addEventListener('hashchange', () => { if (TV.on && location.hash !== '#tv') { tvSair(); expSel = null; desenhar(); } });   // sem célula marcada: um Delete depois não apaga nada
new MutationObserver(() => { if (TV.on && (!$('modal').hidden || document.body.classList.contains('segon'))) { tvSair(); const f = !$('modal').hidden && $('mbox').querySelector('button, input, select, textarea'); if (f && !$('mbox').contains(document.activeElement)) f.focus(); } })
  .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
document.addEventListener('keydown', e => { if (!TV.on) return;
  if (e.key === 'Escape') { tvSair(); e.stopPropagation(); } else if (e.key === 'ArrowRight') { TV.i++; tvDesenhar(); } else if (e.key === 'ArrowLeft') { TV.i--; tvDesenhar(); } else if (e.key === ' ') { e.preventDefault(); TV.pausa = !TV.pausa; const b = $('tvPausa'); if (b) b.textContent = TV.pausa ? 'Continuar' : 'Pausar'; tvDesenhar(); } }, true);
document.addEventListener('click', e => { const t = e.target; if (!t || !t.id) return; if (t.id === 'tvSair') tvSair(); if (t.id === 'tvPausa') { TV.pausa = !TV.pausa; t.textContent = TV.pausa ? 'Continuar' : 'Pausar'; tvDesenhar(); } if (t.id === 'ppTv') tvAbrir(true); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && TV.on && !TV.semTelaCheia) { /* saiu da tela cheia pelo navegador: continua no modo TV dentro da janela */ } });
// atalho do app instalado: …/#tv abre o Painel já no Modo TV
window.addEventListener('hashchange', () => { if (location.hash === '#tv') { location.hash = '#exppainel'; setTimeout(() => tvAbrir(false), 200); } });
window.addEventListener('load', () => { if (window.NOX_PRONTO) window.NOX_PRONTO.then(() => { if (location.hash === '#tv') { history.replaceState(null, '', '#exppainel'); rota(); setTimeout(() => tvAbrir(false), 300); } }); });
/* ---------- instalar como app (Chrome/Edge) ---------- */
let _instalar = null;
const appInstalado = () => window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: window-controls-overlay)').matches);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); _instalar = e; const b = $('instApp'); if (b && !appInstalado()) b.hidden = false; });
window.addEventListener('appinstalled', () => { _instalar = null; const b = $('instApp'); if (b) b.hidden = true; aviso('NOX P2 instalado: abre pelo ícone na área de trabalho ou no menu Iniciar.'); });
/** Atalho da área de trabalho (sem instalar programa): abre o NOX P2 em janela própria no Chrome (ou no Edge).
    separado = perfil próprio do NOX P2 (pasta NOX-P2 no AppData do Windows): sem a conta Google, senhas, histórico
    e favoritos de quem usa o Chrome do PC (pedido do Thiago, 09/12 — PC do trabalho dividido por várias pessoas). */
function atalhoCmd(separado) {
  const url = location.origin + location.pathname.replace(/[^/]*$/, '') + '#painel', perf = separado ? ' --user-data-dir="%P2DIR%" --no-first-run --no-default-browser-check' : '';
  return ['@echo off', 'rem NOX P2 - abre o app em janela propria (nao instala nada; usa o Chrome deste PC)' + (separado ? ' em um perfil separado, sem conta Google' : ''), 'set "U=' + url + '"'].concat(separado ? ['set "P2DIR=%LocalAppData%\\NOX-P2\\navegador"'] : []).concat([
    'for %%P in ("%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" "%LocalAppData%\\Google\\Chrome\\Application\\chrome.exe") do if exist %%P (start "" %%P' + perf + ' --app="%U%" & exit /b)',
    'start "" msedge' + perf + ' --app="%U%"', '']).join('\r\n');
}
// o botão fica sempre na barra (menos quando o NOX P2 já está aberto como app)
function mostrarBotaoApp() { const b = $('instApp'); if (b) { b.hidden = appInstalado(); b.textContent = _instalar ? 'Instalar app' : 'Atalho do app'; } }
window.addEventListener('load', mostrarBotaoApp); window.addEventListener('beforeinstallprompt', () => setTimeout(mostrarBotaoApp, 0));
document.addEventListener('click', async e => { if (!e.target.closest || !e.target.closest('#instApp')) return;
  if (_instalar) { _instalar.prompt(); const r = await _instalar.userChoice.catch(() => null); if (r && r.outcome === 'accepted') e.target.closest('#instApp').hidden = true; _instalar = null; mostrarBotaoApp(); return; }
  janela('NOX P2 na área de trabalho', '<p><b>Jeito 1 — pelo Chrome (recomendado):</b> menu <b>⋮</b> → <b>Transmitir, salvar e compartilhar</b> → <b>Criar atalho…</b> → marque <b>“Abrir como janela”</b> → <b>Criar</b>. Aparece o ícone do NOX P2 na área de trabalho, abrindo numa janela só dele.</p>' +
    '<p class="hint">Se aparecer “Instalar página como app…” no mesmo menu, também serve — é igual.</p>' +
    '<p><b>Jeito 2 — baixar o atalho:</b> baixe o arquivo abaixo e coloque na área de trabalho. Dois cliques abrem o NOX P2 em janela própria no Chrome (ou no Edge, se não houver Chrome).</p>' +
    '<p><b>Jeito 3 — PC dividido por várias pessoas (recomendado no trabalho):</b> o atalho <b>separado</b> abre o NOX P2 num perfil próprio do Chrome, <b>sem a sua conta Google</b>, sem senhas, histórico ou favoritos de ninguém. Quem abrir o NOX P2 não chega no seu Gmail nem no seu Drive.</p>' +
    '<p class="hint"><b>Atenção:</b> o perfil separado começa vazio. Antes de trocar: em <b>Cadastros → Backup e importação</b>, baixe um backup aqui; depois abra pelo atalho separado e restaure o backup lá (com o login ativado, a senha do administrador abre o backup).</p>' +
    '<p class="hint">Nenhum deles instala programa: é o navegador que já está no PC.</p>',
    [['Baixar atalho separado', 'pri', () => { baixarArquivo('NOX P2.cmd', atalhoCmd(true)); return false; }], ['Baixar atalho comum', '', () => { baixarArquivo('NOX P2 (comum).cmd', atalhoCmd(false)); return false; }], ['Fechar', '', null]]); });
