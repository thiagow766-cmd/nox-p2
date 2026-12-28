/* NOX P2 — pallets do dia em 3D (Three.js): por produto ou o dia inteiro.
   Cada pallet é um PBR (1,20 × 1,00 m) com as caixas na amarração calculada em amarracao.js:
   camadas ímpares no desenho A e pares no desenho B (blocos trocados de lado = carga amarrada). */
'use strict';
let modo3d = 'prod', sel3d = null, cena3d = null;
const CORES3D = ['#F2A93B', '#E8ECF5', '#7FB2FF', '#4FD1A1', '#FF9F7A', '#C9A2FF', '#FFD36E', '#8FE3F0'];
function paraPallet() { return itensCaixa().filter(i => (i.tipo === 'unidade' || i.tipo === 'peso') && i.calc.P != null && i.calc.cx > 0); }
TELAS.pallets = function () {
  const L = paraPallet(); if (!sel3d || !L.find(i => i.cod === sel3d)) sel3d = L[0] ? L[0].cod : null;
  $('plist').innerHTML = L.length ? L.map((i, k) => { const a = amarracao(i.lay); return '<button data-p="' + esc(i.cod) + '" class="' + (i.cod === sel3d && modo3d === 'prod' ? 'on' : '') + '"><span class="sw" style="background:' + CORES3D[k % CORES3D.length] + '"></span><span><b>' + esc(i.prod) + '</b><br><small class="hint">' + nf(i.calc.cx) + ' cx · ' + esc(palTxt(i.calc)) + ' · ' + (a.amarrada ? 'amarrada' : 'colunar') + '</small></span></button>'; }).join('') : '<div class="empty">Nenhum produto com amarração e caixas. Complete a Triagem primeiro.</div>';
  palGeral();
  { const FO = foraHtml(ficouDeFora('p3d'), 'dos pallets'); if (FO) $('plist').innerHTML += '<div class="fora-box" role="status">' + FO + '</div>'; }   // F-130, F-148: o que não entrou na conta e por quê
  document.querySelectorAll('#modo3d button').forEach(b => b.classList.toggle('on', b.dataset.m === modo3d));
  let leg = $('amarrLeg'); if (!leg) { leg = document.createElement('div'); leg.id = 'amarrLeg'; leg.className = 'amarr'; $('stage').appendChild(leg); }
  if (!window.THREE) { $('cap1').textContent = semLib('o 3D'); return; }
  if (!cena3d) { cena3d = criarCena(); window.cena3d = cena3d; }
  const grupos = modo3d === 'prod' ? L.filter(i => i.cod === sel3d) : L;
  $('stage').classList.toggle('comLeg', modo3d === 'prod' && !!grupos[0]);   // antes de desenhar, para a largura já ser a certa
  cena3d.montar(grupos.map(i => ({ i, cor: CORES3D[L.indexOf(i) % CORES3D.length] })), modo3d === 'prod');
  if (modo3d === 'prod' && grupos[0]) {
    const g = grupos[0], a = amarracao(g.lay), cor = CORES3D[L.indexOf(g) % CORES3D.length];
    $('cap1').innerHTML = '<b>' + esc(g.prod) + '</b> · ' + nf(g.calc.cx) + ' cx';
    $('cap2').textContent = palTxt(g.calc) + ' · ' + Math.floor(g.lay) + ' cx por camada × ' + Math.floor(g.alt) + ' camadas' + (g.calc.n > 1 ? ' · na tela: 1 pallet cheio ' + (g.calc.n === 2 ? '(o outro é igual)' : '(os outros ' + (g.calc.n - 1) + ' são iguais)') + (g.calc.rest ? ' + o incompleto' : '') : '');
    leg.hidden = false;
    leg.innerHTML = '<b>' + a.nome + '</b><span class="hint">' + esc(a.desc) + '</span>' +
      '<div class="amarr-c"><figure>' + amarrSvg(a.A, 120, cor) + '<figcaption>Camadas 1, 3, 5…</figcaption></figure>' +
      (a.amarrada ? '<figure>' + amarrSvg(a.B, 120, cor) + '<figcaption>Camadas 2, 4, 6…</figcaption></figure>' : '') + '</div>' +
      '<span class="hint">Vista de cima · frente do pallet embaixo · PBR 1,20 × 1,00 m · caixa ≈ ' + a.caixa.map(v => Math.round(v * 100)).join(' × ') + ' cm (estimada)</span>';
  } else {
    leg.hidden = true;
    const np = L.reduce((t, i) => t + i.calc.n + (i.calc.rest ? 1 : 0), 0); $('cap1').innerHTML = '<b>Dia inteiro</b> · ' + L.length + ' produtos'; $('cap2').textContent = np + ' pallets · ' + nf(L.reduce((t, i) => t + i.calc.cx, 0)) + ' caixas';
  }
};
/* Visão geral por loja e caminhão (pedido do dono, 25/12): o maior caminhão da empresa leva 15 paletes; vale para todos (editável). */
const CAM_CAP = 15;
const camCap = () => (M && M.caminhao && M.caminhao.max > 0) ? M.caminhao.max : CAM_CAP;
function palGeral() {
  let box = $('palGeral'); if (!box) { box = document.createElement('div'); box.id = 'palGeral'; $('v-pallets').appendChild(box); }
  const lojas = ordL(Object.fromEntries(itens().flatMap(i => Object.keys(i.lojas)).map(l => [l, 1]))); if (!lojas.length) { box.innerHTML = ''; return; }
  const cap = camCap(); let tot = 0, inc = false;
  const L = lojas.map(l => { estimativaPaletes(l); const e = estimativaPaletes.ult; tot += e.total; inc = inc || e.incompleto; return { l, n: e.total, inc: e.incompleto }; });
  const cam = n => Math.ceil(n / cap), grande = L.filter(x => x.n > cap);
  box.innerHTML = '<div class="card" style="margin-top:16px"><div class="hd"><h3>Visão geral: paletes por loja e carregamento</h3><span class="sub">estimativa pela amarração, não é a contagem · palete PBR 1,20 × 1,00 m</span></div><div class="bd"><div class="bar" style="margin:0"><label class="f">Paletes que cabem no caminhão<input class="in" id="camCap" inputmode="numeric" value="' + cap + '" style="width:90px"></label><span>Total: <b>' + (inc ? 'pelo menos ' : 'cerca de ') + tot + ' paletes</b> · ' + cam(tot) + ' caminhão(ões)</span></div>' +
    (grande.length ? '<p class="msg bad">Risco no carregamento: ' + grande.map(x => 'a loja ' + esc(x.l) + ' tem ' + x.n + ' paletes e não cabe em um caminhão só').join('; ') + '.</p>' : '') + (inc ? '<p class="hint">“Pelo menos” = falta amarração, caixas, transferência ou frigorífico em alguma loja; os nomes estão no rodapé da Folha da balança.</p>' : '') + ((S.fora || []).length ? '<p class="msg bad">Há ' + S.fora.length + ' item(ns) <b>fora da pré</b> que não entram nesta estimativa: ' + S.fora.map(x => 'loja ' + esc(x.loja) + ' — ' + esc(x.prod) + ' (' + esc(x.cx || x.un || '?') + (x.cx ? ' cx' : ' un') + ')').join('; ') + '.</p>' : '') + '</div>' +
    '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Loja</th><th class="n">Paletes</th><th class="n">Ocupa do caminhão</th></tr></thead><tbody>' + L.map(x => '<tr><td>' + esc(x.l) + '</td><td class="n">' + (x.inc ? '≥ ' : '') + x.n + '</td><td class="n">' + nf(x.n / cap * 100, 0) + '%</td></tr>').join('') + '</tbody></table></div></div>';
}
$('v-pallets').addEventListener('change', e => { if (e.target.id !== 'camCap') return; const v = numV(e.target.value);
  if (Number.isInteger(v) && v >= 1 && v <= 60) { (M.caminhao = M.caminhao || {}).max = v; mudou(); } else aviso('Paletes que cabem no caminhão: um número inteiro de 1 a 60.', 'bad');
  setTimeout(() => { const ali = document.activeElement && document.activeElement.id === 'camCap'; palGeral(); if (ali && $('camCap')) $('camCap').focus(); }, 0); });   // o Tab sai do campo antes de redesenhar
$('plist').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; sel3d = b.dataset.p; modo3d = 'prod'; desenhar(); });
$('modo3d').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; modo3d = b.dataset.m; desenhar(); });

function criarCena() {
  const T = THREE, cv = $('cv'), st = $('stage'), rd = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); rd.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 0.05, 500); sc.add(new T.HemisphereLight(0xeef2ff, 0x2a2a3a, 0.7)); const sun = new T.DirectionalLight(0xffffff, 0.75); sun.position.set(5, 10, 7); sc.add(sun); const sun2 = new T.DirectionalLight(0xffffff, 0.25); sun2.position.set(-6, 4, -5); sc.add(sun2);
  const chao = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: 0x1D2A52 })); chao.rotation.x = -Math.PI / 2; sc.add(chao);
  let grp = null, th = 0.8, ph = 1.0, R = 4; const alvo = new T.Vector3();
  function cores() { chao.material.color.set(document.documentElement.dataset.theme === 'light' ? 0xC9D1E6 : 0x1D2A52); draw(); }
  function draw() { const W = cv.clientWidth, H = st.clientHeight; if (!W || !H) return; rd.setSize(W, H, false); cam.aspect = W / Math.max(1, H); cam.updateProjectionMatrix();
    const Re = R * Math.max(1, 1.3 / cam.aspect); cam.position.set(alvo.x + Re * Math.sin(ph) * Math.sin(th), alvo.y + Re * Math.cos(ph), alvo.z + Re * Math.sin(ph) * Math.cos(th)); cam.lookAt(alvo); rd.render(sc, cam); }

  // PBR de madeira: 9 blocos, 3 longarinas embaixo, 3 travessas e 7 tábuas em cima (medidas aproximadas).
  const MAD = new T.MeshLambertMaterial({ color: 0xA8763A }), MAD2 = new T.MeshLambertMaterial({ color: 0x8A5A1C });
  function pbr(g, x0, z0) {
    const X = PBR.x, Z = PBR.z, b = (w, h, d, x, y, z, m) => { const s = new T.Mesh(new T.BoxGeometry(w, h, d), m); s.position.set(x0 + x, y, z0 + z); g.add(s); };
    [0.05, Z / 2, Z - 0.05].forEach(z => b(X, 0.02, 0.1, X / 2, 0.01, z, MAD2));                 // longarinas de baixo
    [0.07, X / 2, X - 0.07].forEach(x => [0.05, Z / 2, Z - 0.05].forEach(z => b(0.13, 0.08, 0.1, x, 0.06, z, MAD2))); // blocos
    [0.07, X / 2, X - 0.07].forEach(x => b(0.13, 0.02, Z, x, 0.11, Z / 2, MAD));                  // travessas sobre os blocos
    for (let k = 0; k < 7; k++) b(0.1, 0.022, Z, 0.05 + k * (X - 0.1) / 6, PBR.h - 0.011, Z / 2, MAD); // tábuas de cima (ao longo de z)
  }
  // Um pallet com n caixas na amarração de "lay" por camada e "alt" camadas.
  function pallet(g, x0, z0, lay, alt, n, cor) {
    const a = amarracao(lay), bh = alturaCaixa(alt), c0 = new T.Color(cor), c1 = c0.clone().multiplyScalar(0.82);
    pbr(g, x0, z0);
    const m = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: 0xffffff }), Math.max(1, n)), o = new T.Object3D(), fol = 0.008;
    const linhas = [];
    for (let k = 0; k < n; k++) { const lv = Math.floor(k / a.lay), q = (lv % 2 ? a.B : a.A)[k % a.lay];
      o.position.set(x0 + q.x, PBR.h + bh * (lv + 0.5), z0 + q.z); o.scale.set(q.w - fol, bh - fol, q.d - fol); o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, lv % 2 ? c1 : c0);
      linhas.push([x0 + q.x, PBR.h + bh * (lv + 0.5), z0 + q.z, q.w - fol, bh - fol, q.d - fol]); }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.count = n; g.add(m);
    // contorno de cada caixa: mostra as emendas (a amarração aparece de lado)
    if (n <= 400) { const pos = []; const e = [[-1, -1, -1, 1, -1, -1], [-1, 1, -1, 1, 1, -1], [-1, -1, 1, 1, -1, 1], [-1, 1, 1, 1, 1, 1], [-1, -1, -1, -1, 1, -1], [1, -1, -1, 1, 1, -1], [-1, -1, 1, -1, 1, 1], [1, -1, 1, 1, 1, 1], [-1, -1, -1, -1, -1, 1], [1, -1, -1, 1, -1, 1], [-1, 1, -1, -1, 1, 1], [1, 1, -1, 1, 1, 1]];
      linhas.forEach(([x, y, z, w, h, d]) => e.forEach(s => pos.push(x + s[0] * w / 2, y + s[1] * h / 2, z + s[2] * d / 2, x + s[3] * w / 2, y + s[4] * h / 2, z + s[5] * d / 2)));
      const gl = new T.BufferGeometry(); gl.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.add(new T.LineSegments(gl, new T.LineBasicMaterial({ color: 0x1b1f2a, transparent: true, opacity: 0.55 }))); }
    return { w: PBR.x, d: PBR.z, h: PBR.h + Math.ceil(n / a.lay) * bh };
  }
  function montar(L, resumo) {
    if (grp) { sc.remove(grp); grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== MAD && o.material !== MAD2) o.material.dispose(); }); }
    grp = new T.Group(); sc.add(grp);
    const gap = 0.3; let z = 0, maxH = 1;
    L.forEach(g => { const c = g.i.calc, lay = Math.max(1, Math.floor(g.i.lay)), alt = Math.max(1, Math.floor(g.i.alt)), lst = []; for (let k = 0; k < (resumo ? Math.min(1, c.n) : c.n); k++) lst.push(c.P); if (c.rest) lst.push(c.rest);
      let x = 0; lst.slice(0, 60).forEach((n, k) => { if (k && k % 10 === 0) { x = 0; z += PBR.z + gap; } const r = pallet(grp, x, z, lay, alt, n, g.cor); x += r.w + gap; maxH = Math.max(maxH, r.h); });
      z += PBR.z + gap * 2.5; });
    const bx = new T.Box3().setFromObject(grp), ct = bx.getCenter(new T.Vector3()), sz = bx.getSize(new T.Vector3()); grp.position.set(-ct.x, 0, -ct.z);
    alvo.set(0, maxH * 0.45, 0); R = Math.max(2.6, Math.hypot(sz.x, maxH, sz.z) * 1.35); th = 0.75; ph = 1.05; R0 = R; draw();
  }
  let drag = null;
  const dedos = new Map(), abre = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); }; let pinca = 0;   // dois dedos aproximam ou afastam
  st.addEventListener('pointerdown', e => { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinca = dedos.size === 2 ? abre() : 0; drag = { x: e.clientX, y: e.clientY }; st.setPointerCapture(e.pointerId); });
  st.addEventListener('pointermove', e => { if (!drag) return; if (dedos.has(e.pointerId)) dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dedos.size === 2) { const d = abre(); if (pinca && d) { R = Math.min(Math.max(120, R0 * 3), Math.max(1.2, R * pinca / d)); draw(); } pinca = d; return; }
    th -= (e.clientX - drag.x) * 0.008; ph = Math.min(1.45, Math.max(0.05, ph - (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY }; draw(); });
  ['pointerup', 'pointercancel'].forEach(n => st.addEventListener(n, e => { dedos.delete(e.pointerId); pinca = 0; const r = [...dedos.values()][0]; drag = r ? { x: r.x, y: r.y } : null; }));
  st.addEventListener('wheel', e => { e.preventDefault(); R = Math.min(Math.max(120, R0 * 3), Math.max(1.2, R * (e.deltaY > 0 ? 1.1 : 0.9))); draw(); }, { passive: false });
  // F-132 (24/12): o mesmo pelo teclado, com o cursor no desenho — setas giram, + e − aproximam/afastam, 0 volta ao começo
  let R0 = 4; st.tabIndex = 0; st.setAttribute('role', 'application'); st.setAttribute('aria-label', 'Desenho 3D dos pallets. Setas giram, mais e menos aproximam e afastam, zero volta ao começo.'); st.title = 'Teclado: setas giram · + e − aproximam e afastam · 0 volta';
  const dica = document.createElement('span'); dica.className = 'dica3d'; dica.textContent = 'setas giram · + − aproximam · 0 volta'; st.appendChild(dica);
  st.addEventListener('keydown', e => {
    if (e.target !== st || e.ctrlKey || e.altKey || e.metaKey) return; const k = e.key;
    if (k === 'ArrowLeft') th -= 0.15; else if (k === 'ArrowRight') th += 0.15; else if (k === 'ArrowUp') ph = Math.max(0.05, ph - 0.1); else if (k === 'ArrowDown') ph = Math.min(1.45, ph + 0.1);
    else if (k === '+' || k === '=') R = Math.max(1.2, R * 0.85); else if (k === '-') R = Math.min(Math.max(120, R0 * 3), R / 0.85); else if (k === '0') { R = R0; th = 0.75; ph = 1.05; } else return;
    e.preventDefault(); draw();
  });
  const ro3d = new ResizeObserver(draw); ro3d.observe(st);
  const c = { montar, cores }; cores(); return c;
}
