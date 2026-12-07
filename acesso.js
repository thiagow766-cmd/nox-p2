/* NOX P2 — cargos e permissões por tela (pedido do Thiago, 07/12/2026).
   - Cada função (tela) do app tem 3 níveis: 0 = não vê · 1 = só vê · 2 = vê e mexe.
   - Cargos: Encarregado, Expedição, Separação e Conferente. O administrador vê e mexe em tudo.
   - Cada cargo tem as suas permissões (aba "Cargos e permissões" em Segurança e login). Quem entra recebe as do cargo;
     o administrador pode ajustar pessoa a pessoa (o ajuste vale só para aquela pessoa).
   - "Só vê": a tela abre, os filtros e os PDFs funcionam, mas os campos e botões que mudam dados ficam travados.
   Sem login ativado o app é de uma pessoa só e tudo fica liberado. */
'use strict';
const AC_NIV = ['Não vê', 'Só vê', 'Vê e mexe'];
// [tela, nome, grupo, nível máximo, o que é]
const AC_FUN = [
  ['painel', 'Painel do dia', 'Turno', 1, 'Resumo do turno: lojas, caixas, pallets, alertas e o que falta fazer.'],
  ['triagem', 'Triagem', 'Turno', 2, 'Importar os PDFs do Bluesoft, classificar os produtos e começar um Novo dia.'],
  ['atacado', 'Pedidos de atacado', 'Turno', 2, 'Pedidos por caixa com as lojas definidas.'],
  ['empilhador', 'Empilhador', 'Turno', 2, 'Quantas caixas descer e a montagem dos pallets.'],
  ['separacao', 'Separação das lojas', 'Turno', 2, 'Quem separou cada loja e os itens não separados.'],
  ['peso', 'Pesagem', 'Turno', 2, 'Peso bruto, caixas e tara do palete de cada pré-transferência.'],
  ['memoria', 'Memória de cálculo', 'Turno', 2, 'Memória por loja e resumo para a nota.'],
  ['pallets', 'Pallets 3D', 'Turno', 1, 'Desenho 3D da montagem dos pallets.'],
  ['folhas', 'Folhas e PDFs', 'Turno', 1, 'Imprimir as folhas do turno (separação, balança, empilhador…).'],
  ['expedicao', 'Expedição do dia', 'Controle', 2, 'Lançamento da expedição: separadores, caixas, peso e pallets por loja.'],
  ['exppainel', 'Painel da expedição', 'Controle', 1, 'Gráficos e números da expedição do mês.'],
  ['pontos', 'Pontos e índice de acerto', 'Controle', 1, 'Pontos da equipe, índice de acerto e “Quem mais fez” (no Painel da expedição, Relatórios e Modo TV).'],
  ['cpedidos', 'Controle de pedidos', 'Controle', 2, 'Pedido × enviado por loja e produto.'],
  ['divergencias', 'Divergências', 'Controle', 2, 'Reclamações das lojas por NF e produto.'],
  ['relatorios', 'Relatórios', 'Controle', 1, 'Relatórios do dia, da semana e do mês.'],
  ['contagem', 'Contagem de paletes', 'Controle', 2, 'Paletes por loja, viagens, caminhões e crachás dos paletes.'],
  ['rendimento', 'Rendimento carne', 'Controle', 2, 'Rendimento, custo e margem dos cortes do açougue.'],
  ['inventario', 'Inventário', 'Controle', 2, 'Inventário do açougue, palete por palete.'],
  ['cadastros', 'Banco de tara e paletização', 'Cadastros', 2, 'Banco de tara, paletização e memória de produtos (backup continua só do administrador).'],
  ['medias', 'Médias de caixa', 'Cadastros', 2, 'Médias líquida e de caixa cheia de cada produto.'],
  ['historico', 'Histórico de dias', 'Cadastros', 1, 'Turnos guardados e resumo de cada dia.']
];
const AC_CARGO_NOMES = [['encarregado', 'Encarregado'], ['expedicao', 'Expedição'], ['separacao', 'Separação'], ['conferente', 'Conferente']];
// permissões que já vêm em cada cargo (o administrador muda na aba "Cargos e permissões")
const AC_PADRAO = {
  encarregado: { painel: 1, triagem: 2, atacado: 2, empilhador: 2, separacao: 2, peso: 2, memoria: 2, pallets: 1, folhas: 1, expedicao: 2, exppainel: 1, divergencias: 1, contagem: 2, historico: 1 },
  expedicao: { painel: 1, separacao: 1, peso: 1, pallets: 1, folhas: 1, expedicao: 2, exppainel: 1, divergencias: 1, contagem: 2 },
  separacao: { painel: 1, triagem: 1, empilhador: 1, separacao: 1, peso: 2, pallets: 1, folhas: 1, contagem: 1 },
  conferente: { painel: 1, separacao: 1, peso: 2, memoria: 1, pallets: 1, folhas: 1, expedicao: 1, divergencias: 2, contagem: 2 }
};
const acNomeCargo = k => (AC_CARGO_NOMES.find(c => c[0] === k) || [k, 'Encarregado'])[1];
const acFun = k => AC_FUN.find(f => f[0] === k);
/** Permissões de cada cargo (guardadas nos cadastros; o que não foi mexido vem do padrão). */
function acCargos() {
  const g = (M && M.cargos) || {}, r = {};
  AC_CARGO_NOMES.forEach(c => { r[c[0]] = Object.assign({}, AC_PADRAO[c[0]], g[c[0]] || {}); });
  return r;
}
/** Usuário antigo (antes dos cargos) vira Encarregado; o que estava liberado a mais vira ajuste dele. */
function acUsuario(u) {
  if (!u || u.papel === 'admin' || u.cargo) return u;
  u.cargo = 'encarregado'; u.ajuste = u.ajuste || {};
  (u.perm || []).forEach(k => { const f = acFun(k); if (f) u.ajuste[k] = f[3]; });
  if (u.ajuste.pontos && !u.ajuste.exppainel) u.ajuste.exppainel = 1;
  return u;
}
/** Nível de uma pessoa numa tela, pelo cargo + ajuste dela. */
function acNivelDe(u, v) {
  if (!u || u.papel === 'admin') return 2;
  acUsuario(u); const f = acFun(v); if (!f) return 0;
  const aj = u.ajuste || {}, n = aj[v] != null ? aj[v] : (acCargos()[u.cargo] || {})[v];
  return Math.max(0, Math.min(f[3], Number(n) || 0));
}
/** Nível de quem está usando agora. Sem login: tudo liberado. */
function acNivel(v) {
  if (typeof SEG === 'undefined' || !SEG.on) return 2;
  if (!SEG.user || SEG.user.papel === 'admin') return 2;
  if (v === 'seguranca') return 1;   // só para trocar a própria senha
  return acNivelDe(SEG.user, v);
}
/** Primeira tela que a pessoa pode abrir (para não cair numa tela proibida). */
function acPrimeira() { const f = AC_FUN.find(x => acNivel(x[0]) >= 1); return f ? f[0] : 'seguranca'; }
function acResumo(u) {
  const n = AC_FUN.map(f => acNivelDe(u, f[0])), m = n.filter(x => x === 2).length, s = n.filter(x => x === 1).length;
  return 'mexe em ' + m + ' · só vê ' + s;
}
/** Linhas da tabela de permissões (cargos ou pessoa). cel(f) devolve o HTML da(s) célula(s). */
function acTabela(cab, cel) {
  let g = '', h = '<div class="tw acTab"><table class="lt"><thead><tr><th>Função do app</th>' + cab + '</tr></thead><tbody>';
  AC_FUN.forEach(f => { if (f[2] !== g) { g = f[2]; h += '<tr class="acGr"><td colspan="9"><b>' + esc(g) + '</b></td></tr>'; }
    h += '<tr><td><b>' + esc(f[1]) + '</b><br><span class="hint">' + esc(f[4]) + '</span></td>' + cel(f) + '</tr>'; });
  return h + '</tbody></table></div>';
}
function acSel(attr, v, max, marca) {
  return '<select class="in acN' + v + (marca ? ' acAj' : '') + '" ' + attr + '>' + AC_NIV.slice(0, max + 1).map((t, k) => '<option value="' + k + '"' + (k === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>';
}
/** Aba "Cargos e permissões": cada cargo × cada função. */
function acCargosHtml() {
  const C = acCargos();
  return '<div class="card pad" style="margin-bottom:14px"><h3>Cargos e permissões</h3><p class="hint" style="margin:4px 0 0">Escolha, para cada cargo, o que a pessoa <b>não vê</b>, <b>só vê</b> (abre e imprime, sem mudar nada) ou <b>vê e mexe</b>. Quem tem o cargo recebe isso ao entrar. Para mudar só uma pessoa, use <b>Permissões</b> na aba Pessoas. O administrador vê e mexe em tudo.' + (SEG.on ? '' : ' <b>Vale depois de ativar o login.</b>') + '</p>' +
    '<div class="bar" style="margin:10px 0 0"><button class="bt" id="acPadrao">Voltar ao padrão do app</button></div></div>' +
    acTabela(AC_CARGO_NOMES.map(c => '<th>' + esc(c[1]) + '</th>').join(''), f => AC_CARGO_NOMES.map(c => '<td>' + acSel('data-acc="' + c[0] + '|' + f[0] + '"', Math.min(f[3], Number(C[c[0]][f[0]]) || 0), f[3]) + '</td>').join(''));
}
/** Janela de permissões de uma pessoa: começa igual ao cargo; o que for diferente fica marcado. */
function acPessoa(u) {
  acUsuario(u); const C = acCargos();
  const corpo = () => '<label class="f" style="margin-bottom:10px">Cargo<select class="in" id="acPC">' + AC_CARGO_NOMES.map(c => '<option value="' + c[0] + '"' + (c[0] === u.cargo ? ' selected' : '') + '>' + esc(c[1]) + '</option>').join('') + '</select></label>' +
    '<p class="hint">Marcado em amarelo = diferente do cargo (só para ' + esc(u.nome) + ').</p>' +
    acTabela('<th>' + esc(u.nome) + '</th>', f => { const v = acNivelDe(u, f[0]), cg = Math.min(f[3], Number(C[u.cargo][f[0]]) || 0); return '<td>' + acSel('data-apu="' + f[0] + '"', v, f[3], v !== cg) + '</td>'; });
  janela('Permissões de ' + u.nome, '<div id="acPCorpo">' + corpo() + '</div>', [
    ['Salvar', 'pri', () => { segLog('mudou as permissões de ' + u.nome + ' (' + acResumo(u) + ')'); salvarJa(); desenhar(); }],
    ['Igual ao cargo', '', () => { u.ajuste = {}; $('acPCorpo').innerHTML = corpo(); return false; }],
    ['Fechar', '', () => { salvarJa(); desenhar(); }]]);
  $('acPCorpo').onchange = e => { const t = e.target;
    if (t.id === 'acPC') { u.cargo = t.value; u.ajuste = {}; $('acPCorpo').innerHTML = corpo(); return; }
    if (t.dataset.apu) { const k = t.dataset.apu, v = Number(t.value), cg = Math.min(acFun(k)[3], Number(acCargos()[u.cargo][k]) || 0); u.ajuste = u.ajuste || {};
      if (v === cg) delete u.ajuste[k]; else u.ajuste[k] = v; t.className = 'in acN' + v + (v !== cg ? ' acAj' : ''); } };
}
document.addEventListener('change', e => {
  const t = e.target; if (!t.dataset || !t.dataset.acc || !segAdmin()) return;
  const [c, k] = t.dataset.acc.split('|'); M.cargos = M.cargos || {}; M.cargos[c] = M.cargos[c] || {}; M.cargos[c][k] = Number(t.value);
  t.className = 'in acN' + t.value; if (typeof segLog === 'function') segLog('cargo ' + acNomeCargo(c) + ': ' + acFun(k)[1] + ' → ' + AC_NIV[t.value]); salvar();
});
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('#acPadrao'); if (!t || !segAdmin()) return;
  janela('Voltar ao padrão?', '<p>As permissões dos 4 cargos voltam a ser as que vieram com o app. Os ajustes feitos pessoa a pessoa continuam.</p>', [['Voltar ao padrão', 'dng', () => { M.cargos = {}; if (typeof segLog === 'function') segLog('voltou os cargos ao padrão'); salvarJa(); desenhar(); }], ['Cancelar', '', null]]);
});
/* ---------- "Só vê": trava o que muda dados na tela aberta ---------- */
// campos que só mudam o que aparece (datas, filtros, buscas, escolha de loja ou de folha)
const AC_LIVRES = '#ctDia,#ctTodos,#ctCrLoja,#cpT,#cpL,#cpS,#pxTurno,#pxDia,#dvTipo,#dvLoja,#dvMes,#dvPer,#expDs,#qkN,#qkK,#mesSel,#ppSel,#ivData,#pesoLoja,#sepLoja,#rlSel,#rdTipo,#ltLoja,#tlSel,#hsMes,#mSel,#fTipo,#fOri,input[type=search],[data-ver]';
const AC_BT_LIVRE = /pdf|imprimir|excel|planilha|baixar a folha|ver |mostrar|esconder|tela cheia|modo tv|anterior|próxim|atualizar|abrir \/ fechar|fechar todos/i;
function acBotaoLivre(b) { return !!(b.closest('.tabs') || b.closest('#plist') || b.closest('#modo3d') || b.closest('#temaSeg') || b.dataset.tab || b.dataset.ver != null || (b.innerHTML.indexOf('<svg') >= 0 && /pdf/i.test(b.textContent)) || AC_BT_LIVRE.test(b.textContent)); }
function acTravarTela(v) {
  const el = $('v-' + v); if (!el) return;
  el.querySelectorAll('[data-acdis]').forEach(x => { x.disabled = false; x.removeAttribute('data-acdis'); });
  el.querySelectorAll('label[data-acdis-l]').forEach(x => { x.style.pointerEvents = ''; x.style.opacity = ''; x.removeAttribute('data-acdis-l'); });
  const so = acNivel(v) === 1 && v !== 'seguranca'; el.classList.toggle('soVer', so);
  let fx = el.querySelector('.acSoVer'); if (fx && !so) fx.remove();
  if (!so) return;
  el.querySelectorAll('input,select,textarea').forEach(i => { if (!i.disabled && !i.matches(AC_LIVRES)) { i.disabled = true; i.setAttribute('data-acdis', ''); } });
  el.querySelectorAll('button').forEach(b => { if (!b.disabled && !acBotaoLivre(b)) { b.disabled = true; b.setAttribute('data-acdis', ''); } });
  el.querySelectorAll('label.bt[for]').forEach(l => { l.style.pointerEvents = 'none'; l.style.opacity = '.45'; l.setAttribute('data-acdis-l', ''); });   // "Importar PDFs" etc.
  const f = acFun(v); if (f && f[3] < 2) { if (fx) fx.remove(); return; }   // tela que já é só de ver (painel, folhas…): sem aviso
  if (!fx) { fx = document.createElement('div'); fx.className = 'acSoVer'; fx.innerHTML = '<b>Só ver</b> Você pode olhar e imprimir esta tela. Para mudar alguma coisa, peça ao administrador.'; const top = el.querySelector('.top'); if (top) top.after(fx); else el.prepend(fx); }
}
// nada de soltar ou colar arquivo numa tela de "só ver"
['drop', 'paste'].forEach(ev => document.addEventListener(ev, e => { if (e.target && e.target.closest && e.target.closest('.soVer')) { e.preventDefault(); e.stopPropagation(); aviso('Você só pode ver esta tela.', 'bad'); } }, true));
