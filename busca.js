/* NOX P2 — Busca rápida (Ctrl+K), pedido do dono em 14/12/2026.
   Digita o nome (ou código) de um produto, loja, pessoa ou tela e vai direto para a tela certa.
   Só mostra telas que a pessoa pode abrir. Nada sai do PC: procura só nos dados já carregados. */
'use strict';
const qkNorm = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const qkPode = v => typeof acNivel !== 'function' || acNivel(v) >= 1;
const QK = { L: [], k: 0 };
/** Monta a lista de resultados para o texto digitado. */
function qkResultados(txt) {
  const q = qkNorm(txt), pal = q.split(/\s+/).filter(Boolean), bate = s => { const n = qkNorm(s); return pal.every(p => n.includes(p)); }, R = [];
  if (!pal.length) return R;
  // telas
  (typeof AC_FUN !== 'undefined' ? AC_FUN : []).forEach(f => { if (f[0] !== 'pontos' && qkPode(f[0]) && bate(f[1] + ' ' + f[0])) R.push({ g: 'Tela', t: f[1], s: f[4], ir: () => { location.hash = '#' + f[0]; } }); });
  if (typeof SEG !== 'undefined' && SEG.on && bate('Travar a tela agora bloquear')) R.push({ g: 'Tela', t: 'Travar a tela agora', s: 'Atalho: Alt+L', ir: () => segTravar() });
  if (qkPode('seguranca') && bate('Segurança e login senha')) R.push({ g: 'Tela', t: 'Segurança e login', s: 'Senha, usuários e permissões', ir: () => { location.hash = '#seguranca'; } });
  // produtos do turno de hoje
  const hoje = {}; let T = []; try { T = S && S.recs.length ? itens(true) : []; } catch (e) {}
  T.forEach(i => { hoje[i.cod] = 1; if (!bate(i.prod + ' ' + i.cod + ' ' + (i.gtin || ''))) return;
    R.push({ g: 'Produto de hoje', t: i.prod, s: 'Cód. ' + codTela(i.cod) + ' · ' + nf(i.total) + ' ' + unid(i) + ' · ' + i.nLojas + ' lojas' + (i.tipo ? ' · ' + ({ unidade: 'Unitário', peso: 'Peso', nao_separar: 'Não separar' }[i.tipo] || '') : ' · a classificar') + (i.nunca ? ' · Nunca separar' : ''),
      ir: () => { if (qkPode('triagem')) { aba = i.nunca ? 'nunca' : 'todos'; busca = qkNorm(i.cod); aberto[i.cod] = true; location.hash = '#triagem'; if (telaAtual === 'triagem') desenhar(); } else if (qkPode('separacao')) location.hash = '#separacao'; }, foco: '[data-it="' + CSS.escape(i.cod) + '"]' }); });
  // produtos dos cadastros (não vieram hoje)
  if (qkPode('cadastros')) { const vistos = {}, add = (c, nome) => { c = cod_(c); if (!c || hoje[c] || vistos[c] || !nome || !bate(nome + ' ' + c)) return; vistos[c] = 1;
      R.push({ g: 'Produto (cadastro)', t: nome, s: 'Cód. ' + c + ' · Banco de tara e paletização', ir: () => { cadAba = 'banco'; cadBusca = qkNorm(c); location.hash = '#cadastros'; if (telaAtual === 'cadastros') desenhar(); } }); };
    Object.keys(M.banco || {}).forEach(c => add(c, ((M.banco[c] || [])[0] || {}).prod)); Object.keys(M.pal || {}).filter(c => !ehAtac(c)).forEach(c => add(c, (M.pal[c] || {}).prod)); Object.keys(M.mem || {}).filter(c => !ehAtac(c)).forEach(c => add(c, (M.mem[c] || {}).prod)); }
  // lojas
  const lojas = new Set((S && S.recs || []).filter(r => n_(r.qPed) > 0).map(r => String(r.dest)));
  try { (typeof expM === 'function' ? expM().lojas : []).forEach(l => lojas.add(String(l))); } catch (e) {}
  [...lojas].sort((a, b) => Number(a) - Number(b)).forEach(l => { if (!bate('loja ' + l) && qkNorm(txt).replace(/\D/g, '') !== l) return; const temHoje = (S.recs || []).some(r => String(r.dest) === l && n_(r.qPed) > 0);
    if (temHoje && qkPode('separacao')) R.push({ g: 'Loja', t: 'Loja ' + l + ' — separação', s: 'Itens e quem separou a loja ' + l + ' hoje', ir: () => { sepLoja = l; location.hash = '#separacao'; if (telaAtual === 'separacao') desenhar(); } });
    if (temHoje && qkPode('peso')) R.push({ g: 'Loja', t: 'Loja ' + l + ' — pesagem', s: 'Pesagem da loja ' + l, ir: () => { pesoLoja = l; location.hash = '#peso'; if (telaAtual === 'peso') desenhar(); } });
    if (!temHoje && qkPode('cpedidos')) R.push({ g: 'Loja', t: 'Loja ' + l, s: 'Não tem pedido hoje · abrir Controle de pedidos', ir: () => { location.hash = '#cpedidos'; } }); });
  // pessoas
  if (qkPode('colaboradores')) { let eq = []; try { eq = typeof expM === 'function' ? expM().equipe : []; } catch (e) {}
    eq.forEach(n => { if (!bate(n)) return; R.push({ g: 'Pessoa', t: n, s: 'Relatório da pessoa (Colaboradores)', ir: () => { colPessoa = n; location.hash = '#colaboradores'; if (telaAtual === 'colaboradores') desenhar(); } }); }); }
  return R.slice(0, 40);
}
function qkDesenhar() {
  const box = $('qkLista'); if (!box) return; const L = QK.L;
  if (!$('qkIn').value.trim()) { box.innerHTML = '<p class="hint qkVazio">Digite o nome ou o código de um produto, o número de uma loja, o nome de uma pessoa ou de uma tela.<br>↑ ↓ escolhem · Enter abre · Esc fecha</p>'; return; }
  if (!L.length) { box.innerHTML = '<p class="hint qkVazio">Nada encontrado.</p>'; return; }
  let g0 = ''; box.innerHTML = L.map((r, k) => (r.g !== g0 ? '<div class="qkG">' + esc(g0 = r.g) + '</div>' : '') + '<button class="qkI' + (k === QK.k ? ' on' : '') + '" data-qk="' + k + '"><b>' + esc(r.t) + '</b><small>' + esc(r.s || '') + '</small></button>').join('');
  const on = box.querySelector('.qkI.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function qkAbrir() {
  if ((typeof SEG !== 'undefined' && SEG.travado) || document.body.classList.contains('segon') || (typeof TR !== 'undefined' && TR.on)) return;
  if (!$('modal').hidden) return;   // com uma janela aberta, a busca não abre por cima (o Tab e o Enter iriam para a janela de trás)
  let ov = $('qk'); if (!ov) { ov = document.createElement('div'); ov.id = 'qk'; ov.innerHTML = '<div class="qkBox" role="dialog" aria-label="Busca rápida"><input class="in" id="qkIn" type="search" autocomplete="off" placeholder="Buscar produto, loja, pessoa ou tela…"><div id="qkLista"></div></div>'; document.body.appendChild(ov);
    ov.addEventListener('mousedown', e => { if (e.target === ov) qkFechar(); });
    ov.addEventListener('keydown', e => {   // com o cursor num resultado (18/12): Esc fecha e o Tab não sai da caixa
      if (e.key === 'Escape' && e.target.id !== 'qkIn') { e.preventDefault(); qkFechar(); return; }
      if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
      const L = focaveis(ov.querySelector('.qkBox')); if (!L.length) return; const i = L.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : (i < 0 || i === L.length - 1)) { e.preventDefault(); (e.shiftKey ? L[L.length - 1] : L[0]).focus(); } });
    ov.addEventListener('click', e => { const b = e.target.closest('[data-qk]'); if (b) qkIr(Number(b.dataset.qk)); });
    $('qkIn').addEventListener('input', () => { QK.L = qkResultados($('qkIn').value); QK.k = 0; qkDesenhar(); });
    $('qkIn').addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); QK.k = Math.min(QK.L.length - 1, QK.k + 1); qkDesenhar(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); QK.k = Math.max(0, QK.k - 1); qkDesenhar(); }
      else if (e.key === 'Enter') { e.preventDefault(); qkIr(QK.k); }
      else if (e.key === 'Escape') { e.preventDefault(); qkFechar(); } }); }
  const a = document.activeElement; QK.volta = a && a !== document.body && !a.closest('#qk') ? { el: a, chaves: chavesAdiante(a, false) } : null;   // para onde o Esc devolve o cursor
  ov.hidden = false; $('qkIn').value = ''; QK.L = []; QK.k = 0; qkDesenhar(); setTimeout(() => $('qkIn').focus(), 0);
}
function qkFechar(escolheu) {   // sem escolher (Esc, Ctrl+K de novo, clique fora): o cursor volta para onde estava (campo marcado)
  const ov = $('qk'); if (ov) ov.hidden = true; const v = QK.volta; QK.volta = null; if (escolheu || !v) return;
  devolverCursor(v);
}
function qkIr(k) { const r = QK.L[k]; if (!r) return; qkFechar(true); try { r.ir(); } catch (e) { console.error(e); }
  const leva = () => { const ov = $('qk'), a = document.activeElement; if (ov && !ov.hidden) return;   // a busca abriu de novo: não mexe no cursor
    if (a && a !== document.body && a.isConnected && !a.closest('#qk') && a.getClientRects().length) return;   // o cursor já está num lugar visível (a pessoa já andou)
    focarTela(r.foco); };
  setTimeout(leva, 80); setTimeout(leva, 400); }   // o cursor vai para a tela aberta (F-004), não para o começo da página
window.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (typeof TV !== 'undefined' && TV.on) return; const ov = $('qk'); if (ov && !ov.hidden) qkFechar(); else qkAbrir(); } });
if ($('qkBt')) $('qkBt').addEventListener('click', qkAbrir);
