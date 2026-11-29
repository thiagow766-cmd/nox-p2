/* NOX P2 — CÓPIA DE TESTE. Só carregado na cópia de teste (artefato), nunca no app real.
   Na primeira abertura traz os cadastros da planilha de Triagem e o mês de novembro (planilhas publicadas junto),
   e gera um turno falso em 30/11. O botão "Gerar outro turno falso" troca o turno por outro sorteado. */
'use strict';
window.NOX_TESTE = true;
const TESTE_FLAG = 'noxp2-teste-v1';

function sorteio(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function eanValido(base12) { let t = 0; for (let i = 0; i < 12; i++) t += Number(base12[i]) * (i % 2 ? 3 : 1); return base12 + ((10 - t % 10) % 10); }

/** Pré-transferências falsas no formato que a importação dos PDFs do Bluesoft produz. */
function turnoFalso(seed) {
  const rnd = sorteio(seed || Date.now()), pega = a => a[Math.floor(rnd() * a.length)], emb = a => a.slice().sort(() => rnd() - 0.5);
  const pal = Object.values(M.pal || {}), uni = pal.filter(p => p.tipo === 'unidade' && Number(p.lay) && Number(p.alt) && Number(p.uncx)), peso = pal.filter(p => p.tipo === 'peso' && Number(p.lay) && Number(p.alt) && Number(p.kgcx));
  const lojas = emb(expM().lojas).slice(0, 18 + Math.floor(rnd() * 8));
  const prods = emb(uni).slice(0, 9 + Math.floor(rnd() * 4)).concat(emb(peso).slice(0, 4 + Math.floor(rnd() * 3)));
  const recs = []; let pre = 1340000 + Math.floor(rnd() * 5000);
  const gtin = {}; prods.forEach(p => { gtin[p.cod] = p.tipo === 'peso' ? p.cod : eanValido('789' + String(Math.floor(rnd() * 1e9)).padStart(9, '0')); });
  prods.forEach(p => {
    emb(lojas).slice(0, Math.max(4, Math.floor(lojas.length * (0.35 + rnd() * 0.6)))).forEach(l => {
      let q;
      if (p.tipo === 'peso') q = Math.round((20 + rnd() * 260) / 5) * 5;                              // kg
      else { const cx = 1 + Math.floor(rnd() * 14); q = cx * Number(p.uncx); if (rnd() < 0.12) q += Math.ceil(Number(p.uncx) / 2); } // às vezes não fecha caixa
      recs.push({ pre: String(pre++), orig: '5', dest: l, cod: p.cod, gtin: gtin[p.cod], prod: p.prod, qPed: q });
    });
  });
  // produto repetido numa loja (duas pré-transferências) e um produto que o app ainda não conhece
  const r0 = recs.find(r => uni.some(p => p.cod === r.cod)); if (r0) recs.push(Object.assign({}, r0, { pre: String(pre++), qPed: Number((M.pal[r0.cod] || {}).uncx) || 6 }));
  const l0 = pega(lojas); recs.push({ pre: String(pre++), orig: '5', dest: l0, cod: '999001', gtin: eanValido('789999900100'.slice(0, 12)), prod: 'PRODUTO NOVO TESTE 1KG', qPed: 24 });
  return recs;
}
function aplicarTurnoFalso(seed) {
  const resp = S.resp; S = diaNovo(); S.resp = resp; S.turno = '2026-11-30'; S.turnoFixo = true;
  importarRecs(turnoFalso(seed));
  mudou(); salvarJa(); desenhar();
  const lj = new Set(S.recs.map(r => r.dest)).size, pr = new Set(S.recs.map(r => r.cod)).size;
  aviso('Turno falso de 30/11/2026: ' + S.recs.length + ' pré-transferências, ' + pr + ' produtos, ' + lj + ' lojas. Classifique, informe as caixas que desceram e siga o turno.');
}
async function prepararTeste() {
  await window.NOX_PRONTO;
  let ok = false; try { ok = localStorage.getItem(TESTE_FLAG) === '1'; } catch (e) {}
  if (!ok) {
    try {
      // as planilhas vão junto em texto (base64), porque o artefato não serve .xlsx
      const bytes = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f + ' (' + r.status + ')'); const b = atob((await r.text()).trim()), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
      importarPlanilha(XLSX.read(await bytes('dados/triagem.txt'), { type: 'array' }));
      importarPlanilhaExp(await bytes('dados/expedicao-novembro.txt'));
      aplicarTurnoFalso(20261130);
      try { localStorage.setItem(TESTE_FLAG, '1'); } catch (e) {}
    } catch (e) { console.error(e); aviso('Não consegui preparar a cópia de teste: ' + e.message, 'bad'); }
  }
  desenhar();
}
/* faixa de aviso e botões */
(function () {
  const b = document.createElement('div'); b.className = 'teste-faixa';
  b.innerHTML = '<b>CÓPIA DE TESTE</b><span>Turno falso e dados de teste. Nada daqui vai para o app real.</span><button class="bt" id="tsNovo">Gerar outro turno falso</button><button class="bt" id="tsZerar">Recomeçar a cópia de teste</button>';
  document.querySelector('main').prepend(b);
  b.addEventListener('click', e => {
    if (e.target.id === 'tsNovo') { janela('Gerar outro turno falso?', '<p>O turno atual desta cópia de teste é trocado por um novo sorteado (30/11/2026). Expedição, divergências e cadastros continuam.</p>', [['Gerar', 'pri', () => aplicarTurnoFalso(Date.now())], ['Cancelar', '', null]]); }
    if (e.target.id === 'tsZerar') { janela('Recomeçar a cópia de teste?', '<p>Apaga tudo desta cópia (turno, expedição, divergências, cadastros) e prepara de novo: cadastros da planilha, novembro e um turno falso.</p>', [['Recomeçar', 'dng', () => { try { localStorage.clear(); } catch (err) {} const q = indexedDB.deleteDatabase(DB_DADOS); q.onsuccess = q.onerror = q.onblocked = () => location.reload(); }], ['Cancelar', '', null]]); }
  });
  const st = document.createElement('style');
  st.textContent = '.teste-faixa{display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:8px max(16px,env(safe-area-inset-right,0px)) 8px max(16px,env(safe-area-inset-left,0px));background:var(--warnSoft);color:var(--warn);border-bottom:1px solid var(--line);font-size:13px}.teste-faixa b{letter-spacing:.6px}.teste-faixa span{flex:1;min-width:200px;color:var(--ink2)}.teste-faixa .bt{height:30px}';
  document.head.appendChild(st);
  prepararTeste();
})();
