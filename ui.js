/* NOX P2 — tela: rotas, avisos, janelas e download. */
'use strict';
const TELAS = {};            // nome -> função que desenha a tela
let telaAtual = 'painel';
const VIEWS = ['painel', 'triagem', 'atacado', 'empilhador', 'separacao', 'peso', 'memoria', 'pallets', 'folhas', 'cpedidos', 'expedicao', 'exppainel', 'divergencias', 'relatorios', 'inventario', 'contagem', 'rendimento', 'cadastros', 'seguranca', 'medias', 'historico', 'colaboradores', 'pontuacao', 'meuspontos'];
function rota() {
  let v = (location.hash || '#painel').slice(1); if (VIEWS.indexOf(v) < 0) v = 'painel';
  if (typeof segPode === 'function' && !segPode(v)) { const p = typeof acPrimeira === 'function' ? acPrimeira() : 'painel'; if (v !== 'painel' || p !== 'painel') aviso('Você não tem permissão para esta tela.', 'bad'); v = p; if (location.hash !== '#' + v) { history.replaceState(null, '', '#' + v); } }
  telaAtual = v;
  const na = document.querySelector('#nav a[data-v="' + v + '"]'), gp = na ? (function (a) { let p = a.previousElementSibling; while (p && p.tagName !== 'H4') p = p.previousElementSibling; return p ? p.textContent : ''; })(na) : '';
  $('crumb').innerHTML = esc(gp) + ' / <b>' + esc(na ? na.textContent.replace(/\s*\d+(\s*\/\s*\d+)?\s*$/, '').trim() : '') + '</b>';
  VIEWS.forEach(k => { $('v-' + k).hidden = k !== v; });
  document.querySelectorAll('#nav a[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  desenhar();
  if (typeof treinoAoAbrir === 'function') treinoAoAbrir(v);
}
/* F-553 (01/01/2027): o turno trocou em outro PC enquanto a pessoa lançava o dia anterior. A tela vai para o dia do turno, mas o cursor é solto:
   antes ele continuava na mesma loja e o próximo número da lista de ontem entrava em hoje. A faixa diz o que houve e leva de volta. */
let soltarCursor = false;
/* De que dia a faixa de cada tela fala (exp, cont) e o último dia em que a pessoa lançou (mex). Fica na aba: um F5, ou travar e voltar, não pode sumir com a faixa. */
const TROCA = (() => { try { return JSON.parse(sessionStorage.getItem('noxp2-troca')) || {}; } catch (e) { return {}; } })();
function trocaGuardar(k, v) { if ((TROCA[k] || null) === (v || null)) return; TROCA[k] = v || null; try { sessionStorage.setItem('noxp2-troca', JSON.stringify(TROCA)); } catch (e) {} }
const CURSOR_DO_TURNO = /^(painel|triagem|atacado|empilhador|separacao|peso|memoria|pallets|folhas|cpedidos|expedicao|contagem)$/;
/** De que dia a faixa fala: o que a pessoa estava lançando (se o turno trocou duas vezes, o primeiro). criado = a hora do turno que a tela mostrava; tem = ainda há algo naquele dia.
    Só a data do turno foi corrigida (F-560): o turno é o mesmo e os lançamentos foram junto, então não há para onde voltar; a faixa que já estava na tela, de uma troca anterior, continua. */
function trocaDia(volta, de, criado, tem) { if (criado === S.criado && !tem) return volta && volta !== S.turno ? volta : null; soltarCursor = true; return volta && volta !== S.turno && TROCA.mex !== de ? volta : de; }
const diaMes = d => br(d).slice(0, 5);
function faixaTrocaDia(de, para) {
  return !de || de === para ? '' : '<div class="trocaDia" role="status"><span>O turno passou para <b>' + br(para) + '</b> e esta tela foi junto. Você estava no dia <b>' + br(de) + '</b>.</span><button class="bt" data-trocavolta="' + esc(de) + '">Voltar para ' + diaMes(de) + '</button><button class="bt" data-trocafica="1">Ficar em ' + diaMes(para) + '</button></div>';
}
/** Novo dia feito neste PC: a pessoa sabe que o turno trocou. Expedição e Contagem abrem no dia dele, sem a faixa. */
function telasNoTurno() { if (typeof expData !== 'undefined') { expData = expSel = null; trocaGuardar('exp'); } if (typeof contData !== 'undefined') { contData = ctFoco = null; trocaGuardar('cont'); } }
function desenhar() {
  if (typeof turnoEmDia === 'function' && turnoEmDia() && $('turno')) $('turno').value = S.turno;
  if (!S || !M) return;   // ainda carregando os dados
  const ativo = document.activeElement, foco = chaveFoco(ativo), sel = foco && ativo.selectionStart != null ? [ativo.selectionStart, ativo.selectionEnd] : null, viaAntes = naTela(ativo);
  // botão, link ou título de bloco que pode sumir ao redesenhar: guarda também os próximos (o cursor não se perde, 18/12)
  let reserva = null;
  if (!foco && ativo && ativo !== document.body && ativo.closest && ativo.closest('main')) { const L = focaveis(); reserva = [chavesAdiante(ativo, false, true, 150, L), chavesAdiante(ativo, true, false, 12, L)]; }
  try { if (TELAS[telaAtual]) TELAS[telaAtual](); } catch (e) { console.error(e); aviso('Erro ao desenhar a tela: ' + e.message, 'bad'); }
  if (typeof acTravarTela === 'function') acTravarTela(telaAtual);   // "só vê": trava o que muda dados
  contadores(); rotulosTeclado();
  if (soltarCursor) { soltarCursor = false; if (typeof janelaVolta !== 'undefined') janelaVolta = null; if (document.querySelector('#v-' + telaAtual + ' .trocaDia')) window.scrollTo(0, 0); if (ativo && ativo.closest && ativo.closest('main')) focarTela(); return true; }   // true = o dia desta tela trocou, e o cursor foi solto de propósito
  // o cursor continua no mesmo campo depois de redesenhar (para andar com as setas e o Enter sem se perder)
  const agora = document.activeElement; if (agora && agora !== document.body && agora.isConnected) { aVista(agora, viaAntes); return; }
  const n = foco && document.querySelector(foco);
  const voltar = n => { n.focus({ preventScroll: true }); try { if (sel && n.setSelectionRange) n.setSelectionRange(sel[0], sel[1]); } catch (e) {} aVista(n, viaAntes); };
  if (n) { voltar(n); return; }
  // a Expedição monta a tabela um instante depois: o cursor espera o campo aparecer. Sem isso ele sumia toda vez que chegava uma mudança de outro PC (F-511, 27/12)
  if (foco) setTimeout(() => { const a = document.activeElement, d = (!a || a === document.body) && $('modal').hidden && document.querySelector(foco); if (d) voltar(d); }, 0);
  // o mesmo botão; se ele sumiu, o próximo que ainda existe; se nada depois existe, o anterior; por último, a própria tela
  if (reserva && !focarPrimeiro(reserva[0], false) && !focarPrimeiro(reserva[1], false)) focarTela();
  aVista(document.activeElement, viaAntes);
}
/* O cursor que estava à vista continua à vista depois de redesenhar: se o elemento mudou de lugar na tela nova (o item foi
   para 'Não separados', no fim da tabela; a lista cresceu com 'Mostrar todas'), a tela rola só o necessário para mostrá-lo,
   sem ficar embaixo da barra de cima. Se a pessoa tinha rolado a tela para longe do cursor (com o mouse), nada muda
   (F-073 e F-081, Tribunal 19/12). */
function naTela(el) {
  if (!el || el === document.body || !el.isConnected || !el.getBoundingClientRect) return false;
  const r = el.getBoundingClientRect(), b = document.querySelector('.topbar'), topo = b ? b.getBoundingClientRect().bottom : 0;
  return !!(r.width || r.height) && r.bottom > topo && r.top < innerHeight;
}
function aVista(el, antes) {
  if (!antes || !el || el === document.body || !el.isConnected || naTela(el) || !el.scrollIntoView || el.closest('#modal')) return;
  el.scrollIntoView({ block: 'nearest' });
  const b = document.querySelector('.topbar'), topo = b ? b.getBoundingClientRect().bottom : 0, r = el.getBoundingClientRect();
  if (r.top < topo) window.scrollBy(0, r.top - topo - 8);
}
/* ---------- teclado: setas e Enter andam entre os campos de preenchimento (pedido do dono, 06/12) ---------- */
/** Seletor de um elemento pelos atributos data-* e id (para achar o mesmo elemento depois de redesenhar). */
function chaveDe(el) {
  if (!el || !el.tagName || !/^(INPUT|SELECT|TEXTAREA|BUTTON|A|SUMMARY|LABEL|TR)$/.test(el.tagName)) return null;
  // o rótulo que abre a escolha de arquivo (Importar PDF…) vale pelo "for": depois de importar, o cursor volta a ele (F-067, 19/12)
  const at = [...el.attributes].filter(a => a.name.indexOf('data-') === 0 || a.name === 'id' || (el.tagName === 'LABEL' && a.name === 'for')); if (!at.length) return null;
  return el.tagName.toLowerCase() + at.map(a => '[' + a.name + '="' + CSS.escape(a.value) + '"]').join('');
}
/** O mesmo, só para campo de preencher dentro da tela. */
function chaveFoco(el) { return el && el !== document.body && el.closest && el.closest('main') && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? chaveDe(el) : null; }
const campoNav = el => !!el && el.matches && el.matches('input:not([type=hidden]):not([type=date]):not([type=file]):not([type=radio]):not([type=range]), select') && !el.disabled && !el.readOnly && el.offsetParent !== null;
function colunaDe(td) { if (td.closest('tr[data-cb]')) return 4;   // caixa branca: o Peso líquido faz o papel do Peso bruto na coluna
  let c = 0, x = td; while ((x = x.previousElementSibling)) c += x.colSpan || 1; return c; }
/* ↓ e Enter na última linha de uma tabela seguem para o mesmo campo na tabela seguinte da tela (Empilhador: do Unitário
   para o Peso); ↑ na primeira linha volta para a anterior (F-060, Tribunal 19/12). Só vai para campo do mesmo tipo (os
   mesmos atributos data-*), para não cair num campo de outro assunto que estiver na mesma coluna. Só nas telas da lista:
   na Pesagem (uma tabela por loja) passar de uma loja para a outra com ↓ fica para o dono decidir. */
const SEGUE_TABELA = ['empilhador', 'peso'];   // peso: D-002 (20/12), do último lote da loja para o 1º da próxima
/** Traz o título da loja para o alto da tela (abaixo da barra) sem tirar o campo da vista. */
function mostrarTitulo(h2) {
  if (!h2) return; const bar = document.querySelector('.topbar'), topo = bar ? bar.getBoundingClientRect().bottom : 0; window.scrollBy(0, h2.getBoundingClientRect().top - topo - 8);
}
function campoOutraTabela(de, tab, col, pos, passo) {
  const v = tab.closest('section'); if (!v || SEGUE_TABELA.indexOf(v.id.replace(/^v-/, '')) < 0) return null;
  const tipo = el => [...el.attributes].map(a => a.name).filter(n => n.indexOf('data-') === 0).sort().join(' '), tp = tipo(de);
  const T = [...v.querySelectorAll('table')].filter(x => x.getClientRects().length), i = T.indexOf(tab);
  for (let j = i + passo; i >= 0 && j >= 0 && j < T.length; j += passo) {
    const linhas = [...T[j].querySelectorAll('tr')]; if (passo < 0) linhas.reverse();
    for (const tr of linhas) {   // a primeira linha (ou a última, subindo) que tem campo nessa coluna; se não for do mesmo tipo, para
      const c = campoNaCelula(tr, col); if (!c) continue;
      const lista = [...c.closest('td').querySelectorAll('input,select')].filter(campoNav), a = lista[Math.min(pos, lista.length - 1)] || c;
      return tipo(a) === tp ? a : (lista.find(x => tipo(x) === tp) || null);
    }
  }
  return null;
}
function campoNaCelula(tr, col) { if (tr.dataset.cb) return col >= 4 && col <= 9 ? tr.querySelector('input[data-col="N"]') : null; let c = 0; for (const td of tr.children) { const w = td.colSpan || 1; if (col >= c && col < c + w) { return [...td.querySelectorAll('input,select')].find(campoNav) || null; } c += w; } return null; }
/* Sair de um campo grava o que foi digitado e pode redesenhar a tela antes de o cursor chegar aonde a pessoa mandou
   (Tab, Shift+Tab, clique, setas): o destino some da tela e o cursor ficava perdido — ou outro código o levava para
   outro campo, e o que se digitava a seguir ia parar no lugar errado (era o "20012 caixas" da Pesagem, 18/12).
   Por isso o destino é anotado antes da troca e, se o cursor se perdeu, ele vai para o mesmo campo na tela nova
   (ou, se esse campo sumiu, para o próximo que ainda existe, na mesma direção). */
let saiuComTab = false;   // true só no instante em que o Tab (para a frente) tira o cursor de um campo: a Pesagem pula de coluna só aí
const FOCAVEIS = 'a[href], button, input, select, textarea, summary, [tabindex]';
function focaveis(dentro) { return [...(dentro || document).querySelectorAll(FOCAVEIS)].filter(el => el.tabIndex >= 0 && !el.disabled && el.type !== 'hidden' && el.getClientRects().length && !el.closest('[inert]')); }
const ITEM = 'article, tr, li';   // cartão ou linha de lista/tabela
/** Chaves do elemento e dos seguintes na ordem do Tab (ou dos anteriores, se voltar), para achar um deles depois de redesenhar.
    fora: o elemento é de outro cartão ou linha (se o cursor tiver de ir para lá, vai para o começo dele). */
function chavesAdiante(el, voltar, junto, quantos, lista) {
  const L = lista || focaveis(), q = quantos || 12, i = L.indexOf(el), seq = i < 0 ? [el] : (voltar ? L.slice(Math.max(0, i - q), i + 1).reverse() : L.slice(i, i + q + 1));
  const item = el && el.closest ? el.closest(ITEM) : null;
  return (junto === false ? seq.slice(1) : seq).map(x => { const c = chaveDe(x); if (!c) return null; const o = x.closest(ITEM); return { c, fora: !!o && o !== item }; }).filter(Boolean);
}
/** Põe o cursor no primeiro elemento da lista que existe na tela (marcado, se é campo de texto). Pula a chave que sumiu,
    a que serve para mais de um elemento (ex.: o mesmo botão em outro cartão) e o elemento que não aceita o cursor.
    Se o elemento é de outro cartão ou linha (fora), o cursor vai para o começo dele: o botão que vem logo antes ou
    depois pode ser de outro produto (ex.: "Nunca separar"), e um Enter repetido ali mexeria nele sem querer. */
function focarPrimeiro(chaves, marcar, onde) {
  const pre = onde === undefined ? 'main ' : onde;
  for (const k of chaves) { const L = document.querySelectorAll(pre + (typeof k === 'string' ? k : k.c)); if (L.length !== 1) continue;
    let n = L[0]; if (n.disabled || !n.getClientRects().length) continue;
    // F-228 (25/12): a regra do começo da linha vale para botão; campo de preencher recebe o cursor nele mesmo (o Shift+Tab caía no 1º campo da linha de cima)
    if (k.fora && !/^(INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) { const it = n.closest(ITEM); if (it) n = focaveis(it)[0] || n; }
    n.focus({ preventScroll: !marcar }); if (document.activeElement !== n) continue;
    try { if (marcar && n.select && n.type !== 'checkbox' && n.type !== 'radio') n.select(); } catch (er) {} return true; }
  return false;
}
/** Devolve o cursor para onde estava antes da janela ou da busca. Campo de texto volta marcado, como no Tab: o que se
    digitar troca o valor em vez de grudar nele (sem isso, 298 digitado por cima de 312,5 virava 298312,5). */
function devolverCursor(v) {
  if (!v) return;
  const a = document.activeElement; if (a && a !== document.body && a.isConnected && a.getClientRects().length && !a.closest('#qk, #modal')) return;   // já está num lugar
  if (v.el.isConnected && v.el.getClientRects().length) { v.el.focus(); try { if (v.el.select && v.el.type !== 'checkbox' && v.el.type !== 'radio') v.el.select(); } catch (e) {} }
  else if (!focarPrimeiro(v.chaves, true, '')) focarTela();   // o botão e o que vinha depois sumiram (ex.: 'Tirar' o pedido): a própria tela, e o Tab segue dela (F-066, 19/12)
}
function levarSePerder(chaves, volta, ultimo) {
  if (!chaves.length && !(volta && volta.length)) return;
  setTimeout(() => {   // depois que o navegador terminou a troca de campo
    const ativo = document.activeElement; if (ativo && ativo !== document.body && ativo.isConnected) return;   // o cursor chegou em algum lugar: nada a fazer
    if (ultimo) return;   // F-186/F-197 (24/12): Tab no último campo da página — voltar ao anterior trocaria o valor de outra linha
    // se tudo o que vinha depois sumiu (ex.: o cartão saiu da aba), o anterior que ainda existe; por último, a própria tela
    if (!focarPrimeiro(chaves, true) && volta && !focarPrimeiro(volta, true)) focarTela();
  });
}
/* Digitar num campo e clicar direto num botão: sair do campo grava e redesenha a tela entre apertar e soltar o mouse, o botão
   apertado some e o navegador joga o clique fora (a pessoa tinha de clicar de novo). O botão igual da tela nova recebe o
   clique, uma vez só, se o mouse não saiu do lugar e nenhuma janela abriu no meio (31/12). */
let btApertado = null;
document.addEventListener('mousedown', e => { const b = e.button === 0 && e.target.closest && e.target.closest('main button'); btApertado = b ? { b, c: chaveDe(b), x: e.clientX, y: e.clientY } : null; }, true);
document.addEventListener('click', () => { btApertado = null; }, true);
document.addEventListener('mouseup', e => {
  const A = btApertado; if (!A || !A.c || A.b.isConnected || Math.abs(e.clientX - A.x) > 6 || Math.abs(e.clientY - A.y) > 6) return;
  setTimeout(() => { if (btApertado !== A) return; btApertado = null; if (!$('modal').hidden) return; const L = document.querySelectorAll('main ' + A.c); if (L.length === 1 && !L[0].disabled && L[0].getClientRects().length) { L[0].focus({ preventScroll: true }); L[0].click(); } });
}, true);
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
  if (!e.shiftKey) { saiuComTab = true; setTimeout(() => { saiuComTab = false; }); }
  const de = e.target; if (!de || !/^(INPUT|SELECT|TEXTAREA)$/.test(de.tagName) || !de.closest('main')) return;   // só campo de preencher grava ao sair
  const L = focaveis(), adiante = chavesAdiante(de, e.shiftKey, false, 150, L); levarSePerder(adiante, chavesAdiante(de, !e.shiftKey, false, 12, L), adiante.length ? null : de);
}, true);
document.addEventListener('mousedown', e => {
  const para = e.target.closest && e.target.closest(FOCAVEIS), de = document.activeElement, c = para && chaveDe(para);
  if (c && para !== de && para.closest('main') && de && /^(INPUT|SELECT|TEXTAREA)$/.test(de.tagName)) levarSePerder([c]);
}, true);
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const t = e.target, k = e.key; if (!campoNav(t) || (t.dataset && t.dataset.g)) return;   // a Contagem de paletes tem o próprio teclado
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].indexOf(k) < 0) return;
  if (t.tagName === 'SELECT' && k !== 'Enter') return;   // nas listas, as setas escolhem a opção
  if (k === 'Enter' && (t.closest('form') || t.closest('#mbox'))) return;   // Enter de formulário/janela continua fazendo o que fazia
  if (t.closest('#segTela') || t.closest('#tvTela')) return;
  const temTexto = t.tagName === 'INPUT' && t.type !== 'checkbox' && t.selectionStart != null, tudo = temTexto && t.selectionStart === 0 && t.selectionEnd === t.value.length;
  if (k === 'ArrowLeft' && temTexto && !tudo && t.selectionStart > 0) return;
  if (k === 'ArrowRight' && temTexto && !tudo && t.selectionEnd < t.value.length) return;
  let alvo = null; const td = t.closest('td'), tr = td && td.parentElement, tab = tr && tr.closest('table');
  if (td && tab) {
    if (k === 'ArrowLeft' || k === 'ArrowRight') {   // mesmo campo de linha: vizinho (também vários campos na mesma célula)
      const da = [...tr.querySelectorAll('input,select')].filter(campoNav), i = da.indexOf(t); alvo = da[i + (k === 'ArrowLeft' ? -1 : 1)] || null;
    } else {
      const col = colunaDe(td), linhas = [...tab.querySelectorAll('tr')], i = linhas.indexOf(tr), passo = k === 'ArrowUp' ? -1 : 1;
      const naCel = [...td.querySelectorAll('input,select')].filter(campoNav), pos = naCel.indexOf(t);
      for (let j = i + passo; j >= 0 && j < linhas.length && !alvo; j += passo) { const c = campoNaCelula(linhas[j], col); if (c) { const lista = [...c.closest('td').querySelectorAll('input,select')].filter(campoNav); alvo = lista[Math.min(pos, lista.length - 1)] || c; } }
      if (!alvo) alvo = campoOutraTabela(t, tab, col, pos, passo);
    }
  } else {
    const box = t.closest('.f2box') || t.closest('.flds, .card, section, .mbox') || document.body, L = [...box.querySelectorAll('input,select')].filter(campoNav), i = L.indexOf(t);
    alvo = L[i + (k === 'ArrowUp' || k === 'ArrowLeft' ? -1 : 1)] || null;
  }
  if (!alvo) {   // F-083: fim da tabela — o número fica marcado; o que se digitar troca, não gruda
    if (td && temTexto && (k === 'Enter' || k === 'ArrowDown')) { const ch = chaveFoco(t); setTimeout(() => { const a = t.isConnected ? t : ch && document.querySelector(ch); if (a && (document.activeElement === a || document.activeElement === document.body)) { a.focus(); try { a.select(); } catch (er) {} } }, 0); }
    return;
  }
  e.preventDefault();
  const outraLoja = !!(tab && t.closest('#v-peso') && alvo.closest('table') !== tab);
  // se a tela foi redesenhada ao sair do campo, o destino virou outro campo, igual: o cursor vai para ele já
  const chave = chaveFoco(alvo);
  alvo.focus();
  if (!alvo.isConnected) { const novo = chave && document.querySelector(chave), ativo = document.activeElement; if (!novo || (ativo && ativo !== document.body && ativo.isConnected)) return; alvo = novo; alvo.focus(); }
  try { if (document.activeElement === alvo && alvo.select && alvo.type !== 'checkbox') alvo.select(); } catch (er) {}
  if (outraLoja && document.activeElement === alvo) { const tw = alvo.closest('.tw'), h2 = tw && tw.previousElementSibling; if (h2) { mostrarTitulo(h2); const lj = h2.firstChild.textContent.trim(), el = $('toast');
    if (!el.hidden && Date.now() - _avisoMau < 800) { const h = _avisoMau, t = _avisoMauTxt; aviso(t + ' Agora: ' + lj + '.', 'bad'); _avisoMau = h; _avisoMauTxt = t; } else aviso(lj); } }   // não apaga o erro que acabou de aparecer (F-486)
});
function contadores() {
  const T = itens(), cl = T.filter(i => !i.tipo).length, emp = empConta();
  $('nTri').textContent = cl ? cl : ''; $('nEmp').textContent = emp.tot ? emp.ok + '/' + emp.tot : '';
  const LP = linhasPeso(), pt = LP.reduce((t, g) => t + g.linhas.length, 0), po = LP.reduce((t, g) => t + g.linhas.filter(lotePesado).length, 0);
  $('nPeso').textContent = pt ? po + '/' + pt : '';
  if (typeof divBadge === 'function') divBadge();
}
let _tToast = null;
let _avisoMau = 0, _avisoMauTxt = '';   // hora e texto do último aviso de erro (só o erro, sem a loja que entra no fim: F-489)
/** Leitura de arquivo em andamento (PDF, planilha, backup): o app não sai do ar para atualizar no meio dela, senão o pedido entra pela metade (F-607). */
let lendoArquivo = 0;
function lendo(p) { lendoArquivo++; const f = () => { lendoArquivo--; }; p.then(f, f); return p; }
function aviso(t, cls) { if (cls === 'bad') { _avisoMau = Date.now(); _avisoMauTxt = String(t); } const el = $('toast'); el.className = 'toast ' + (cls || ''); el.textContent = t; el.hidden = false; clearTimeout(_tToast); _tToast = setTimeout(() => { el.hidden = true; }, (cls === 'bad' ? 9000 : 5000) + Math.max(0, String(t).split(' ').length - 25) * 350); }   // aviso comprido fica mais tempo (F-478, 27/12)
/** Janela dentro da página (o navegador do artefato não deixa usar confirm/alert). botoes: [[rótulo, classe, função]] */
/* Janela: o cursor volta para onde estava quando ela fecha (Esc, Fechar, Cancelar) e o Tab não sai dela para a tela
   de trás (18/12, achados do Tribunal). focoEm: qual botão já vem com o cursor (padrão: o primeiro). */
let janelaVolta = null;
function janela(titulo, html, botoes, focoEm) {
  if ($('modal').hidden) { const a = document.activeElement; janelaVolta = a && a !== document.body ? { el: a, chaves: chavesAdiante(a, false) } : null; }
  $('mbox').innerHTML = '<h3>' + esc(titulo) + '</h3><div id="mcorpo">' + html + '</div><div class="mbtn">' + (botoes || [['Fechar', '', null]]).map((b, k) => '<button class="bt ' + (b[1] || '') + '" data-mb="' + k + '">' + esc(b[0]) + '</button>').join('') + '</div>';
  $('mbox').onkeydown = null; $('modal').hidden = false; ['perg', 'solta', 'espera', 'preso', 'diz', 'esc'].forEach(d => { delete $('modal').dataset[d]; }); delete $('modal').dataset.avisado; rotulosTeclado($('mbox'));
  $('mbox').onclick = e => { const b = e.target.closest('[data-mb]'); if (!b) return; const f = (botoes || [])[Number(b.dataset.mb)]; const r = f && f[2] ? f[2]() : undefined; if (r !== false) fecharJanela(); };
  if (focoEm === undefined) focoEm = focoSeguro(botoes);
  const bs = $('mbox').querySelectorAll('[data-mb]'), p = bs[focoEm || 0] || bs[0]; if (p) p.focus();
}
/* Janela que apaga ou troca dados (1º botão vermelho, classe dng: Tirar, Nunca separar, Zerar, Excluir, Apagar…) abre
   com o cursor no botão que não faz nada (Cancelar/Fechar): dois Enter seguidos — o do botão que abriu a janela e o da
   janela — não apagam mais nada sem a pessoa ler (F-055, Tribunal 19/12; o Novo dia já era assim desde a v0.29.8). */
function focoSeguro(botoes) {
  const L = botoes || []; if (!L[0] || L[0][1] !== 'dng') return 0;
  const k = L.findIndex(b => !b[2]); return k >= 0 ? k : L.length - 1;
}
/** Pergunta em que Esc (ou clicar fora) vale como o botão Cancelar, com tudo o que ele devolve: o número de antes, o texto digitado (F-529 e F-620, 02/01). Enter apertado duas vezes não responde a pergunta sem a pessoa ver. Chamar logo depois de abrir a janela. */
function escCancela() { const L = [...$('mbox').querySelectorAll('[data-mb]')], b = L.find(x => x.textContent === 'Cancelar'); if (b) $('modal').dataset.esc = b.dataset.mb; janelaCalma(); }
/** Esc ou clique fora: aperta o Cancelar quando a janela pediu; nas outras, só fecha. */
function janelaDesiste() { const k = $('modal').dataset.esc, b = k !== undefined && $('mbox').querySelector('[data-mb="' + k + '"]'); if (b) b.click(); else fecharJanela(); }
function fecharJanela() {
  $('modal').hidden = true; ['perg', 'solta', 'espera', 'preso', 'esc'].forEach(d => { delete $('modal').dataset[d]; }); $('mbox').innerHTML = '';
  const v = janelaVolta; janelaVolta = null; if (!v || !$('modal').hidden) return;
  devolverCursor(v);   // se quem fechou já pôs o cursor em outro lugar, ele fica lá
}
/** Janela que abre sozinha depois de uma senha, ou pergunta depois de um Enter: por meio segundo o Enter que sobrou não aperta nada (F-375 e F-377, 26/12). */
let _calmaAte = 0;
function janelaCalma() { _calmaAte = Date.now() + 600; }
document.addEventListener('keydown', e => { if (e.key !== 'Enter') _calmaAte = 0;   // andou com o Tab ou apertou outra tecla: o próximo Enter é de propósito
  if (e.key !== 'Enter' || $('modal').hidden || !e.target.closest || !e.target.closest('#mbox .mbtn')) return; if (e.repeat || Date.now() < _calmaAte) { e.preventDefault(); e.stopPropagation(); } }, true);   // Enter segurado não aperta botão de janela
/** Abre uma pergunta só quando não há outra coisa na frente (tela de senha, primeira tela, treino ou outra janela). */
function quandoLivre(fn) {
  if ($('modal').hidden && !document.body.classList.contains('segon') && !(typeof TR !== 'undefined' && TR.on)) { fn(); return; }
  setTimeout(() => quandoLivre(fn), 300);
}
/** preso: '1' só fecha pelo botão; '2' tem coisa digitada — o segundo Esc (ou clique fora) descarta. */
function podeFechar() {
  const m = $('modal'); if (!m.dataset.preso) return true; if (m.dataset.preso !== '2') { if (m.dataset.diz) aviso(m.dataset.diz, 'bad'); return false; }
  if (Date.now() - Number(m.dataset.avisado || 0) < 5000) return true;
  m.dataset.avisado = Date.now(); aviso('O que você digitou será perdido. Aperte Esc de novo para descartar.', 'bad'); return false;
}
$('modal').addEventListener('click', e => { if (e.target.id === 'modal' && podeFechar()) janelaDesiste(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden && podeFechar()) { if ($('modal').dataset.esc !== undefined) { e.preventDefault(); e.stopImmediatePropagation(); } janelaDesiste(); } });   // o Esc da pergunta não fecha também o painel da célula, atrás dela
document.addEventListener('keydown', e => {   // Tab e Shift+Tab giram dentro da janela aberta
  if (e.key !== 'Tab' || $('modal').hidden || e.ctrlKey || e.altKey || e.metaKey) return;
  if ($('qk') && !$('qk').hidden) return;   // a busca rápida por cima cuida do próprio Tab
  const L = focaveis($('mbox')); if (!L.length) return; const i = L.indexOf(document.activeElement);
  if (e.shiftKey ? i <= 0 : (i < 0 || i === L.length - 1)) { e.preventDefault(); (e.shiftKey ? L[L.length - 1] : L[0]).focus(); }
});
/* "Pular para a tela" (1ª parada do Tab) e a busca rápida levam o cursor para a tela aberta (18/12). O cursor fica na
   própria tela (ou no cartão do produto procurado), não num campo: o Tab seguinte entra no primeiro item, e nada é
   digitado sem querer num campo (ex.: a data do Turno, que é o primeiro campo da Triagem). */
function focarTela(pref) {
  if (document.body.classList.contains('segon') || (typeof TR !== 'undefined' && TR.on)) return false;   // tela travada ou treino aberto: não leva o cursor para trás
  const v = $('v-' + telaAtual); if (!v || v.hidden) return false;
  const alvo = (pref && v.querySelector(pref)) || v;
  if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');   // recebe o cursor sem virar parada do Tab
  alvo.focus({ preventScroll: true }); if (alvo !== v && alvo.scrollIntoView) alvo.scrollIntoView({ block: 'nearest' });
  return document.activeElement === alvo;
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#pular')) { e.preventDefault(); focarTela(); } });
/* Botões de escolher arquivo (Importar PDFs, Importar memória, Trazer planilha…) são rótulos: entram no Tab e abrem com Enter ou Espaço (18/12) */
function rotulosTeclado(raiz) { (raiz || document).querySelectorAll('label.bt[for]:not([tabindex])').forEach(l => { l.tabIndex = 0; l.setAttribute('role', 'button'); }); }
document.addEventListener('keydown', e => {
  if ((e.key !== 'Enter' && e.key !== ' ') || e.ctrlKey || e.altKey || e.metaKey) return;
  const l = e.target.closest && e.target.closest('label.bt[for]'); if (!l || e.target !== l) return;
  const inp = $(l.htmlFor); if (!inp || inp.disabled) return; e.preventDefault(); inp.click();
});
/* download: o artefato só baixa arquivo pela permissão "downloads" do Claude */
let DL = null;
async function baixarArquivo(nome, dados) {
  if (!DL && window.claude && claude.use) { try { DL = await claude.use('downloads'); } catch (e) { DL = null; } }
  if (!DL) { try { const blob = dados instanceof Blob ? dados : new Blob([dados]), u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); aviso('Arquivo salvo: ' + nome); return true; }
    catch (e) { aviso('Não foi possível baixar o arquivo.', 'bad'); return false; } }
  try { await DL.save({ filename: nome, data: dados }); aviso('Arquivo salvo: ' + nome); return true; }
  catch (err) { aviso(err && err.code === 'declined' ? 'Download cancelado.' : 'Não foi possível salvar (' + (err && err.code || 'erro') + ').', 'bad'); return false; }
}
/* desenho de um pallet pequeno (SVG) */
function palSvg(lay, alt, n) {
  const w = 10, hh = 7, W = lay * w + 6, H = alt * hh + 8; let s = '<svg width="' + W + '" height="' + H + '" aria-hidden="true"><rect x="0" y="' + (alt * hh + 2) + '" width="' + W + '" height="5" rx="1" fill="#8a5a1c"/>';
  for (let r = 0; r < alt; r++) for (let c = 0; c < lay; c++) { const k = r * lay + c; s += '<rect x="' + (3 + c * w) + '" y="' + ((alt - 1 - r) * hh + 1) + '" width="' + (w - 1) + '" height="' + (hh - 1) + '" rx="1" fill="' + (k < n ? 'var(--amb)' : 'transparent') + '" stroke="' + (k < n ? 'none' : 'var(--line)') + '"/>'; }
  return s + '</svg>';
}
function palMini(i) {
  if (i.calc.dois) return i.calc.dois.partes.map(p => '<div><span class="hint">' + esc(p.parte === 2 ? nomeF2(i) : nomeF1(i)) + '</span>' + palMini(p) + '</div>').join('');
  const c = i.calc; if (c.P == null) return '<span class="hint">Preencha amarração e camadas para ver a montagem.</span>';
  const lay = Math.min(i.lay, 24), alt = Math.min(i.alt, 22); let h = '';
  for (let k = 0; k < Math.min(c.n, 5); k++) h += palSvg(lay, alt, lay * alt); if (c.n > 5) h += '<b>+' + (c.n - 5) + '</b>';
  if (c.rest) h += palSvg(lay, alt, Math.round(c.rest * lay * alt / c.P));
  return '<div class="pals">' + h + '<small>' + esc(palTxt(c, i.lay, i.alt)) + '</small></div>';
}
function svgLogo(preto) {
  const a = preto ? '#111' : 'var(--amb)', f = preto ? '#fff' : 'var(--ink)', st = preto ? ' stroke="#111" stroke-width="3"' : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 96 96"><path d="M58 8a40 40 0 1 0 30 58A32 32 0 1 1 58 8z" fill="' + a + '"/><rect x="44" y="40" width="26" height="9" rx="2" fill="' + f + '"' + st + '/><rect x="44" y="51" width="26" height="9" rx="2" fill="' + f + '"' + st + '/><rect x="44" y="62" width="26" height="9" rx="2" fill="' + f + '"' + st + '/><rect x="42" y="74" width="30" height="4" fill="' + (preto ? '#111' : 'var(--mute)') + '"/></svg>';
}
function kpis(lst) { return '<div class="kpis">' + lst.map(k => '<div class="kpi' + (k[2] ? ' hot' : '') + '"><b>' + k[0] + '</b><span>' + esc(k[1]) + '</span></div>').join('') + '</div>'; }
/** Mensagem quando uma biblioteca (PDF, planilha, 3D) ainda não chegou: ela carrega logo depois que o app abre. */
function semLib(nome) { return window.NOX_LIBS && !window._libsOk ? 'O ' + nome.replace(/^(o|a) /, '') + ' ainda está carregando — tente de novo em alguns segundos.' : 'Não consegui carregar ' + nome + '.'; }
function topo(t, p, dir) { return '<div class="top"><div><h1>' + esc(t) + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>' + (dir || '') + '</div>'; }
function semDados(t) { return '<div class="empty">' + (t || 'Nenhum pedido importado ainda. Vá em <a href="#triagem">Triagem</a> e importe os PDFs do Bluesoft.') + '</div>'; }
window.addEventListener('hashchange', rota);
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.closest('[id^="v-"]')) setTimeout(() => focarTela(), 60); });
function aplicarTema(n) { n = n === 'dark' ? 'dark' : 'light'; const r = document.documentElement; r.dataset.theme = n; try { localStorage.setItem('noxp2-tema', n); } catch (e) {} temaBotao(n); if (window.cena3d) cena3d.cores(); if (telaAtual === 'exppainel') desenhar(); }
/** Um botão só: mostra para qual tema vai trocar (no claro: lua + “Escuro”; no escuro: sol + “Claro”). */
function temaBotao(n) { const b = $('temaSeg'); if (!b) return; const t = n === 'dark' ? 'Claro' : 'Escuro', d = 'Trocar para o tema ' + t.toLowerCase(); $('temaTx').textContent = t; b.title = d; b.setAttribute('aria-label', d); }
$('temaSeg').addEventListener('click', e => { const b = e.target.closest('[data-t]'); aplicarTema(b ? b.dataset.t : document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });
temaBotao(document.documentElement.dataset.theme);
/* F-005 (25/12): Esc num campo devolve o valor que tinha quando o cursor chegou (como no Excel). */
const escAntes = new WeakMap();
const escCampo = t => t && t.matches && t.matches('input') && !['checkbox', 'radio', 'file', 'password', 'search', 'button'].includes(t.type);
document.addEventListener('focusin', e => { if (escCampo(e.target)) escAntes.set(e.target, e.target.value); });
window.addEventListener('keydown', e => {
  const t = e.target; if (e.key !== 'Escape' || e.defaultPrevented || !escCampo(t) || !$('modal').hidden || !escAntes.has(t) || t.value === escAntes.get(t)) return;
  const k = chaveFoco(t);
  e.preventDefault(); t.value = escAntes.get(t); t.dispatchEvent(new Event('input', { bubbles: true })); if (t.isConnected) t.dispatchEvent(new Event('change', { bubbles: true }));
  // F-434: a tabela que se refaz sozinha (KG da Expedição) perdia o cursor: volta para o mesmo campo
  if (k) setTimeout(() => { const n = document.activeElement === document.body && document.querySelector(k); if (n) { n.focus({ preventScroll: true }); try { n.select(); } catch (er) {} } });
});

/* F-435 (26/12): ano com 2 números (18/12/26 vira o ano 0026) não vale em campo de data nenhum. Enquanto o ano está pela metade
   ninguém é avisado da mudança; ao sair do campo ou no Enter volta a última data boa. A data do Turno tem a regra dela (Triagem). */
const dtBoa = new WeakMap(), ehData = t => !!t && t.tagName === 'INPUT' && t.type === 'date' && t.id !== 'turno';
const dtRuim = t => { const a = Number(t.value.split('-')[0]); return !!t.value && !(a >= 2000 && a <= 2099); };
function dtVolta(e) { const t = e.target; if (!ehData(t) || !dtRuim(t)) return false; const ano = Number(t.value.split('-')[0]); t.value = dtBoa.get(t) || ''; aviso('Ano ' + ano + ' não vale: escreva com 4 números. ' + (t.value ? 'Ficou ' + br(t.value) + ', confira.' : 'A data ficou vazia.'), 'bad'); return true; }
['input', 'change'].forEach(ev => window.addEventListener(ev, e => { if (!ehData(e.target)) return; if (dtRuim(e.target)) e.stopImmediatePropagation(); else dtBoa.set(e.target, e.target.value); }, true));
window.addEventListener('focusin', e => { if (ehData(e.target) && !dtRuim(e.target)) dtBoa.set(e.target, e.target.value); }, true);
window.addEventListener('focusout', dtVolta, true);
window.addEventListener('keydown', e => { if (e.key === 'Enter' && dtVolta(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

/* ---------- Copiar códigos (pedido 14/12) ----------
   Clicar num código (coluna Cód./GTIN de qualquer tabela, ou no "Cód." da Triagem) copia na hora.
   O botão "Copiar cód." no alto liga/desliga (fica guardado neste PC). Triagem e Empilhador têm "Copiar códigos" (a lista toda). */
const CP_KEY = 'noxp2-copiar', CP_COL = /^(cód\.?|código|cod\.?|gtin|ean)$/i;
const cpLigado = () => { try { return localStorage.getItem(CP_KEY) !== '0'; } catch (e) { return true; } };
async function copiarTexto(t, msg) {
  let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
  if (!ok) { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); }
  aviso(ok ? (msg || 'Copiado: ' + t) : 'Não consegui copiar. Selecione o texto e use Ctrl+C.', ok ? '' : 'bad');
}
/** Copia uma lista de códigos, um por linha (para colar no Bluesoft, planilha, WhatsApp…). */
function copiarCodigos(cods, onde, sem) { const L = [...new Set(cods.filter(Boolean))], falta = sem ? ' ' + sem + (sem > 1 ? ' itens sem Cód. interno ficaram' : ' item sem Cód. interno ficou') + ' fora.' : ''; if (!L.length) { aviso('Nenhum código nesta lista.' + falta, 'bad'); return; } copiarTexto(L.join('\n'), L.length + ' código(s) copiado(s)' + (onde ? ' — ' + onde : '') + ', um por linha.' + falta); }
function cpCelula(td) {
  if (!td || td.closest('tr.tot,thead')) return false; const tb = td.closest('table'), hr = tb && tb.querySelector('thead tr'); if (!hr) return false;
  let i = 0; for (const c of td.parentElement.children) { if (c === td) break; i += c.colSpan || 1; }
  let k = 0; for (const h of hr.children) { if (k === i) return (h.colSpan || 1) === 1 && CP_COL.test(h.textContent.trim()); k += h.colSpan || 1; if (k > i) return false; } return false;
}
document.addEventListener('click', e => {
  if (!cpLigado() || (window.getSelection && String(window.getSelection()).trim())) return;
  const s = e.target.closest && e.target.closest('.cpc');
  if (s) { e.preventDefault(); e.stopPropagation(); copiarTexto(s.dataset.cp || s.textContent.trim()); return; }
  const td = e.target.closest && e.target.closest('td'); if (!td || e.target.closest('input,select,button,a,textarea,label') || !cpCelula(td)) return;
  const t = td.textContent.trim(); if (t && t.length <= 20) copiarTexto(t);
}, true);
/* F-024 (25/12): Alt+C copia o código da linha (ou do cartão) onde o cursor está — sem mouse. */
document.addEventListener('keydown', e => {
  if (!e.altKey || e.ctrlKey || e.metaKey || e.code !== 'KeyC' || !cpLigado()) return;
  const t = e.target, tr = t.closest && t.closest('tr'), cx = tr || (t.closest && t.closest('[data-it]')); if (!cx) return;
  let cod = ''; const s = cx.querySelector('.cpc'); if (s) cod = s.dataset.cp || s.textContent.trim();
  else if (tr) { const td = [...tr.children].find(cpCelula); if (td) cod = td.textContent.trim(); }
  if (!cod) return; e.preventDefault(); copiarTexto(cod);
});
/* Lista "Loja": digitar "Loja 3" escolhe na primeira letra, e a tela redesenhada no meio perdia o resto (parava na loja 1, F-533, 31/12).
   Enquanto a pessoa digita, a escolha espera 0,7 s; Enter, Tab, seta ou sair do campo valem na hora. Só listas que mudam o que a tela mostra, nunca o que grava. */
(function () {
  const L = '#sepLoja,#copLoja,#pesoLoja,#fLoja,#dvLoja,#cpL,#ctCrLoja'; let el = null, t = null, tecla = 0;
  const ja = () => { clearTimeout(t); const x = el; el = null; if (x && x.isConnected) x.dispatchEvent(new Event('change', { bubbles: true })); };
  document.addEventListener('keydown', e => { if (!e.target.matches || !e.target.matches(L)) return; if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) { tecla = Date.now(); if (el) { clearTimeout(t); t = setTimeout(ja, 700); } } else { tecla = 0; if (el && e.key === 'Enter') setTimeout(ja, 0); } }, true);   // Tab: quem aplica é o sair do campo, depois que o cursor já chegou no próximo
  document.addEventListener('change', e => { if (!e.isTrusted || !e.target.matches || !e.target.matches(L) || Date.now() - tecla > 700) { if (el && e.target === el && e.isTrusted) { clearTimeout(t); el = null; } return; } e.stopImmediatePropagation(); el = e.target; clearTimeout(t); t = setTimeout(ja, 700); }, true);
  document.addEventListener('focusout', e => { if (el && e.target === el) { clearTimeout(t); t = setTimeout(ja, 0); } }, true);
})();
document.addEventListener('mouseover', e => { const td = e.target.closest && e.target.closest('td'); if (!td || td.dataset.cpv) return; td.dataset.cpv = cpCelula(td) ? '1' : '0'; if (td.dataset.cpv === '1') td.classList.add('cpTd'); });
function cpDesenhar() { const b = $('cpTog'); if (!b) return; const on = cpLigado(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.title = on ? 'Copiar código: LIGADO. Clique num código (Cód./GTIN) ou aperte Alt+C na linha para copiar. Clique aqui para desligar.' : 'Copiar código: desligado. Clique para ligar.'; document.documentElement.classList.toggle('cpOn', on); }
if ($('cpTog')) $('cpTog').addEventListener('click', () => { try { localStorage.setItem(CP_KEY, cpLigado() ? '0' : '1'); } catch (e) {} cpDesenhar(); aviso(cpLigado() ? 'Copiar código ligado: clique num código para copiar.' : 'Copiar código desligado.'); });
cpDesenhar();
