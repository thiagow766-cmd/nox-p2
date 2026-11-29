/* NOX P2 — amarração do pallet: desenho de cada camada num PBR (1,20 × 1,00 m).
   A planilha só guarda "caixas por camada" e "camadas", não a medida da caixa. Então o app procura um
   arranjo de caixas iguais que ocupe bem o pallet:
   - em blocos: um bloco de caixas "de comprido" e outro de caixas "atravessadas". Nas camadas pares os blocos
     trocam de lado (espelho) e as emendas não ficam alinhadas → a carga fica AMARRADA (trava);
   - em grade: todas as caixas no mesmo sentido; a pilha fica COLUNAR (caixa sobre caixa), porque com essa
     quantidade não dá para cruzar no PBR sem sobrar espaço ou passar da borda.
   Medidas em metros. x = 1,20 (frente do pallet), z = 1,00. */
'use strict';
const PBR = { x: 1.2, z: 1.0, h: 0.15 };
const _amarrCache = {};

/** Caixas de uma camada: [{x, z, w, d}] (centro e tamanho em x/z). */
function _grade(nx, nz, X, Z, ox, oz) {
  const w = X / nx, d = Z / nz, out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push({ x: ox + w * (i + 0.5), z: oz + d * (j + 0.5), w, d });
  return out;
}
/** Candidatos de arranjo para "lay" caixas por camada. */
function _candidatos(lay) {
  const C = [], X = PBR.x, Z = PBR.z, N = 10;
  // Grade simples: nx colunas × nz fileiras.
  for (let nx = 1; nx <= lay; nx++) { if (lay % nx) continue; const nz = lay / nx; if (nz > 14 || nx > 14) continue;
    const w = X / nx, d = Z / nz, L = Math.max(w, d), S = Math.min(w, d);
    C.push({ tipo: 'grade', nx, nz, caixa: [L, S], ocup: 1, A: _grade(nx, nz, X, Z, 0, 0) }); }
  // Dois blocos (split ao longo de x ou de z). Bloco 1: caixa com o lado L no eixo do corte; bloco 2: a mesma caixa girada.
  [['x', X, Z], ['z', Z, X]].forEach(([eixo, A1, B1]) => {
    for (let r1 = 1; r1 <= N; r1++) for (let r2 = 1; r2 <= N; r2++) {
      const s = B1 / r1, L = B1 / r2; // bloco 1: r1 caixas de largura s ao longo de B; bloco 2: r2 caixas de comprimento L ao longo de B
      if (L <= s * 1.05 || L / s > 3.2) continue; // caixa precisa ser retangular de verdade
      for (let c1 = 1; c1 <= N; c1++) { const a1 = c1 * L; if (a1 >= A1) break;
        const c2 = Math.floor((A1 - a1) / s + 1e-9); if (c2 < 1) continue;
        const n = r1 * c1 + r2 * c2; if (n !== lay) continue;
        const usado = a1 + c2 * s, ocup = usado / A1; if (ocup < 0.86) continue;
        const folga = (A1 - usado) / 2;
        // monta no sistema (a ao longo de A1, b ao longo de B1) e converte para x/z
        const bl1 = [], bl2 = [];
        for (let i = 0; i < c1; i++) for (let j = 0; j < r1; j++) bl1.push({ a: folga + L * (i + 0.5), b: s * (j + 0.5), wa: L, wb: s });
        for (let i = 0; i < c2; i++) for (let j = 0; j < r2; j++) bl2.push({ a: folga + a1 + s * (i + 0.5), b: L * (j + 0.5), wa: s, wb: L });
        const conv = q => eixo === 'x' ? { x: q.a, z: q.b, w: q.wa, d: q.wb } : { x: q.b, z: q.a, w: q.wb, d: q.wa };
        C.push({ tipo: 'blocos', eixo, r1, c1, r2, c2, caixa: [L, s], ocup, A: bl1.concat(bl2).map(conv) });
      }
    }
  });
  return C;
}
/** Nota do candidato: amarração vale mais; depois ocupação, caixa com formato comum (≈ 1,5 : 1) e tamanho razoável. */
function _nota(c) {
  const [L, S] = c.caixa, prop = L / S, area = L * S;
  let n = c.ocup * 10;
  n -= Math.abs(Math.log(prop / 1.5)) * 2.2;            // caixas muito compridas ou quadradas demais perdem
  if (L > 0.75 || S < 0.12) n -= 4;                        // fora do tamanho de caixa de câmara fria
  if (c.tipo === 'blocos') n += 3;                         // amarra
  return n - area * 0.5;
}
/** Espelha a camada no eixo do corte (os blocos trocam de lado). */
function _espelho(A, eixo) { return A.map(q => eixo === 'x' ? Object.assign({}, q, { x: PBR.x - q.x }) : Object.assign({}, q, { z: PBR.z - q.z })); }
/** Desenho da amarração para "lay" caixas por camada: { nome, desc, caixa:[L,S], A (camadas ímpares), B (pares), amarrada } */
function amarracao(lay) {
  lay = Math.max(1, Math.floor(lay || 1));
  if (_amarrCache[lay]) return _amarrCache[lay];
  let melhor = null, nm = -1e9;
  _candidatos(lay).forEach(c => { const n = _nota(c); if (n > nm) { nm = n; melhor = c; } });
  if (!melhor) { const nx = Math.ceil(Math.sqrt(lay * PBR.x / PBR.z)), nz = Math.ceil(lay / nx), g = _grade(nx, nz, PBR.x, PBR.z, 0, 0).slice(0, lay); melhor = { tipo: 'grade', nx, nz, caixa: [PBR.x / nx, PBR.z / nz], ocup: lay / (nx * nz), A: g }; }
  let r;
  if (melhor.tipo === 'blocos') {
    const B = _espelho(melhor.A, melhor.eixo);
    r = { nome: 'Amarrada', desc: 'camadas alternadas: os blocos trocam de lado a cada camada, as emendas não ficam alinhadas', caixa: melhor.caixa, A: melhor.A, B, amarrada: true };
  } else {
    r = { nome: 'Colunar', desc: 'caixa sobre caixa (' + melhor.nx + ' × ' + melhor.nz + '); com essa quantidade por camada não dá para cruzar sem sobrar ou passar da borda', caixa: melhor.caixa, A: melhor.A, B: melhor.A, amarrada: false };
  }
  // Ordem de montagem: de trás para a frente, da esquerda para a direita (o incompleto fica com o fundo cheio).
  const ord = A => A.slice().sort((p, q) => (p.z - q.z) || (p.x - q.x));
  r.A = ord(r.A); r.B = ord(r.B); r.lay = lay;
  return (_amarrCache[lay] = r);
}
/** Altura da caixa (m): a planilha não tem; estima para a pilha ficar entre ~1,1 m e 1,6 m. */
function alturaCaixa(alt) { alt = Math.max(1, Math.floor(alt || 1)); return Math.min(0.32, Math.max(0.09, 1.35 / alt)); }
/** Desenho de cima de uma camada (SVG), para conferir a amarração. */
function amarrSvg(A, larg, cor) {
  const k = larg / PBR.x, H = PBR.z * k;
  return '<svg width="' + larg + '" height="' + Math.round(H) + '" viewBox="0 0 ' + larg + ' ' + H + '" aria-hidden="true"><rect x="0" y="0" width="' + larg + '" height="' + H + '" fill="#8a5a1c" opacity=".35"/>' +
    A.map(q => '<rect x="' + ((q.x - q.w / 2) * k + 0.8).toFixed(1) + '" y="' + ((q.z - q.d / 2) * k + 0.8).toFixed(1) + '" width="' + (q.w * k - 1.6).toFixed(1) + '" height="' + (q.d * k - 1.6).toFixed(1) + '" rx="1.5" fill="' + cor + '" stroke="rgba(0,0,0,.45)" stroke-width="1"/>').join('') + '</svg>';
}
if (typeof module !== 'undefined') module.exports = { amarracao, alturaCaixa, PBR };
