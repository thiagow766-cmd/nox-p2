/* NOX P2 — tela: rotas, avisos, janelas e download. */
'use strict';
const TELAS = {};            // nome -> função que desenha a tela
let telaAtual = 'painel';
const VIEWS = ['painel', 'triagem', 'atacado', 'empilhador', 'separacao', 'peso', 'memoria', 'pallets', 'folhas', 'cpedidos', 'expedicao', 'exppainel', 'divergencias', 'relatorios', 'inventario', 'contagem', 'rendimento', 'cadastros', 'seguranca', 'medias', 'historico', 'colaboradores', 'pontuacao'];
function rota() {
  let v = (location.hash || '#painel').slice(1); if (VIEWS.indexOf(v) < 0) v = 'painel';
  if (typeof segPode === 'function' && !segPode(v)) { const p = typeof acPrimeira === 'function' ? acPrimeira() : 'painel'; if (v !== 'painel' || p !== 'painel') aviso('Você não tem permissão para esta tela.', 'bad'); v = p; if (location.hash !== '#' + v) { history.replaceState(null, '', '#' + v); } }
  telaAtual = v;
  const na = document.querySelector('#nav a[data-v="' + v + '"]'), gp = na ? (function (a) { let p = a.previousElementSibling; while (p && p.tagName !== 'H4') p = p.previousElementSibling; return p ? p.textContent : ''; })(na) : '';
  $('crumb').innerHTML = esc(gp) + ' / <b>' + esc(na ? na.textContent.replace(/\s*\d+\s*$/, '').trim() : '') + '</b>';
  VIEWS.forEach(k => { $('v-' + k).hidden = k !== v; });
  document.querySelectorAll('#nav a[data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === v));
  desenhar();
  if (typeof treinoAoAbrir === 'function') treinoAoAbrir(v);
}
function desenhar() {
  if (!S || !M) return;   // ainda carregando os dados
  const foco = chaveFoco(document.activeElement), sel = foco && document.activeElement.selectionStart != null ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
  try { if (TELAS[telaAtual]) TELAS[telaAtual](); } catch (e) { console.error(e); aviso('Erro ao desenhar a tela: ' + e.message, 'bad'); }
  if (typeof acTravarTela === 'function') acTravarTela(telaAtual);   // "só vê": trava o que muda dados
  contadores();
  // o cursor continua no mesmo campo depois de redesenhar (para andar com as setas e o Enter sem se perder)
  if (foco && (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected)) { const n = document.querySelector(foco); if (n) { n.focus({ preventScroll: true }); try { if (sel && n.setSelectionRange) n.setSelectionRange(sel[0], sel[1]); } catch (e) {} } }
}
/* ---------- teclado: setas e Enter andam entre os campos de preenchimento (pedido do Thiago, 06/12) ---------- */
/** Seletor único de um campo pelos atributos data-* e id (para achar o mesmo campo depois de redesenhar).
 *  solto: o elemento já saiu da tela (foi redesenhado) — aí vale também botão. */
function chaveFoco(el, solto) {
  if (!el || el === document.body || !el.closest || !(solto || el.closest('main')) || !(solto ? /^(INPUT|SELECT|TEXTAREA|BUTTON)$/ : /^(INPUT|SELECT|TEXTAREA)$/).test(el.tagName)) return null;
  const at = [...el.attributes].filter(a => a.name.indexOf('data-') === 0 || a.name === 'id'); if (!at.length) return null;
  return el.tagName.toLowerCase() + at.map(a => '[' + a.name + '="' + CSS.escape(a.value) + '"]').join('');
}
const campoNav = el => !!el && el.matches && el.matches('input:not([type=hidden]):not([type=date]):not([type=file]):not([type=radio]):not([type=range]), select') && !el.disabled && !el.readOnly && el.offsetParent !== null;
function colunaDe(td) { let c = 0, x = td; while ((x = x.previousElementSibling)) c += x.colSpan || 1; return c; }
function campoNaCelula(tr, col) { let c = 0; for (const td of tr.children) { const w = td.colSpan || 1; if (col >= c && col < c + w) { return [...td.querySelectorAll('input,select')].find(campoNav) || null; } c += w; } return null; }
/* Sair de um campo grava o que foi digitado e pode redesenhar a tela antes de o cursor chegar aonde a pessoa mandou
   (Tab, Shift+Tab, clique, setas): o destino some da tela e o cursor ficava perdido — ou outro código o levava para
   outro campo, e o que se digitava a seguir ia parar no lugar errado (era o "20012 caixas" da Pesagem, 18/12).
   Por isso o destino é anotado antes da troca e, se o cursor se perdeu, ele vai para o mesmo campo na tela nova. */
let saiuComTab = false;   // true só no instante em que o Tab (para a frente) tira o cursor de um campo: a Pesagem pula de coluna só aí
const FOCAVEIS = 'a[href], button, input, select, textarea, summary, [tabindex]';
function vizinhoTab(de, voltar) {   // o campo aonde o Tab (ou Shift+Tab) vai levar o cursor
  const L = [...document.querySelectorAll(FOCAVEIS)].filter(el => el.tabIndex >= 0 && !el.disabled && el.type !== 'hidden' && el.getClientRects().length && !el.closest('[inert]'));
  const i = L.indexOf(de); return i < 0 ? null : L[i + (voltar ? -1 : 1)] || null;
}
function levarSePerder(destino) {
  const chave = chaveFoco(destino, true); if (!chave) return;
  setTimeout(() => {   // depois que o navegador terminou a troca de campo
    const ativo = document.activeElement; if (ativo && ativo !== document.body && ativo.isConnected) return;   // o cursor chegou em algum lugar: nada a fazer
    const n = document.querySelector('main ' + chave); if (!n) return;
    n.focus(); try { if (n.select && n.type !== 'checkbox') n.select(); } catch (er) {}
  });
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.ctrlKey || e.altKey || e.metaKey) return;
  if (!e.shiftKey) { saiuComTab = true; setTimeout(() => { saiuComTab = false; }); }
  const de = e.target; if (!de || !/^(INPUT|SELECT|TEXTAREA)$/.test(de.tagName) || !de.closest('main')) return;   // só campo de preencher grava ao sair
  const para = vizinhoTab(de, e.shiftKey); if (para) levarSePerder(para);
}, true);
document.addEventListener('mousedown', e => {
  const para = e.target.closest && e.target.closest(FOCAVEIS), de = document.activeElement;
  if (para && para !== de && para.closest('main') && de && /^(INPUT|SELECT|TEXTAREA)$/.test(de.tagName)) levarSePerder(para);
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
    }
  } else {
    const box = t.closest('.flds, .card, section, .mbox') || document.body, L = [...box.querySelectorAll('input,select')].filter(campoNav), i = L.indexOf(t);
    alvo = L[i + (k === 'ArrowUp' || k === 'ArrowLeft' ? -1 : 1)] || null;
  }
  if (!alvo) return;
  e.preventDefault();
  // se a tela foi redesenhada ao sair do campo, o destino virou outro campo, igual: o cursor vai para ele já
  const chave = chaveFoco(alvo);
  alvo.focus();
  if (!alvo.isConnected) { const novo = chave && document.querySelector(chave), ativo = document.activeElement; if (!novo || (ativo && ativo !== document.body && ativo.isConnected)) return; alvo = novo; alvo.focus(); }
  try { if (document.activeElement === alvo && alvo.select && alvo.type !== 'checkbox') alvo.select(); } catch (er) {}
});
function contadores() {
  const T = itens(), cl = T.filter(i => !i.tipo).length, emp = T.filter(i => i.tipo === 'unidade' || i.tipo === 'peso'), ok = emp.filter(i => S.emp[i.cod]).length;
  $('nTri').textContent = cl ? cl : ''; $('nEmp').textContent = emp.length ? ok + '/' + emp.length : '';
  const LP = linhasPeso(), pt = LP.reduce((t, g) => t + g.linhas.length, 0), po = LP.reduce((t, g) => t + g.linhas.filter(x => !vaz(x.H)).length, 0);
  $('nPeso').textContent = pt ? po + '/' + pt : '';
  if (typeof divBadge === 'function') divBadge();
}
let _tToast = null;
function aviso(t, cls) { const el = $('toast'); el.className = 'toast ' + (cls || ''); el.textContent = t; el.hidden = false; clearTimeout(_tToast); _tToast = setTimeout(() => { el.hidden = true; }, cls === 'bad' ? 9000 : 5000); }
/** Janela dentro da página (o navegador do artefato não deixa usar confirm/alert). botoes: [[rótulo, classe, função]] */
function janela(titulo, html, botoes) {
  $('mbox').innerHTML = '<h3>' + esc(titulo) + '</h3><div id="mcorpo">' + html + '</div><div class="mbtn">' + (botoes || [['Fechar', '', null]]).map((b, k) => '<button class="bt ' + (b[1] || '') + '" data-mb="' + k + '">' + esc(b[0]) + '</button>').join('') + '</div>';
  $('modal').hidden = false;
  $('mbox').onclick = e => { const b = e.target.closest('[data-mb]'); if (!b) return; const f = (botoes || [])[Number(b.dataset.mb)]; const r = f && f[2] ? f[2]() : undefined; if (r !== false) fecharJanela(); };
  const p = $('mbox').querySelector('[data-mb]'); if (p) p.focus();
}
function fecharJanela() { $('modal').hidden = true; $('mbox').innerHTML = ''; }
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') fecharJanela(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) fecharJanela(); });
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
function aplicarTema(n) { n = n === 'dark' ? 'dark' : 'light'; const r = document.documentElement; r.dataset.theme = n; try { localStorage.setItem('noxp2-tema', n); } catch (e) {} temaBotao(n); if (window.cena3d) cena3d.cores(); if (telaAtual === 'exppainel') desenhar(); }
/** Um botão só: mostra para qual tema vai trocar (no claro: lua + “Escuro”; no escuro: sol + “Claro”). */
function temaBotao(n) { const b = $('temaSeg'); if (!b) return; const t = n === 'dark' ? 'Claro' : 'Escuro', d = 'Trocar para o tema ' + t.toLowerCase(); $('temaTx').textContent = t; b.title = d; b.setAttribute('aria-label', d); }
$('temaSeg').addEventListener('click', e => { const b = e.target.closest('[data-t]'); aplicarTema(b ? b.dataset.t : document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });
temaBotao(document.documentElement.dataset.theme);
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
function copiarCodigos(cods, onde) { const L = [...new Set(cods.filter(Boolean))]; if (!L.length) { aviso('Nenhum código nesta lista.', 'bad'); return; } copiarTexto(L.join('\n'), L.length + ' código(s) copiado(s)' + (onde ? ' — ' + onde : '') + ', um por linha.'); }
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
document.addEventListener('mouseover', e => { const td = e.target.closest && e.target.closest('td'); if (!td || td.dataset.cpv) return; td.dataset.cpv = cpCelula(td) ? '1' : '0'; if (td.dataset.cpv === '1') td.classList.add('cpTd'); });
function cpDesenhar() { const b = $('cpTog'); if (!b) return; const on = cpLigado(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.title = on ? 'Copiar código: LIGADO. Clique num código (Cód./GTIN) para copiar. Clique aqui para desligar.' : 'Copiar código: desligado. Clique para ligar.'; document.documentElement.classList.toggle('cpOn', on); }
if ($('cpTog')) $('cpTog').addEventListener('click', () => { try { localStorage.setItem(CP_KEY, cpLigado() ? '0' : '1'); } catch (e) {} cpDesenhar(); aviso(cpLigado() ? 'Copiar código ligado: clique num código para copiar.' : 'Copiar código desligado.'); });
cpDesenhar();
