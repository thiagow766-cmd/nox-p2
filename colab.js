/* NOX P2 — Colaboradores (relatório por pessoa) e Sistema de pontuação (valores editáveis). Pedidos do Thiago, 12/12/2026.
   Colaboradores: escolhe o período (dia, semana, mês, ano) e a pessoa; mostra itens, conferências, pallets, pontos,
   descontos, acerto e o dia a dia, com PDF. Pontuação: o administrador muda o valor de cada regra (fica o histórico). */
'use strict';
/* ---------- sistema de pontuação ---------- */
const PTS_PADRAO = Object.assign({ lote: 1 }, PTS), TOL_PADRAO = DIV_TOL_KG;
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
/** Chaves novas por função: enquanto não forem mudadas, seguem o valor antigo único (pallet ou divergência aceita), se ele tinha sido mudado. */
const PTS_HERDA = { palSep: 'pal', palPux: 'pal', palCUni: 'pal', palCTot: 'pal', aceitaUni: 'aceita', aceitaPeso: 'aceita', aceitaTot: 'aceita' };
/** Aplica os valores guardados (ou os padrões) antes de qualquer conta. */
function ptsAplicar() {
  const c = (M && M.pontosCfg) || {}; Object.keys(PTS_PADRAO).forEach(k => { PTS[k] = c[k] !== undefined ? c[k] : PTS_HERDA[k] && c[PTS_HERDA[k]] !== undefined ? c[PTS_HERDA[k]] : PTS_PADRAO[k]; });
  DIV_TOL_KG = c.tol !== undefined ? c.tol : TOL_PADRAO;
}
const ptsValor = k => k === 'tol' ? DIV_TOL_KG : PTS[k], ptsPadrao = k => k === 'tol' ? TOL_PADRAO : PTS_PADRAO[k];
{ const _pp = pontosPeriodo; pontosPeriodo = function () { ptsAplicar(); return _pp.apply(this, arguments); }; }
if (typeof calcDiv === 'function') { const _cd = calcDiv; calcDiv = function () { ptsAplicar(); return _cd.apply(this, arguments); }; }
TELAS.pontuacao = function () {
  ptsAplicar(); const H = ((M && M.pontosCfgHist) || []).slice(-30).reverse();
  let h = topo('Sistema de pontuação', 'O valor de cada regra dos pontos. Ao mudar, todos os quadros (Painel da expedição, Relatórios, Colaboradores) passam a contar com o valor novo, inclusive os dias anteriores.');
  const linha = r => { const v = ptsValor(r[0]), p = ptsPadrao(r[0]); return '<tr><td><b>' + esc(r[1]) + '</b></td><td class="n"><input class="in" inputmode="decimal" data-ptcfg="' + r[0] + '" value="' + esc(String(v).replace('.', ',')) + '" style="width:80px' + (v !== p ? ';outline:2px solid var(--amb)' : '') + '"></td><td class="hint">' + esc(r[2]) + '</td><td class="n hint">' + esc(String(p).replace('.', ',')) + '</td><td class="hint">' + esc(r[3]) + '</td></tr>'; };
  h += '<div class="card"><div class="tw" style="border:0;box-shadow:none"><table class="lt ptDet"><thead><tr><th>Regra</th><th class="n">Valor</th><th>Unidade</th><th class="n">Padrão</th><th>Para quem / quando</th></tr></thead>' +
    PTS_GRUPOS.map(g => '<tbody class="ptGr"><tr class="ptGrT"><td colspan="5"><b>' + esc(g[0]) + '</b> <span class="hint">· ' + esc(g[1]) + '</span></td></tr>' + g[2].map(k => linha(PTS_REGRAS.find(r => r[0] === k))).join('') + '</tbody>').join('') +
    '</table></div><div class="bd"><div class="bar" style="margin:0"><button class="bt" id="ptPadrao">Voltar tudo ao padrão</button><span class="hint">Valor com contorno = diferente do padrão. Cada mudança fica registrada abaixo.</span></div></div></div>';
  h += '<div class="card" style="margin-top:16px"><div class="hd"><h3>Mudanças</h3></div><div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Quando</th><th>Quem</th><th>Regra</th><th class="n">De</th><th class="n">Para</th></tr></thead><tbody>' +
    (H.length ? H.map(x => '<tr><td>' + esc(new Date(x.em).toLocaleString('pt-BR')) + '</td><td>' + esc(x.por) + '</td><td>' + esc(x.regra) + '</td><td class="n">' + esc(String(x.de)) + '</td><td class="n"><b>' + esc(String(x.para)) + '</b></td></tr>').join('') : '<tr><td colspan="5" class="hint">Nenhuma mudança ainda: valem os padrões.</td></tr>') + '</tbody></table></div></div>';
  h += ptsFuncaoCard();
  $('v-pontuacao').innerHTML = h;
};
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
      (vePts ? '<td class="n">' + (p.desc ? '<span class="bd">−' + f1(p.desc) + '</span>' : '—') + '</td><td class="n"><b>' + f1(p.pontos || 0) + '</b></td><td class="n">' + (p.indice === null || p.indice === undefined ? '—' : nf(p.indice, 1) + '%') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table></div></div>';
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
function colBonus(o, D) { const v = ((o.pt || {}).pontos || 0) - D.reduce((s, x) => s + ((x.o.pt || {}).pontos || 0), 0); return Math.abs(v) >= 0.05 ? v : 0; }
function colPessoaHtml(nome, per, vePts) {
  const o = colDados(per.datas).find(x => x.nome === nome); if (!o) return '';
  const p = o.pt || {}, D = colDiaADia(nome, per), fun = [['sep', 'Separador'], ['atac', 'Atacado'], ['fifo', 'FIFO'], ['pesos', 'Pesos'], ['cUni', 'Conf. unid.'], ['cPeso', 'Conf. peso'], ['cTot', 'Conf. total']].filter(f => o[f[0]] > 0);
  return '<div class="card" style="margin-top:16px"><div class="hd"><h3>' + esc(nome) + '</h3><span class="sub">' + esc(per.nome.trim()) + ' · ' + (o.dias || D.length) + ' dia(s) · funções: ' + (fun.map(f => f[1] + ' ' + nf(o[f[0]], 0)).join(', ') || '—') + '</span><div class="r"><button class="bt sm" data-colp="*">Fechar</button></div></div>' +
    '<div class="bd">' + kpis([[nf(o.itens || 0, 0), 'itens separados'], [nf(o.totConf || 0, 0), 'conferências'], [f1((p.sepPal || 0) + (p.puxPal || 0) + (p.confPal || 0)), 'pallets (sep. + desc. + conf.)']].concat(vePts ? [[f1(p.pontos || 0), 'pontos'], [p.desc ? '−' + f1(p.desc) : '0', 'descontos', !!p.desc], [p.indice === null || p.indice === undefined ? '—' : nf(p.indice, 1) + '%', 'acerto']] : [])) + '</div>' +
    (vePts && colBonus(o, D) ? '<p class="hint" style="margin:0 14px 8px">Os dias somam ' + f1((p.pontos || 0) - colBonus(o, D)) + ' pontos; os outros <b>' + f1(colBonus(o, D)) + '</b> são bônus do período (sequência limpa e constância), que não caem num dia só.</p>' : '') +
    '<div class="tw" style="border:0;box-shadow:none"><table class="lt"><thead><tr><th>Dia</th><th class="n">Itens</th><th class="n">Conferências</th><th class="n">Pallets sep.</th><th class="n">Pallets desc.</th><th class="n">Pallets conf.</th>' + (vePts ? '<th class="n">Descontos</th><th class="n">Pontos</th>' : '') + '</tr></thead><tbody>' +
    D.map(x => { const q = x.o.pt || {}; return '<tr><td>' + esc(dataLonga(x.d)) + '</td><td class="n">' + nf(x.o.itens || 0, 0) + '</td><td class="n">' + nf(x.o.totConf || 0, 0) + '</td><td class="n">' + f1(q.sepPal || 0) + '</td><td class="n">' + f1(q.puxPal || 0) + '</td><td class="n">' + f1(q.confPal || 0) + '</td>' + (vePts ? '<td class="n">' + (q.desc ? '−' + f1(q.desc) : '—') + '</td><td class="n"><b>' + f1(q.pontos || 0) + '</b></td>' : '') + '</tr>'; }).join('') +
    '</tbody></table></div>' + (vePts && p.det && p.det.length ? '<div class="bd hint">Descontos: ' + p.det.map(x => br(x.d).slice(0, 5) + ' ' + esc(x.t) + ' (−' + f1(x.v) + ')').join(' · ') + '</div>' : '') + '</div>';
}
let colSemLanc = '';   // o aviso vem depois de salvar, senão o “Arquivo salvo” cobre
function colPdf() {
  const O = opcoesPainel(colKind), per = O.find(o => o.id === colId); if (!per) return null;
  if (!colDados(per.datas).length) { aviso('Ninguém tem lançamento neste período: não há o que salvar.', 'bad'); return null; }
  colSemLanc = '';
  if (colPessoa !== '*' && !colDados(per.datas).some(o => o.nome === colPessoa)) { colSemLanc = colPessoa; colPessoa = '*'; }   // F-247
  const vePts = typeof segVePontos !== 'function' || segVePontos(), L = colDados(per.datas).filter(o => colPessoa === '*' || o.nome === colPessoa);
  const bl = [{ titulo: 'Resumo por colaborador', cols: ['Colaborador', 'Dias', 'Itens', 'Conferências', 'Pallets sep.', 'Pallets desc.', 'Pallets conf.', 'Div./1.000 itens'].concat(vePts ? ['Constância', 'Descontos', 'Pontos', 'Acerto'] : []), w: [0, 36, 46, 62, 52, 52, 52, 56].concat(vePts ? [52, 54, 46, 46] : []), num: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], fonte: 8.5,
    rows: L.map(o => { const p = o.pt || {}; return R([o.nome, String(o.dias || ''), nf(o.itens || 0, 0), nf(o.totConf || 0, 0), f1(p.sepPal || 0), f1(p.puxPal || 0), f1(p.confPal || 0), colPrec(o) === null ? '' : nf(colPrec(o), 1)].concat(vePts ? [p.constancia === null || p.constancia === undefined ? '' : nf(p.constancia, 0) + '%', p.desc ? '−' + f1(p.desc) : '', f1(p.pontos || 0), p.indice === null || p.indice === undefined ? '' : nf(p.indice, 1) + '%'] : [])); }) }];
  if (colPessoa !== '*') { const D = colDiaADia(colPessoa, per); bl.push({ titulo: 'Dia a dia — ' + colPessoa, cols: ['Dia', 'Itens', 'Conferências', 'Pallets sep.', 'Pallets desc.', 'Pallets conf.'].concat(vePts ? ['Descontos', 'Pontos'] : []), w: [0, 50, 70, 60, 60, 60].concat(vePts ? [60, 50] : []), num: [1, 2, 3, 4, 5, 6, 7], fonte: 8.5,
    rows: D.map(x => { const q = x.o.pt || {}; return R([dataLonga(x.d), nf(x.o.itens || 0, 0), nf(x.o.totConf || 0, 0), f1(q.sepPal || 0), f1(q.puxPal || 0), f1(q.confPal || 0)].concat(vePts ? [q.desc ? '−' + f1(q.desc) : '', f1(q.pontos || 0)] : [])); }) });
    const o = L.find(x => x.nome === colPessoa), b = o && vePts ? colBonus(o, D) : 0; if (b) bl[bl.length - 1].rows.push(R(['Bônus do período (sequência e constância)', '', '', '', '', '', '', f1(b)])); }
  return gerarPdf([{ titulo: 'Relatório de colaboradores' + (colPessoa !== '*' ? ' — ' + colPessoa : ''), sub: per.nome.trim(), blocos: bl }], 'l');
}
$('v-colaboradores').addEventListener('click', async e => {
  const k = e.target.closest('[data-colk]'); if (k) { colKind = k.dataset.colk; colId = null; desenhar(); return; }
  const p = e.target.closest('[data-colp]'); if (p) { colPessoa = p.dataset.colp === colPessoa ? '*' : p.dataset.colp; desenhar(); return; }
  if (e.target.closest('#colPdf')) { const doc = colPdf(); if (doc) await baixarArquivo('COLABORADORES_' + (colPessoa !== '*' ? colPessoa.replace(/\W+/g, '_') + '_' : '') + String(colId).replace(/\W+/g, '_') + '.pdf', doc.output('arraybuffer')); if (doc && colSemLanc) aviso(colSemLanc + ' não tem lançamento neste período: o PDF saiu com todos.'); }
});
$('v-colaboradores').addEventListener('change', e => { if (e.target.id === 'colSel') { colId = e.target.value; desenhar(); } });
