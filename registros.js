/* NOX P2 — registros de cada dia e justificativas (pedido do Thiago, 07/12/2026).
   Os pontos dependem de registros que foram entrando no app aos poucos (contagem de paletes, quem desceu,
   frigorífico/transferência/peso…). Para cada dia com expedição lançada, o app confere o que foi registrado.
   O que faltar pede uma justificativa (motivo + texto). Aparece no Painel da expedição ("Registros do período"),
   no PDF dos Relatórios e como aviso no Painel do dia. Só o administrador escreve as justificativas.
   Fica em M.regJust[dia][registro] = { m: motivo, t: texto, por, em }. */
'use strict';
// [chave, nome curto, nome completo, tem o registro no dia d?]
const REG_ITENS = [
  ['cont', 'Contagem', 'Contagem de paletes', d => { const c = (M.contagem || {})[d]; return !!c && Object.values(c.lojas || {}).some(o => n_(o.pal) > 0); }],
  ['amar', 'Amarração', 'Pallets pela amarração (turno feito no app)', d => { const p = (expDia(d) || {}).pts; return !!p && Object.keys(p.pal || {}).length > 0; }],
  ['desc', 'Quem desceu', 'Quem desceu os pallets (Empilhador)', d => { const p = (expDia(d) || {}).pts; return !!p && Object.keys(p.pux || {}).length > 0; }],
  ['frig', 'Frig./transf./peso', 'Frigorífico, transferência e peso (Contagem de paletes)', d => ((M.contagem || {})[d] || {}).fech ? (M.contagem[d].fech || []).some(f => n_(f.reb) + n_(f.cont) + n_(f.pux) > 0) : false],
  ['conf', 'Conf. saída', 'Conferência de saída (Conf. total na Expedição)', d => Object.values((expDia(d) || {}).L || {}).some(r => s_(r.cTot).trim())],
  ['div', 'Divergências', 'Divergências do dia lançadas', d => (M.div || []).some(x => x.turno === d)]
];
const REG_MOTIVOS = [
  ['naoexist', 'A função ainda não existia no app'],
  ['naoteve', 'Não teve no dia (ex.: sem frigorífico, sem divergência)'],
  ['naofeito', 'Não foi feito / esqueceram de lançar'],
  ['papel', 'Feito fora do app (papel ou planilha)'],
  ['semaut', 'Divergência respondida sem a autorização do conferente'],
  ['outro', 'Outro motivo']
];
const regMotivo = m => (REG_MOTIVOS.find(x => x[0] === m) || [m, m])[1];
const regJust = (d, k) => (((M.regJust || {})[d]) || {})[k] || null;
/** Situação de um registro no dia: 'ok' (tem), 'just' (falta, mas justificado), 'falta', 'aberto' (turno do dia ainda em andamento). */
function regSit(d, k) {
  const it = REG_ITENS.find(x => x[0] === k); let tem = false; try { tem = it[3](d); } catch (e) { tem = false; }
  if (tem) return 'ok'; if (regJust(d, k)) return 'just'; if (S && S.turno === d) return 'aberto'; return 'falta';
}
/** Linhas do período: um dia por linha, com a situação de cada registro. */
function regPeriodo(datas) {
  return datas.slice().sort().map(d => { const s = {}; REG_ITENS.forEach(it => { s[it[0]] = regSit(d, it[0]); }); return { d, s, faltas: REG_ITENS.filter(it => s[it[0]] === 'falta').length }; });
}
/** Quantos registros faltam sem justificativa nos dias lançados (para o aviso do Painel do dia). */
function regFaltasTotal() { try { return regPeriodo(datasExp()).reduce((a, x) => a + x.faltas, 0); } catch (e) { return 0; } }
/** Quadro do Painel da expedição. */
function quadroRegistrosHtml(datas) {
  const L = regPeriodo(datas); if (!L.length) return '';
  const adm = typeof segAdmin !== 'function' || segAdmin(), nF = L.reduce((a, x) => a + x.faltas, 0), nJ = L.reduce((a, x) => a + REG_ITENS.filter(it => x.s[it[0]] === 'just').length, 0);
  const cel = (d, k, s) => { const j = regJust(d, k), a = ' data-rjd="' + esc(d + '|' + k) + '"';
    if (s === 'ok') return '<td class="rg ok" title="Registrado">✓</td>';
    if (s === 'aberto') return '<td class="rg ab" title="Turno em andamento">…</td>';
    if (s === 'just') return '<td class="rg"><' + (adm ? 'button' : 'span') + ' class="rgJ"' + (adm ? a : '') + ' title="' + esc(regMotivo(j.m) + (j.t ? ' — ' + j.t : '') + ' (' + (j.por || '') + ')') + '">justificado</' + (adm ? 'button' : 'span') + '></td>';
    return '<td class="rg"><' + (adm ? 'button' : 'span') + ' class="rgF"' + (adm ? a : '') + ' title="Sem registro neste dia' + (adm ? ' — clique para justificar' : '') + '">falta</' + (adm ? 'button' : 'span') + '></td>'; };
  return '<div class="card" id="regCard" style="margin-bottom:16px"><div class="hd"><h3>Registros do período</h3><span class="sub">o que foi registrado em cada dia · ' +
    (nF ? '<b class="rgFt">' + nF + ' sem justificativa</b>' : 'nada pendente') + (nJ ? ' · ' + nJ + ' justificado(s)' : '') + '</span></div>' +
    '<div class="tw" style="border:0;box-shadow:none"><table class="lt rgT"><thead><tr><th>Dia</th>' + REG_ITENS.map(it => '<th title="' + esc(it[2]) + '">' + esc(it[1]) + '</th>').join('') + '</tr></thead><tbody>' +
    L.map(x => '<tr><td><b>' + esc(dataLonga(x.d)) + '</b></td>' + REG_ITENS.map(it => cel(x.d, it[0], x.s[it[0]])).join('') + '</tr>').join('') + '</tbody></table></div>' +
    '<div class="bd hint">Sem o registro, os pontos daquele dia ficam incompletos. ' + (adm ? 'Clique em <b>falta</b> para escrever a justificativa (dá para aplicar a todos os dias do período de uma vez).' : 'As justificativas são escritas pelo administrador.') + '</div></div>';
}
/** Janela de justificativa de um registro (com opção de aplicar a todos os dias do período que estão sem ele). */
function regJustificar(d, k, datas) {
  const it = REG_ITENS.find(x => x[0] === k), j = regJust(d, k) || {}, outros = (datas || []).filter(x => x !== d && regSit(x, k) === 'falta');
  janela('Justificar: ' + it[2], '<p><b>' + esc(dataLonga(d)) + '</b> — sem ' + esc(it[2].toLowerCase()) + '.</p>' +
    '<label class="f">Motivo<select class="in" id="rgM">' + REG_MOTIVOS.map(m => '<option value="' + m[0] + '"' + (j.m === m[0] ? ' selected' : '') + '>' + esc(m[1]) + '</option>').join('') + '</select></label>' +
    '<label class="f" style="margin-top:8px">Explicação' + ' <span class="hint">(obrigatória em “Outro motivo”)</span><textarea class="in" id="rgT" rows="3" style="width:100%" placeholder="ex.: não teve pallet de frigorífico; separação feita na folha de papel">' + esc(j.t || '') + '</textarea></label>' +
    (outros.length ? '<label class="perm" style="margin-top:8px"><input type="checkbox" id="rgTodos"> Aplicar também aos outros ' + outros.length + ' dia(s) do período sem este registro</label>' : '') +
    (j.m ? '<p class="hint">Justificado por ' + esc(j.por || '') + ' em ' + esc(j.em ? new Date(j.em).toLocaleString('pt-BR') : '') + '.</p>' : ''),
    [['Salvar', 'pri', () => { const m = $('rgM').value, t = $('rgT').value.trim(); if (m === 'outro' && !t) { aviso('Escreva a explicação do outro motivo.', 'bad'); return false; }
      const quem = typeof quemAgora === 'function' ? quemAgora() : '', em = new Date().toISOString(), dias = [d].concat($('rgTodos') && $('rgTodos').checked ? outros : []);
      M.regJust = M.regJust || {}; dias.forEach(x => { (M.regJust[x] = M.regJust[x] || {})[k] = { m, t, por: quem, em }; });
      if (typeof segLog === 'function') segLog('justificou ' + it[1] + ' em ' + dias.length + ' dia(s): ' + regMotivo(m)); salvar(); desenhar(); aviso('Justificativa salva em ' + dias.length + ' dia(s).'); }],
     j.m ? ['Tirar a justificativa', 'dng', () => { delete M.regJust[d][k]; if (!Object.keys(M.regJust[d]).length) delete M.regJust[d]; salvar(); desenhar(); }] : ['Cancelar', '', null]].concat(j.m ? [['Cancelar', '', null]] : []));
}
/** Bloco do PDF (Relatórios): só os dias/registros que faltaram, com a justificativa. */
function blocosRegistros(datas) {
  const rows = []; regPeriodo(datas).forEach(x => REG_ITENS.forEach(it => { const s = x.s[it[0]]; if (s !== 'falta' && s !== 'just') return; const j = regJust(x.d, it[0]);
    rows.push(R([br(x.d).slice(0, 5), it[2], s === 'just' ? regMotivo(j.m) + (j.t ? ' — ' + j.t : '') : 'SEM JUSTIFICATIVA'], s === 'falta' ? 'pz' : '')); }));
  return rows.length ? [{ titulo: 'Dias sem registro (os pontos desses dias ficam incompletos)', cols: ['Dia', 'Registro', 'Justificativa'], w: [40, 210, 0], num: [], fonte: 8.5, rows }] : [];
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-rjd]'); if (!b || !(typeof segAdmin !== 'function' || segAdmin())) return;
  const [d, k] = b.dataset.rjd.split('|'), O = typeof opcoesPainel === 'function' ? opcoesPainel(ppKind) : [], per = O.find(o => o.id === ppId) || O[0];
  regJustificar(d, k, per ? per.datas : [d]);
});
