/* NOX P2 — pallets do dia em 3D (Three.js): por produto ou o dia inteiro. */
'use strict';
let modo3d = 'prod', sel3d = null, cena3d = null;
const CORES3D = ['#F2A93B', '#E8ECF5', '#7FB2FF', '#4FD1A1', '#FF9F7A', '#C9A2FF', '#FFD36E', '#8FE3F0'];
function paraPallet() { return itens().filter(i => (i.tipo === 'unidade' || i.tipo === 'peso') && i.calc.P != null && i.calc.cx > 0); }
TELAS.pallets = function () {
  const L = paraPallet(); if (!sel3d || !L.find(i => i.cod === sel3d)) sel3d = L[0] ? L[0].cod : null;
  $('plist').innerHTML = L.length ? L.map((i, k) => '<button data-p="' + esc(i.cod) + '" class="' + (i.cod === sel3d && modo3d === 'prod' ? 'on' : '') + '"><span class="sw" style="background:' + CORES3D[k % CORES3D.length] + '"></span><span><b>' + esc(i.prod) + '</b><br><small class="hint">' + nf(i.calc.cx) + ' cx · ' + esc(palTxt(i.calc)) + '</small></span></button>').join('') : '<div class="empty">Nenhum produto com amarração e caixas. Complete a Triagem primeiro.</div>';
  document.querySelectorAll('#modo3d button').forEach(b => b.classList.toggle('on', b.dataset.m === modo3d));
  if (!window.THREE) { $('cap1').textContent = 'Não consegui carregar o 3D.'; return; }
  if (!cena3d) { cena3d = criarCena(); window.cena3d = cena3d; }
  const grupos = modo3d === 'prod' ? L.filter(i => i.cod === sel3d) : L;
  cena3d.montar(grupos.map(i => ({ i, cor: CORES3D[L.indexOf(i) % CORES3D.length] })));
  if (modo3d === 'prod' && grupos[0]) { const g = grupos[0]; $('cap1').innerHTML = '<b>' + esc(g.prod) + '</b> · ' + nf(g.calc.cx) + ' cx'; $('cap2').textContent = palTxt(g.calc) + ' · ' + g.lay + ' cx por camada × ' + g.alt + ' camadas'; }
  else { const np = L.reduce((t, i) => t + i.calc.n + (i.calc.rest ? 1 : 0), 0); $('cap1').innerHTML = '<b>Dia inteiro</b> · ' + L.length + ' produtos'; $('cap2').textContent = np + ' pallets · ' + nf(L.reduce((t, i) => t + i.calc.cx, 0)) + ' caixas'; }
};
$('plist').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; sel3d = b.dataset.p; modo3d = 'prod'; desenhar(); });
$('modo3d').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; modo3d = b.dataset.m; desenhar(); });
function criarCena() {
  const T = THREE, cv = $('cv'), st = $('stage'), rd = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); rd.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, 0.1, 500); sc.add(new T.HemisphereLight(0xdfe6ff, 0x1a1a2e, 0.75)); const sun = new T.DirectionalLight(0xffffff, 0.85); sun.position.set(6, 12, 8); sc.add(sun);
  const chao = new T.Mesh(new T.PlaneGeometry(400, 400), new T.MeshLambertMaterial({ color: 0x1D2A52 })); chao.rotation.x = -Math.PI / 2; sc.add(chao);
  let grp = null, th = 0.8, ph = 1.0, R = 10; const alvo = new T.Vector3();
  function cores() { chao.material.color.set(document.documentElement.dataset.theme === 'light' ? 0xC9D1E6 : 0x1D2A52); draw(); }
  function draw() { const W = st.clientWidth, H = st.clientHeight; if (!W || !H) return; rd.setSize(W, H, false); cam.aspect = W / Math.max(1, H); cam.updateProjectionMatrix();
    const Re = R * Math.max(1, 1.3 / cam.aspect); cam.position.set(alvo.x + Re * Math.sin(ph) * Math.sin(th), alvo.y + Re * Math.cos(ph), alvo.z + Re * Math.sin(ph) * Math.cos(th)); cam.lookAt(alvo); rd.render(sc, cam); }
  function pallet(g, x, z, lay, alt, n, cor) {
    const bw = 0.4, bd = 0.3, bh = 0.25, cols = Math.max(1, Math.ceil(Math.sqrt(lay * bd / bw))), rows = Math.ceil(lay / cols), fw = cols * bw, fd = rows * bd;
    const base = new T.Mesh(new T.BoxGeometry(fw + 0.08, 0.14, fd + 0.08), new T.MeshLambertMaterial({ color: 0x8a5a1c })); base.position.set(x, 0.07, z); g.add(base);
    const m = new T.InstancedMesh(new T.BoxGeometry(bw * 0.94, bh * 0.92, bd * 0.94), new T.MeshLambertMaterial({ color: cor }), n), o = new T.Object3D();
    for (let k = 0; k < n; k++) { const lv = Math.floor(k / lay), p = k % lay, cc = p % cols, rr = Math.floor(p / cols); o.position.set(x - fw / 2 + bw / 2 + cc * bw, 0.14 + bh / 2 + lv * bh, z - fd / 2 + bd / 2 + rr * bd); o.updateMatrix(); m.setMatrixAt(k, o.matrix); }
    g.add(m); return { w: fw + 0.08, d: fd + 0.08, h: 0.14 + alt * bh };
  }
  function montar(L) {
    if (grp) { sc.remove(grp); grp.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
    grp = new T.Group(); sc.add(grp);
    let z = 0, maxX = 0, maxH = 1;
    L.forEach(g => { const c = g.i.calc, lay = Math.floor(g.i.lay), alt = Math.floor(g.i.alt), lst = []; for (let k = 0; k < c.n; k++) lst.push(c.P); if (c.rest) lst.push(c.rest);
      let x = 0, dep = 0; lst.slice(0, 60).forEach((n, k) => { if (k && k % 10 === 0) { maxX = Math.max(maxX, x); x = 0; z += dep + 0.35; dep = 0; } const r = pallet(grp, x, z, lay, alt, n, g.cor); x += r.w + 0.35; dep = Math.max(dep, r.d); maxH = Math.max(maxH, r.h); });
      maxX = Math.max(maxX, x); z += dep + 0.7; });
    const bx = new T.Box3().setFromObject(grp), ct = bx.getCenter(new T.Vector3()), sz = bx.getSize(new T.Vector3()); grp.position.set(-ct.x, 0, -ct.z);
    alvo.set(0, maxH * 0.42, 0); R = Math.max(4, Math.hypot(sz.x, maxH, sz.z) * 1.45); th = 0.75; ph = 1.05; draw();
  }
  let drag = null;
  st.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; st.setPointerCapture(e.pointerId); });
  st.addEventListener('pointermove', e => { if (!drag) return; th -= (e.clientX - drag.x) * 0.008; ph = Math.min(1.45, Math.max(0.2, ph - (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY }; draw(); });
  st.addEventListener('pointerup', () => { drag = null; }); st.addEventListener('pointercancel', () => { drag = null; });
  st.addEventListener('wheel', e => { e.preventDefault(); R = Math.min(120, Math.max(2, R * (e.deltaY > 0 ? 1.1 : 0.9))); draw(); }, { passive: false });
  const ro3d = new ResizeObserver(draw); ro3d.observe(st);
  const c = { montar, cores }; cores(); return c;
}
