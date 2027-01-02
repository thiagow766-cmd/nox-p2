/* NOX P2 — Contagem de paletes por loja (igual à folha "Contagem de lojas 0.2"):
   quantos paletes saíram para cada loja, quem contou e quem conferiu a saída (duas colunas, 09/12), e as viagens (1ª e 2ª, até 5 caminhões cada).
   Fica guardada por dia em M.contagem[turno] (não some no Novo dia). */
'use strict';
let contData = null, contTurno = null, contCriado = null, ctFoco = null;   // célula com o foco (para continuar nela depois de redesenhar)
const CONT_VIAGENS = 2, CONT_CAMINHOES = 5;
function contDia(d, criar) {
  M.contagem = M.contagem || {};
  if (!M.contagem[d] && criar) M.contagem[d] = { lojas: {}, viagens: Array.from({ length: CONT_VIAGENS }, () => Array.from({ length: CONT_CAMINHOES }, () => ({ cam: '', lojas: '' }))) };
  return M.contagem[d] || null;
}
/** Lojas da folha: a lista da Expedição + as do pedido do dia. */
function contLojas(d) {
  const s = new Set((typeof expM === 'function' ? expM().lojas : []).concat(S.turno === d ? S.recs.map(r => r.dest) : []));
  const c = contDia(d); if (c) Object.keys(c.lojas).forEach(l => s.add(l));
  return [...s].sort((a, b) => Number(a) - Number(b));
}
/** Crachá já impresso (dono, 31/12): fica em M.contagem[dia].crImp[loja] = quantos paletes a loja tinha quando imprimiu. Se a contagem
    mudar, o "Palete 1 de 3" colado no palete não vale mais e a loja volta para a lista de imprimir. */
const crImpresso = (c, l) => n_((c && c.lojas[l] || {}).pal) > 0 && n_(((c && c.crImp) || {})[l]) === n_(c.lojas[l].pal);
function crMarcar(d, ls, sim) { const c = contDia(d, true), I = c.crImp = c.crImp || {}; ls.forEach(l => { if (sim) I[l] = n_((c.lojas[l] || {}).pal); else delete I[l]; }); if (!Object.keys(I).length) delete c.crImp; }
const lojasDoTexto = t => [...new Set(s_(t).split(/[^0-9]+/).filter(Boolean).map(x => String(Number(x))))];
function contTotais(d) {
  const c = contDia(d) || { lojas: {}, viagens: [] }, L = Object.keys(c.lojas).filter(l => n_(c.lojas[l].pal) > 0);
  const pal = L.reduce((a, l) => a + n_(c.lojas[l].pal), 0), semQuem = L.filter(l => !s_(c.lojas[l].quem).trim()).length;
  const nasViagens = new Set(); c.viagens.forEach(v => v.forEach(x => lojasDoTexto(x.lojas).forEach(l => nasViagens.add(l))));
  return { lojas: L.length, pal, semQuem, foraViagem: L.filter(l => !nasViagens.has(l)) };
}
/** Lojas que tinham pedido no dia e ainda estão sem contagem (a contagem dá os pallets dos pontos; 31/12). */
function contFalta(d) {
  const c = contDia(d) || { lojas: {} }, P = ((expDia(d) || {}).pts || {}).it || {}, L = new Set(Object.keys(P).concat(S.turno === d ? S.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest) : []));
  return [...L].filter(l => vaz((c.lojas[l] || {}).pal)).sort((a, b) => Number(a) - Number(b));
}
const fechVale = d => { ptsAplicar(); return nf(ptsDe(d).fech, 2) + ' ponto por pallet'; };
TELAS.contagem = function () {
  if (!contData || contTurno !== S.turno) { const d = S.turno || isoHoje(); if (contData && contTurno && contData !== d) trocaGuardar('cont', trocaDia(TROCA.cont, contData, contCriado, jtCheio((contDia(contData) || {}).lojas))); contData = d; contTurno = S.turno; ctFoco = null; } contCriado = S.criado;   // F-205: depois do Novo dia a contagem vai para o turno novo
  const d = contData, c = contDia(d) || { lojas: {}, viagens: Array.from({ length: CONT_VIAGENS }, () => Array.from({ length: CONT_CAMINHOES }, () => ({ cam: '', lojas: '' }))) };
  const eq = typeof expM === 'function' ? expM().equipe : [], T = contTotais(d), falta = contFalta(d);
  const opt = v => '<option value=""></option>' + eq.map(n => '<option' + (normE(n) === normE(v) ? ' selected' : '') + '>' + esc(n) + '</option>').join('');
  const cel = (g, r, c) => ' data-g="' + g + '" data-r="' + r + '" data-c="' + c + '"';
  let h = faixaTrocaDia(TROCA.cont, d) + topo('Contagem de paletes', 'Quantos paletes saíram para cada loja, quem contou e conferiu a saída, e em qual caminhão de cada viagem. Fica guardada por dia.',
    '<div class="bar" style="margin:0"><label class="f">Dia do turno<input class="in" type="date" id="ctDia" value="' + esc(d) + '"></label>' +
    '<label class="f">Quem contou (todas)<select class="in" id="ctTodos">' + opt('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt" id="ctPdf">' + (typeof ICO !== 'undefined' ? ICO.pdf : '') + 'Folha da contagem (PDF)</button></label>' +
    '<label class="f">&nbsp;<button class="bt" id="ctCam" title="Loja, paletes, quem separou e a câmara onde estão (a câmara se escreve à mão)">' + (typeof ICO !== 'undefined' ? ICO.pdf : '') + 'Folha paletes por câmara (PDF)</button></label></div>');
  // crachá do palete: uma folha A4 por palete contado (Contagem de paletes)
  const comPal = contLojas(d).filter(l => n_((c.lojas[l] || {}).pal) > 0), lojasPal = comPal.filter(l => !crImpresso(c, l)), jaImp = comPal.length - lojasPal.length;
  h += '<div class="card pad" style="margin:0 0 14px"><div class="flds" style="align-items:flex-end"><b style="align-self:center">Crachá do palete</b>' +
    '<label class="f">Conferido por<input class="in" id="ctConf" list="dlCtEq" style="width:190px" value="' + esc(c.confCracha && c.confCracha !== 'P2' ? c.confCracha : '') + '" placeholder="nome (ou em branco para escrever à mão)"></label>' +
    '<label class="f">Loja<select class="in" id="ctCrLoja"><option value="*">' + (jaImp ? 'Todas que faltam (' : 'Todas com paletes (') + lojasPal.length + ')</option>' + lojasPal.map(l => '<option value="' + esc(l) + '">Loja ' + esc(l) + ' — ' + nf(n_(c.lojas[l].pal), 0) + ' palete(s)</option>').join('') + '</select></label>' +
    '<label class="f">&nbsp;<button class="bt pri" id="ctCracha"' + (lojasPal.length ? '' : ' disabled title="' + (jaImp ? 'Todas já foram impressas. Para imprimir de novo, desmarque a loja na tabela abaixo' : 'Informe os paletes de cada loja na tabela abaixo') + '"') + '>' + (typeof ICO !== 'undefined' ? ICO.pdf : '') + 'Crachás dos paletes (PDF)</button></label>' +
    '<span class="hint" style="align-self:center">' + (jaImp ? '<b>' + jaImp + (jaImp > 1 ? ' lojas já impressas' : ' loja já impressa') + '</b> não ' + (jaImp > 1 ? 'aparecem' : 'aparece') + ' aqui. Para imprimir de novo, desmarque na tabela.' : 'Uma folha A4 por palete: número da loja grande, data do turno, conferido por e assinatura.') + (jaImp ? ' <button class="bt sm" id="ctCrLimpa">Desmarcar todas</button>' : '') + '</span></div></div>';
  h += kpis([[T.lojas, 'lojas com paletes'], [nf(T.pal), 'paletes no total'], [T.semQuem, 'sem quem contou', T.semQuem > 0], [T.foraViagem.length, 'lojas fora das viagens', T.foraViagem.length > 0]]);
  h += '<div class="ctg"><div class="card"><div class="hd"><h3>Lojas</h3><span class="sub">Nº de paletes, quem contou, quem conferiu a saída e se o crachá já foi impresso</span></div>' + (falta.length ? '<div class="bd hint" id="ctFalta"><b>' + (falta.length > 1 ? falta.length + ' lojas do pedido sem contagem' : '1 loja do pedido sem contagem') + ':</b> ' + falta.map(esc).join(', ') + '. Até contar, os pontos usam a conta da amarração.</div>' : '') + '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Loja</th><th class="n">Paletes</th><th>Contou</th><th>Conferiu a saída</th><th title="Marque quando o crachá da loja já foi impresso: ela sai da lista de imprimir">Crachá<br>impresso</th></tr></thead><tbody>' +
    contLojas(d).map((l, r) => { const o = c.lojas[l] || {}, el = esc(l); return '<tr><td><b>' + el + '</b></td><td class="n"><input class="in" inputmode="numeric" style="width:80px" data-ctp="' + el + '"' + cel('L', r, 0) + ' value="' + esc(vaz(o.pal) ? '' : o.pal) + '"></td><td><input class="in" list="dlCtEq" autocomplete="off" style="width:140px" data-ctq="' + el + '"' + cel('L', r, 1) + ' value="' + esc(o.quem || '') + '" placeholder="nome"></td><td><input class="in" list="dlCtEq" autocomplete="off" style="width:140px" data-ctk="' + el + '"' + cel('L', r, 2) + ' value="' + esc(o.conf || '') + '" placeholder="nome"></td><td>' + (n_(o.pal) > 0 ? '<label class="ctimp"><input type="checkbox" tabindex="-1" data-cti="' + el + '"' + cel('L', r, 3) + (crImpresso(c, l) ? ' checked' : '') + ' aria-label="Crachá da loja ' + el + ' já impresso">' + (!crImpresso(c, l) && n_((c.crImp || {})[l]) > 0 ? ' <span class="st w" title="A contagem mudou depois de imprimir: o crachá velho diz outro número de paletes">era ' + nf(n_(c.crImp[l]), 0) + '</span>' : '') + '</label>' : '') + '</td></tr>'; }).join('') +
    '</tbody></table></div></div><div>' +
    (() => { let r = -1; return c.viagens.map((v, k) => '<div class="card" style="margin-bottom:14px"><div class="hd"><h3>' + (k + 1) + 'ª viagem</h3><span class="sub">Caminhão (placa ou motorista) e as lojas que ele levou</span><div class="r"><button class="bt sm" data-ctaddc="' + k + '">+ Caminhão</button>' + (k >= CONT_VIAGENS && v.every(x => !x.cam && !x.lojas) ? ' <button class="bt sm" data-ctdelv="' + k + '">Tirar viagem</button>' : '') + '</div></div><div class="bd">' +
      v.map((x, j) => { const ls = lojasDoTexto(x.lojas), pal = ls.reduce((a, l) => a + n_((c.lojas[l] || {}).pal), 0); r++;
        return '<div class="flds ctcam"><label class="f">Caminhão ' + (j + 1) + '<input class="in" data-ctc="' + k + '.' + j + '"' + cel('V', r, 0) + ' value="' + esc(x.cam) + '" placeholder="placa / motorista"></label><label class="f" style="flex:1 1 200px">Lojas<input class="in" data-ctl="' + k + '.' + j + '"' + cel('V', r, 1) + ' value="' + esc(x.lojas) + '" placeholder="ex.: 1 7 12"></label><span class="hint">' + (ls.length ? nf(pal) + ' palete(s)' : '') + '</span></div>'; }).join('') + '</div></div>').join(''); })() +
    '<div class="bar"><button class="bt" id="ctAddV">+ Viagem</button><span class="hint">Setas ↑ ↓ e Enter andam entre as linhas; ← → trocam de coluna; PageDown vem das Lojas para cá e PageUp volta.</span></div>' +
    '<div class="card" style="margin-bottom:14px"><div class="hd"><h3>Frigorífico, transferência e peso</h3><span class="sub">quantos pallets cada um rebateu, contou e puxou · ' + fechVale(d) + '</span></div><div class="bd"><div style="overflow-x:auto"><table class="lt ctFrig"><thead><tr><th>Colaborador</th><th class="n" title="Pallets que rebateu do frigorífico">Rebateu<br>frigorífico</th><th class="n" title="Pallets que contou do frigorífico e pallets de transferência">Contou frig.<br>e transf.</th><th class="n" title="Pallets de peso que puxou">Puxou<br>peso</th><th></th></tr></thead><tbody>' +
      (c.fech || []).map((f, k) => '<tr><td><input class="in" list="dlCtEq" data-cff="' + k + '.nome" value="' + esc(f.nome || '') + '" placeholder="nome" style="width:150px"></td><td class="n"><input class="in" inputmode="numeric" data-cff="' + k + '.reb" value="' + esc(vaz(f.reb) ? '' : f.reb) + '" style="width:62px"></td><td class="n"><input class="in" inputmode="numeric" data-cff="' + k + '.cont" value="' + esc(vaz(f.cont) ? '' : f.cont) + '" style="width:62px"></td><td class="n"><input class="in" inputmode="numeric" data-cff="' + k + '.pux" value="' + esc(vaz(f.pux) ? '' : f.pux) + '" style="width:62px"></td><td><button class="ac" data-cfx="' + k + '">×</button></td></tr>').join('') +
      '</tbody></table></div><div class="bar" style="margin:8px 0 0"><button class="bt sm" id="ctAddF">+ Colaborador</button></div></div></div>' +
    (T.foraViagem.length ? '<p class="hint">Lojas com paletes que ainda não estão em nenhum caminhão: ' + T.foraViagem.map(esc).join(', ') + '</p>' : '') + '</div></div>';
  h += '<datalist id="dlCtEq">' + eq.map(n => '<option value="' + esc(n) + '">').join('') + '</datalist>';
  $('v-contagem').innerHTML = h;
  if (ctFoco) { const f = document.querySelector('#v-contagem [data-g="' + ctFoco.g + '"][data-r="' + ctFoco.r + '"][data-c="' + ctFoco.c + '"]'); if (f) { f.focus(); if (f.select) f.select(); } }
};
// F-269 (25/12): PageDown vai das Lojas para as Viagens e PageUp volta (eram 108 Tab até o 1º caminhão)
$('v-contagem').addEventListener('keydown', e => {
  const t = e.target; if ((e.key !== 'PageDown' && e.key !== 'PageUp') || !t.dataset || !t.dataset.g || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
  const g = e.key === 'PageDown' ? 'V' : 'L'; if (t.dataset.g === g) return;
  const alvo = document.querySelector('#v-contagem [data-g="' + g + '"][data-r="0"][data-c="0"]'); if (!alvo) return;
  // F-271 (25/12): diz à tela onde o cursor vai ANTES de sair (sair grava e redesenha; sem isso o cursor voltava à célula digitada
  // e o número seguinte trocava os paletes da loja)
  e.preventDefault(); ctFoco = { g, r: '0', c: '0' }; alvo.focus(); if (alvo.select) alvo.select(); if (document.activeElement.scrollIntoView) document.activeElement.scrollIntoView({ block: 'nearest' });
});
// teclado: ↑ ↓ Enter mudam de linha; ← → mudam de coluna (no começo/fim do texto)
$('v-contagem').addEventListener('keydown', e => {
  const t = e.target; if (!t.dataset || !t.dataset.g) return;
  let r = Number(t.dataset.r), c = Number(t.dataset.c); const fim = t.selectionStart === undefined || t.selectionStart === null || t.selectionEnd === t.value.length, ini = t.type === 'checkbox' || t.selectionStart === 0 && t.selectionEnd === 0 || (t.selectionStart === 0 && t.selectionEnd === t.value.length);
  if (e.key === 'ArrowDown' || e.key === 'Enter') r++; else if (e.key === 'ArrowUp') r--; else if (e.key === 'ArrowRight' && fim) c++; else if (e.key === 'ArrowLeft' && ini) c--; else return;
  const alvo = document.querySelector('#v-contagem [data-g="' + t.dataset.g + '"][data-r="' + r + '"][data-c="' + c + '"]'); if (!alvo) return;
  e.preventDefault(); ctFoco = { g: t.dataset.g, r, c }; alvo.focus(); if (alvo.select) alvo.select();
});
// F-202/F-203 (25/12): fora da grade não há célula para voltar (antes o cursor pulava para a última célula e o que se digitava caía nela)
$('v-contagem').addEventListener('focusin', e => { const t = e.target; ctFoco = t.dataset && t.dataset.g ? { g: t.dataset.g, r: t.dataset.r, c: t.dataset.c } : null; });
// F-204/F-208 (25/12): pelo teclado, a data e o "Quem contou (todas)" só valem no Enter ou ao sair do campo (antes cada seta ou algarismo já aplicava)
let ctPendente = null;
const ctAdiado = t => t && (t.id === 'ctDia' || t.id === 'ctTodos');
function ctValer() { const t = ctPendente; ctPendente = null; if (t && t.isConnected) t.dispatchEvent(new CustomEvent('change', { bubbles: true, detail: 'ja' })); }
// F-228 (25/12): no Tab e no clique quem escolhe o próximo campo é o navegador; a grade não puxa o cursor de volta
$('v-contagem').addEventListener('keydown', e => { if (e.key === 'Tab') ctFoco = null; });
$('v-contagem').addEventListener('pointerdown', () => { ctFoco = null; });
$('v-contagem').addEventListener('keydown', e => { const t = e.target; if (!ctAdiado(t) || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Escape') { ctPendente = null; delete t.dataset.tecla; t.value = t.id === 'ctDia' ? contData : ''; }   // F-230: Esc desiste
  else if (e.key === 'Enter') { e.preventDefault(); const id = t.id; ctValer(); const n = $(id); if (n) n.focus(); } else if (e.key !== 'Tab') t.dataset.tecla = '1'; });
$('v-contagem').addEventListener('pointerdown', e => { if (ctAdiado(e.target)) delete e.target.dataset.tecla; });
// F-229: com o botão do mouse apertado, espera soltar (redesenhar no meio engolia o clique)
let ctApertado = false;
document.addEventListener('pointerdown', () => { ctApertado = true; }, true);
document.addEventListener('pointerup', () => { ctApertado = false; if (ctPendente && ctPendente !== document.activeElement) setTimeout(ctValer); }, true);
$('v-contagem').addEventListener('focusout', e => { if (ctPendente === e.target && !ctApertado) setTimeout(ctValer); });
/** F-207 (25/12): completa pelo começo do nome (pedido de 10/12), mas não adivinha quando serve a duas pessoas e avisa nome de fora. */
function ctNome(txt) {
  const v = normE(txt); if (!v) return '';
  const eq = expM().equipe, igual = eq.find(x => normE(x) === v); if (igual) return igual;
  const L = eq.filter(x => normE(x).indexOf(v) === 0); if (L.length === 1) return L[0];
  if (L.length > 1) { aviso('"' + txt.trim() + '" serve para ' + L.join(' e ') + ': escreva mais letras.', 'bad'); return null; }
  const n = txt.trim().toUpperCase(); aviso(n + ' não está na equipe. Se foi erro de digitação, corrija.', 'bad'); return n;
}
/** F-427 (26/12): quem está digitando a contagem quando dá 6h da manhã termina no mesmo dia. Só depois de 2 horas sem digitar o dia vira sozinho. */
const CT_ULT = 'noxp2-contando' + (typeof NS_ !== 'undefined' ? NS_ : '');   // fica no navegador: vale também para quem saiu da tela ou deu F5 no meio (F-438)
const contMarcar = () => { try { localStorage.setItem(CT_ULT, S.turno + '|' + Date.now()); } catch (e) {} };
const contEmAndamento = () => { let v = ''; try { v = localStorage.getItem(CT_ULT) || ''; } catch (e) {} const [d, t] = v.split('|'), ha = Date.now() - Number(t); return !!S && d === S.turno && ha >= 0 && ha < 2 * 3600e3; };
/** F-346 (26/12): a tela ficou aberta desde o Novo dia e já é a noite seguinte. O que se digita agora é do turno novo; o dia fechado não muda. */
function ctVirou() {
  if (contData !== S.turno || !turnoEmDia()) return false; const era = contData; contData = contTurno = S.turno; if ($('turno')) $('turno').value = S.turno;
  setTimeout(() => aviso('A contagem agora é do turno de ' + br(S.turno) + '. O dia ' + br(era) + ' ficou como estava.'), 0); return true;
}
$('v-contagem').addEventListener('change', e => {
  const t = e.target;
  if (ctAdiado(t) && t.dataset.tecla && e.detail !== 'ja') { ctPendente = t; return; }
  if (!t.dataset.g) ctFoco = null;
  if (t.id === 'ctDia') { turnoEmDia(); trocaGuardar('cont'); contTurno = S.turno; contData = t.value || S.turno; desenhar(); return; }   // o dia escolhido à mão vale, mesmo se o relógio virou
  const virou = ctVirou(), c = contDia(contData, true); if (contData === S.turno) contMarcar(); if (virou && t.dataset.cff !== undefined) { desenhar(); return; }
  if (t.dataset.cti !== undefined) { crMarcar(contData, [t.dataset.cti], t.checked); salvar(); desenhar(); return; }
  if (t.id === 'ctTodos') { if (!t.value) return; contLojas(contData).forEach(l => { const o = c.lojas[l] = c.lojas[l] || {}; if (n_(o.pal) > 0 && !o.quem) o.quem = t.value; }); salvar(); desenhar(); aviso(t.value + ' marcado nas lojas com paletes que estavam sem nome.'); return; }
  if (t.dataset.ctp !== undefined) { const v = numV(t.value); if (v !== '' && !(/^\d+$/.test(t.value.trim()) && v >= 0)) { aviso('Paletes: só número inteiro.', 'bad'); desenhar(); return; }   // F-210: "1e3" não vira 1000
    if (v > 40) aviso('Loja ' + t.dataset.ctp + ' com ' + v + ' paletes: confira, é muito.', 'bad');
    const o = c.lojas[t.dataset.ctp] = c.lojas[t.dataset.ctp] || {}; o.pal = v; mexiNoDia(contData, 'P|' + t.dataset.ctp); }
  else if (t.dataset.ctq !== undefined || t.dataset.ctk !== undefined) { const l = t.dataset.ctq !== undefined ? t.dataset.ctq : t.dataset.ctk, o = c.lojas[l] = c.lojas[l] || {}, n = ctNome(t.value); if (n === null) { desenhar(); return; }
    o[t.dataset.ctq !== undefined ? 'quem' : 'conf'] = n; mexiNoDia(contData, 'P|' + l); }
  else if (t.dataset.cff !== undefined) { fechMarcar(contData); const [k, f] = t.dataset.cff.split('.'), o = (c.fech = c.fech || [])[Number(k)]; if (!o) return; if (f === 'nome') { const n = ctNome(t.value); if (n === null) { desenhar(); return; } o.nome = n; } else { const v = numV(t.value); if (v !== '' && !(v >= 0 && Number.isInteger(v))) { aviso('Só número inteiro de pallets.', 'bad'); desenhar(); return; } o[f] = v; } mexiNoDia(contData, 'F|' + o.id); }
  else if (t.dataset.ctc !== undefined || t.dataset.ctl !== undefined) { const [k, j] = (t.dataset.ctc || t.dataset.ctl).split('.').map(Number);
    while (c.viagens.length <= k) c.viagens.push([]); while (c.viagens[k].length <= j) c.viagens[k].push({ cam: '', lojas: '' });   // o dia virou com a tela aberta na 3ª viagem: o dia novo ainda não a tem
    c.viagens[k][j][t.dataset.ctc !== undefined ? 'cam' : 'lojas'] = t.value.trim(); mexiNoDia(contData, 'V|' + k + '|' + j);
    if (t.dataset.ctl !== undefined) { const todas = contLojas(contData).map(String), ls = lojasDoTexto(t.value), ruins = ls.filter(l => !todas.includes(String(l))), outras = c.viagens[k].filter((x, i) => i !== j).flatMap(x => lojasDoTexto(x.lojas)).map(String), rep = ls.filter(l => outras.includes(String(l)));   // F-209
      if (ruins.length || rep.length) aviso([ruins.length ? 'Loja que não existe: ' + ruins.join(', ') : '', rep.length ? 'Loja em dois caminhões da mesma viagem: ' + rep.join(', ') : ''].filter(Boolean).join('. ') + '.', 'bad'); } }
  else if (t.id === 'ctConf') { c.confCracha = t.value.trim(); mexiNoDia(contData, 'C'); salvar(); return; }   // F-211: o nome digitado fica
  else return;
  Object.keys(c.lojas).forEach(l => { const o = c.lojas[l]; if (vaz(o.pal) && !o.quem && !o.conf) delete c.lojas[l]; });
  salvar(); desenhar();
});
$('v-contagem').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  ctFoco = null;
  if (b.dataset.trocavolta || b.dataset.trocafica) { trocaGuardar('cont'); if (b.dataset.trocavolta) contData = b.dataset.trocavolta; desenhar(); return; }
  if ((b.id === 'ctAddF' || b.id === 'ctAddV' || b.dataset.cfx !== undefined || b.dataset.ctaddc !== undefined || b.dataset.ctdelv !== undefined) && ctVirou()) { desenhar(); return; }
  if (b.id === 'ctAddF' || b.dataset.cfx !== undefined) { const c = contDia(contData, true); c.fech = c.fech || []; if (b.id === 'ctAddF') c.fech.push(fechNova()); else { fechMarcar(contData); mexiNoDia(contData, 'F|' + (c.fech[Number(b.dataset.cfx)] || {}).id); c.fech.splice(Number(b.dataset.cfx), 1); } salvar(); desenhar();
    if (b.id === 'ctAddF') { const n = document.querySelector('#v-contagem [data-cff="' + (c.fech.length - 1) + '.nome"]'); if (n) n.focus(); } return; }
  if (b.id === 'ctAddV' || b.dataset.ctaddc !== undefined || b.dataset.ctdelv !== undefined) { const c = contDia(contData, true);
    if (b.id === 'ctAddV') c.viagens.push(Array.from({ length: CONT_CAMINHOES }, () => ({ cam: '', lojas: '' })));
    else if (b.dataset.ctaddc !== undefined) c.viagens[Number(b.dataset.ctaddc)].push({ cam: '', lojas: '' });
    else { const k = Number(b.dataset.ctdelv), T = contData === S.turno ? (((S.diaTinha || {})[contData] || {}).cont || {}).viagens || [] : [];   // o caminhão é reconhecido pelo lugar: tirar a viagem empurraria o de outro turno (F-475)
      if (T.slice(k).some(v => v.some(camTem))) { aviso('Não tirei a ' + (k + 1) + 'ª viagem: dali para baixo há caminhão de outro turno neste dia.', 'bad'); return; }
      c.viagens.splice(k, 1); }
    salvar(); desenhar();
    if (b.dataset.ctdelv === undefined) { const k = b.id === 'ctAddV' ? c.viagens.length - 1 : Number(b.dataset.ctaddc), n = document.querySelector('#v-contagem [data-ctc="' + k + '.' + (b.id === 'ctAddV' ? 0 : c.viagens[k].length - 1) + '"]'); if (n) n.focus(); } return; }
  if (b.id === 'ctCracha') { const c = contDia(contData, true), nome = $('ctConf').value.trim(), lj = $('ctCrLoja').value; if (!lj) { aviso('A loja escolhida mudou em outro PC. Escolha de novo a loja do crachá.', 'bad'); $('ctCrLoja').focus(); return; } c.confCracha = nome; salvar();
    const ls = contLojas(contData).filter(l => n_((c.lojas[l] || {}).pal) > 0 && (lj === '*' ? !crImpresso(c, l) : l === lj)); if (!ls.length) { aviso('Nenhuma loja com paletes contados.', 'bad'); return; }
    const doc = crachasPdf(contData, ls, nome); if (doc && await baixarArquivo('CRACHAS_PALETES_' + (lj === '*' ? '' : 'LOJA_' + lj + '_') + contData.split('-').reverse().join('-') + '.pdf', doc.output('arraybuffer')) && !(typeof acSoVerAgora === 'function' && acSoVerAgora())) {
      crMarcar(contData, ls, true); salvar(); desenhar(); aviso('Crachás salvos. ' + (ls.length > 1 ? 'As ' + ls.length + ' lojas ficaram marcadas como impressas' : 'A loja ' + ls[0] + ' ficou marcada como impressa') + '. Se a impressora falhar, desmarque na tabela.'); }
    return; }
  if (b.id === 'ctCrLimpa') { crMarcar(contData, Object.keys((contDia(contData, true).crImp) || {}), false); salvar(); desenhar(); const n = $('ctCracha'); if (n) n.focus(); aviso('Todas as lojas voltaram para a lista de imprimir.'); return; }
  if (b.id === 'ctCam') { const doc = gerarPdf([folhaCamara(contData)], 'p'); if (doc) await baixarArquivo('PALETES_POR_CAMARA_' + contData.split('-').reverse().join('-') + '.pdf', doc.output('arraybuffer')); return; }
  if (b.id !== 'ctPdf') return;
  const doc = gerarPdf([folhaContagem(contData)], 'p'); if (doc) await baixarArquivo('CONTAGEM_DE_PALETES_' + contData.split('-').reverse().join('-') + '.pdf', doc.output('arraybuffer'));
});
/** Crachás dos paletes: uma página A4 por palete contado de cada loja. */
function crachasPdf(d, lojas, nome) {
  if (!window.jspdf) { aviso(semLib('o gerador de PDF'), 'bad'); return null; }
  const c = contDia(d) || { lojas: {} }, doc = new jspdf.jsPDF({ unit: 'pt', format: 'a4' }), W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), M0 = 40;
  const dia = typeof dataLonga === 'function' ? dataLonga(d) : br(d), ent = br(isoD(new Date(new Date(d + 'T12:00:00').getTime() + 864e5))); let pg = 0;
  lojas.forEach(l => { const n = Math.max(1, Math.round(n_((c.lojas[l] || {}).pal)));
    for (let k = 1; k <= n; k++) {
      if (pg++) doc.addPage();
      doc.setTextColor(17); doc.setDrawColor(17);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(30); doc.text('P2', M0, 62);   // crachá de identificação: só "P2" (sem logo e sem nome — pedido do dono)
      doc.setFont('helvetica', 'bold'); doc.setFontSize(22); doc.text('Palete ' + k + ' de ' + n, W - M0, 58, { align: 'right' });
      doc.setLineWidth(2); doc.line(M0, 84, W - M0, 84);
      doc.setFontSize(34); doc.text('LOJA', W / 2, 190, { align: 'center' });
      const tam = String(l).length <= 2 ? 330 : String(l).length === 3 ? 240 : 180; doc.setFontSize(tam); doc.text(String(l), W / 2, 190 + tam * 0.78, { align: 'center' });
      const y0 = 590; doc.setLineWidth(1); doc.line(M0, y0 - 30, W - M0, y0 - 30);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text('Turno de ' + dia, W / 2, y0, { align: 'center' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.text('Entrega ' + ent, W / 2, y0 + 22, { align: 'center' });
      doc.setFontSize(15); doc.text('Conferido por:', M0, y0 + 85); doc.setFont('helvetica', 'bold'); doc.setFontSize(22); if (nome) doc.text(nome, M0 + 112, y0 + 85); else { doc.setLineWidth(1); doc.line(M0 + 112, y0 + 88, W - M0, y0 + 88); }
      doc.setFont('helvetica', 'normal'); doc.setFontSize(15); doc.text('Assinatura:', M0, y0 + 160); doc.setLineWidth(1); doc.line(M0 + 95, y0 + 162, W - M0, y0 + 162);
      doc.setFontSize(8); doc.setTextColor(110); doc.text('P2 · gerado em ' + new Date().toLocaleString('pt-BR') + ' · loja ' + l + ' · palete ' + k + '/' + n, W / 2, H - 22, { align: 'center' });
    } });
  return doc;
}
/** Folha paletes por câmara (13/12): loja, paletes (contados; sem contagem, pela amarração), quem separou e a câmara (à mão). */
function folhaCamara(d) {
  const c = contDia(d) || { lojas: {} }, hoje = S.turno === d, calc = hoje && typeof palCalcLojas === 'function' ? palCalcLojas() : {};
  const pal = l => { const v = (c.lojas[l] || {}).pal, r = n_(v); if (r > 0 || (v !== undefined && v !== null && v !== '')) return { n: r, real: true }; const p = typeof pallLoja === 'function' ? pallLoja(d, l) : { n: 0 }; if (p.n > 0) return p; const k = n_(calc[l]); return { n: k > 0 ? Math.ceil(k) : 0, real: false }; };
  const quem = l => { let L = []; if (hoje && typeof equipeSep === 'function') L = equipeSep(l, 'u').concat(equipeSep(l, 'p', true));
    if (!L.length && typeof expDia === 'function') { const r = ((expDia(d) || {}).L || {})[l] || {}; L = ['sep', 'atac', 'pesos'].flatMap(k => typeof lerCelula === 'function' ? lerCelula(r[k]).nomes : []); }
    return [...new Set(L)].join(', '); };
  let ls = contLojas(d).filter(l => pal(l).n > 0); if (!ls.length) ls = contLojas(d);
  const tot = ls.reduce((a, l) => a + pal(l).n, 0);
  return { titulo: 'Paletes por câmara', sub: (typeof dataLonga === 'function' ? dataLonga(d) : br(d)) + (tot ? ' · ' + nf(tot, 0) + ' paletes em ' + ls.length + ' lojas' : '') + ' · ~ = pela amarração (sem contagem)', blocos: [
    { cols: ['Loja', 'Paletes', 'Quem separou', 'Câmara'], w: [60, 70, 0, 150], num: [1], fonte: 12, alto: 28,
      rows: ls.map(l => { const p = pal(l); return R([String(l).padStart(2, '0'), p.n ? (p.real ? '' : '~ ') + nf(p.n, 0) : '', quem(l), '']); }) }] };
}
/** Folha da contagem (igual à de papel: lojas com o espaço da contagem e as viagens com os caminhões). */
function folhaContagem(d) {
  const c = contDia(d) || { lojas: {}, viagens: Array.from({ length: CONT_VIAGENS }, () => Array.from({ length: CONT_CAMINHOES }, () => ({ cam: '', lojas: '' }))) }, T = contTotais(d);
  return { titulo: 'Contagem de paletes por loja', sub: (typeof dataLonga === 'function' ? dataLonga(d) : br(d)) + (T.pal ? ' · ' + nf(T.pal) + ' paletes em ' + T.lojas + ' lojas' : ''), blocos: [
    { titulo: 'Lojas', cols: ['Loja', 'Paletes', 'Contou', 'Conferiu a saída'], w: [60, 70, 0, 0], num: [1], fonte: 10, alto: 19, rows: contLojas(d).map(l => { const o = c.lojas[l] || {}; return R([String(l).padStart(2, '0') + '-', vaz(o.pal) ? '' : String(o.pal), o.quem || '', o.conf || '']); }) }]
    .concat(c.viagens.map((v, k) => ({ titulo: (k + 1) + 'ª viagem', cols: ['Caminhão', 'Lojas', 'Paletes'], w: [170, 0, 70], num: [2], fonte: 10, alto: 22,
      rows: v.map(x => { const ls = lojasDoTexto(x.lojas), pal = ls.reduce((a, l) => a + n_((c.lojas[l] || {}).pal), 0); return R([x.cam || '', x.lojas || '', ls.length ? nf(pal) : '']); }) }))) };
}
// também em Folhas e PDFs (sem filtro por loja)
/** Folha completa por loja (11/12): contagem do conferente, paletes do peso, frigorífico e transferência (palete fechado e caixa). */
function folhaContagemCompleta(d) {
  const c = contDia(d) || { lojas: {} }, obs = d === S.turno ? (S.obs || {}) : {}, palPeso = {};
  if (d === S.turno && typeof linhasPeso === 'function') linhasPeso().forEach(g => g.linhas.forEach(x => { const n = Array.isArray(x.pal) ? x.pal.length : 0; if (n) palPeso[g.loja] = (palPeso[g.loja] || 0) + n; }));
  const q = (l, ch) => { const o = obs[l] || {}, v = n_((o.q || {})[ch]); return v > 0 ? nf(v, 0) : (obsTem(o[ch.split('.')[0]], ch.split('.')[1]) ? 'sim' : ''); };
  const T = [0, 0, 0, 0, 0, 0], soma = (k, v) => { T[k] += n_(v); };
  const rows = contLojas(d).map(l => { const o = c.lojas[l] || {}, lin = [String(l).padStart(2, '0') + '-', vaz(o.pal) ? '' : String(o.pal), o.quem || '', o.conf || '', palPeso[l] ? String(palPeso[l]) : '', q(l, 'frig.pal'), q(l, 'frig.cx'), q(l, 'transf.pal'), q(l, 'transf.cx')];
    soma(0, o.pal); soma(1, palPeso[l]); [5, 6, 7, 8].forEach((k, j) => soma(j + 2, /^\d/.test(lin[k]) ? lin[k] : 0)); return R(lin); });
  rows.push(R(['TOTAL', nf(T[0], 0), '', '', nf(T[1], 0), nf(T[2], 0), nf(T[3], 0), nf(T[4], 0), nf(T[5], 0)], 'tot'));
  return { titulo: 'Contagem completa por loja', sub: (typeof dataLonga === 'function' ? dataLonga(d) : br(d)) + ' · em branco, serve para preencher à mão', blocos: [
    { cols: ['Loja', 'Paletes contados', 'Contou', 'Conferiu a saída', 'Paletes do peso', 'Frig. paletes fechados', 'Frig. caixas', 'Transf. paletes', 'Transf. caixas'], w: [40, 58, 0, 0, 56, 62, 50, 56, 50], num: [1, 4, 5, 6, 7, 8], fonte: 9, alto: 18, rows }] };
}
FOLHAS.contDet = { nome: 'Contagem completa por loja (contagem, peso, frigorífico e transferência)', ori: 'l', semFiltro: true, nota: 'Por loja: paletes contados, quem contou e conferiu a saída, paletes do peso (marcados na Pesagem), frigorífico e transferência (palete fechado e caixas, da Separação).', fazer() { return folhaContagemCompleta(S.turno || isoHoje()); } };
FOLHAS.cont = { nome: 'Contagem de paletes por loja (dia do turno)', ori: 'p', semFiltro: true, nota: 'Lojas com o nº de paletes e quem contou, e as viagens com os caminhões. Em branco, serve para preencher à mão.', fazer() { return folhaContagem(S.turno || isoHoje()); } };
