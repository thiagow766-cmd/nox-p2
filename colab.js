/* NOX P2 — Colaboradores (relatório por pessoa) e Sistema de pontuação (valores editáveis). Pedidos do dono, 12/12/2026.
   Colaboradores: escolhe o período (dia, semana, mês, ano) e a pessoa; mostra itens, conferências, pallets, pontos,
   descontos, acerto e o dia a dia, com PDF. Pontuação: o administrador muda o valor de cada regra (fica o histórico). */
'use strict';
/* ---------- sistema de pontuação ---------- */
const PTS_PADRAO = Object.assign({ lote: 1 }, PTS), PTN_PADRAO = Object.assign({}, PTN), TOL_PADRAO = DIV_TOL_KG;
// [chave, regra, unidade, explicação]
const PTS_REGRAS = [
  ['palSep', 'Pallet separado', 'ponto(s) por pallet', 'Os pallets da loja divididos pelos itens que cada um lançou (separador, atacado, FIFO e pesos).'],
  ['sep', 'Separou o item da divergência aceita', 'pontos a menos', 'Quem separou o item.'],
  ['palPux', 'Pallet descido', 'ponto(s) por pallet', 'Quem desceu no Empilhador (caixas ÷ caixas por pallet, com ressuprimento).'],
  ['ajPal', 'Ajudou: pallet puxado', 'ponto(s) por pallet', 'Quem ajudou o empilhador (quadro no fim da tela Empilhador).'],
  ['ajOrg', 'Ajudou: organizou o setor', 'ponto(s) por turno', 'Uma vez por turno para cada pessoa.'],
  ['palCUni', 'Pallet conferido (unidades)', 'ponto(s) por pallet', 'Os pallets da loja divididos entre os conferentes de unidades.'],
  ['aceitaUni', 'Divergência aceita (erro do CD)', 'pontos a menos', 'Divergência que não é de peso, quando há conferente de unidades na loja.'],
  ['lote', 'Lote de peso conferido', 'ponto(s) por lote', 'Conferente do peso, por lote pesado.'],
  ['aceitaPeso', 'Divergência de peso aceita (erro do CD)', 'pontos a menos', 'Conferente do peso da loja.'],
  ['kgPasso', 'Gravidade no peso: −1 a cada', 'kg além da tolerância', 'Além do desconto da divergência de peso aceita.'],
  ['tol', 'Tolerância de peso', 'kg', 'Até esse valor a diferença de peso não é erro (vale também nas Divergências).'],
  ['aut', 'Peso autorizado fora da média', 'pontos a menos por lote', 'Hoje é 0 (decisão de 11/12).'],
  ['palCTot', 'Pallet conferido (total / saída)', 'ponto(s) por pallet', 'Os pallets da loja divididos entre os conferentes totais.'],
  ['aceitaTot', 'Divergência aceita (erro do CD)', 'pontos a menos', 'Divergência que não é de peso, quando NÃO há conferente de unidades na loja.'],
  ['fech', 'Frigorífico, transferência e peso (Contagem)', 'ponto(s) por pallet', 'Rebateu o frigorífico, contou frigorífico/transferência ou puxou pallets de peso.'],
  ['aberta', 'Divergência aberta há mais de 48 h', 'pontos a menos', 'Conferente do dia, enquanto não for respondida.'],
  ['seqBonus', 'Bônus da sequência limpa', 'pontos', 'Conferente que fica vários turnos sem divergência aceita.'],
  ['seqDias', 'Sequência limpa: a cada', 'turnos', 'Quantos turnos seguidos sem divergência aceita para ganhar o bônus.'],
  ['metaEq', 'Meta da equipe (turno sem divergência)', 'ponto(s) por pessoa', 'Todos que trabalharam no turno, quando ele fecha sem divergência aceita (erro do CD). Vale a partir de 15/12/2026.'],
  ['constBonus', 'Bônus de constância no mês', 'pontos', 'No fim do mês, para quem manteve os pontos do dia parecidos.'],
  ['constMin', 'Constância mínima para o bônus', '%', '100% = todo dia igual. Conta como 100 × (1 − desvio ÷ média dos pontos do dia).'],
  ['constDias', 'Dias mínimos no mês para a constância', 'dias', 'Quem trabalhou menos dias no mês não entra.']
];
/** A tela é separada por função (16/12): cada função com o seu peso. [título, quem, chaves] */
const PTS_GRUPOS = [
  ['Separação', 'separador, atacado, FIFO e pesos', ['palSep', 'sep']],
  ['Empilhador', 'quem desceu os pallets', ['palPux']],
  ['Ajudante do empilhador', 'quem ajudou a puxar pallets ou organizar o setor', ['ajPal', 'ajOrg']],
  ['Conferente de unidades', 'coluna Conf. unidades', ['palCUni', 'aceitaUni']],
  ['Conferente de peso', 'coluna Conf. peso', ['lote', 'aceitaPeso', 'kgPasso', 'tol', 'aut']],
  ['Conferente total', 'coluna Conf. total', ['palCTot', 'aceitaTot']],
  ['Contagem', 'frigorífico, transferência e peso', ['fech']],
  ['Equipe e bônus', 'todos os conferentes e a equipe do turno', ['aberta', 'seqBonus', 'seqDias', 'metaEq', 'constBonus', 'constMin', 'constDias']]
];
/** Regra por item (31/12): [título, quem, [chave, regra, unidade, explicação]…]. Os valores ficam em M.ptsItem.cfg. */
const PTN_GRUPOS = [
  ['Separação', 'separador, atacado, FIFO e pesos', [['itSep', 'Item separado', 'ponto por item', '10 itens separados = 1 ponto. Feito por duas pessoas juntas, o item é dividido.'], ['palSep', 'Pallet da loja', 'ponto por pallet', 'Os pallets da Contagem de paletes (sem contagem, a conta da amarração), divididos pelos itens de cada um. A parte que ninguém anotou quem separou não vai para ninguém.'], ['sep', 'Separou o item da divergência aceita', 'ponto a menos', 'Quem separou o item.']]],
  ['Empilhador', 'quem está em “Quem desceu”', [['itPux', 'Produto que desceu', 'ponto por produto', 'Com mais de um nome, o produto é dividido.'], ['palPux', 'Pallet que desceu', 'ponto por pallet', 'Caixas ÷ caixas por pallet, com ressuprimento.']]],
  ['Ajudante do empilhador', 'quem ajudou a puxar pallets ou organizar o setor', [['ajPal', 'Pallet puxado', 'ponto por pallet', 'Quadro no fim da tela Empilhador.'], ['ajOrg', 'Organizou o setor', 'ponto por turno', 'Uma vez por turno para cada pessoa.']]],
  ['Conferente de unidades', 'coluna Conf. unidades', [['itCUni', 'Item das lojas que conferiu', 'ponto por item', 'Separador, atacado e FIFO da loja.'], ['palCUni', 'Pallet da loja', 'ponto por pallet', 'Começa em 0: o conferente ganha por item.'], ['aceitaUni', 'Divergência aceita (erro do CD)', 'ponto a menos', 'Divergência que não é de peso, quando há conferente de unidades na loja.']]],
  ['Conferente de peso', 'coluna Conf. peso', [['lote', 'Lote de peso conferido', 'ponto por lote', 'Só os lotes que foram pesados. Vale o dobro do item pela responsabilidade.'], ['aceitaPeso', 'Divergência de peso aceita (erro do CD)', 'ponto a menos', 'Fora da tolerância. Também é o dobro da divergência das unidades.'], ['grav', 'Gravidade no peso', 'ponto a menos', 'A cada “passo” de kg além da tolerância.'], ['kgPasso', 'Passo da gravidade', 'kg', 'De quantos em quantos kg a gravidade conta.'], ['aut', 'Peso autorizado fora da média', 'ponto a menos por lote', 'Começa em 0.']]],
  ['Conferente total', 'coluna Conf. total ou “Conferiu a saída” na Contagem de paletes', [['itCTot', 'Item das lojas que conferiu', 'ponto por item', 'Todos os itens da loja, com os de peso.'], ['palCTot', 'Pallet da loja', 'ponto por pallet', 'Começa em 0: o conferente ganha por item.'], ['aceitaTot', 'Divergência aceita (erro do CD)', 'ponto a menos', 'Divergência que não é de peso, quando NÃO há conferente de unidades na loja.']]],
  ['Contagem', 'frigorífico, transferência e peso', [['fech', 'Pallet rebatido, contado ou puxado', 'ponto por pallet', '5 pallets = 0,1 ponto.']]],
  ['Equipe e bônus', 'todos os conferentes e a equipe do turno', [['aberta', 'Divergência aberta há mais de 48 h', 'ponto a menos', 'Conferente do dia, enquanto não for respondida.'], ['seqBonus', 'Bônus da sequência limpa', 'ponto', 'Conferente que fica vários turnos sem divergência aceita.'], ['seqDias', 'Sequência limpa: a cada', 'turnos', 'Quantos turnos seguidos para ganhar o bônus.'], ['metaEq', 'Meta da equipe (turno sem divergência)', 'ponto por pessoa', 'Todos que trabalharam no turno.'], ['constBonus', 'Bônus de constância no mês', 'ponto', 'No fim do mês, para quem manteve os pontos do dia parecidos.'], ['constMin', 'Constância mínima para o bônus', '%', '100% = todo dia igual.'], ['constDias', 'Dias mínimos no mês para a constância', 'dias', 'Quem trabalhou menos dias no mês não entra.']]]
];
/** Chaves novas por função: enquanto não forem mudadas, seguem o valor antigo único (pallet ou divergência aceita), se ele tinha sido mudado. */
const PTS_HERDA = { palSep: 'pal', palPux: 'pal', palCUni: 'pal', palCTot: 'pal', aceitaUni: 'aceita', aceitaPeso: 'aceita', aceitaTot: 'aceita' };
/** Aplica os valores guardados (ou os padrões) antes de qualquer conta. */
function ptsAplicar() {
  const c = (M && M.pontosCfg) || {}; Object.keys(PTS_PADRAO).forEach(k => { PTS[k] = c[k] !== undefined ? c[k] : PTS_HERDA[k] && c[PTS_HERDA[k]] !== undefined ? c[PTS_HERDA[k]] : PTS_PADRAO[k]; });
  DIV_TOL_KG = c.tol !== undefined ? c.tol : TOL_PADRAO;
  const n = (M && M.ptsItem && M.ptsItem.cfg) || {}; Object.keys(PTN_PADRAO).forEach(k => { PTN[k] = n[k] !== undefined ? n[k] : PTN_PADRAO[k]; });
}
const ptsValor = k => k === 'tol' ? DIV_TOL_KG : PTS[k], ptsPadrao = k => k === 'tol' ? TOL_PADRAO : PTS_PADRAO[k];
{ const _pp = pontosPeriodo; pontosPeriodo = function () { ptsAplicar(); return _pp.apply(this, arguments); }; }
if (typeof calcDiv === 'function') { const _cd = calcDiv; calcDiv = function () { ptsAplicar(); return _cd.apply(this, arguments); }; }
TELAS.pontuacao = function () {
  ptsAplicar(); const H = ((M && M.pontosCfgHist) || []).slice(-30).reverse();
  let h = topo('Sistema de pontuação', 'O valor de cada regra dos pontos. Ao mudar, todos os quadros (Painel da expedição, Relatórios, Colaboradores) passam a contar com o valor novo, em todos os dias daquela regra.') + ptsItemCard();
  const desde = (M.ptsItem || {}).desde; h += '<details class="card" id="ptAntiga" style="margin-top:16px"' + (ptAntAb === null ? (desde ? '' : ' open') : ptAntAb ? ' open' : '') + '><summary style="padding:12px 14px;cursor:pointer"><b>Regra antiga (1 pallet = 1 ponto)</b> <span class="hint">· ' + (desde ? 'vale para os dias até ' + br(diaAntes(desde)) : 'vale até a regra por item começar') + '</span></summary>';
  const linha = r => { const v = ptsValor(r[0]), p = ptsPadrao(r[0]); return '<tr><td><b>' + esc(r[1]) + '</b></td><td class="n"><input class="in" inputmode="decimal" data-ptcfg="' + r[0] + '" value="' + esc(String(v).replace('.', ',')) + '" style="width:80px' + (v !== p ? ';outline:2px solid var(--amb)' : '') + '"></td><td class="hint">' + esc(r[2]) + '</td><td class="n hint">' + esc(String(p).replace('.', ',')) + '</td><td class="hint">' + esc(r[3]) + '</td></tr>'; };
  h += '<div class="tw" style="border:0;box-shadow:none"><table class="lt ptDet"><thead><tr><th>Regra</th><th class="n">Valor</th><th>Unidade</th><th class="n">Padrão</th><th>Para quem / quando</th></tr></thead>' +
    PTS_GRUPOS.map(g => '<tbody class="ptGr"><tr class="ptGrT"><td colspan="5"><b>' + esc(g[0]) + '</b> <span class="hint">· ' + esc(g[1]) + '</span></td></tr>' + g[2].map(k => linha(PTS_REGRAS.find(r => r[0] === k))).join('') + '</tbody>').join('') +
    '</table></div><div class="bd"><div class="bar" style="margin:0"><button class="bt" id="ptPadrao">Voltar tudo ao padrão</button><span class="hint">Valor com contorno = diferente do padrão. Cada mudança fica registrada abaixo.</span></div>' + ptsFuncaoCard() + '</div></details>';
  h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Mudanças</h3></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Quando</th><th>Quem</th><th>Regra</th><th class="n">De</th><th class="n">Para</th></tr></thead><tbody>' +
    (H.length ? H.map(x => '<tr><td>' + esc(new Date(x.em).toLocaleString('pt-BR')) + '</td><td>' + esc(x.por) + '</td><td>' + esc(x.regra) + '</td><td class="n">' + esc(String(x.de)) + '</td><td class="n"><b>' + esc(String(x.para)) + '</b></td></tr>').join('') : '<tr><td colspan="5" class="hint">Nenhuma mudança ainda: valem os padrões.</td></tr>') + '</tbody></table></div></div>';
  $('v-pontuacao').innerHTML = h;
};
let ptAntAb = null;   // null = a pessoa não mexeu: aberta só enquanto a regra por item não começou
document.addEventListener('toggle', e => { if (e.target.id === 'ptAntiga') ptAntAb = e.target.open; }, true);
/* Regra por item (dono, 31/12/2026): data de começo, valores e a comparação com a regra antiga no mês. */
function ptsItemCard() {
  const I = M.ptsItem || {}, v = k => String(PTN[k]).replace('.', ','), p = k => String(PTN_PADRAO[k]).replace('.', ',');
  const linha = r => '<tr><td><b>' + esc(r[1]) + '</b></td><td class="n"><input class="in" inputmode="decimal" data-ptn="' + r[0] + '" value="' + esc(v(r[0])) + '" style="width:80px' + (PTN[r[0]] !== PTN_PADRAO[r[0]] ? ';outline:2px solid var(--amb)' : '') + '"></td><td class="hint">' + esc(r[2]) + '</td><td class="n hint">' + esc(p(r[0])) + '</td><td class="hint">' + esc(r[3]) + '</td></tr>';
  return '<div class="card" id="ptItem"><div class="hd"><h3>Pontuação por item</h3><span class="sub">' + (I.desde ? 'vale desde ' + br(I.desde) : 'começa sozinha no próximo turno com pedido') + '</span></div><div class="bd"><div class="bar" style="margin:0"><label class="f">Vale a partir de<input class="in" type="date" id="ptDesde" value="' + esc(I.desde || '') + '"></label>' +
    '<span class="hint">Os dias antes desta data continuam com a regra antiga e não mudam.' + (I.desde && I.desde.slice(8) !== '01' ? ' Para o mês não ficar com as duas regras, comece no dia 1º.' : '') + '</span></div>' +
    '<ul class="hint" style="margin:10px 0 0 18px"><li><b>Item que saiu da loja</b> (Separação ou Pesagem) pede o motivo. Decisão do coordenador, falta no estoque e produto com problema não tiram o ponto do separador; “o colaborador não pegou” tira.</li><li><b>Contagem de paletes</b>: dá os pallets de cada loja, os do frigorífico, transferência e peso, e quem conferiu a saída.</li></ul></div>' +
    '<div class="tw" style="border:0;box-shadow:none"><table class="lt ptDet"><thead><tr><th>Regra</th><th class="n">Valor</th><th>Unidade</th><th class="n">Padrão</th><th>Para quem / quando</th></tr></thead>' +
    PTN_GRUPOS.map(g => '<tbody class="ptGr"><tr class="ptGrT"><td colspan="5"><b>' + esc(g[0]) + '</b> <span class="hint">· ' + esc(g[1]) + '</span></td></tr>' + g[2].map(linha).join('') + '</tbody>').join('') + '</table></div></div>' + ptsCompara();
}
/** O mês nas duas regras, lado a lado (o tamanho do ponto mudou: o que se compara é a posição de cada um). */
function ptsCompara() {
  const per = typeof periodosExp === 'function' ? periodosExp().find(p => p.id[0] === 'm') : null; if (!per || !per.datas.length) return '';
  const g = M.ptsItem, conta = d => { M.ptsItem = Object.assign({}, g, { desde: d }); return pontosPeriodo(per.datas).L; }; let A, B;
  try { A = conta('9999-12-31'); B = conta('0000-01-01'); } finally { if (g) M.ptsItem = g; else delete M.ptsItem; }
  const N = [...new Set(B.concat(A).map(p => p.nome))], de = (L, n) => { const k = L.findIndex(p => p.nome === n); return k < 0 ? '<td class="n">—</td><td class="n">—</td>' : '<td class="n">' + fPt(L[k].pontos) + '</td><td class="n">' + (k + 1) + 'º</td>'; };
  if (!N.length) return '';
  return '<div class="card" style="margin-top:16px" id="ptComp"><div class="hd"><h3>As duas regras em ' + esc(per.nome.trim().replace(/^M/, 'm')) + '</h3><span class="sub">só para comparar; os produtos descidos só existem nos dias feitos com a versão nova</span></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Colaborador</th><th class="n">Regra antiga</th><th class="n">Posição</th><th class="n">Por item</th><th class="n">Posição</th></tr></thead><tbody>' +
    N.map(n => '<tr><td><b>' + esc(n) + '</b></td>' + de(A, n) + de(B, n) + '</tr>').join('') + '</tbody></table></div></div>';
}
/** Grava uma mudança da regra por item e deixa registrada. */
function ptnMudar(k, v) {
  const g = PTN_GRUPOS.find(x => x[2].some(r => r[0] === k)), r = g[2].find(x => x[0] === k), de = PTN[k]; if (v === de) return;
  M.ptsItem = M.ptsItem || {}; const c = M.ptsItem.cfg = M.ptsItem.cfg || {}; if (v === PTN_PADRAO[k]) delete c[k]; else c[k] = v; if (!Object.keys(c).length) delete M.ptsItem.cfg;
  ptnReg('Por item, ' + g[0] + ': ' + r[1], de, v); aviso('Pontuação por item atualizada.');
}
function ptnReg(regra, de, para) {
  M.pontosCfgHist = (M.pontosCfgHist || []).concat({ em: new Date().toISOString(), por: quemAgora(), regra, de, para }).slice(-200);
  if (typeof segLog === 'function') segLog('pontuação: ' + regra + ' ' + de + ' → ' + para); ptsAplicar(); salvar(); desenhar();
}
$('v-pontuacao').addEventListener('change', e => { const t = e.target, k = t.dataset && t.dataset.ptn;
  if (k) { const v = numV(t.value); if (v === '' || v < 0) { aviso('Valor: só número (0 ou mais).', 'bad'); desenhar(); return; } if ((k === 'seqDias' || k === 'kgPasso' || k === 'constDias') && !(v > 0)) { aviso('Esse valor precisa ser maior que zero.', 'bad'); desenhar(); return; }
    if (v > 10 * (PTN_PADRAO[k] || 0.1)) { t.value = String(PTN[k]).replace('.', ','); janela('Valor muito alto?', '<p><b>' + esc(String(v).replace('.', ',')) + '</b> é muito acima do padrão (' + esc(String(PTN_PADRAO[k]).replace('.', ',')) + '). Muda os pontos de todos os dias da regra por item.</p>', [['Usar mesmo assim', 'dng', () => ptnMudar(k, v)], ['Cancelar', '', () => desenhar()]], 1); return; }
    ptnMudar(k, v); return; }
  if (t.id === 'ptDesde' && Date.now() - ptTecla > 1500) ptDesdeVale(t); });
/* "Vale a partir de" (F-625, 02/01): digitando, o navegador monta datas no meio do caminho (o 2 do 20 já era dia 02), e cada uma mudava a regra de todos. Digitada, só vale no Enter ou ao sair do campo; escolhida no calendário, vale na hora. */
let ptTecla = 0;
$('v-pontuacao').addEventListener('keydown', e => { if (e.target.id !== 'ptDesde') return; if (e.key === 'Enter') { e.preventDefault(); ptDesdeVale(e.target); } else if (!/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) ptTecla = Date.now(); });
$('v-pontuacao').addEventListener('focusout', e => { const t = e.target; if (t.id === 'ptDesde') setTimeout(() => { if (t.isConnected && document.activeElement !== t) ptDesdeVale(t); }); });   // trocar de janela não é sair do campo
function ptDesdeVale(t) {
  ptTecla = 0; const de = (M.ptsItem || {}).desde || '', para = t.value; if (para === de) return;
  if (!para || para < META_INICIO) { aviso('A regra por item precisa de uma data a partir de ' + br(META_INICIO) + '.', 'bad'); desenhar(); return; }
  const aplica = () => { M.ptsItem = Object.assign({}, M.ptsItem, { desde: para, em: new Date().toISOString(), mao: 1 }); ptnReg('Por item: vale a partir de', de ? br(de) : '—', br(para)); aviso('A pontuação por item vale a partir de ' + br(para) + '.'); };
  const fech = Object.keys(expM().dias).filter(d => diaFechado(d) && (de && de < para ? d >= de && d < para : d >= para && (!de || d < de)));
  t.value = de; if (!fech.length) { aplica(); return; }
  janela('Mudar os pontos de dias fechados?', '<p>' + fech.length + ' dia(s) já fechado(s) passam para a ' + (de && de < para ? 'regra antiga' : 'regra por item') + ', e os pontos da equipe nesses dias mudam.</p>', [['Mudar mesmo assim', 'dng', aplica], ['Cancelar', '', null]]);
}
/* Regras por função (15/12/2026) ficam separadas, para controle: dá para ver a diferença por pessoa e voltar ao jeito antigo. */
function ptsFuncaoCard() {
  const on = PTS.funcao !== 0, per = typeof periodosExp === 'function' ? periodosExp().find(p => p.id[0] === 'm') : null;
  let cmp = '';
  if (per && per.datas.length) { M.pontosCfg = M.pontosCfg || {}; const tem = 'funcao' in M.pontosCfg, f0 = M.pontosCfg.funcao; let A, B;   // pontosPeriodo relê M.pontosCfg: troca ali só durante a conta
    try { M.pontosCfg.funcao = 1; A = pontosPeriodo(per.datas); M.pontosCfg.funcao = 0; B = pontosPeriodo(per.datas); } finally { if (tem) M.pontosCfg.funcao = f0; else delete M.pontosCfg.funcao; ptsAplicar(); }
    const nomes = [...new Set(A.L.map(p => p.nome).concat(B.L.map(p => p.nome)))], pa = n => (A.L.find(p => p.nome === n) || {}).pontos || 0, pb = n => (B.L.find(p => p.nome === n) || {}).pontos || 0;
    const L = nomes.map(n => ({ n, a: pa(n), b: pb(n) })).filter(x => Math.abs(x.a - x.b) >= 0.05).sort((x, y) => Math.abs(y.a - y.b) - Math.abs(x.a - x.b));
    cmp = '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Colaborador (' + esc(per.nome.trim()) + ')</th><th class="n">Regra antiga</th><th class="n">Regra por função</th><th class="n">Diferença</th></tr></thead><tbody>' +
      (L.length ? L.map(x => '<tr><td><b>' + esc(x.n) + '</b></td><td class="n">' + nf(x.b, 1) + '</td><td class="n">' + nf(x.a, 1) + '</td><td class="n"><span class="st ' + (x.a > x.b ? 'ok' : 'bad') + '">' + (x.a > x.b ? '+' : '−') + nf(Math.abs(x.a - x.b), 1) + '</span></td></tr>').join('') : '<tr><td colspan="4" class="hint">Ninguém muda de pontos neste mês.</td></tr>') + '</tbody></table></div>'; }
  return '<div class="card" style="margin-top:16px" id="ptFuncao"><div class="hd"><h3>Regras por função (desde 15/12/2026)</h3><span class="sub">separadas para controle</span></div><div class="bd">' +
    '<ul class="hint" style="margin:0 0 10px 18px"><li><b>FIFO</b> entra na separação e ganha pallets.</li><li>Os pallets da loja são divididos <b>pelos itens</b> que cada um lançou (separador, atacado, FIFO e pesos), não mais em partes iguais.</li><li>O <b>conferente de unidades</b> ganha pelos pallets da loja (separado do conferente total, cada um com o seu valor) e as divergências que não são de peso descontam dele (se não houver, do conferente total).</li></ul>' +
    '<label class="bar" style="margin:0;gap:8px"><input type="checkbox" id="ptFn"' + (on ? ' checked' : '') + '> <b>' + (on ? 'Ligadas' : 'Desligadas — os pontos contam como até 14/12') + '</b></label></div>' + cmp + '</div>';
}
document.addEventListener('change', e => { if (e.target.id !== 'ptFn') return; const v = e.target.checked ? 1 : 0, de = PTS.funcao !== 0 ? 1 : 0; if (v === de) return;
  M.pontosCfg = M.pontosCfg || {}; if (v === 1) delete M.pontosCfg.funcao; else M.pontosCfg.funcao = 0;
  M.pontosCfgHist = (M.pontosCfgHist || []).concat({ em: new Date().toISOString(), por: quemAgora(), regra: 'Regras por função (15/12)', de: de ? 'ligadas' : 'desligadas', para: v ? 'ligadas' : 'desligadas' }).slice(-200);
  if (typeof segLog === 'function') segLog('pontuação: regras por função ' + (v ? 'ligadas' : 'desligadas')); ptsAplicar(); salvar(); desenhar(); aviso('Regras por função ' + (v ? 'ligadas.' : 'desligadas: os pontos voltam a contar como até 14/12.')); });
function ptsMudar(k, v) {
  const r = PTS_REGRAS.find(x => x[0] === k), de = ptsValor(k); if (v === de) return;
  M.pontosCfg = M.pontosCfg || {}; const herda = PTS_HERDA[k] && M.pontosCfg[PTS_HERDA[k]] !== undefined;   // F-245: com a chave antiga guardada, o padrão precisa ficar escrito
  if (v === ptsPadrao(k) && !herda) delete M.pontosCfg[k]; else M.pontosCfg[k] = v;
  M.pontosCfgHist = (M.pontosCfgHist || []).concat({ em: new Date().toISOString(), por: quemAgora(), regra: (PTS_GRUPOS.find(g => g[2].includes(k)) || [''])[0] + ': ' + r[1], de, para: v }).slice(-200);
  if (typeof segLog === 'function') segLog('pontuação: ' + r[1] + ' ' + de + ' → ' + v); ptsAplicar(); salvar(); desenhar();
}
document.addEventListener('change', e => { const t = e.target; if (!t.dataset || !t.dataset.ptcfg) return; const v = numV(t.value); if (v === '' || v < 0) { aviso('Valor: só número (0 ou mais).', 'bad'); desenhar(); return; } if ((t.dataset.ptcfg === 'seqDias' || t.dataset.ptcfg === 'kgPasso') && !(v > 0)) { aviso('Esse valor precisa ser maior que zero.', 'bad'); desenhar(); return; }
  const k = t.dataset.ptcfg, aplica = () => { ptsMudar(k, v); aviso('Pontuação atualizada.'); };
  if (v > 10 * (ptsPadrao(k) || 1)) { const antes = ptsValor(k); t.value = String(antes).replace('.', ','); janela('Valor muito alto?', '<p><b>' + esc(String(v).replace('.', ',')) + '</b> é muito acima do padrão (' + esc(String(ptsPadrao(k)).replace('.', ',')) + '). Muda os pontos de <b>todos os dias</b>, inclusive os anteriores.</p>', [['Usar mesmo assim', 'dng', aplica], ['Cancelar', '', () => desenhar()]], 1); return; }   // F-246
  aplica(); });
document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('#ptPadrao'))) return;
  janela('Voltar ao padrão?', '<p>Todas as regras voltam aos valores que vieram com o app. Fica registrado nas mudanças.</p>', [['Voltar ao padrão', 'dng', () => { PTS_REGRAS.forEach(r => { if (ptsValor(r[0]) !== ptsPadrao(r[0])) ptsMudar(r[0], ptsPadrao(r[0])); }); }], ['Cancelar', '', null]]); });

/* ---------- meus pontos (dono, 01/01/2027: o separador vê os próprios pontos, e só os dele) ---------- */
let mpKind = 'semana', mpId = null, mpVer = '';
/** Nome na equipe de quem entrou: o que o administrador ligou em Pessoas ou, sem isso, o nome igual ao do login ('-' = de ninguém). '' = nenhum. */
function mpNomeDe(u) {
  const eq = (expM().equipe || []).concat(expM().saiu || []); if (!u) return '';
  if (u.eq === '-') return '';   // o administrador disse que este login não é de ninguém da equipe
  return (u.eq && eq.find(n => normE(n) === normE(u.eq))) || eq.find(n => normE(n) === normE(u.nome)) || '';
}
const mpLivre = () => typeof SEG === 'undefined' || !SEG.on || !SEG.user || SEG.user.papel === 'admin';   // administrador (ou sem login): escolhe de quem ver
const mpQuem = () => mpLivre() ? mpVer || mpNomeDe(SEG.user) || (expM().equipe || [])[0] || '' : mpNomeDe((SEG.meta.usuarios || []).find(u => u.id === SEG.user.id) || SEG.user);
const mpPt = n => (n < -0.004 ? '−' : '') + fPt(Math.abs(n));
const MP_BON = ['seq', 'meta', 'cons'];
function mpDias(p) {
  const D = {}, dia = d => D[d] = D[d] || { d, it: 0, pal: 0, sep: 0, out: 0, bon: 0, desc: 0 };
  (p.dg || []).forEach(x => { const o = dia(x.d); if (x.c === 'sep') { o.sep += x.v; o.it += n_(x.it); o.pal += n_(x.pal); } else o[MP_BON.indexOf(x.c) >= 0 ? 'bon' : 'out'] += x.v; });
  (p.det || []).forEach(x => { dia(x.d).desc += x.v; }); return Object.values(D).sort((a, b) => b.d.localeCompare(a.d));
}
TELAS.meuspontos = function () {
  const kinds = [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']], O = opcoesPainel(mpKind), el = $('v-meuspontos'), livre = mpLivre(), nome = mpQuem();
  if (!O.find(o => o.id === mpId)) mpId = O.length ? O[0].id : null; const per = O.find(o => o.id === mpId);
  let h = topo('Meus pontos', livre ? 'Cada pessoa vê aqui só os próprios pontos. Como administrador, você escolhe de quem ver.' : 'O que você fez e quanto valeu. Aqui aparecem só os seus números.',
    '<div class="bar" style="margin:0"><span class="seg" id="mpK">' + kinds.map(k => '<button data-mpk="' + k[0] + '" class="' + (mpKind === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</span>' +
    (O.length ? '<select class="in" id="mpSel" aria-label="Período">' + O.map(o => '<option value="' + esc(o.id) + '"' + (o.id === mpId ? ' selected' : '') + '>' + esc(o.nome.trim()) + '</option>').join('') + '</select>' : '') +
    (livre && (expM().equipe || []).length ? '<select class="in" id="mpQuem" aria-label="Pessoa">' + expM().equipe.map(n => '<option value="' + esc(n) + '"' + (normE(n) === normE(nome) ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>' : '') + '</div>');
  if (!nome) { el.innerHTML = h + semDados(livre ? 'Cadastre a equipe na Expedição (botão Equipe e lojas).' : 'O seu login (<b>' + esc(SEG.user.nome) + '</b>) ainda não está ligado a um nome da equipe. Peça ao administrador: Segurança e login, Pessoas, coluna Na equipe.'); return; }
  const R = per ? pontosPeriodo(per.datas) : { L: [] }, p = R.L.find(x => x.nome === normE(nome));
  if (!p) { el.innerHTML = h + semDados('<b>' + esc(nome) + '</b> não tem lançamento neste período.'); return; }
  const D = mpDias(p), s = k => D.reduce((a, x) => a + x[k], 0), out = s('out') > 0, m = (v, neg) => v > 0 ? (neg ? '−' : '') + fPt(v) : '—', v = mpPt;
  h += '<h2 style="margin-top:0">' + esc(nome) + '</h2>' + kpis([[mpPt(p.pontos), 'pontos'], [nf(s('it'), 1), 'itens separados'], [f1(s('pal')), 'pallets separados'], [fPt(s('bon')), 'bônus'], [p.desc ? '−' + fPt(p.desc) : '0', 'descontos', !!p.desc]]) +
    '<div class="tw"><table class="lt" id="mpTab"><thead><tr><th>Dia</th><th class="n">Pontos</th><th></th><th class="n">Itens separados</th><th class="n">Pallets separados</th><th class="n">Pontos da separação</th>' + (out ? '<th class="n">Outras funções</th>' : '') + '<th class="n">Bônus</th><th class="n">Descontos</th></tr></thead><tbody>' +
    D.map(x => '<tr><td>' + esc(br(x.d)) + '</td><td class="n"><b>' + v(x.sep + x.out + x.bon - x.desc) + '</b></td><td><button class="ac" data-ver="' + esc(x.d) + '">De onde vem</button></td><td class="n">' + (x.it ? nf(x.it, 1) : '—') + '</td><td class="n">' + (x.pal ? f1(x.pal) : '—') + '</td><td class="n">' + m(x.sep) + '</td>' + (out ? '<td class="n">' + m(x.out) + '</td>' : '') + '<td class="n">' + m(x.bon) + '</td><td class="n">' + m(x.desc, true) + '</td></tr>').join('') +
    '</tbody></table></div><p class="hint">' + (R.nova ? 'Separação: cada item vale ' + fPt(PTN.itSep) + ' e cada pallet da sua parte da loja vale ' + fPt(PTN.palSep) + '. ' : '') + (R.mista ? 'Até ' + br(diaAntes(M.ptsItem.desde)) + ' vale a regra antiga, 1 pallet = 1 ponto. ' : '') + 'Faltou uma loja ou um item? Confira com o encarregado quem ficou anotado na Separação.</p>';
  el.innerHTML = h;
};
function mpDetalhe(d) {
  const O = opcoesPainel(mpKind), per = O.find(o => o.id === mpId), p = per && pontosPeriodo(per.datas).L.find(x => x.nome === normE(mpQuem())); if (!p) return;
  const L = p.dg.filter(x => x.d === d).map(x => [x.eu || x.t, x.v]).concat((p.det || []).filter(x => x.d === d).map(x => [x.t, -x.v])), v = mpPt;
  janela('De onde vêm os pontos de ' + br(d), '<div class="tw"><table class="lt ptDet"><thead><tr><th>De onde vem</th><th class="n">Pontos</th></tr></thead><tbody>' + L.map(x => '<tr><td>' + esc(x[0]) + '</td><td class="n"><b>' + v(x[1]) + '</b></td></tr>').join('') + '<tr class="tot"><td>TOTAL</td><td class="n">' + v(L.reduce((a, x) => a + x[1], 0)) + '</td></tr></tbody></table></div>');
  $('mbox').scrollTop = $('modal').scrollTop = 0;   // lista comprida abre pelo começo; o cursor fica no Fechar
}
$('v-meuspontos').addEventListener('click', e => { const k = e.target.closest('[data-mpk]'), b = e.target.closest('[data-ver]'); if (k) { mpKind = k.dataset.mpk; mpId = null; desenhar(); } else if (b) mpDetalhe(b.dataset.ver); });
$('v-meuspontos').addEventListener('change', e => { if (e.target.id === 'mpSel') { mpId = e.target.value; desenhar(); } else if (e.target.id === 'mpQuem') { mpVer = e.target.value; desenhar(); } });
/* ---------- colaboradores ---------- */
let colKind = 'mes', colId = null, colPessoa = '*';
function colDados(datas) {
  const A = agregarExp(datas), R = pontosPeriodo(datas), P = {};
  (expM().equipe || []).forEach(n => { P[normE(n)] = { nome: n }; });
  A.C.forEach(c => { const o = P[normE(c.nome)] = P[normE(c.nome)] || { nome: c.nome }; Object.assign(o, { itens: c.itens, sep: c.sep, atac: c.atac, fifo: c.fifo, pesos: c.pesos, cUni: c.cUni, cPeso: c.cPeso, cTot: c.cTot, totConf: c.totConf, dias: c.dias }); });
  R.L.forEach(p => { const o = P[p.nome] = P[p.nome] || { nome: p.nome }; o.pt = p; });
  return Object.values(P).filter(o => o.itens || o.totConf || o.pt).sort((a, b) => ((b.pt || {}).pontos || 0) - ((a.pt || {}).pontos || 0) || (b.itens || 0) - (a.itens || 0));
}
TELAS.colaboradores = function () {
  const kinds = [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']], O = opcoesPainel(colKind);
  if (!O.find(o => o.id === colId)) colId = O.length ? O[0].id : null; const per = O.find(o => o.id === colId);
  let h = topo('Colaboradores', 'O que cada pessoa fez no período: itens, conferências, pallets, pontos, descontos e acerto. Clique num nome para ver o dia a dia.',
    '<div class="bar" style="margin:0"><span class="seg" id="colK">' + kinds.map(k => '<button data-colk="' + k[0] + '" class="' + (colKind === k[0] ? 'on' : '') + '">' + k[1] + '</button>').join('') + '</span>' +
    (O.length ? '<select class="in" id="colSel">' + O.map(o => '<option value="' + esc(o.id) + '"' + (o.id === colId ? ' selected' : '') + '>' + esc(o.nome.trim()) + '</option>').join('') + '</select><button class="bt" id="colPdf">' + (typeof ICO !== 'undefined' ? ICO.pdf : '') + 'PDF</button>' : '') + '</div>');
  if (!per) { $('v-colaboradores').innerHTML = h + semDados('Lance os dias na Expedição: o relatório por pessoa aparece aqui.'); return; }
  const L = colDados(per.datas), vePts = typeof segVePontos !== 'function' || segVePontos();
  if (colPessoa !== '*' && !L.some(o => o.nome === colPessoa)) { aviso(colPessoa + ' não tem lançamento neste período: mostrando todos.'); colPessoa = '*'; }
  h += '<div class="card"><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Colaborador</th><th class="n">Dias</th><th class="n">Itens separados</th><th class="n">Conferências</th><th class="n">Pallets separados</th><th class="n">Pallets descidos</th><th class="n">Pallets conferidos</th><th class="n" title="Divergências aceitas (erro do CD) em itens que a pessoa separou, a cada 1.000 itens separados. Quanto menor, melhor.">Diverg. por 1.000 itens</th>' + (vePts ? '<th class="n" title="100% = pontos do dia iguais todo dia. Precisa de pelo menos 3 dias no período.">Constância</th><th class="n">Descontos</th><th class="n">Pontos</th><th class="n">Acerto</th>' : '') + '</tr></thead><tbody>' +
    L.map(o => { const p = o.pt || {}; return '<tr' + (colPessoa === o.nome ? ' class="sel"' : '') + '><td><button class="ac" data-colp="' + esc(o.nome) + '"><b>' + esc(o.nome) + '</b></button></td><td class="n">' + (o.dias || '—') + '</td><td class="n">' + nf(o.itens || 0, 0) + '</td><td class="n">' + nf(o.totConf || 0, 0) + '</td><td class="n">' + f1(p.sepPal || 0) + '</td><td class="n">' + f1(p.puxPal || 0) + '</td><td class="n">' + f1(p.confPal || 0) + '</td><td class="n">' + colPrecHtml(o) + '</td>' + (vePts ? '<td class="n">' + colConstHtml(p) + '</td>' : '') +
      (vePts ? '<td class="n">' + (p.desc ? '<span class="bd">−' + fPt(p.desc) + '</span>' : '—') + '</td><td class="n"><b>' + fPt(p.pontos || 0) + '</b></td><td class="n">' + (p.indice === null || p.indice === undefined ? '—' : nf(p.indice, 1) + '%') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></div>';
  if (colPessoa !== '*') h += colPessoaHtml(colPessoa, per, vePts);
  $('v-colaboradores').innerHTML = h;
};
/* Precisão (14/12): divergências aceitas como separador ÷ itens separados × 1.000 — quem separa muito não fica em desvantagem.
   A base são os itens separados da Expedição (o app não guarda as caixas de cada pessoa por dia). */
function colPrec(o) { const it = o.itens || 0, n = (o.pt || {}).nSep || 0; return it >= 50 ? n / it * 1000 : null; }
function colPrecHtml(o) { const v = colPrec(o), n = (o.pt || {}).nSep || 0; if (v === null) return '<span class="hint" title="Menos de 50 itens separados no período">' + (n ? n + ' div.' : '—') + '</span>'; return '<span class="st ' + (v <= 1 ? 'ok' : v <= 3 ? 'w' : 'bad') + '" title="' + n + ' divergência(s) em ' + nf(o.itens, 0) + ' itens">' + nf(v, 1) + '</span>'; }
function colConstHtml(p) { const c = p && p.constancia; if (c === null || c === undefined) return '<span class="hint">—</span>'; return '<span class="st ' + (c >= PTS.constMin ? 'ok' : c >= PTS.constMin - 20 ? 'w' : 'bad') + '">' + nf(c, 0) + '%</span>'; }
function colDiaADia(nome, per) {
  return per.datas.slice().sort().map(d => { const o = colDados([d]).find(x => x.nome === nome) || {}; return { d, o }; }).filter(x => x.o.itens || x.o.totConf || x.o.pt);
}
/** F-248 (25/12): pontos que só existem no período inteiro (sequência, constância) — a diferença entre o total e a soma dos dias. */
function colBonus(o, D) { const v = ((o.pt || {}).pontos || 0) - D.reduce((s, x) => s + ((x.o.pt || {}).pontos || 0), 0); return Math.abs(v) >= 0.1 ? v : 0; }   // menos que isso é só arredondamento dos dias
function colPessoaHtml(nome, per, vePts) {
  const o = colDados(per.datas).find(x => x.nome === nome); if (!o) return '';
  const p = o.pt || {}, D = colDiaADia(nome, per), fun = [['sep', 'Separador'], ['atac', 'Atacado'], ['fifo', 'FIFO'], ['pesos', 'Pesos'], ['cUni', 'Conf. unid.'], ['cPeso', 'Conf. peso'], ['cTot', 'Conf. total']].filter(f => o[f[0]] > 0);
  return '<div class="card" style="margin-top:16px"><div class="hd"><h3>' + esc(nome) + '</h3><span class="sub">' + esc(per.nome.trim()) + ' · ' + (o.dias || D.length) + ' dia(s) · funções: ' + (fun.map(f => f[1] + ' ' + nf(o[f[0]], 0)).join(', ') || '—') + '</span><div class="r"><button class="bt sm" data-colp="*">Fechar</button></div></div>' +
    '<div class="bd">' + kpis([[nf(o.itens || 0, 0), 'itens separados'], [nf(o.totConf || 0, 0), 'conferências'], [f1((p.sepPal || 0) + (p.puxPal || 0) + (p.confPal || 0)), 'pallets (sep. + desc. + conf.)']].concat(vePts ? [[fPt(p.pontos || 0), 'pontos'], [p.desc ? '−' + fPt(p.desc) : '0', 'descontos', !!p.desc], [p.indice === null || p.indice === undefined ? '—' : nf(p.indice, 1) + '%', 'acerto']] : [])) + '</div>' +
    (vePts && colBonus(o, D) ? '<p class="hint" style="margin:0 14px 8px">Os dias somam ' + fPt((p.pontos || 0) - colBonus(o, D)) + ' pontos; os outros <b>' + fPt(colBonus(o, D)) + '</b> são bônus do período (sequência limpa e constância), que não caem num dia só.</p>' : '') +
    '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Dia</th><th class="n">Itens</th><th class="n">Conferências</th><th class="n">Pallets sep.</th><th class="n">Pallets desc.</th><th class="n">Pallets conf.</th>' + (vePts ? '<th class="n">Descontos</th><th class="n">Pontos</th>' : '') + '</tr></thead><tbody>' +
    D.map(x => { const q = x.o.pt || {}; return '<tr><td>' + esc(dataLonga(x.d)) + '</td><td class="n">' + nf(x.o.itens || 0, 0) + '</td><td class="n">' + nf(x.o.totConf || 0, 0) + '</td><td class="n">' + f1(q.sepPal || 0) + '</td><td class="n">' + f1(q.puxPal || 0) + '</td><td class="n">' + f1(q.confPal || 0) + '</td>' + (vePts ? '<td class="n">' + (q.desc ? '−' + fPt(q.desc) : '—') + '</td><td class="n"><b>' + fPt(q.pontos || 0) + '</b></td>' : '') + '</tr>'; }).join('') +
    '</tbody></table></div>' + (vePts && p.det && p.det.length ? '<div class="bd hint">Descontos: ' + p.det.map(x => br(x.d).slice(0, 5) + ' ' + esc(x.t) + ' (−' + fPt(x.v) + ')').join(' · ') + '</div>' : '') + '</div>';
}
let colSemLanc = '';   // o aviso vem depois de salvar, senão o “Arquivo salvo” cobre
function colPdf() {
  const O = opcoesPainel(colKind), per = O.find(o => o.id === colId); if (!per) return null;
  if (!colDados(per.datas).length) { aviso('Ninguém tem lançamento neste período: não há o que salvar.', 'bad'); return null; }
  colSemLanc = '';
  if (colPessoa !== '*' && !colDados(per.datas).some(o => o.nome === colPessoa)) { colSemLanc = colPessoa; colPessoa = '*'; }   // F-247
  const vePts = typeof segVePontos !== 'function' || segVePontos(), L = colDados(per.datas).filter(o => colPessoa === '*' || o.nome === colPessoa);
  const bl = [{ titulo: 'Resumo por colaborador', cols: ['Colaborador', 'Dias', 'Itens', 'Conferências', 'Pallets sep.', 'Pallets desc.', 'Pallets conf.', 'Div./1.000 itens'].concat(vePts ? ['Constância', 'Descontos', 'Pontos', 'Acerto'] : []), w: [0, 36, 46, 62, 52, 52, 52, 56].concat(vePts ? [52, 54, 46, 46] : []), num: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], fonte: 8.5,
    rows: L.map(o => { const p = o.pt || {}; return R([o.nome, String(o.dias || ''), nf(o.itens || 0, 0), nf(o.totConf || 0, 0), f1(p.sepPal || 0), f1(p.puxPal || 0), f1(p.confPal || 0), colPrec(o) === null ? '' : nf(colPrec(o), 1)].concat(vePts ? [p.constancia === null || p.constancia === undefined ? '' : nf(p.constancia, 0) + '%', p.desc ? '−' + fPt(p.desc) : '', fPt(p.pontos || 0), p.indice === null || p.indice === undefined ? '' : nf(p.indice, 1) + '%'] : [])); }) }];
  if (colPessoa !== '*') { const D = colDiaADia(colPessoa, per); bl.push({ titulo: 'Dia a dia — ' + colPessoa, cols: ['Dia', 'Itens', 'Conferências', 'Pallets sep.', 'Pallets desc.', 'Pallets conf.'].concat(vePts ? ['Descontos', 'Pontos'] : []), w: [0, 50, 70, 60, 60, 60].concat(vePts ? [60, 50] : []), num: [1, 2, 3, 4, 5, 6, 7], fonte: 8.5,
    rows: D.map(x => { const q = x.o.pt || {}; return R([dataLonga(x.d), nf(x.o.itens || 0, 0), nf(x.o.totConf || 0, 0), f1(q.sepPal || 0), f1(q.puxPal || 0), f1(q.confPal || 0)].concat(vePts ? [q.desc ? '−' + fPt(q.desc) : '', fPt(q.pontos || 0)] : [])); }) });
    const o = L.find(x => x.nome === colPessoa), b = o && vePts ? colBonus(o, D) : 0; if (b) bl[bl.length - 1].rows.push(R(['Bônus do período (sequência e constância)', '', '', '', '', '', '', fPt(b)])); }
  return gerarPdf([{ titulo: 'Relatório de colaboradores' + (colPessoa !== '*' ? ' — ' + colPessoa : ''), sub: per.nome.trim(), blocos: bl }], 'l');
}
$('v-colaboradores').addEventListener('click', async e => {
  const k = e.target.closest('[data-colk]'); if (k) { colKind = k.dataset.colk; colId = null; desenhar(); return; }
  const p = e.target.closest('[data-colp]'); if (p) { colPessoa = p.dataset.colp === colPessoa ? '*' : p.dataset.colp; desenhar(); return; }
  if (e.target.closest('#colPdf')) { const doc = colPdf(); if (doc) await baixarArquivo('COLABORADORES_' + (colPessoa !== '*' ? colPessoa.replace(/\W+/g, '_') + '_' : '') + String(colId).replace(/\W+/g, '_') + '.pdf', doc.output('arraybuffer')); if (doc && colSemLanc) aviso(colSemLanc + ' não tem lançamento neste período: o PDF saiu com todos.'); }
});
$('v-colaboradores').addEventListener('change', e => { if (e.target.id === 'colSel') { colId = e.target.value; desenhar(); } });
