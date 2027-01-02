/* NOX P2 — testes automáticos das contas. Roda dentro de teste/testes.html, com dados separados (window.NOX_NS = 'testes').
   Só exemplos inventados (o repositório é público). Cada caso compara o resultado com o valor conferido à mão. */
'use strict';
(async function () {
  const lista = document.getElementById('lista'), res = document.getElementById('res'), R = [];
  const perto = (a, b, tol) => Math.abs(Number(a) - Number(b)) <= (tol === undefined ? 0.001 : tol);
  async function caso(nome, fn) {
    let ok = false, det = '';
    try { const r = await fn(); ok = r === true || (r && r.ok); det = r && r.det ? r.det : ''; if (!ok && !det) det = 'resultado: ' + JSON.stringify(r); }
    catch (e) { ok = false; det = 'erro: ' + e.message; }
    R.push(ok); const li = document.createElement('li'); li.className = ok ? '' : 'f';
    li.innerHTML = '<span>' + (ok ? '✅' : '❌') + '</span><span><b></b><div class="d"></div></span>'; li.querySelector('b').textContent = nome; li.querySelector('.d').textContent = det; lista.appendChild(li);
  }
  const igual = (obtido, esperado) => ({ ok: JSON.stringify(obtido) === JSON.stringify(esperado), det: 'esperado ' + JSON.stringify(esperado) + ' · obtido ' + JSON.stringify(obtido) });

  await window.NOX_PRONTO;
  // começa limpo (só os dados de teste)
  S = diaNovo(); M = cadNovo(); S.turno = '2026-11-30'; S.turnoFixo = true;

  /* ---------- Expedição: regras da planilha ---------- */
  await caso('Expedição: vírgula = mesmo grupo (vale o maior), + = grupos diferentes (soma)', () => { const c = lerCelula('DIEGO 3, FABIO 3 + DIEGO 6'); return igual([c.total, c.creditos.DIEGO, c.creditos.FABIO], [9, 9, 3]); });
  await caso('Expedição: nome sem número e nome repetido no grupo dão alerta', () => { const a = lerCelula('ANDRE').erros, b = lerCelula('OTAVIO 2, OTAVIO 3').erros; return { ok: a.length === 1 && /SEM NÚMERO/.test(a[0]) && b.some(e => /REPETIDO/.test(e)), det: JSON.stringify([a, b]) }; });
  await caso('Expedição: digitação padronizada ("diego7;fabio 3" → "DIEGO 7, FABIO 3")', () => igual(normLanc('diego7;fabio 3'), 'DIEGO 7, FABIO 3'));
  await caso('Expedição: totais do dia e alertas (KG sem PESOS é alerta; loja só com peso, sem separador, é aviso)', () => {
    const d = '2026-11-02'; expM().dias[d] = { L: { '1': { sep: 'DIEGO 5', pesos: 'ANDRE 2', kg: 100, lotes: 2 }, '2': { pesos: 'ANDRE 1', kg: 40, lotes: 1 }, '3': { sep: 'EDUARDO 4', kg: 10 } } };
    const X = calcExp(expDia(d)), l = n => X.L.find(x => x.loja === n);
    return { ok: X.T.itens === 12 && perto(X.T.kg, 150) && X.T.lojas === 2 && !l('1').alertas.length && !l('2').alertas.length && l('2').info.some(a => /Sem separador/.test(a)) && l('3').alertas.some(a => /KG SEM PESOS/.test(a)) && X.T.pend === 1, det: 'itens ' + X.T.itens + ' · kg ' + X.T.kg + ' · lojas ' + X.T.lojas + ' · pendências ' + X.T.pend };
  });
  await caso('Expedição: Conf. unid. confere separador/atacado/FIFO, Conf. peso confere Pesos, Conf. total só depois da saída', () => {
    const d = '2026-11-04'; expM().dias[d] = { L: { '1': { sep: 'DIEGO 5', pesos: 'FABIO 2', kg: 100 }, '2': { sep: 'EDUARDO 3', cUni: 'BRUNO', cTot: 'BRUNO' } } };
    const r1 = expDia(d).L['1']; syncConfPeso(r1);   // PESOS com outro colaborador: o conferente automático entra no Conf. peso
    const X = calcExp(expDia(d)), i1 = X.L.find(x => x.loja === '1').info.join(' | '), i2 = X.L.find(x => x.loja === '2').info.join(' | ');
    return { ok: r1.cPeso === 'ANDRE' && /CONF\. UNIDADES/.test(i1) && /Aguardando CONF\. TOTAL/.test(i1) && !/CONF\. PESO/.test(i1) && !i2, det: 'cPeso ' + r1.cPeso + ' · loja 1: ' + i1 + ' · loja 2: ' + (i2 || 'sem avisos') };
  });
  await caso('Expedição: PESOS × lotes da memória diferentes dá alerta', () => { const d = '2026-11-03'; expM().dias[d] = { L: { '1': { sep: 'DIEGO 1', pesos: 'ANDRE 3', kg: 50, lotes: 2 } } }; const X = calcExp(expDia(d)); return { ok: X.L.find(x => x.loja === '1').alertas.some(a => /LOTE/.test(a)), det: X.L.find(x => x.loja === '1').alertas.join(' | ') }; });

  /* ---------- Separação → texto da Expedição ---------- */
  await caso('Separação: equipe e quem fez cada item viram "DIEGO 2, FABIO 2 + DIEGO 1"', () => {
    S.colab = { '1': 'DIEGO, FABIO' }; S.sepq = { '1': { 'u:c': 'DIEGO' } };
    return igual(textoSep('1', [{ cod: 'a' }, { cod: 'b' }, { cod: 'c' }], 'u'), 'DIEGO 2, FABIO 2 + DIEGO 1');
  });
  await caso('Separação: peso sem ninguém marcado usa o conferente automático (ANDRE)', () => { S.colabP = {}; return igual(equipeSep('9', 'p'), ['ANDRE']); });

  /* ---------- Pesagem: líquido, fora da média, aceitar ---------- */
  await caso('Pesagem: líquido, "fora da média" e aceitar com um clique', () => {
    const recs = [{ pre: '900001', orig: '5', dest: '1', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }];
    S = diaNovo(); S.turno = '2026-11-30'; S.turnoFixo = true; importarRecs(recs);
    const d = dec('7702'); d.tipo = 'peso'; d.kgcx = 25; d.lay = 6; d.alt = 6; d.caixas = 4; d.tara = { forn: 'Teste', cx: 1, pcs: 5, te: 10 };
    M.medias['7702'] = { cheia: 25 }; _cache = null;
    const k = '900001|7702'; S.peso[k] = { H: 150, I: 4 }; _cache = null;
    const a = linhasPeso()[0].linhas[0]; S.peso[k].ok = { em: 'x', por: 'teste' }; _cache = null; const b = linhasPeso()[0].linhas[0];
    S.peso[k] = { H: 100, I: 4 }; _cache = null; const c = linhasPeso()[0].linhas[0];
    // líquido = 150 − 4 × (1 + 5 × 0,010) = 145,8
    return { ok: perto(a.N, 145.8) && a.st === 'fora' && b.st === 'aceito' && c.st === 'ok', det: 'líquido ' + a.N + ' · ' + a.st + ' → ' + b.st + ' · 100 kg/4 cx → ' + c.st };
  });
  await caso('Pesagem: tara por pallet (conferente + média azul) soma e entra no resumo da loja', () => {
    const k = '900001|7702'; S.peso[k] = { H: 200, I: 4, pal: [{ o: 'c', kg: 22 }, { o: 'a', kg: 30 }] }; _cache = null;
    const x = linhasPeso()[0].linhas[0], rt = resumoTaraTurno()['1'];
    // líquido = 200 − 4 × 1,05 − 52 = 143,8
    return { ok: perto(x.M, 52) && perto(x.N, 143.8) && rt.c === 1 && rt.a === 1 && rt.s === 0, det: 'tara ' + x.M + ' · líquido ' + x.N + ' · loja 1: ' + JSON.stringify(rt) };
  });

  /* ---------- Inventário ---------- */
  await caso('Inventário: 1068 kg, 40 cx, tara 0,9, 10 peças × 15 g → 1026 kg líquidos e 25,65 kg/cx', () => { const c = calcInv({ bruto: 1068, cx: 40, taraCx: 0.9, pcs: 10, te: 15, taraPal: 0 }); return { ok: perto(c.liq, 1026) && perto(c.kgcx, 25.65), det: c.liq + ' kg · ' + c.kgcx + ' kg/cx' }; });
  await caso('Inventário: números no jeito brasileiro ("1.068,5" e "1068.5")', () => igual([numInv('1.068,5'), numInv('1068.5'), numInv('')], [1068.5, 1068.5, '']));

  /* ---------- Divergências ---------- */
  await caso('Divergências: texto digitado vira a opção padrão ("resolvida procedente")', () => igual([canonDiv('tipo', 'nao recebido'), canonDiv('status', 'resolvida   procedente'), canonDiv('status', 'Resolvida — improcedente'), canonDiv('tipo', 'Troca'), stDiv('Aceita — erro do CD'), stDiv('Resolvida — procedente'), stDiv('Recusada — CD correto'), divResolv('Recusada — CD correto')], ['Não recebido', 'Aceita — erro do CD', 'Recusada — CD correto', 'Troca', 'proc', 'proc', 'improc', true]));
  await caso('Relatório de divergências: 28 kg reclamados, 25 aceitos, 7 na tolerância, 1,8 dia até resolver', () => {
    const dv = (id, o) => Object.assign({ id, dRec: '2026-11-27', turno: '2026-11-26', status: 'Aberta' }, o);
    M.div = [dv('a', { loja: '15', tipo: 'Peso', env: 500, rec: 488, status: 'Resolvida — procedente', resolvido: '2026-11-29' }), dv('b', { loja: '15', tipo: 'Peso', env: 200, rec: 197, status: 'Resolvida — improcedente', resolvido: '2026-11-28' }),
      dv('c', { loja: '29', tipo: 'Avaria', env: 10, rec: 8, status: 'Resolvida — procedente', resolvido: '2026-11-28' }), dv('d', { loja: '29', tipo: 'Quantidade', env: 24, rec: 20, status: 'Em análise' }),
      dv('e', { loja: '6', tipo: 'Peso', env: 300, rec: 296, status: 'Resolvida — procedente', resolvido: '2026-11-30' }), dv('f', { loja: '6', tipo: 'Não recebido', env: 6, status: 'Aguardando loja' }),
      dv('g', { loja: '17', tipo: 'Quantidade', env: 12, rec: 12, dRec: '2026-12-01' }), dv('h', { loja: '15', tipo: 'Peso', env: 400, rec: 391, status: 'Resolvida — procedente', resolvido: '2026-12-02', dRec: '2026-11-30', turno: '2026-11-27' })];
    const r = divRel(['2026-11-01', '2026-11-30']), T = r.T;
    return { ok: T.n === 8 && T.resp === 7 && T.resol === 5 && T.proc === 4 && T.improc === 1 && T.foraPrazo === 1 && perto(T.kgRecl, 28) && perto(T.kgAceito, 25) && perto(T.kgTol, 7) && perto(T.unAceito, 2) && perto(r.media, 1.8),
      det: 'n ' + T.n + ' · resp ' + T.resp + ' · resol ' + T.resol + ' · aceitas ' + T.proc + ' · kg ' + T.kgRecl + '/' + T.kgAceito + '/' + T.kgTol + ' · média ' + r.media };
  });

  /* ---------- Pallets ---------- */
  await caso('Pallets: amarração de 1 a 60 cx/camada cabe no PBR, sem sobrepor, e alterna as camadas', () => {
    const prob = [];
    for (let l = 1; l <= 60; l++) { const r = amarracao(l);
      [r.A, r.B].forEach(C => { if (C.length !== l) prob.push(l + ' qtd'); C.forEach(q => { if (q.x - q.w / 2 < -1e-6 || q.x + q.w / 2 > PBR.x + 1e-6 || q.z - q.d / 2 < -1e-6 || q.z + q.d / 2 > PBR.z + 1e-6) prob.push(l + ' borda'); });
        for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = C[i], b = C[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1e-6 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 - 1e-6) prob.push(l + ' sobrepõe'); } }); }
    const a5 = amarracao(5), a10 = amarracao(10);
    return { ok: !prob.length && a5.amarrada && Math.round(a5.caixa[0] * 100) === 60 && Math.round(a5.caixa[1] * 100) === 40 && a10.amarrada, det: prob.length ? [...new Set(prob)].slice(0, 5).join(', ') : '5/camada = 60×40 amarrada · 10/camada amarrada' };
  });

  /* ---------- Datas ---------- */
  await caso('Turno pela hora daqui (AAAA-MM-DD, antes das 6 h = noite anterior)', () => { const t = turnoHoje(), d = new Date(); if (d.getHours() < 6) d.setDate(d.getDate() - 1); return igual(t, d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); });

  /* ---------- Ligação Separação → Expedição ---------- */
  await caso('Ligação: a Expedição do dia do turno recebe o Separador sozinha e respeita o que foi digitado à mão', () => {
    S = diaNovo(); S.turno = '2026-11-30'; S.turnoFixo = true;
    importarRecs([{ pre: '910001', orig: '5', dest: '1', cod: '111', gtin: '111', prod: 'PRODUTO A', qPed: 12 }, { pre: '910002', orig: '5', dest: '1', cod: '222', gtin: '222', prod: 'PRODUTO B', qPed: 12 }]);
    ['111', '222'].forEach(c => { const d = dec(c); d.tipo = 'unidade'; d.uncx = 6; d.lay = 10; d.alt = 5; }); _cache = null;
    delete expM().dias['2026-11-30'];
    S.colab = { '1': 'EDUARDO' }; S.sepq = {}; syncExpTurno(); const a = expLinha(expDia('2026-11-30'), '1').sep;
    gravarCel('2026-11-30', '1', 'sep', 'FABIO 2'); S.colab = { '1': 'DIEGO' }; syncExpTurno(); const b = expLinha(expDia('2026-11-30'), '1').sep;
    return igual([a, b], ['EDUARDO 2', 'FABIO 2']);
  });
  await caso('Planilha do mês: aba DIA vazia não apaga o dia já preenchido no app; célula preenchida substitui', () => {
    const E = expM(); E.dias['2026-11-30'] = { L: { '1': { pesos: 'ANDRE 3', kg: 599.182, cPeso: 'ANDRE' } } }; E.dias['2026-11-27'] = { L: { '2': { sep: 'DIEGO 1' } } };
    const aba = (data, linhas) => XLSX.utils.aoa_to_sheet([[data], ['LOJAS']].concat(linhas));
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, aba('Segunda-feira, 30/11/2026', [['1'], ['2']]), 'DIA 30'); XLSX.utils.book_append_sheet(wb, aba('Sexta-feira, 27/11/2026', [['2', 'EDUARDO 4']]), 'DIA 27');
    importarPlanilhaExp(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }));
    const a = expLinha(expDia('2026-11-30'), '1'), b = expLinha(expDia('2026-11-27'), '2');
    return { ok: a.pesos === 'ANDRE 3' && a.kg === 599.182 && b.sep === 'EDUARDO 4', det: 'dia 30 loja 1: ' + JSON.stringify(a) + ' · dia 27 loja 2: ' + b.sep };
  });
  await caso('Semana não atravessa o mês: 30/11 fica em novembro e 01/12 começa a semana de dezembro', () => {
    const a = [semanaMes('2026-11-30'), semanaMes('2026-12-01'), semanaMes('2026-12-04'), fimSemanaMes('2026-11-30'), fimSemanaMes('2026-12-01'), relIntervalo('semana', '2026-12-01')[0]];
    return igual(a, ['2026-11-30', '2026-12-01', '2026-12-01', '2026-11-30', '2026-12-06', '2026-12-01']);
  });
  await caso('Separação: item fora da pré entra na loja (mesmo sem PDF), conta no Separador e vai para a folha', () => {
    S = diaNovo(); S.turno = '2026-12-07'; S.turnoFixo = true; _cache = null;
    S.fora = [{ id: 1, loja: '5', prod: 'BATATA TESTE', cod: '', uncx: 6, cx: 3, un: 18 }]; S.colab = { '5': 'DIEGO' };
    const g = dadosSeparacao().find(x => x.loja === '5'), F = FOLHAS.sep.fazer(), txt = textoSep('5', g.U.concat(g.F), 'u');
    const linha = F.blocos[0].rows.find(r => r.c[2] === 'BATATA TESTE');
    return { ok: g && g.F.length === 1 && txt === 'DIEGO 1' && linha && linha.c[0] === 'sem pré' && linha.c[6] === '3', det: 'separador ' + txt + ' · linha ' + (linha ? linha.c.join(' | ') : 'não achou') };
  });
  await caso('Triagem: produto em "Nunca separar" vira não separar sozinho e some da lista do dia', () => {
    S = diaNovo(); S.turno = '2026-12-07'; S.turnoFixo = true; importarRecs([{ pre: '930001', orig: '5', dest: '1', cod: '444', gtin: '444', prod: 'PRODUTO NUNCA', qPed: 10 }]);
    M.nunca = { '444': { prod: 'PRODUTO NUNCA' } }; _cache = null; const i = itens(true).find(x => x.cod === '444'), ns = naoSeparadosTurno().length; delete M.nunca['444']; _cache = null;
    return { ok: i.tipo === 'nao_separar' && i.nunca && ns === 0 && !itens(true).find(x => x.cod === '444').nunca, det: 'tipo ' + i.tipo + ' · no quadro de não separados: ' + ns };
  });
  await caso('Memória de cálculo do dia fica guardada (não some no Novo dia)', () => {
    S = diaNovo(); S.turno = '2026-12-07'; S.turnoFixo = true;
    importarRecs([{ pre: '940001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }]);
    const d = dec('7702'); d.tipo = 'peso'; d.kgcx = 25; d.lay = 6; d.alt = 6; d.tara = { forn: 'Teste', cx: 1, pcs: 5, te: 10 }; _cache = null;
    S.peso['940001|7702'] = { H: 150, I: 4, M: 20 }; _cache = null; guardarMemoriaDia(); const m = memoriaDoDia('2026-12-07', '3');
    return { ok: !!m && perto(m.itens[0].liq, 125.8) && m.itens[0].bruto === 150, det: m ? 'loja 3: bruto ' + m.itens[0].bruto + ' · líquido ' + m.itens[0].liq : 'não guardou' };
  });
  await caso('Calculadora nos campos de kg: "24,9+101,1", "3*25", "(10+5)/2", "1.068,5" e conta errada', () =>
    igual(['24,9+101,1', '3*25', '=(10+5)/2', '1.068,5', '120.5', '2x(3+1)', '5+', 'abc'].map(contaV), [126, 75, 7.5, 1068.5, 120.5, 8, '', '']));
  await caso('Pedido zero no PDF não vira loja pedida (nem "0 un" nos não separados)', () => {
    S = diaNovo(); S.turno = '2026-12-07'; S.turnoFixo = true;
    importarRecs([{ pre: '950001', orig: '5', dest: '1', cod: '555', gtin: '555', prod: 'QUEIJO TESTE', qPed: 0 }, { pre: '950002', orig: '5', dest: '2', cod: '555', gtin: '555', prod: 'QUEIJO TESTE', qPed: 4 }]);
    dec('555').tipo = 'nao_separar'; _cache = null; const i = itens(true).find(x => x.cod === '555'), ns = naoSeparadosTurno().map(x => x.loja + ':' + x.q);
    return { ok: S.recs.length === 1 && Object.keys(i.todas).join() === '2' && ns.join() === '2:4 un', det: 'linhas ' + S.recs.length + ' · lojas ' + Object.keys(i.todas).join() + ' · ' + ns.join() };
  });
  await caso('Rendimento carne: margem final igual à planilha (traseiro 13,32% · porco 26,04% · coxão 28,89% · pá 33,63%)', () => {
    const m = ['traseiro', 'porco', 'coxao', 'pa'].map(t => Math.round(rendCalc(rendNovo(t)).margem * 100) / 100);
    return { ok: perto(m[0], 13.32, 0.02) && perto(m[1], 26.04, 0.02) && perto(m[2], 28.89, 0.02) && perto(m[3], 33.63, 0.02), det: m.join(' · ') };
  });
  await caso('Rendimento → Expedição: cada corte com loja e quem separou soma 1 item em PESOS e o kg na loja; tirar desfaz', () => {
    const d = '2026-11-10'; expM().dias[d] = { L: { '3': { pesos: 'ANDRE 2', kg: 100 } } };
    const A = rendNovo('traseiro'); A.data = d; A.peso = 100; A.cortes[0].loja = '3'; A.cortes[0].quem = 'EDUARDO'; A.cortes[1].loja = '3'; A.cortes[1].quem = 'EDUARDO'; A.cortes[2].loja = '7'; A.cortes[2].quem = 'OTAVIO';
    const n = rendLancar(A), X = calcExp(expDia(d)), l3 = X.L.find(x => x.loja === '3'), l7 = X.L.find(x => x.loja === '7'), adr = X.C.find(c => c.nome === 'EDUARDO');
    const ok1 = n === 3 && l3.itens === 4 && perto(l3.kg, 100 + 13.36 + 3.58) && l7 && l7.itens === 1 && adr.pesos === 2 && /EDUARDO 2/.test(pesosTxt(l3));
    rendTirar(A); const Y = calcExp(expDia(d)), m3 = Y.L.find(x => x.loja === '3');
    return { ok: ok1 && m3.itens === 2 && perto(m3.kg, 100) && !Y.L.find(x => x.loja === '7' && x.itens !== ''), det: 'loja 3: ' + l3.itens + ' itens, ' + l3.kg + ' kg (' + pesosTxt(l3) + ') · depois de tirar: ' + m3.itens + ' itens, ' + m3.kg + ' kg' };
  });
  await caso('Divergência: com loja, dia e produto, aparece a memória de cálculo guardada daquele dia', () => {
    const L = memoriaDivItens('2026-12-07', '3', '7702'), nada = memoriaDivItens('2026-12-07', '3', '999'), semDia = memoriaDivItens('2026-10-01', '3', '7702');
    return { ok: L && L.length === 1 && perto(L[0].liq, 125.8) && nada && !nada.length && semDia === null, det: L ? 'líquido ' + L[0].liq + ' · outro produto: ' + (nada ? nada.length : '?') + ' · dia sem memória: ' + semDia : 'não achou' };
  });
  await caso('Segurança: senha certa abre, errada não; código de recuperação abre; admin lê a senha do encarregado; dados cifrados voltam iguais', async () => {
    const r = await segCriarMeta('Responsável', 'senhaForte8'), meta = r.meta, adm = r.user;
    const ok1 = await segAbrirComSenha(meta, adm.id, 'senhaForte8');
    let errada = false; try { await segAbrirComSenha(meta, adm.id, 'outra-senha'); } catch (e) { errada = /senha errada/.test(e.message); }
    const rec = await segAbrirComCodigo(meta, r.codigo.toLowerCase().replace(/-/g, ' '));
    const enc = { id: 'uE', nome: 'EDUARDO', papel: 'turno' }; await segEmbrulhar(enc, 'adri99', r.dekRaw, null); enc.senha = await segCifra(await segAes(r.admkRaw), segTxtB('adri99')); meta.usuarios.push(enc);
    const okE = await segAbrirComSenha(meta, 'uE', 'adri99'), lida = segBTxt(await segDecifra(await segAes(ok1.admkRaw), enc.senha));
    const k = await segAes(okE.dekRaw), pac = await segCifra(k, segTxtB(JSON.stringify({ a: 1, b: 'ção' }))), volta = JSON.parse(segBTxt(await segDecifra(await segAes(rec.dekRaw), pac)));
    const igualB = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    return { ok: igualB(ok1.dekRaw, r.dekRaw) && errada && igualB(rec.dekRaw, r.dekRaw) && okE.admkRaw === null && lida === 'adri99' && volta.b === 'ção' && !/senhaForte8|adri99/.test(JSON.stringify(meta)),
      det: 'senha certa ✓ · errada recusada: ' + errada + ' · código ✓ · encarregado sem chave do admin: ' + (okE.admkRaw === null) + ' · admin leu: ' + lida + ' · nenhuma senha em texto puro no aparelho: ' + !/senhaForte8|adri99/.test(JSON.stringify(meta)) };
  });
  await caso('Quem mais fez: pontos = itens + lojas conferidas; funções = quantas das 7', () => {
    const d = '2026-11-11'; expM().dias[d] = { L: { '1': { sep: 'DIEGO 5', pesos: 'ANDRE 2', cPeso: 'ANDRE', cUni: 'BRUNO', cTot: 'BRUNO' }, '2': { atac: 'DIEGO 1', fifo: 'DIEGO 2', cUni: 'ANDRE' } } };
    const R = rankingFuncoes(agregarExp([d]).C), k = R.find(c => c.nome === 'DIEGO'), t = R.find(c => c.nome === 'ANDRE'), r = R.find(c => c.nome === 'BRUNO');
    return { ok: R[0].nome === 'DIEGO' && k.pontos === 8 && k.nFunc === 3 && t.pontos === 4 && t.nFunc === 3 && r.pontos === 2 && r.nFunc === 2, det: R.map(c => c.nome + ' ' + c.pontos + ' pts ' + c.nFunc + '/7').join(' · ') };
  });
  await caso('Resumo do dia mostra o que aconteceu: caixas a descer, kg pesado e lotes pesados', () => {
    S = diaNovo(); S.turno = '2026-12-07'; S.turnoFixo = true;
    importarRecs([{ pre: '960001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }]);
    const d = dec('7702'); d.tipo = 'peso'; d.kgcx = 25; d.lay = 6; d.alt = 6; d.tara = { forn: 'Teste', cx: 1, pcs: 5, te: 10 }; _cache = null;
    S.peso['960001|7702'] = { H: 150, I: 4, M: 20 }; _cache = null; const F = FOLHAS.res.fazer(), lp = F.blocos[0].rows.find(r => /^PESO/.test(r.c[0]));
    return { ok: F.blocos[0].cols.indexOf('Kg pesado (líquido)') >= 0 && /125,8/.test(lp.c[6]) && /1 de 1 lotes/.test(lp.c[6]) && /atualizado em/.test(F.sub), det: lp.c.join(' | ') + ' · ' + F.sub };
  });
  await caso('Pontos: pallets (contados ou pela amarração) para quem separou, desceu e conferiu; descontos do conferente do dia', () => {
    const d = '2026-11-12';
    expM().dias[d] = { L: { '1': { sep: 'DIEGO 5', pesos: 'FABIO 2', lotes: 2, cTot: 'BRUNO', cPeso: 'ANDRE' }, '2': { sep: 'DIEGO 3, EDUARDO 3', cTot: 'BRUNO' } }, pts: { pal: { '1': 9, '2': 4 }, pux: { OTAVIO: 6 }, aut: { '1': 1 } } };
    M.contagem = M.contagem || {}; M.contagem[d] = { lojas: { '1': { pal: 6, quem: 'BRUNO' } }, viagens: [], fech: [{ nome: 'CARLOS', reb: 4, cont: 2, pux: 5 }] };
    const div0 = M.div; M.div = [
      { id: 't1', loja: '1', turno: d, tipo: 'Peso', status: 'Resolvida — procedente', env: 100, rec: 84, un: 'kg', dRec: '2026-11-13', sep: 'FABIO' },
      { id: 't2', loja: '2', turno: d, tipo: 'Quantidade', status: 'Aberta', env: 10, rec: 9, un: 'un', dRec: '2026-11-13' }];
    const R = pontosPeriodo([d]), p = n => R.L.find(x => x.nome === n) || {};
    M.div = div0; delete M.contagem[d];
    const th = p('ANDRE'), ro = p('BRUNO'), ke = p('DIEGO'), en = p('OTAVIO'), we = p('CARLOS'), jo = p('FABIO');
    // loja 1: 6 contados, divididos pelos itens (DIEGO 5 de 7, FABIO 2 de 7) · loja 2: 4 ÷ 2 (3 e 3 itens)
    // loja 1: 6 contados (não os 9 da amarração) · ANDRE perde −3 −2 (16 kg − 5 de tolerância = 11 → 2 passos de 5) −0,5 (1 autorizado) · FABIO perde −1 (separou)
    return { ok: R.lojas.find(o => o.loja === '1').pal === 6 && R.lojas.find(o => o.loja === '2').pal === 4 && perto(ke.sepPal, 6 * 5 / 7 + 2) && perto(jo.sepPal, 6 * 2 / 7) && perto(en.puxPal, 6) && we.reb === 4 && we.puxPeso === 5 && perto(we.pontos, 0.2 * (4 + 2 + 5)) && perto(ro.confPal, 10) && perto(th.confLotes, 2) && th.dAceita === 3 && th.dGrav === 2 && perto(th.dAut, 0) && jo.dSep === 1 && ro.dAberta === 1 && perto(th.indice, 0) && perto(ro.indice, 100),
      det: R.L.map(x => x.nome + ' ' + x.pontos + (x.indice !== null ? ' (' + nf(x.indice, 0) + '%)' : '')).join(' · ') };
  });
  await caso('Memória de cálculo leva o fornecedor (o da loja, se ela tiver tara própria)', () => {
    S = diaNovo(); S.turno = '2026-12-08'; S.turnoFixo = true;
    importarRecs([{ pre: '970001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }, { pre: '970002', orig: '5', dest: '4', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 80 }]);
    const d = dec('7702'); d.tipo = 'peso'; d.kgcx = 25; d.lay = 6; d.alt = 6; d.tara = { forn: 'Frijob', cx: 1, pcs: 5, te: 10 }; d.porLoja = { '4': { forn: 'Minerva', cx: 0.9, pcs: '', te: '' } }; _cache = null;
    S.peso['970001|7702'] = { H: 150, I: 4 }; S.peso['970002|7702'] = { H: 120, I: 3 }; _cache = null;
    const L = pesoPreenchido().lojas, f = l => L.find(g => g.loja === l).itens[0].forn, F = FOLHAS.mc.fazer().blocos.find(b => b.loja === '4' && b.cols.indexOf('Fornecedor') >= 0);
    return { ok: f('3') === 'Frijob' && f('4') === 'Minerva' && !!F && F.rows[0].c[3] === 'Minerva', det: 'loja 3: ' + f('3') + ' · loja 4: ' + f('4') };
  });
  await caso('Média de caixa por fornecedor: Triagem usa a do fornecedor do dia, cada fornecedor atualiza a sua, lote misturado fica fora', () => {
    const M0 = JSON.parse(JSON.stringify(M));
    try {
      S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true;
      importarRecs([{ pre: '990001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }, { pre: '990002', orig: '5', dest: '4', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 80 }, { pre: '990003', orig: '5', dest: '5', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 50 }]);
      M.medias = {}; M.mem['7702'] = { prod: 'PATINHO TESTE KG', tipo: 'peso', kg: '', kgcx: 99, lay: '', alt: '', uncx: '' };
      M.banco['7702'] = [{ prod: 'PATINHO TESTE KG', forn: 'FRIJOB', cx: 1, pcs: 5, te: 10, data: '01/12/2026', lay: 6, alt: 6, kgcx: 20 }, { prod: 'PATINHO TESTE KG', forn: 'MINERVA', cx: 0.9, pcs: '', te: '', data: '01/12/2026', lay: 6, alt: 6, kgcx: 30 }];
      const d = dec('7702'); d.tipo = 'peso'; d.lay = 6; d.alt = 6; d.tara = { forn: 'Frijob', cx: 1, pcs: 5, te: 10 }; d.porLoja = { '4': { forn: 'Minerva', cx: 0.9, pcs: '', te: '' } }; _cache = null;
      const i = itens().find(x => x.cod === '7702'), kgTri = i.kgcx;
      S.peso['990001|7702'] = { H: 150, I: 5 }; S.peso['990002|7702'] = { H: 130, I: 4 }; S.peso['990003|7702'] = { H: 100, I: 3, ext: [{ forn: 'OUTRO', cx: 1, pcx: 1, pcs: 0, emb: 0 }] }; _cache = null;
      const L = propostaMedias(), mi = L.find(p => normForn(p.forn) === normForn('Minerva')), fr = L.find(p => normForn(p.forn) === normForn('Frijob'));
      aplicarMedias(L, false); _cache = null;
      const mf = mediaForn('7702', 'Minerva'), bm = M.banco['7702'].find(b => b.forn === 'MINERVA'), lp = linhasPeso().find(g => g.loja === '4').linhas[0];
      const ok = kgTri === 20 && L.length === 2 && fr && fr.cx === 5 && mi && mi.ant === 30 && Math.abs(mi.novo - 31.6) < 1e-9 && !mi.alerta && fr.alerta && mf && Math.abs(mf.final - 30.8) < 1e-9 && Math.abs(bm.kgcx - 30.8) < 1e-9 && Math.abs(lp.media - 32.5) < 1e-9 && S.mediasEm > 0;
      return { ok, det: 'Triagem kg/cx ' + kgTri + ' (Frijob) · ' + L.length + ' médias (lote misturado fora) · Minerva ' + (mi ? mi.ant + '→' + mi.novo : '?') + ' fica ' + (mf ? mf.final : '?') + ' · alerta Pesagem loja 4 com caixa cheia ' + lp.media };
    } finally { M = M0; _cache = null; }
  });
  await caso('Memória de cálculo: lote com dois fornecedores mostra os dois (coluna Fornecedor e legenda)', () => {
    S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true;
    importarRecs([{ pre: '990001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }]);
    const d = dec('7702'); d.tipo = 'peso'; d.kgcx = 25; d.lay = 6; d.alt = 6; d.tara = { forn: 'Frijob', cx: 1, pcs: 5, te: 10 }; _cache = null;
    S.peso['990001|7702'] = { H: 300, I: 6, ext: [{ forn: 'Minerva', cx: 4, pcx: 0.9, pcs: 0, emb: 0 }] }; _cache = null;
    const B = FOLHAS.mc.fazer().blocos, f = B[0].rows[0].c[3], lg = B[B.length - 1].depois[1], q = B[1].rows[1].c[1];
    return { ok: f === 'Frijob + Minerva' && /Frijob \(6 cx\) \+ Minerva \(4 cx\)/.test(lg) && q === '6 + 4', det: 'Fornecedor: ' + f + ' · caixas: ' + q + ' · ' + lg };
  });
  await caso('Busca rápida acha produto de hoje, tela e loja', () => {
    S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true;
    importarRecs([{ pre: '990001', orig: '5', dest: '3', cod: '7702', gtin: '7891234567890', prod: 'PATINHO TESTE KG', qPed: 100 }]); _cache = null;
    const a = qkResultados('patinho'), b = qkResultados('triagem'), c = qkResultados('loja 3'), d = qkResultados('7891234567890');
    const ok = a.some(r => r.g === 'Produto de hoje' && /PATINHO/.test(r.t)) && b.some(r => r.g === 'Tela' && r.t === 'Triagem') && c.some(r => r.g === 'Loja' && /Loja 3/.test(r.t)) && d.some(r => r.g === 'Produto de hoje');
    return { ok, det: [a[0], b[0], c[0], d[0]].map(r => r ? r.g + ': ' + r.t : '—').join(' · ') };
  });
  await caso('Desfazer (Ctrl+Z) volta a última mudança, passo a passo', () => {
    S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true;
    importarRecs([{ pre: '990001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }]); _cache = null; undoZerar();
    dec('7702').tipo = 'peso'; mudou(); undoMarcar(); dec('7702').kgcx = 22; mudou();
    desfazer(); const t1 = (S.dec['7702'] || {}).tipo, k1 = (S.dec['7702'] || {}).kgcx; desfazer(); const t2 = (S.dec['7702'] || {}).tipo || '';
    return { ok: t1 === 'peso' && (k1 === undefined || k1 === '') && t2 === '', det: '1º Ctrl+Z: tipo ' + t1 + ', kg/cx ' + k1 + ' · 2º Ctrl+Z: tipo "' + t2 + '"' };
  });
  await caso('Checklist do fim do turno aponta o que falta', () => {
    S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true;
    importarRecs([{ pre: '990001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }]); _cache = null;
    const C1 = checklistTurno(); dec('7702').tipo = 'peso'; _cache = null; const C2 = checklistTurno();
    const cl1 = C1.find(c => c.v === 'triagem'), cl2 = C2.find(c => c.v === 'triagem');
    return { ok: cl1 && !cl1.ok && cl2 && cl2.ok && C2.some(c => c.v === 'contagem' && !c.ok), det: C2.map(c => (c.ok ? '✓ ' : '! ') + c.txt).join(' · ') };
  });
  await caso('Previsão de caixas por loja e dia da semana (média das últimas semanas)', () => {
    const h0 = M.hist; M.hist = [{ turno: '07/12/2026', ped: { a: { porLoja: { '3': 10, '4': 6 } } } }, { turno: '30/11/2026', ped: { a: { porLoja: { '3': 20 } } } }, { turno: '08/12/2026', ped: { a: { porLoja: { '3': 5 } } } }];
    try { const P = prevCaixas(), m3 = P.media('3'), m4 = P.media('4');
      return { ok: m3[1] === 15 && m4[1] === 3 && m3[2] === 5 && P.nT[1] === 2, det: 'loja 3 segunda ' + m3[1] + ' · loja 4 segunda ' + m4[1] + ' · loja 3 terça ' + m3[2] }; }
    finally { M.hist = h0; }
  });
  await caso('Meta da equipe: turno sem divergência aceita dá bônus a todos; com divergência aceita, não', () => {
    const d1 = '2026-12-16', d2 = '2026-12-17', div0 = M.div;
    expM().dias[d1] = { L: { '1': { sep: 'DIEGO 5', cTot: 'BRUNO' } }, pts: { pal: { '1': 4 } } };
    expM().dias[d2] = { L: { '1': { sep: 'DIEGO 5', cTot: 'BRUNO' } }, pts: { pal: { '1': 4 } } };
    M.div = [{ id: 't9', loja: '1', turno: d2, tipo: 'Quantidade', status: DIV_ACEITA, env: 10, rec: 8, un: 'un', dRec: d2, sep: 'DIEGO' }];
    try { const R1 = pontosPeriodo([d1]), R2 = pontosPeriodo([d2]), k1 = R1.L.find(p => p.nome === 'DIEGO') || {}, r1 = R1.L.find(p => p.nome === 'BRUNO') || {}, k2 = R2.L.find(p => p.nome === 'DIEGO') || {};
      return { ok: k1.meta === PTS.metaEq && r1.meta === PTS.metaEq && !k2.meta && k2.nSep === 1, det: 'dia limpo: DIEGO +' + k1.meta + ', BRUNO +' + r1.meta + ' · dia com divergência: DIEGO +' + (k2.meta || 0) + ' (1 divergência como separador: ' + k2.nSep + ')' }; }
    finally { delete expM().dias[d1]; delete expM().dias[d2]; M.div = div0; }
  });
  await caso('Constância: pontos iguais todo dia = 100%', () => {
    const D = ['2026-11-03', '2026-11-04', '2026-11-05']; D.forEach(d => { expM().dias[d] = { L: { '1': { sep: 'DIEGO 5' } }, pts: { pal: { '1': 4 } } }; });
    try { const R = pontosPeriodo(D), k = R.L.find(p => p.nome === 'DIEGO') || {}; return { ok: perto(k.constancia, 100) && !k.meta, det: 'DIEGO constância ' + k.constancia + '% · meta ' + (k.meta || 0) + ' (antes de 15/12 não conta)' }; }
    finally { D.forEach(d => { delete expM().dias[d]; }); }
  });
  await caso('Google Drive: todas as planilhas que vão para o Drive são geradas sem erro (inclusive Caixas por loja)', async () => {
    if (typeof precisaBibliotecas === 'function') await precisaBibliotecas();
    const h0 = M.hist, cp0 = M.cp; M.hist = [{ turno: '07/12/2026', ped: { a: { porLoja: { '3': 10 } } } }]; M.cp = M.cp && M.cp.length ? M.cp : [];
    try { const L = itensDrive(), res = L.map(x => { try { const b = x.gerar(); return x.chave + ' ok (' + (b.byteLength || b.length) + ' bytes)'; } catch (e) { return x.chave + ' ERRO ' + e.message; } });
      const wb = XLSX.read(planilhaCp(), { type: 'array' });
      return { ok: !res.some(r => / ERRO /.test(r)) && wb.SheetNames.indexOf('Caixas por loja') >= 0, det: res.join(' · ') + ' · abas do Controle de pedidos: ' + wb.SheetNames.join(', ') }; }
    finally { M.hist = h0; M.cp = cp0; }
  });
  await caso('Backup: se o app abrir sem o turno, o vigia acha a cópia e não grava por cima', async () => {
    S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true;
    importarRecs([{ pre: '990001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }, { pre: '990001', orig: '5', dest: '4', cod: '7703', gtin: '7703', prod: 'ACEM TESTE KG', qPed: 50 }]); _cache = null;
    bkVigiaOk = true; await bkCopiaDia(); const nCheio = bkPesoTurno();
    S = diaNovo(); S.criado = 0;   // como o app abre quando o turno sumiu
    const c = await bkTurnoPerdido();
    bkVigiaOk = false; const r0 = await bkCopiaDia();   // esperando a resposta: não grava
    bkVigiaOk = true; await bkCopiaDia();             // gravou o turno vazio: a cópia cheia tem de continuar guardada
    const L = await bkListar(), guardada = L.find(x => x.tipo === 'antes' && x.n === nCheio);
    S = diaNovo(); const c2 = await bkTurnoPerdido();   // Novo dia de verdade (criado agora, outro turno): não oferece
    return { ok: !!c && c.n === nCheio && r0 === null && !!guardada && (!c2 || c2.turno === S.turno), det: 'cópia achada: ' + (c ? c.n + ' registros do turno ' + c.turno : 'nenhuma') + ' · cópia cheia guardada: ' + !!guardada + ' · depois de Novo dia: ' + (c2 ? 'ofereceu' : 'não ofereceu') };
  });
  await caso('Backup: turno fechado em outro PC não é dado como sumido, e o que só havia aqui vai para o Histórico', async () => {
    const antes = S, turnos = await turnosLer(); try {
      await bkTx('copias', 'readwrite', st => st.clear()); const q = Date.now() - 60000, dia = nome => Object.assign(diaNovo(), { turno: '2026-12-05', turnoFixo: true, criado: q, colab: { 1: nome }, recs: [{ pre: '1', orig: '5', dest: '1', cod: '7702', gtin: '7702', prod: 'PATINHO', qPed: 10 }] });
      S = dia('KLEBER'); bkVigiaOk = true; await bkCopiaDia(); await turnosJuntar([Object.assign(turnoFicha(dia('MARTA'), 'Novo dia'), { id: 'tfech' })]);
      const n = async () => (await turnosLer()).filter(t => t.turno === '2026-12-05').map(t => t.S.colab[1]).sort(), c = (await bkListar())[0];
      S = diaNovo(); S.criado = 0; const sumiu = await bkTurnoFechado(c), n0 = await n();   // o app abriu sem turno nenhum: aí continua perguntando
      S = diaNovo(); const fechado = await bkTurnoFechado(c), n1 = await n(); S.criado = q - 3600e3; const deNovo = await bkTurnoFechado(c), n2 = await n();   // turno novo aberto depois (e com o relógio acertado para trás): guarda uma vez só
      await turnosGravar(turnos); const semHist = await bkTurnoFechado(c);
      return igual([sumiu, n0, fechado, n1, deNovo, n2, semHist], [false, ['MARTA'], true, ['KLEBER', 'MARTA'], true, ['KLEBER', 'MARTA'], false]); } finally { S = antes; await turnosGravar(turnos); await bkTx('copias', 'readwrite', st => st.clear()); } });
  await caso('Pontuação por item (31/12): item + pallet, motivo do item que saiu, Conferiu a saída da Contagem e dia antigo sem mudar', () => {
    const d = '2027-01-05', v = '2027-01-04', div0 = M.div, ct0 = M.contagem, g0 = M.ptsItem, L = { '1': { sep: 'DIEGO 8', pesos: 'FABIO 2', lotes: 2, cPeso: 'ANDRE' }, '2': { sep: 'DIEGO 4, EDUARDO 4' } };
    [d, v].forEach(x => { expM().dias[x] = { L: JSON.parse(JSON.stringify(L)), auto: JSON.parse(JSON.stringify(L)), pts: { pal: { '1': 9, '2': 4 }, pux: { OTAVIO: 6.5 }, puxIt: { OTAVIO: 3 }, ns: { '1|a': { l: '1', p: 'QUEIJO', m: 'f', q: 'DIEGO' }, '1|b': { l: '1', p: 'PRESUNTO', m: 'c', q: 'DIEGO' } } } }; });
    M.contagem = { [d]: { lojas: { '1': { pal: 5, conf: 'BRUNO' } }, viagens: [], fech: [{ nome: 'CARLOS', reb: 4, cont: 2, pux: 5 }] } }; M.contagem[v] = JSON.parse(JSON.stringify(M.contagem[d]));
    M.ptsItem = { desde: d }; M.div = [];
    try { const P = (x, o) => { const R = pontosPeriodo([x], o || { semBonus: true }).L; return n => (R.find(p => p.nome === n) || {}).pontos || 0; }, a = P(d), b = P(v);
      // DIEGO: 8 + 2 (metade dos 4 juntos) itens + 1 que faltou no estoque = 1,1 · pallets 5×9/11 + 4/2 = 6,09 → 0,61: o item que faltou conta também na parte dos pallets (F-531, 01/01)
      const novo = [a('DIEGO'), a('EDUARDO'), a('FABIO'), a('OTAVIO'), a('BRUNO'), a('ANDRE'), a('CARLOS')], velho = [b('DIEGO'), b('OTAVIO'), b('BRUNO'), b('ANDRE'), b('CARLOS')];
      M.div = [{ id: 'tn', loja: '1', turno: d, tipo: 'Quantidade', status: DIV_ACEITA, env: 10, rec: 8, un: 'un', dRec: d, sep: 'DIEGO' }]; const c = P(d), desc = [c('BRUNO'), c('DIEGO')];
      M.div = []; const meta = P(d, {})('ANDRE') - a('ANDRE'); M.ptsItem.cfg = { itSep: 0.2 }; const caro = P(d)('FABIO');
      return igual([novo, velho, desc, Math.round(meta * 100) / 100, caro], [[1.71, 0.4, 0.29, 0.95, 0.5, 0.4, 0.22], [6, 6.5, 0, 2, 2.2], [-0.5, 1.41], 0.3, 0.49]); }
    finally { delete expM().dias[d]; delete expM().dias[v]; M.div = div0; M.contagem = ct0; if (g0) M.ptsItem = g0; else delete M.ptsItem; ptsAplicar(); }
  });
  await caso('Pontos (v0.29.47): conferente de unidades ganha pela loja toda, item justo não tira pallet, e Meus pontos sai sem o nome dos outros', () => {
    const d = '2027-01-05', div0 = M.div, ct0 = M.contagem, g0 = M.ptsItem; M.contagem = {}; M.div = []; M.ptsItem = { desde: d }; expM().dias[d] = {
      L: { '1': { sep: 'DIEGO 4', cUni: 'BRUNO' }, '2': { sep: 'DIEGO 3 + EDUARDO 5' }, '3': { sep: 'DIEGO 9' } }, auto: { '2': { sep: 'DIEGO 3 + EDUARDO 5' } },
      pts: { pal: { '2': 9 }, it: { '1': [10, 2], '2': [8, 0] }, ns: { '2|a': { l: '2', p: 'QUEIJO', m: 'f', q: 'DIEGO', por: 'GISELE' } } } };
    try { const q = x => Math.round(x * 100) / 100, R = pontosPeriodo([d], { semBonus: true }), a = n => R.L.find(p => p.nome === n) || { dg: [] }, D = a('DIEGO'), dias = mpDias(D)[0];
      const meu = D.dg.map(x => x.eu || x.t).join(' | '), todo = D.dg.map(x => x.t).join(' | ');   // BRUNO conferiu a loja 1: 10 unidades do pedido, não os 4 com nome · loja 2: DIEGO 3 + 1 justo de 9 = 4 pallets
      return igual([a('BRUNO').confIt, q(D.sepPal), q(a('EDUARDO').sepPal), /EDUARDO|GISELE/.test(meu), /EDUARDO/.test(todo) && /GISELE/.test(todo), q(dias.it), q(dias.pal), q(dias.sep + dias.out + dias.bon - dias.desc) === q(D.pontos)], [10, 4, 5, false, true, 16, 4, true]); }
    finally { delete expM().dias[d]; M.div = div0; M.contagem = ct0; if (g0) M.ptsItem = g0; else delete M.ptsItem; ptsAplicar(); } });
  await caso('Meus pontos: o login liga pelo nome igual ou pelo que o administrador escolheu, e sem ligação não mostra ninguém', () => { const e0 = expM().equipe; expM().equipe = ['RAMIRO', 'IRIS'];
    try { return igual([{ nome: 'Ramiro' }, { nome: 'Ramiro S.' }, { nome: 'Ramiro S.', eq: 'RAMIRO' }, { nome: 'Iris', eq: 'RAMIRO' }, { nome: 'Iris', eq: 'SAIU' }, { nome: 'Ramiro', eq: '-' }].map(mpNomeDe).concat(acNivelDe({ papel: 'op', cargo: 'separacao' }, 'meuspontos'), acNivelDe({ papel: 'op', cargo: 'conferente' }, 'meuspontos')), ['RAMIRO', '', 'RAMIRO', 'RAMIRO', 'IRIS', '', 1, 0]); } finally { expM().equipe = e0; } });
  await caso('Expedição (v0.29.47): mais itens do que o pedido da loja pergunta antes, e diminuir ou dia sem pedido não pergunta', () => { const d = '2027-01-05'; expM().dias[d] = { L: { '1': { sep: 'DIEGO 8', atac: 'IRIS 3' } }, pts: { it: { '1': [12, 2] }, ns: { '1|a': { l: '1', p: 'X', m: 'f', q: 'DIEGO' } } } };
    try { const p = (k, v, l) => !!expPassa(d, l || '1', k, v); return igual([itensPedido(d, '1'), p('sep', 'DIEGO 10'), p('sep', 'DIEGO 11'), p('atac', 'IRIS 6'), p('pesos', 'DIEGO 2'), p('pesos', 'DIEGO 3'), p('fifo', 'IRIS 15'), p('fifo', 'IRIS 16'), p('cTot', 'IRIS'), p('sep', 'DIEGO 50', '9'), (expM().dias[d].L['1'].sep = 'DIEGO 50') && p('sep', 'DIEGO 40')], [[13, 2], false, true, true, false, true, false, true, false, false, false]); } finally { delete expM().dias[d]; } });
  await caso('Dois PCs anotam separadores diferentes na mesma loja: os dois nomes ficam, e tirar ou trocar nome continua como era', () =>
    igual([['', 'RAMIRO', 'IRIS'], ['RAMIRO', 'RAMIRO, IRIS', 'RAMIRO, KLEBER'], ['RAMIRO', 'IRIS', 'KLEBER'], ['', '—', 'IRIS'], ['RAMIRO', '', 'RAMIRO, IRIS'], ['', 'IRIS', 'IRIS']].map(x => jtNomes(...x)), ['IRIS, RAMIRO', 'RAMIRO, KLEBER, IRIS', '', '', '', 'IRIS']));
  await caso('Turno de dias atrás: avisa só com a nuvem ligada e ainda muda, e turno de ontem não conta', () => { const s0 = S, g = [SEG.on, SEG.meta, SEG.user, SEG.travado, NUV.ult]; const dias = n => { const x = new Date(isoHoje() + 'T12:00:00'); x.setDate(x.getDate() - n); return isoD(x); };
    try { S = diaNovo(); S.recs = [{ cod: '1', dest: '1', qPed: 1 }]; SEG.on = true; SEG.meta = { nuvem: { area: 'x' } }; SEG.user = { id: 'a' }; SEG.travado = false; NUV.ult = ''; const v = n => { S.turno = dias(n); return turnoAntigo(); }, a = [v(6), v(2), v(1), v(0), v(-1)]; NUV.ult = '20:00'; a.push(v(6)); NUV.ult = ''; SEG.meta = {}; a.push(v(6)); SEG.meta = { nuvem: { area: 'x' } }; S.recs = []; a.push(v(6)); return igual(a, [6, 2, 0, 0, 0, 0, 0, 0]); }
    finally { S = s0; [SEG.on, SEG.meta, SEG.user, SEG.travado, NUV.ult] = g; } });
  await caso('Pontos (01/01/2027): loja sem separador não dá ponto a outro, conferente do peso ganha só pelo lote pesado e perde na mesma proporção', () => {
    const d = '2027-01-05', v = '2027-01-04', div0 = M.div, ct0 = M.contagem, g0 = M.ptsItem; M.contagem = {}; M.div = []; M.ptsItem = { desde: d };
    const L = { '1': { pesos: 'ANDRE 4', cPeso: 'ANDRE', lotes: 4, kg: 80 }, '2': { sep: 'DIEGO 6', cPeso: 'ANDRE' }, '3': { sep: 'DIEGO 3', pesos: 'ANDRE 2', cPeso: 'ANDRE' }, '4': { sep: 'DIEGO 3, FULANO 3 + FULANO 3', pesos: 'ANDRE 2', cPeso: 'ANDRE', kg: 30 } };
    [d, v].forEach(x => { expM().dias[x] = { L: JSON.parse(JSON.stringify(L)), pts: { pal: { '1': 13, '2': 8, '3': 5, '4': 8 }, it: { '1': [9, 4], '2': [6, 2], '3': [3, 2], '4': [6, 2] } } }; });
    try { const q = x => Math.round(x * 100) / 100, R = pontosPeriodo([d], { semBonus: true }), a = n => R.L.find(p => p.nome === n) || {}, A = pontosPeriodo([v], { semBonus: true }), b = n => A.L.find(p => p.nome === n) || {};
      // loja 1: só os 4 itens de peso são do ANDRE (4 de 13 pallets) · 2: o peso sem nome (2 de 8) não é do DIEGO · 3: nada pesado, 0 lote · 4: KG à mão vale os 2 de Pesos, e DIEGO tem 1,5 item (metade dos 3 juntos), e os 4,5 de quem é de fora da equipe não passam para ninguém
      const pal = [q(a('ANDRE').sepPal), q(a('DIEGO').sepPal), a('ANDRE').confLotes, R.perdidos.map(x => x.l + ':' + q(x.pal)).join(' ')], soma = q(a('ANDRE').sepPal + a('DIEGO').sepPal + R.perdidos.reduce((s, x) => s + x.pal, 0)), velho = [q(b('ANDRE').sepPal), b('ANDRE').confLotes];
      const antes = a('ANDRE').pontos; M.div = [{ id: 'tp', loja: '1', turno: d, tipo: 'Peso', status: DIV_ACEITA, env: 30, rec: 14, dRec: d, sep: '' }]; const k = pontosPeriodo([d], { semBonus: true }).L.find(p => p.nome === 'ANDRE') || {};
      return igual([pal, soma, velho, q(a('ANDRE').dg.filter(x => x.c === 'lotes').reduce((s, x) => s + x.v, 0)), q(antes - k.pontos)], [[8, 10.5, 6, '1:9 2:2 4:4.5'], 34, [18.2, 8], 1.2, 3.2]); }   // 16 kg a menos: 2 + 2 passos de 0,6
    finally { delete expM().dias[d]; delete expM().dias[v]; M.div = div0; M.contagem = ct0; if (g0) M.ptsItem = g0; else delete M.ptsItem; ptsAplicar(); } });
  await caso('Pontos: um item com nome não vale pela loja toda (F-595)', () => {
    const d = '2027-01-05', ct0 = M.contagem, g0 = M.ptsItem, div0 = M.div; M.contagem = {}; M.div = []; M.ptsItem = { desde: d };
    expM().dias[d] = { L: { '6': { sep: 'DIEGO 1', pesos: 'ANDRE 4' }, '7': { sep: 'DIEGO 5, FABIO 5 + FABIO 4', pesos: 'ANDRE 4' }, '8': { sep: 'DIEGO', pesos: 'ANDRE 1' } }, pts: { pal: { '6': 13, '7': 13, '8': 4 }, it: { '6': [9, 4], '7': [9, 4], '8': [9, 4] } } };
    try { const R = pontosPeriodo([d], { semBonus: true }), q = x => Math.round(x * 100) / 100, p = n => q((R.L.find(x => x.nome === n) || {}).sepPal || 0), e = expM().dias[d].L, f = (l, K, t) => itensSemNome(e[l], K, t), U = ['sep', 'atac', 'fifo'];
      // loja 6: DIEGO 1 e ANDRE 4 de 13, e 8 sem nome · 7: tudo anotado · 8: DIEGO sem número (conta como tudo anotado), e no peso 3 dos 4 sem nome: 3/4 dos pallets sem dono
      return igual([R.perdidos.map(x => x.l + ':' + q(x.pal)).join(' '), f('6', U, 9), f('7', U, 9), f('8', U, 9), f('8', ['pesos'], 4), f('6', ['pesos'], 4), itensSemNome({}, U, 9), q(p('DIEGO') + p('ANDRE') + p('FABIO') + R.perdidos.reduce((s, x) => s + x.pal, 0))], ['6:8 8:3', 8, 0, 0, 3, 0, 9, 30]); }
    finally { delete expM().dias[d]; M.contagem = ct0; M.div = div0; if (g0) M.ptsItem = g0; else delete M.ptsItem; } });
  await caso('Conf. peso automático: quem pesou fica na loja mesmo saindo de Pesos (F-522); no dia da regra antiga sai, como antes', () => {
    const g0 = M.ptsItem, a0 = expM().confAuto; M.ptsItem = { desde: '2027-01-05' }; expM().confAuto = 'ANDRE';
    try { const f = (r, d) => { syncConfPeso(r, d); return r.cPeso || ''; };
      return igual([f({ lotes: 3, kg: 50 }, '2027-01-05'), f({ lotes: 3, kg: 50, cPeso: 'ANDRE' }, '2027-01-04'), f({ cPeso: 'ANDRE' }, '2027-01-05'), f({ lotes: 3, cPeso: 'FABIO' }, '2027-01-05'), f({ pesos: 'FABIO 2' }, '2027-01-04')], ['ANDRE', '', '', 'FABIO', 'ANDRE']); }
    finally { if (g0) M.ptsItem = g0; else delete M.ptsItem; expM().confAuto = a0; } });
  await caso('Pontos: quem está em vários grupos da mesma loja não multiplica os pallets (F-524), e o dia da regra antiga fica como estava', () => {
    const d = '2027-01-05', v = '2027-01-04', ct0 = M.contagem, g0 = M.ptsItem, div0 = M.div; M.contagem = {}; M.div = []; M.ptsItem = { desde: d };
    [d, v].forEach(x => { expM().dias[x] = { L: { '6': { sep: 'DIEGO 1 + DIEGO 1, EDUARDO 1 + DIEGO 1, BRUNO 1 + FABIO 6' } }, pts: { pal: { '6': 26 } } }; });
    try { const P = x => { const R = pontosPeriodo([x], { semBonus: true }).L; return n => Math.round(((R.find(p => p.nome === n) || {}).sepPal || 0) * 100) / 100; }, a = P(d), b = P(v);
      return igual([a('DIEGO'), a('EDUARDO'), a('BRUNO'), a('FABIO'), b('DIEGO')], [5.78, 1.44, 1.44, 17.33, 13.76]); }
    finally { delete expM().dias[d]; delete expM().dias[v]; M.contagem = ct0; M.div = div0; if (g0) M.ptsItem = g0; else delete M.ptsItem; ptsAplicar(); } });
  await caso('Pontos: com a Expedição digitada à mão vale o número de lá; o motivo não soma nem tira de novo (F-526)', () => {
    const d = '2027-01-05', ct0 = M.contagem, g0 = M.ptsItem, div0 = M.div; M.contagem = {}; M.div = []; M.ptsItem = { desde: d }; const ns = { '2|a': { l: '2', p: 'QUEIJO', m: 'f', q: 'DIEGO' }, '2|b': { l: '2', p: 'PRESUNTO', m: 'c', q: 'DIEGO' } };
    try { const pt = o => { expM().dias[d] = Object.assign({ pts: { ns } }, o); const p = pontosPeriodo([d], { semBonus: true }).L.find(x => x.nome === 'DIEGO') || {}; return p.pontos || 0; };
      return igual([pt({ L: { '2': { sep: 'DIEGO 9' } }, auto: { '2': { sep: '' } } }), pt({ L: { '2': { sep: 'DIEGO 7' } }, auto: { '2': { sep: 'DIEGO 7' } } }), pt({ L: { '2': { cUni: 'BRUNO' } }, auto: { '2': { sep: '' } } })], [0.9, 0.8, 0.1]); }   // à mão: 9 itens · automático: 7 + 1 que faltou no estoque · tudo tirado: fica o item justo
    finally { delete expM().dias[d]; M.contagem = ct0; M.div = div0; if (g0) M.ptsItem = g0; else delete M.ptsItem; ptsAplicar(); } });
  await caso('Empilhador: pedido que aumenta depois de descer só dá os pallets que desceram, até o "Já desceu" (F-525)', () => { const S0 = S; try {
    S = diaNovo(); S.turno = '2026-12-16'; S.turnoFixo = true; const R = (pre, l, q) => importarRecs([{ pre, orig: '5', dest: l, cod: '8811', gtin: '8811', prod: 'MANTEIGA A 500G', qPed: q }]); R('995001', '1', 1200); Object.assign(dec('8811'), { tipo: 'unidade', uncx: 12, lay: 10, alt: 5 }); _cache = null;
    const n = () => { _cache = null; return [puxTurno().DIEGO, puxItens().DIEGO]; }; S.desceu = { 8811: 'DIEGO' }; empAnotar('8811'); const a = n(); R('995002', '3', 1200); const b = n(); empAnotar('8811'); return igual([a, b, n()], [[2, 1], [2, 1], [4, 1]]); } finally { S = S0; _cache = null; } });
  await caso('Dois PCs dão motivos diferentes para o item que saiu: uma disputa só, com loja e motivo escritos; motivo igual não é disputa (F-527)', () => {
    const k = 'ns|684563|1', q = (m, por, em) => ({ quem: { [k]: { m, por, em } } }), C = () => ({ confia: true, temBase: true, disputas: [], perdeu: 0 }), a = C(), b = C(), r = jtUm({ quem: {} }, q('d', 'MARTA', '2026-12-16T01:00:00Z'), q('c', 'JONAS', '2026-12-16T01:00:01Z'), 'S', a), r2 = jtUm({ quem: {} }, q('d', 'MARTA', '2026-12-16T01:00:00Z'), q('d', 'JONAS', '2026-12-16T01:00:01Z'), 'S', b), x = a.disputas[0] || {};
    return igual([a.disputas.length, jtValor(x.ficou), jtValor(x.saiu), /^Loja 1, por que .* saiu$/.test(jtOnde(x.p || '')), r.quem[k].por, b.disputas.length, r2.quem[k].m], [1, 'o colaborador não pegou', 'decisão do coordenador', true, 'JONAS', 0, 'd']); });
  await caso('Separação e folha: produto de peso fixo é pedido em kg, o unitário em un (F-514)', () => { const S0 = S; try {
    S = diaNovo(); S.turno = '2026-12-16'; S.turnoFixo = true; importarRecs([{ pre: '1', orig: '5', dest: '1', cod: '8811', gtin: '8811', prod: 'BISTECA FIXA', qPed: 40 }, { pre: '1', orig: '5', dest: '1', cod: '8812', gtin: '8812', prod: 'MANTEIGA', qPed: 40 }]); Object.assign(dec('8811'), { tipo: 'unidade', pf: 1, uncx: 15, kgcx: 15 }); Object.assign(dec('8812'), { tipo: 'unidade', uncx: 12 }); _cache = null;
    const U = dadosSeparacao()[0].U, t = U.map(x => { const q = qtdSep(x.ped, x.fin, x.u); return [q.a, q.p]; }); return igual(t, [['45 kg', '40 kg'], ['48 un', '40 un']]); } finally { S = S0; _cache = null; } });
  await caso('Doca da tela de entrada: portas abertas das 07:00 às 19:00, fechando até as 20:00 e fechadas à noite', () => {
    const em = t => { const [h, m, s] = t.split(':').map(Number); return new Date(2026, 11, 31, h, m, s || 0); }, f = t => docaFase(em(t)), p = t => [0, 1, 2, 3, 4].map(i => Math.round(docaPorta(i, em(t)) * 100) / 100);
    const noite = docaCena(em('22:40')), dia = docaCena(em('10:00')), fecha = docaCena(em('19:20')), n = (h, x) => h.split(x).length - 1; let dia24 = ''; for (let m = 0; m < 1440; m += 7) { const c = docaCena(new Date(2026, 0, 1, m / 60 | 0, m % 60)); if (/NaN|undefined|Infinity/.test(c)) dia24 += m + ' '; }
    return igual([['06:59:59', '07:00', '07:04', '18:59:59', '19:00', '19:59:59', '20:00', '00:00'].map(f), p('06:59'), p('07:01:35'), p('12:00'), p('19:00:30'), p('19:30'), p('20:00'),
      [n(noite, 'FORNECEDOR'), n(noite, 'TRANSFERÊNCIA'), n(noite, 'class="dcConf"'), n(noite, 'dcVulto')], [n(dia, 'FORNECEDOR'), n(dia, 'TRANSFERÊNCIA'), n(dia, 'class="dcConf"')], [n(fecha, 'FORNECEDOR'), n(fecha, 'TRANSFERÊNCIA')], dia24],
      [['noite', 'abre', 'dia', 'dia', 'fecha', 'fecha', 'noite', 'noite'], [0, 0, 0, 0, 0], [1, 1, 0.5, 0, 0], [1, 1, 1, 1, 1], [1, 1, 1, 1, 0.5], [1, 0, 0, 1, 0], [0, 0, 0, 0, 0], [0, 1, 0, 1], [2, 2, 1], [0, 2], '']);
  });
  await caso('A regra por item começa no turno aberto; turno velho esquecido e dia fechado não puxam a data para trás', () => {
    const t0 = S.turno, g0 = M.ptsItem, h0 = M.hist, em = n => { const x = new Date(); x.setDate(x.getDate() + n); return isoD(x); }, prova = (t, hist) => { delete M.ptsItem; S.turno = t; M.hist = hist || []; const r = ptsIniciar(); return r ? M.ptsItem.desde : ''; };
    try { const hoje = em(0), ontem = em(-1), velho = em(-9); const r = [prova(hoje), prova(ontem), prova(velho), prova(hoje, [{ turno: br(hoje) }])]; M.ptsItem = { desde: ontem }; S.turno = hoje; M.hist = []; r.push(ptsIniciar(), M.ptsItem.desde);
      return igual(r, [hoje, ontem, '', '', false, ontem]); }
    finally { S.turno = t0; M.hist = h0; if (g0) M.ptsItem = g0; else delete M.ptsItem; }
  });
  await caso('Pontos por função: conferente de unidades ganha e é descontado; FIFO entra na separação, pelos itens', () => {
    const d = '2026-11-20', div0 = M.div;
    expM().dias[d] = { L: { '1': { sep: 'DIEGO 6', fifo: 'OTAVIO 2', cUni: 'EDUARDO', cTot: 'BRUNO' } }, pts: { pal: { '1': 8 } } };
    M.div = [{ id: 'tu', loja: '1', turno: d, tipo: 'Quantidade', status: DIV_ACEITA, env: 10, rec: 8, un: 'un', dRec: d }];
    try { const R = pontosPeriodo([d]), p = n => R.L.find(x => x.nome === n) || {}, ke = p('DIEGO'), en = p('OTAVIO'), ad = p('EDUARDO'), ro = p('BRUNO');
      // cada função com o seu peso: conf. total vale 2 por pallet, divergência do conf. de unidades tira 5, pallet separado vale 0,5
      M.pontosCfg = M.pontosCfg || {}; Object.assign(M.pontosCfg, { palCTot: 2, aceitaUni: 5, palSep: 0.5 }); const RP = pontosPeriodo([d]), w = n => RP.L.find(x => x.nome === n) || {};
      const peso = perto(w('BRUNO').pontos, 16) && perto(w('EDUARDO').pontos, 8 - 5) && perto(w('DIEGO').pontos, 3); ['palCTot', 'aceitaUni', 'palSep'].forEach(k => delete M.pontosCfg[k]);
      M.pontosCfg.pal = 2; ptsAplicar(); const herda = PTS.palSep === 2 && PTS.palCUni === 2; delete M.pontosCfg.pal; ptsAplicar();
      M.pontosCfg.funcao = 0; const R0 = pontosPeriodo([d]), q = n => R0.L.find(x => x.nome === n) || {}; delete M.pontosCfg.funcao;
      const antigo = perto(q('DIEGO').sepPal, 8) && !q('OTAVIO').sepPal && !q('EDUARDO').confPal && q('BRUNO').dAceita === PTS.aceita;
      return { ok: perto(ke.sepPal, 6) && perto(en.sepPal, 2) && perto(ad.confPal, 8) && perto(ro.confPal, 8) && ad.dAceita === PTS.aceitaUni && !ro.dAceita && antigo && peso && herda,
        det: 'DIEGO sep ' + ke.sepPal + ' · OTAVIO (FIFO) ' + en.sepPal + ' · EDUARDO (unid.) conf ' + ad.confPal + ', −' + (ad.dAceita || 0) + ' · BRUNO (total) conf ' + ro.confPal + ', −' + (ro.dAceita || 0) + ' · desligando as regras por função volta ao antigo: ' + antigo + ' · pesos por função: ' + peso + ' (BRUNO ' + w('BRUNO').pontos + ', EDUARDO ' + w('EDUARDO').pontos + ', DIEGO ' + w('DIEGO').pontos + ') · valor antigo único vale para todas: ' + herda }; }
    finally { delete expM().dias[d]; M.div = div0; if (M.pontosCfg) delete M.pontosCfg.funcao; }
  });
  await caso('Copiar código: só a coluna Cód./GTIN copia (não o total nem outras colunas)', () => {
    const box = document.createElement('div'); box.innerHTML = '<table><thead><tr><th>Cód.</th><th>Produto</th><th>GTIN</th></tr></thead><tbody><tr><td>7702</td><td>PATINHO</td><td>789</td></tr><tr class="tot"><td>TOTAL</td><td></td><td></td></tr></tbody></table>';
    const td = box.querySelectorAll('td');
    const ok = cpCelula(td[0]) && !cpCelula(td[1]) && cpCelula(td[2]) && !cpCelula(td[3]);
    return { ok, det: [cpCelula(td[0]), cpCelula(td[1]), cpCelula(td[2]), cpCelula(td[3])].join(' / ') };
  });
  await caso('Turno guardado por inteiro antes de trocar; volta igual; descarte tira da lista', async () => {
    await turnosGravar([]);
    S = diaNovo(); S.turno = '2026-12-09'; S.turnoFixo = true; importarRecs([{ pre: '980001', orig: '5', dest: '7', cod: '111', gtin: '111', prod: 'PRODUTO GUARDADO', qPed: 12 }]); dec('111').tipo = 'unidade'; S.obs = { '7': { txt: 'teste guardado' } };
    await guardarTurno('teste'); const L = await turnosLer(), x = L.find(t => t.turno === '2026-12-09');
    const igual1 = x && x.S.recs.length === 1 && x.S.obs['7'].txt === 'teste guardado' && x.S.dec['111'].tipo === 'unidade' && x.linhas === 1;
    await turnosGravar(L.filter(t => t !== x)); const depois = (await turnosLer()).length;
    return { ok: igual1 && depois === 0, det: x ? 'guardado: ' + x.linhas + ' linha(s), observação "' + x.S.obs['7'].txt + '" · depois do descarte: ' + depois : 'não guardou' };
  });
  await caso('Turnos guardados separados por mês; o formato antigo (tudo numa chave) é levado para os meses', async () => {
    await turnosGravar([]);
    const t = (id, turno) => ({ id, turno, em: '2026-12-07T10:00:00Z', por: 'Teste', motivo: 'teste', linhas: 1, produtos: 1, lojas: 1, S: { turno, recs: [{ cod: '1' }] } });
    await idbGravar({ turnos: [t('a1', '2026-11-28'), t('a2', '2026-12-01'), t('a3', '2026-12-02')], turnosIdx: null });
    for (const k of Object.keys(_tMes)) delete _tMes[k]; _tIdx = null;   // simula abrir o app de novo
    const ms = await turnosMeses(), nov = (await turnosLerMes('2026-11')).length, dez = (await turnosLerMes('2026-12')).length, velho = (await idbLer(['turnos'])).turnos;
    await turnosGravar([]);
    return { ok: ms.join() === '2026-12,2026-11' && nov === 1 && dez === 2 && !velho, det: 'meses ' + ms.join(' · ') + ' · nov ' + nov + ' · dez ' + dez + ' · chave antiga apagada: ' + !velho };
  });
  await caso('Ligação: loja fora da lista entra na Expedição em ordem e o que não foi separado fica registrado com quem tirou', () => {
    S = diaNovo(); S.turno = '2026-11-30'; S.turnoFixo = true; S.resp = 'Andre';
    importarRecs([{ pre: '920001', orig: '5', dest: '1', cod: '111', gtin: '111', prod: 'PRODUTO A', qPed: 12 }, { pre: '920002', orig: '5', dest: '987', cod: '111', gtin: '111', prod: 'PRODUTO A', qPed: 6 }, { pre: '920003', orig: '5', dest: '1', cod: '333', gtin: '333', prod: 'PRODUTO C', qPed: 4 }]);
    const d = dec('111'); d.tipo = 'unidade'; d.uncx = 6; d.lay = 10; d.alt = 5; d.ns.push('987'); marcarQuem('ns|111|987', true);
    dec('333').tipo = 'nao_separar'; marcarQuem('tipo|333', true); _cache = null;
    delete expM().dias['2026-11-30']; syncExpTurno();
    const dia = expDia('2026-11-30'), L = calcExp(dia).L.map(x => x.loja), ns = (dia.naoSep || []).map(x => x.loja + ':' + x.cod + ':' + x.por);
    return { ok: L[L.length - 1] === '987' && L.indexOf('987') > L.indexOf('1') && igual(ns, ['1:333:Andre', '987:111:Andre']).ok, det: 'última loja ' + L[L.length - 1] + ' · ' + ns.join(' | ') };
  });

  /* ---------- Cargos e permissões ---------- */
  await caso('Permissões: cada cargo recebe o padrão; ajuste da pessoa vale só para ela', () => { const c0 = M.cargos; M.cargos = {};
    const ana = { nome: 'ANA', papel: 'turno', cargo: 'separacao', ajuste: { relatorios: 1 } }, bia = { nome: 'BIA', papel: 'turno', cargo: 'separacao' }, adm = { papel: 'admin' };
    const ob = [acNivelDe(ana, 'peso'), acNivelDe(ana, 'triagem'), acNivelDe(ana, 'relatorios'), acNivelDe(bia, 'relatorios'), acNivelDe(bia, 'rendimento'), acNivelDe(adm, 'rendimento'), acNivelDe(ana, 'painel')];
    M.cargos = { separacao: { peso: 0 } }; ob.push(acNivelDe(bia, 'peso')); M.cargos = c0;
    const esp = [2, 1, 1, 0, 0, 2, 1, 0]; return { ok: JSON.stringify(ob) === JSON.stringify(esp), det: 'esperado ' + JSON.stringify(esp) + ' · obtido ' + JSON.stringify(ob) }; });
  await caso('Permissões: usuário antigo vira Encarregado e mantém o que estava liberado; nível nunca passa do máximo da tela', () => {
    const v = { nome: 'VELHO', papel: 'turno', perm: ['rendimento', 'pontos'] }, ob = [acNivelDe(v, 'rendimento'), acNivelDe(v, 'pontos'), acNivelDe(v, 'exppainel'), acNivelDe(v, 'peso'), v.cargo, acNivelDe({ papel: 'turno', cargo: 'conferente', ajuste: { painel: 2 } }, 'painel')];
    const esp = [2, 1, 1, 2, 'encarregado', 1]; return { ok: JSON.stringify(ob) === JSON.stringify(esp), det: 'esperado ' + JSON.stringify(esp) + ' · obtido ' + JSON.stringify(ob) }; });
  await caso('Treinamento: toda tela com permissão tem passos e só quem mexe aprende a mexer', () => { const semPasso = AC_FUN.filter(f => f[0] !== 'pontos' && !TREINO[f[0]]).map(f => f[0]);
    const vê = (TREINO.peso || []).filter(p => p[2] === 'mexe').length; return { ok: !semPasso.length && vê > 0, det: semPasso.length ? 'sem passos: ' + semPasso.join(', ') : 'todas as ' + (AC_FUN.length - 1) + ' telas têm passos' }; });

  await caso('Treinamento: subir de "só vê" para "vê e mexe" deixa a tela pendente só com os passos de lançar', () => { const sg = SEG.on, su = SEG.user;
    try { SEG.on = true; SEG.user = { nome: 'T', papel: 'turno', cargo: 'separacao', ajuste: { peso: 1 }, trein: { _ok: 1, peso: 1 } };
      const a = [trFeita(SEG.user.trein, 'peso'), trSoLanc(SEG.user.trein, 'peso')]; SEG.user.ajuste.peso = 2;
      const b = [trFeita(SEG.user.trein, 'peso'), trSoLanc(SEG.user.trein, 'peso'), /lançar/.test(trPassos('peso', true)[0][1]), trPassos('peso', true).some(p => p[2] === 'ver' || p[0] === '#pesoLoja')];
      const ob = a.concat(b), esp = [true, false, false, true, true, false]; return { ok: JSON.stringify(ob) === JSON.stringify(esp), det: 'esperado ' + JSON.stringify(esp) + ' · obtido ' + JSON.stringify(ob) }; }
    finally { SEG.on = sg; SEG.user = su; } });

  await caso('Separação: tirar o separador de um item e marcar outra pessoa só naquele item', () => { const c0 = S.colab, q0 = S.sepq; S.colab = { '91': 'CARLOS' }; S.sepq = {};
    try { const ob = [quemItem('91', 'A', 'u').join()]; gravarQuemItem('91', 'A', 'u', []); ob.push(quemItem('91', 'A', 'u').length); gravarQuemItem('91', 'A', 'u', ['DIEGO']); ob.push(quemItem('91', 'A', 'u').join());
      gravarQuemItem('91', 'B', 'u', ['CARLOS', 'DIEGO']); ob.push(quemItem('91', 'B', 'u').join()); gravarQuemItem('91', 'B', 'u', ['CARLOS']); ob.push(String(S.sepq['91'].hasOwnProperty('u:B')));
      ob.push(textoSep('91', [{ cod: 'A' }, { cod: 'B' }, { cod: 'C' }], 'u'));
      const esp = ['CARLOS', 0, 'DIEGO', 'CARLOS,DIEGO', 'false', 'DIEGO 1 + CARLOS 2']; return { ok: JSON.stringify(ob) === JSON.stringify(esp), det: 'esperado ' + JSON.stringify(esp) + ' · obtido ' + JSON.stringify(ob) }; }
    finally { S.colab = c0; S.sepq = q0; } });

  await caso('Pallets descidos: pallet incompleto conta só a fração (2 caixas não valem um pallet)', () => { const it0 = itens, d0 = S.desceu;
    try { itens = () => [{ cod: 'A', calc: { cx: 2, P: 60, n: 0, rest: 2 } }, { cod: 'B', calc: { cx: 130, P: 60, n: 2, rest: 10 } }, { cod: 'C', calc: { cx: 0, P: 60, n: 0, rest: 0 } }];
      S.desceu = { A: 'OTAVIO', B: 'OTAVIO, GUSTAVO', C: 'OTAVIO' }; const p = puxTurno();
      return { ok: perto(p.OTAVIO, 2 / 60 + 130 / 60 / 2, 0.01) && perto(p.GUSTAVO, 130 / 60 / 2, 0.01), det: JSON.stringify(p) + ' (antes: OTAVIO 1 + 1,5 = 2,5; agora ≈ 1,12)' }; }
    finally { itens = it0; S.desceu = d0; } });

  await caso('Ressuprimento: quem desceu mais pallets fica com eles; quem começou divide o resto', () => { const it0 = itens, d0 = S.desceu, m0 = S.desceuMais;
    try { itens = () => [{ cod: 'A', calc: { cx: 420, P: 60 } }, { cod: 'B', calc: { cx: 120, P: 60 } }];
      S.desceu = { A: 'NELSON', B: 'NELSON' }; S.desceuMais = { A: [{ n: 'CARLOS', p: 5 }, { n: '', p: '' }], B: [{ n: 'DIEGO', p: 3 }] }; const p = puxTurno();
      // A: 7 pallets → CARLOS 5, NELSON 2 · B: 2 pallets, ressuprimento 3 → DIEGO 3, NELSON 0 (nunca negativo)
      return { ok: perto(p.CARLOS, 5) && perto(p.NELSON, 2) && perto(p.DIEGO, 3), det: JSON.stringify(p) }; }
    finally { itens = it0; S.desceu = d0; S.desceuMais = m0; } });

  await caso('Registros do dia: confere o que foi lançado, pede justificativa e leva ao PDF', () => { const d = '2026-11-20', E = expM(), c0 = M.contagem, j0 = M.regJust, dv0 = M.div;
    try { E.dias[d] = { L: { '1': { sep: 'DIEGO 5', cTot: 'BRUNO' } }, pts: { pal: { '1': 3 }, pux: {} } }; M.contagem = { [d]: { lojas: { '1': { pal: 3 } }, viagens: [] } }; M.regJust = {}; M.div = [];
      const a = REG_ITENS.map(it => regSit(d, it[0])).join(',');
      M.regJust[d] = { desc: { m: 'naoexist', t: '', por: 'T' }, div: { m: 'naoteve', t: 'sem reclamação', por: 'T' } };
      const b = REG_ITENS.map(it => regSit(d, it[0])).join(','), pdf = blocosRegistros([d])[0].rows.map(r => r.c[2]);
      const ok = a === 'ok,ok,falta,falta,ok,falta' && b === 'ok,ok,just,falta,ok,just' && pdf.length === 3 && pdf.indexOf('SEM JUSTIFICATIVA') >= 0;
      return { ok, det: a + ' → ' + b + ' · PDF: ' + pdf.join(' | ') }; }
    finally { delete E.dias[d]; M.contagem = c0; M.regJust = j0; M.div = dv0; } });

  await caso('Costela Suína (7111): sem tara só enquanto não tem tara; com a tara RAINHA a Pesagem desconta as caixas', () => {
    S = diaNovo(); S.turno = '2026-12-09'; S.turnoFixo = true;
    importarRecs([{ pre: '950001', orig: '5', dest: '1', cod: '7111', gtin: '7111', prod: 'COSTELA SUINA KG 7111', qPed: 100 }, { pre: '950002', orig: '5', dest: '2', cod: '7111', gtin: '7111', prod: 'COSTELA SUINA KG 7111', qPed: 100 }]);
    const d = dec('7111'); d.tipo = 'peso'; d.kgcx = 20; d.lay = 5; d.alt = 8; d.caixas = 14; _cache = null;
    S.peso['950001|7111'] = { H: 175.5 }; _cache = null;
    const sem = linhasPeso()[0].linhas[0];
    d.tara = { forn: 'RAINHA', cx: 0.8, pcs: 4, te: 11 }; _cache = null;
    const com = linhasPeso()[0].linhas[0], esp = 175.5 - 5 * (0.8 + 4 * 0.011);   // 100 kg ÷ 20 kg/cx = 5 cx por loja
    return { ok: sem.sem === true && perto(sem.N, 175.5) && com.sem === false && com.I === 5 && perto(com.N, esp, 0.001),
      det: 'sem tara: líquido ' + sem.N + ' · com RAINHA: ' + com.I + ' cx, líquido ' + nf(com.N, 3) + ' (esperado ' + nf(esp, 3) + ')' }; });

  await caso('Separação: quantidade no frigorífico e na transferência sai na folha; Contagem tem Contou e Conferiu a saída', () => { const o0 = S.obs, c0 = M.contagem, d = '2026-12-09';
    try { S.obs = { '5': { frig: 'pal,cx', transf: 'cx', q: { 'frig.pal': 2, 'frig.cx': 1, 'transf.cx': 6 } }, '6': { frig: 'pal' } };
      const a = obsLojaTxt('5')[0], b = obsLojaTxt('6')[0];
      M.contagem = { [d]: { lojas: { '5': { pal: 3, quem: 'BRUNO', conf: 'ANDRE' } }, viagens: [] } }; const F = folhaContagem(d), bl = F.blocos.find(x => x.titulo === 'Lojas'), r = bl.rows.find(x => x.c[0] === '05-');
      const ok = a === 'Frigorífico: 2 paletes fechados e 1 caixa · Transferência: 6 caixas' && b === 'Frigorífico: palete fechado' && bl.cols.join('|') === 'Loja|Paletes|Contou|Conferiu a saída' && r && r.c[2] === 'BRUNO' && r.c[3] === 'ANDRE';
      return { ok, det: a + ' / ' + b + ' / folha: ' + (r ? r.c.join(' | ') : 'sem linha') }; }
    finally { S.obs = o0; M.contagem = c0; } });

  await caso('Pontos: divergência de peso aceita DENTRO da tolerância não tira ponto; fora tira', () => { const d = '2026-11-18', E = expM(), dv0 = M.div;
    try { E.dias[d] = { L: { '21': { pesos: 'FABIO 2', cPeso: 'ANDRE', lotes: 2 }, '22': { pesos: 'FABIO 2', cPeso: 'ANDRE', lotes: 2 } } };
      M.div = [{ id: 'q1', loja: '21', turno: d, tipo: 'Peso', status: 'Aceita — erro do CD', env: 131.5, rec: 127.9, sep: 'FABIO', dRec: '2026-11-19' },
        { id: 'q2', loja: '22', turno: d, tipo: 'Peso', status: 'Aceita — erro do CD', env: 100, rec: 90, sep: 'FABIO', dRec: '2026-11-19' }];
      const R = pontosPeriodo([d]), th = R.L.find(p => p.nome === 'ANDRE'), jo = R.L.find(p => p.nome === 'FABIO');
      // só a loja 22 (−10 kg, fora da tolerância) conta: ANDRE −3 −1 (10 − 5 = 5 kg → 1 passo), FABIO −1
      return { ok: th.desc === 4 && jo.dSep === 1 && th.lojasErr === 1, det: 'ANDRE −' + th.desc + ' · FABIO −' + jo.dSep + ' · lojas com erro ' + th.lojasErr }; }
    finally { delete E.dias[d]; M.div = dv0; } });

  await caso('Pontos: pallets sem separador ou com nome fora da equipe aparecem como "não contaram para ninguém"', () => { const d = '2026-11-17', E = expM(), c0 = M.contagem;
    try { E.dias[d] = { L: { '3': { sep: 'DIEGO 4' }, '4': {}, '5': { sep: 'FULANO 3' } }, pts: { pux: { BELTRANO: 2 } } }; M.contagem = { [d]: { lojas: { '3': { pal: 2 }, '4': { pal: 3 }, '5': { pal: 1 } }, viagens: [] } };
      const R = pontosPeriodo([d]), P = R.perdidos.map(x => x.l + ':' + x.pal).sort().join(' ');
      return { ok: P === '4:3 5:1 —:2', det: R.perdidos.map(x => x.l + ' ' + x.pal + ' — ' + x.m).join(' | ') }; }
    finally { delete E.dias[d]; M.contagem = c0; } });

  await caso('Separação: loja só com frigorífico (sem itens) entra na folha; pendentes da semana; item de peso adicionado à mão', () => {
    S = diaNovo(); S.turno = '2026-12-10'; S.turnoFixo = true; importarRecs([{ pre: '960001', orig: '5', dest: '3', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 50 }]);
    dec('7702').tipo = 'peso'; S.lojasExtra = ['45']; S.obs = { '45': { frig: 'pal', q: { 'frig.pal': 2 } } }; _cache = null;
    const G = dadosSeparacao().find(g => g.loja === '45'), F = FOLHAS.sep.fazer(), b45 = F.blocos.find(b => b.loja === '45');
    const E = expM(), dAnt = '2026-12-08'; E.dias[dAnt] = { L: {}, naoSep: [{ loja: '9', cod: '111', prod: 'PRODUTO A', q: '12 un', motivo: 'Não separado para a loja', por: 'X' }] };
    const so = () => pendentesSemana().filter(x => x.d === dAnt).length, p1 = so(); M.pendSep = { [dAnt + '|9|111']: { como: 'sep', em: new Date().toISOString(), por: 'T' } }; const p2 = so(); delete E.dias[dAnt]; M.pendSep = {};
    S.recs.push({ pre: 'PESO-T1', orig: '5', dest: '45', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 20, manual: true }); _cache = null;
    const lp = linhasPeso().find(g => g.loja === '45'), g45 = dadosSeparacao().find(g => g.loja === '45');
    const ok = G && G.extra && b45 && /Frigorífico: 2 paletes fechados/.test((b45.depois || []).join(' ')) && p1 === 1 && p2 === 0 && lp && lp.linhas.length === 1 && g45.P.length === 1 && !g45.extra;
    return { ok, det: 'loja extra: ' + !!(G && G.extra) + ' · folha: ' + !!b45 + ' · pendentes ' + p1 + '→' + p2 + ' · peso à mão na pesagem: ' + !!lp }; });

  await caso('Peso: dois fornecedores no mesmo lote (cada um com a sua tara) e amarração do fornecedor do dia', () => { const b0 = M.banco['7702'];
    try { S = diaNovo(); S.turno = '2026-12-11'; S.turnoFixo = true; importarRecs([{ pre: '970001', orig: '5', dest: '4', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 300 }]);
      M.banco['7702'] = [{ prod: 'PATINHO TESTE KG', forn: 'RAINHA', cx: 0.8, pcs: 4, te: 11, data: '10/12/2026', lay: 5, alt: 8, kgcx: '' }, { prod: 'PATINHO TESTE KG', forn: 'FRIMESA', cx: 0.6, pcs: 3, te: 12, data: '01/12/2026', lay: 7, alt: 6, kgcx: '' }];
      const d = dec('7702'); d.tipo = 'peso'; d.kgcx = 20; d.caixas = 15; d.tara = { forn: 'FRIMESA', cx: 0.6, pcs: 3, te: 12 }; _cache = null;
      const am = [itens().find(i => i.cod === '7702').lay, itens().find(i => i.cod === '7702').alt].join('x');   // FRIMESA: 7 x 6 (não o 5 x 8 da RAINHA)
      S.peso['970001|7702'] = { H: 300, I: 10, ext: [{ forn: 'RAINHA', cx: 5, pcx: 0.8, pcs: 4, emb: 0.011 }] }; _cache = null;
      const x = linhasPeso()[0].linhas[0], esp = 300 - 10 * (0.6 + 3 * 0.012) - 5 * (0.8 + 4 * 0.011), mem = pesoPreenchido().lojas[0].itens[0], v = calcVals(mem);
      return { ok: am === '7x6' && perto(x.N, esp, 0.001) && x.cxTot === 15 && perto(v.liq, esp, 0.001), det: 'amarração ' + am + ' · líquido ' + nf(x.N, 3) + ' (esperado ' + nf(esp, 3) + ') · memória ' + nf(v.liq, 3) }; }
    finally { M.banco['7702'] = b0; } });

  await caso('Word da memória: o peso escrito no Word volta igual na Expedição (nunca mil vezes maior)', () => {
    const lote = (forn, H) => ({ pre: '980001', prod: 'PICANHA TESTE KG', cod: '1', gtin: '1', forn, ped: 1500, H, linhas: [], cxTot: 0, comPcs: 0, bruto: H, tc: 0, te: 0, pal: 0, liq: H });
    const x = ['1520,080', '1.520,080', '312,500', '1520.080', '1.520.080'].map(pesoDoWord);
    return igual(x, [1520.08, 1520.08, 312.5, 1520.08, 1520.08]); });

  await caso('Pesagem: lote longe do pedido (menos da metade ou mais de uma vez e meia) avisa sem travar; sem a tara do palete, desconta dois antes', () => {
    const N = (H, M = 0) => { S.peso['990001|7702'] = { H, I: 4, M }; _cache = null; const x = linhasPeso()[0].linhas[0]; return x.st + ' ' + x.longe; };
    S = diaNovo(); S.turno = '2026-12-12'; S.turnoFixo = true; importarRecs([{ pre: '990001', orig: '5', dest: '1', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }]);
    const d = dec('7702'); d.tipo = 'peso'; d.caixas = 4; d.tara = { forn: 'Teste', cx: 1, pcs: 0, te: 0 }; const m0 = M.medias['7702']; delete M.medias['7702'];
    try { const a = [N(53.9), N(54), N(100), N(154), N(154.1), N(214, ''), N(214.1, '')]; S.peso['990001|7702'].okPed = { em: 'x', por: 'teste', ped: 100 }; _cache = null; const b = linhasPeso()[0].linhas[0].longe;   // líquido = bruto − 4
      S.recs[0].qPed = 90; _cache = null; const c = linhasPeso()[0].linhas[0].longe;   // o pedido mudou: a aceitação não vale mais
      S.recs[0].qPed = 10; S.peso['990001|7702'] = { H: 210, I: 1, M: 0 }; _cache = null; const e = linhasPeso()[0].linhas[0].longe;   // uma caixa só não se divide
      return igual([a, b, c, e], [['ok 1', 'ok 0', 'ok 0', 'ok 0', 'ok 1', 'ok 0', 'ok 1'], 2, 1, 0]); }
    finally { if (m0) M.medias['7702'] = m0; } });

  await caso('Relatório: separa o que passou na balança do peso fixo (caixas × kg da caixa)', () => { const cp0 = M.cp;
    try { const r = (tipo, un, ped, env, st) => { const x = Array(18).fill(''); x[0] = '05/11/2026'; x[4] = '3'; x[6] = '1'; x[7] = 'P'; x[8] = tipo; x[10] = un; x[11] = ped; x[12] = env; x[15] = st; return x; };
      M.cp = [r('Peso', 'kg', 200, 195.5, 'Completo'), r('Unitário · peso fixo', 'kg', 95, 100, 'Completo'), r('Unitário', 'un', 60, 60, 'Completo')];
      const per = { id: '2026-11-05', nome: 'Quinta', datas: ['2026-11-05'] }, c = dadosRel('dia', per).cp; M.cp = [M.cp[0], M.cp[2]]; const s = dadosRel('dia', per).cp;
      return igual([c.envKg, c.pedKg, c.fixEnv, c.fixPed, s.envKg, s.fixEnv], [295.5, 295, 100, 95, 195.5, 0]); }
    finally { M.cp = cp0; } });

  await caso('Folhas: "Ficou de fora" lista o que não entrou, com o motivo, e fica vazio quando entrou tudo', () => {
    S = diaNovo(); S.turno = '2026-12-13'; S.turnoFixo = true; importarRecs([{ pre: '991001', orig: '5', dest: '1', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }, { pre: '991002', orig: '5', dest: '2', cod: '8801', gtin: '8801', prod: 'MANTEIGA TESTE 500G', qPed: 24 }]);
    const F = (k, l) => ficouDeFora(k, l).map(x => x.prod.split(' ')[0] + ':' + x.lojas.join('+') + ':' + x.m).join(' | ');
    const a = [F('sep'), F('sep', '1'), F('res')]; const p = dec('7702'), u = dec('8801'); p.tipo = 'peso'; p.caixas = 4; p.lay = 6; p.alt = 6; u.tipo = 'nao_separar'; _cache = null;
    const b = [F('sep'), F('mc'), F('mc', '2'), F('p3d')]; S.peso['991001|7702'] = { H: 100, I: 4 }; _cache = null; const c = [F('mc'), foraHtml(ficouDeFora('mc'), 'desta folha')];
    return igual([a, b, c], [['PATINHO:1:sem classificar | MANTEIGA:2:sem classificar', 'PATINHO:1:sem classificar', ''], ['', 'PATINHO:1:falta pesar', '', ''], ['', '']]); });

  /* ---------- dois fornecedores no mesmo produto (dois.js) ---------- */
  const doisDia = (cod, prod, peds, d) => { S = diaNovo(); S.turno = '2026-12-16'; S.turnoFixo = true; importarRecs(Object.keys(peds).map(l => ({ pre: '99' + String(1000 + Number(l)), orig: '5', dest: l, cod, gtin: cod, prod, qPed: peds[l] }))); if (d.atac) S.recs.forEach(r => { r.atac = 1; }); const x = dec(cod); Object.keys(d).forEach(k => { x[k] = k === 'f2' ? Object.assign(f2Vazio(), d.f2) : d[k]; }); _cache = null; return () => { _cache = null; return itens().find(i => i.cod === cod); }; };
  const abc = i => { const D = i.calc.dois, ls = Object.keys(i.lojas); return [ls.map(l => D.a[l]).join(), ls.map(l => D.b[l]).join()]; }, limpo = f => { const M0 = JSON.parse(JSON.stringify(M)); try { return f(); } finally { M = M0; _cache = null; } };
  const PU = { 1: 48, 2: 24, 3: 60, 4: 36, 5: 12 }, DU = { tipo: 'unidade', uncx: 12, lay: 10, alt: 5, tara: { forn: 'FRIBOI', cx: '', pcs: '', te: '' } }, F2U = { forn: 'MINERVA', uncx: 24, lay: 8, alt: 5, caixas: 3 };
  await caso('Dois fornecedores, Unitário: as caixas do 2º enchem lojas inteiras, a ponta completa uma loja só, e o pedido fecha certo', () => limpo(() => {
    const it = doisDia('8811', 'MANTEIGA DOIS 500G', PU, Object.assign({}, DU, { f2: F2U })), a = it(), fin = i => Object.keys(i.lojas).map(l => qtdFinal(i, l)).join(); const r1 = [abc(a), fin(a), a.calc.cx, a.calc.aviso ? a.calc.aviso.precisa : a.calc.dois.aPed.cx];
    dec('8811').f2.caixas = 4; const b = it(), r2 = [abc(b), fin(b), detForn(b, '3')]; dec('8811').f2.caixas = 99; const c = it(), D = c.calc.dois;   // 2º demais: cobre tudo e sobra no CD
    return igual([r1, r2, [D.A.nLojas, D.sobra, Object.values(D.b).join()], faltaCadastro(b)], [[['0,0,5,3,1', '2,1,0,0,0'], '48,24,60,36,12', 12, 9], [['0,0,3,3,1', '2,1,1,0,0'], '48,24,60,36,12', '3 cx FRIBOI (12 un) + 1 cx MINERVA (24 un)'], [0, 90, '2,1,3,2,1'], '']); }));
  await caso('Dois fornecedores, Unitário: faltou caixa, a falta é de todas as lojas; nenhuma caixa que desceu some', () => limpo(() => {
    const it = doisDia('8811', 'MANTEIGA DOIS 500G', PU, Object.assign({}, DU, { desc: 5, f2: F2U })), i = it(), D = i.calc.dois, un = l => qtdFinal(i, l), soma = o => Object.values(o).reduce((t, v) => t + v, 0);
    return { ok: soma(D.a) === 5 && soma(D.b) === 3 && i.calc.aviso.precisa === 9 && i.calc.aviso.dif === -4 && Object.keys(PU).every(l => un(l) >= PU[l] * 0.45 && un(l) <= PU[l] + 12), det: abc(i).join(' / ') + ' · un por loja ' + Object.keys(PU).map(un).join() + ' · precisa ' + i.calc.aviso.precisa + ' · dif ' + i.calc.aviso.dif }; }));
  await caso('Dois fornecedores, Unitário: o que foi digitado na loja vale; +1/−1 e recusa de "Alterados" continuam', () => limpo(() => {
    const it = doisDia('8811', 'MANTEIGA DOIS 500G', PU, Object.assign({}, DU, { f2: Object.assign({}, F2U, { porLoja: { 3: 2 } }) })), a = abc(it());
    dec('8811').aj = { 4: { c: 1 }, 1: { c: -1 } }; const b = abc(it()); dec('8811').f2.porLoja = { 3: 9 }; const c = it().calc.dois;
    const it2 = doisDia('8812', 'IOGURTE DOIS', { 1: 30, 2: 24 }, Object.assign({}, DU, { f2: { forn: 'MINERVA', uncx: 24, lay: 8, alt: 5, caixas: 1 } })), al = alteracoes(it2()).map(x => [x.l, x.dif, x.st]); decidirAlteracao('8812', '1', 'rec'); const d = it2(), f = Object.keys(d.lojas).map(l => qtdFinal(d, l)).join(); decidirAlteracao('8812', '1', 'ok'); const al2 = alteracoes(it2()).map(x => x.l + x.st);
    return igual([a, b, [c.b['3'], c.passou], al, f, al2], [['4,0,1,3,1', '0,1,2,0,0'], ['3,0,1,4,1', '0,1,2,0,0'], [3, 6], [['1', 6, 'pendente']], '24,24', ['1aceita']]); }));
  await caso('Dois fornecedores, Peso e peso fixo: caixas pelo kg de cada um; no atacado vale meia caixa', () => limpo(() => {
    const p = doisDia('7711', 'ALCATRA DOIS KG', { 1: 100, 2: 60, 3: 210 }, { tipo: 'peso', kgcx: 20, lay: 6, alt: 6, caixas: 11, tara: { forn: 'FRIBOI', cx: 1, pcs: 5, te: 10 }, f2: { forn: 'MINERVA', kgcx: 30, lay: 5, alt: 8, caixas: 5, tara: { forn: 'MINERVA', cx: 0.8, pcs: 4, te: 12 } } })();
    const f = doisDia('7712', 'BISTECA FIXA KG', { 1: 40, 2: 30, 3: 60 }, { tipo: 'unidade', pf: 1, uncx: 10, kgcx: 10, lay: 6, alt: 6, f2: { forn: 'SADIA', kgcx: 15, lay: 5, alt: 8, caixas: 3 } })();
    const t = doisDia('7713', 'LEITE ATAC', { 1: 2.5, 2: 1 }, { tipo: 'unidade', atac: 1, uncx: 1, lay: 6, alt: 6, f2: { forn: 'B', lay: 5, alt: 8, caixas: 1.5 } })();
    return igual([abc(p), p.calc.aviso.precisa, abc(f), [1, 2, 3].map(l => qtdFinal(f, String(l))), abc(t), t.calc.cx], [['0,0,11', '3,2,0'], 11, ['3,0,6', '1,2,0'], [45, 30, 60], ['2,0', '0.5,1'], 3.5]); }));
  await caso('Dois fornecedores: Empilhador, Pallets 3D e pontos veem duas pilhas; Separação e Controle de pedidos, um produto só', () => limpo(() => {
    const it = doisDia('8811', 'MANTEIGA DOIS 500G', { 1: 480, 2: 240, 3: 612 }, Object.assign({}, DU, { f2: Object.assign({}, F2U, { caixas: 30 }) })), i = it(), P = itensCaixa().map(x => [x.cod, x.calc.cx, x.calc.P, x.calc.n, x.calc.rest]);
    S.desceu = { '8811': 'BRUNO', '8811-F2': 'DIEGO' }; _cache = null; const px = puxTurno(), dsc = perto(px.BRUNO, 1.02) && perto(px.DIEGO, 0.75), sep = dadosSeparacao().find(g => g.loja === '1'), cp = linhasControleDia(), l3 = cp.find(r => String(r[4]) === '3') || cp[2];
    return { ok: JSON.stringify(P) === JSON.stringify([['8811', 51, 50, 1, 1], ['8811-F2', 30, 40, 0, 30]]) && palTxt(i.calc, i.lay, i.alt).includes('+') && sep.U.length === 1 && sep.U[0].cx === 20 && sep.U[0].fin === 480 && codTela('8811-F2') === '8811' && cp.length === 3 && dsc, det: JSON.stringify(P) + ' · ' + palTxt(i.calc, i.lay, i.alt) + ' · loja 1: ' + (sep ? sep.U[0].cx + ' cx, ' + sep.U[0].det : '?') + ' · controle ' + JSON.stringify(l3) + ' · desceu ' + JSON.stringify(px) }; }));
  await caso('Dois fornecedores na Pesagem: a linha já vem com as caixas e a tara de cada um; tirado à mão, fica tirado', () => limpo(() => {
    const it = doisDia('7711', 'ALCATRA DOIS KG', { 1: 100, 2: 60, 3: 210 }, { tipo: 'peso', kgcx: 20, lay: 6, alt: 6, caixas: 10, tara: { forn: 'FRIBOI', cx: 1, pcs: 5, te: 10 }, f2: { forn: 'MINERVA', kgcx: 30, lay: 5, alt: 8, caixas: 6, tara: { forn: 'MINERVA', cx: 0.8, pcs: 4, te: 12 } } }); it();
    S.peso['991003|7711'] = { H: 260, M: 0 }; S.peso['991001|7711'] = { H: 100, M: 0 }; _cache = null; const L = l => linhasPeso().find(g => g.loja === l).linhas[0], a = L('1'), c = L('3'), D = it().calc.dois, liq = 260 - D.a['3'] * (1 + 5 * 0.01) - D.b['3'] * (0.8 + 4 * 0.012);
    const quem = [a.deQuem, c.deQuem].join(' / '); S.peso['991003|7711'].ext = []; _cache = null; const e = L('3');
    return { ok: a.forn === 'MINERVA' && a.I === D.b['1'] && !a.ext.length && perto(a.N, 100 - D.b['1'] * 0.848) && c.forn === 'FRIBOI' && c.ext.length === 1 && c.ext[0].cx === D.b['3'] && perto(c.N, liq) && !e.ext.length && quem === D.b['1'] + ' cx MINERVA / ' + D.a['3'] + ' cx FRIBOI', det: quem + ' · ' + abc(it()).join(' / ') + ' · loja 1 ' + a.forn + ' ' + a.I + ' cx, líq. ' + a.N + ' · loja 3 ' + c.forn + ' ' + c.I + ' + ' + c.ext.map(x => x.cx + ' ' + x.forn) + ', líq. ' + c.N + ' (esperado ' + liq + ')' }; }));
  await caso('Dois fornecedores: Novo dia guarda os números de cada um; amanhã basta escolher o nome', () => limpo(() => {
    delete M.pal['8811']; delete M.mem['8811']; const it = doisDia('8811', 'MANTEIGA DOIS 500G', PU, Object.assign({}, DU, { f2: F2U })); gravarCadastros(it()); bancarItem(it());
    const p = JSON.parse(JSON.stringify(M.pal['8811'])); const am = doisDia('8811', 'MANTEIGA DOIS 500G', PU, { tipo: 'unidade' }), s0 = am(), so = [s0.uncx, s0.lay, s0.alt]; dec('8811').tara.forn = 'minerva'; const b = am(), sb = [b.uncx, b.lay, b.alt]; dec('8811').tara.forn = ''; ligarF2('8811'); setF2('8811', 'forn', 'Minerva'); const c = am().f2;
    dec('8811').tara.forn = 'MINERVA'; tirarF2('8811'); dec('8811').uncx = 30; gravarCadastros(am());   // número novo do MINERVA não troca o do FRIBOI
    return igual([p.forn, p.uncx, p.f.minerva.uncx, p.f.minerva.lay, so, sb, [c.uncx, c.lay, c.alt, c.falta], M.pal['8811'].uncx, M.pal['8811'].f.minerva.uncx], ['FRIBOI', 12, 24, 8, [12, 10, 5], [24, 8, 5], [24, 8, 5, ['caixas do 2º']], 12, 30]); }));
  await caso('Dois fornecedores: falta de número avisa e a conta continua a de um só; tirar o 2º limpa tudo dele', () => limpo(() => {
    const it = doisDia('8811', 'MANTEIGA DOIS 500G', PU, Object.assign({}, DU, { f2: { forn: 'MINERVA' } })), a = it(); S.emp['8811-F2'] = 1; S.desceu = { '8811-F2': 'BRUNO', '8811': 'DIEGO' };
    const r = [!!a.calc.dois, a.calc.cx, a.calc.falta, itensCaixa().length]; tirarF2('8811'); const b = it(); return igual([r, !!b.f2, b.calc.falta, S.emp['8811-F2'] === undefined, S.desceu], [[false, 15, ['un/cx do 2º', 'amarração do 2º', 'camadas do 2º', 'caixas do 2º'], 1], false, [], true, { 8811: 'DIEGO' }]); }));
  await caso('Dois PCs: um lança o 2º fornecedor e o outro pesa e mexe no 1º; ficam os dois; a tara do 2º anda inteira', () => {
    const b = { turno: '2026-12-16', recs: [], peso: {}, dec: { 7711: { tipo: 'peso', caixas: 9, tara: { forn: 'A', cx: 1 } } } }, m = JSON.parse(JSON.stringify(b)), t = JSON.parse(JSON.stringify(b));
    m.dec[7711].f2 = Object.assign(f2Vazio(), { forn: 'B', caixas: 6, tara: { forn: 'B', cx: 0.8, pcs: 4, te: 12 } }); t.dec[7711].caixas = 12; t.peso['9|7711'] = { H: 100 };
    const C = { confia: true, temBase: true, disputas: [], perdeu: 0 }, r = jtUm(b, m, t, 'S', C), t2 = JSON.parse(JSON.stringify(r)), m2 = JSON.parse(JSON.stringify(r)); t2.dec[7711].f2.tara = { forn: 'B', cx: 0.9, pcs: 5, te: 10 }; m2.dec[7711].f2.tara = { forn: 'B', cx: 0.7, pcs: 6, te: 9 }; m2.dec[7711].f2.caixas = 7;
    const r2 = jtUm(r, m2, t2, 'S', C); return igual([r.dec[7711].caixas, r.dec[7711].f2.caixas, r.peso['9|7711'].H, r2.dec[7711].f2.tara, r2.dec[7711].f2.caixas, C.disputas.length], [12, 6, 100, { forn: 'B', cx: 0.9, pcs: 5, te: 10 }, 7, 1]); });
  await caso('Dois fornecedores: 3.000 sorteios; toda caixa do 2º vai para uma loja ou aparece como sobra, e no máximo uma loja mistura', () => limpo(() => {
    let x = 77, ruim = [], mist = 0; const r = n => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % n; };
    for (let k = 0; k < 3000; k++) {
      const peso = r(3) === 0, lojas = {}, n = 1 + r(8); for (let l = 1; l <= n; l++) lojas[l] = peso ? 5 + r(300) : 1 + r(200); const uA = peso ? 10 + r(20) : 1 + r(30), uB = peso ? 10 + r(20) : 1 + r(30), B = 1 + r(20), cap = r(2) ? 1 + r(40) : '';
      const i = { cod: 'z', prod: 'Z', tipo: peso ? 'peso' : 'unidade', d: {}, lojas, nLojas: n, total: 1, aj: {}, uncx: peso ? '' : uA, kgcx: peso ? uA : '', lay: 5, alt: 5, desc: peso ? '' : cap, caixas: peso ? cap : '', kg: '', origem: {}, taraEf: { forn: 'A', cx: 1, pcs: 0, te: 0 }, porLoja: {}, f2: { forn: 'B', uncx: uB, kgcx: uB, lay: 4, alt: 4, caixas: B, porLoja: {}, tara: { cx: 1, pcs: 0, te: 0 }, falta: [] } };
      const c = calcDois(i), D = c.dois, s = o => Object.values(o).reduce((t, v) => t + v, 0), tA = s(D.a), m = Object.keys(lojas).filter(l => D.a[l] > 0 && D.b[l] > 0).length, falta = cap !== '' && c.aviso && c.aviso.dif < 0; mist = Math.max(mist, m);
      if (!perto(s(D.b) + D.sobra, B) || Object.values(D.b).concat(Object.values(D.a)).some(v => !(v >= 0) || v % 1) || (falta && tA !== cap) || m > 1 || (!falta && !peso && Object.keys(lojas).some(l => D.a[l] * uA + D.b[l] * uB < lojas[l]))) ruim.push([k, peso, lojas, uA, uB, B, cap, D.a, D.b, D.sobra]);
    }
    return { ok: !ruim.length, det: ruim.length + ' ruins de 3.000' + (ruim.length ? ' · ' + JSON.stringify(ruim[0]) : '') + ' · mais lojas misturadas num produto: ' + mist }; }));

  /* ---------- pedidos do dono de 31/12: caixa branca, crachá já impresso e paletes por loja ---------- */
  const pesoDia = peds => { S = diaNovo(); S.turno = '2026-12-16'; S.turnoFixo = true; importarRecs(Object.keys(peds).map(l => ({ pre: '99' + (2000 + Number(l)), orig: '5', dest: l, cod: '7711', gtin: '7711', prod: 'ALCATRA BRANCA KG', qPed: peds[l] }))); Object.assign(dec('7711'), { tipo: 'peso', kgcx: 20, lay: 6, alt: 6, caixas: 12, tara: { forn: 'FRIBOI', cx: 1, pcs: 5, te: 10 } }); _cache = null; return l => { _cache = null; return linhasPeso().find(g => g.loja === l).linhas[0]; }; };
  await caso('Caixa branca: só o líquido conta; caixas e taras guardadas voltam ao desfazer', () => limpo(() => {
    const L = pesoDia({ 1: 100, 2: 60 }), k = '992001|7711'; S.peso[k] = { H: 110, I: 5, M: 25 }; const a = L('1'); S.peso[k].cb = 1; const v = L('1'); S.peso[k].liq = 98.4; const b = L('1'), outra = L('2'); S.peso[k].cb = 0; const c = L('1');
    return igual([a.st !== 'falta', v.st, vaz(v.H), [b.N, b.H, b.I, b.J, b.L, b.M, b.extTara, b.cxTot, b.st], !!outra.cb, c.N === a.N, c.M], [true, 'falta', true, [98.4, 98.4, '', '', '', '', 0, 0, 'ok'], false, true, 25]); }));
  await caso('Caixa branca no produto vale para todas as lojas; uma loja pode ficar de fora', () => limpo(() => {
    const L = pesoDia({ 1: 100, 2: 60, 3: 40 }); dec('7711').cb = 1; S.peso['992002|7711'] = { cb: 0, H: 70, M: 0 }; S.peso['992003|7711'] = { liq: 39.5 }; return igual([!!L('1').cb, !!L('2').cb, L('3').N, L('2').H], [true, false, 39.5, 70]); }));
  await caso('Caixa branca não mexe na média da caixa nem na tara do turno, e a memória de cálculo mostra só o líquido', () => limpo(() => {
    const L = pesoDia({ 1: 100, 2: 60 }); dec('7711').cb = 1; S.peso['992001|7711'] = { liq: 98.4 }; S.peso['992002|7711'] = { liq: 61 }; _cache = null;
    const med = JSON.stringify(propostaMedias()), it = pesoPreenchido().lojas.flatMap(g => g.itens); return { ok: med === '[]' && it.length === 2 && it.every(i => i.cb && i.sem) && perto(it.reduce((t, i) => t + calcVals(i).liq, 0), 159.4) && L('1').st === 'ok', det: med + ' · ' + JSON.stringify(it.map(i => [i.cb, i.sem, calcVals(i).liq])) }; }));
  await caso('Caixa branca: líquido longe do pedido avisa; juntar duas pré soma o líquido', () => limpo(() => {
    const L = pesoDia({ 1: 100 }); dec('7711').cb = 1; S.peso['992001|7711'] = { liq: 984 }; const longe = L('1').longe; S.peso = {}; delete dec('7711').cb;
    S = diaNovo(); S.turno = '2026-12-16'; S.turnoFixo = true; importarRecs([{ pre: '993001', orig: '5', dest: '1', cod: '7711', gtin: '7711', prod: 'ALCATRA BRANCA KG', qPed: 50 }]); Object.assign(dec('7711'), { tipo: 'peso', kgcx: 20, lay: 6, alt: 6, caixas: 12, cb: 1, tara: { forn: 'FRIBOI', cx: 1, pcs: 5, te: 10 } }); S.peso['993001|7711'] = { liq: 40 };
    importarRecs([{ pre: '993002', orig: '5', dest: '1', cod: '7711', gtin: '7711', prod: 'ALCATRA BRANCA KG', qPed: 50 }]); S.peso['993002|7711'] = { liq: 55 }; _cache = null; const G = linhasPeso().flatMap(g => g.linhas); return { ok: longe === 1 && perto(G.reduce((t, x) => t + n_(x.N), 0), 95), det: 'longe ' + longe + ' · ' + JSON.stringify(G.map(x => [x.k, x.N, !!x.parcial])) }; }));
  await caso('Dois PCs: um marca caixa branca e o outro pesa outra loja; fica tudo', () => {
    const b = { turno: '2026-12-16', recs: [], peso: { '2|7711': { H: 60 } }, dec: { 7711: { tipo: 'peso', caixas: 9 } } }, m = JSON.parse(JSON.stringify(b)), t = JSON.parse(JSON.stringify(b)); m.dec[7711].cb = 1; m.peso['1|7711'] = { liq: 98.4 }; m.peso['2|7711'].cb = 0; t.peso['3|7711'] = { H: 40, M: 0 }; t.dec[7711].caixas = 12;
    const C = { confia: true, temBase: true, disputas: [], perdeu: 0 }, r = jtUm(b, m, t, 'S', C); return igual([r.dec[7711].cb, r.dec[7711].caixas, r.peso['1|7711'].liq, r.peso['2|7711'], r.peso['3|7711'].H, C.disputas.length], [1, 12, 98.4, { H: 60, cb: 0 }, 40, 0]); });
  await caso('Caixa branca marcada no produto não tira da conta o lote que o colega pesou em outro PC, e desfazer não tira o líquido (F-517)', () => limpo(() => {
    const L = pesoDia({ 1: 100, 2: 60, 3: 40 }); dec('7711').cb = 1; S.peso['992002|7711'] = { H: 70, M: 0 }; const a = [!!L('1').cb, !!L('2').cb, L('2').H, lotePesado(L('2'))]; S.peso = { '992003|7711': { liq: 39.5 } }; delete dec('7711').cb; return igual(a.concat([!!L('1').cb, !!L('3').cb, L('3').N, lotePesado(L('3'))]), [false, false, 70, true, false, true, 39.5, true].map((v, k) => k ? v : true)); }));
  await caso('2º fornecedor lançado depois do peso: as caixas contadas continuam, e a sugestão que mudou pede para conferir (F-518)', () => limpo(() => {
    const L = pesoDia({ 1: 100, 3: 200 }); S.peso['992003|7711'] = { H: 250, I: 9 }; S.peso['992001|7711'] = { H: 110 }; const antes = [L('1').cxTot, L('3').cxTot]; pesoVisto('992001|7711'); pesoVisto('992003|7711'); const a = [L('1').st, L('3').st, L('1').cxMudou];
    dec('7711').f2 = { forn: 'MINERVA', kgcx: 30, lay: 5, alt: 8, caixas: 5, tara: { forn: 'MINERVA', cx: 0.8, pcs: 4, te: 12 } }; const x1 = L('1'), x3 = L('3'), mudou1 = x1.cxTot !== antes[0]; pesoVisto('992001|7711'); const d = L('1'); S.peso['992001|7711'].I = 5; pesoVisto('992001|7711'); const e = L('1');
    return { ok: antes[1] === 9 && !a[2] && a[0] !== 'falta' && x3.cxTot === 9 && !x3.cxMudou && mudou1 && x1.st === 'fora' && x1.cxMudou === antes[0] && !d.cxMudou && d.cxTot === x1.cxTot && !e.cxMudou, det: JSON.stringify([antes, a, [x1.cxTot, x1.cxMudou, x1.st], [x3.I, x3.ext.map(q => q.cx), x3.cxTot], d.cxTot, e.cxTot]) }; }));
  await caso('Crachá já impresso: a loja sai da lista; se a contagem mudar, volta', () => limpo(() => {
    const d = '2026-12-16'; M.contagem = { [d]: { lojas: { 1: { pal: 2 }, 3: { pal: 4 }, 6: { pal: 1 } }, viagens: [] } }; const c = M.contagem[d], q = () => ['1', '3', '6'].filter(l => crImpresso(c, l)).join(); crMarcar(d, ['1', '3'], true); const a = q(); c.lojas['3'].pal = 5; const b = q(); crMarcar(d, ['1'], false); const e = q(); crMarcar(d, ['3'], false);
    return igual([a, b, e, c.crImp === undefined], ['1,3', '1', '', true]); }));
  await caso('Dois PCs: cada um imprime o crachá de uma loja; as duas ficam marcadas', () => {
    const d = '2026-12-16', b = { contagem: { [d]: { lojas: { 1: { pal: 2 }, 3: { pal: 4 } }, viagens: [] } } }, m = JSON.parse(JSON.stringify(b)), t = JSON.parse(JSON.stringify(b)); m.contagem[d].crImp = { 1: 2 }; t.contagem[d].crImp = { 3: 4 }; const C = { confia: true, temBase: true, disputas: [], perdeu: 0 }, r = jtUm(b, m, t, 'M', C); return igual([r.contagem[d].crImp, C.disputas.length], [{ 1: 2, 3: 4 }, 0]); });
  await caso('Paletes por loja: só os números por tipo; sem amarração usa a média do tipo; frigorífico e transferência vêm da Separação', () => limpo(() => {
    S = diaNovo(); S.turno = '2026-12-16'; S.turnoFixo = true; importarRecs([{ pre: '994001', orig: '5', dest: '1', cod: '8811', gtin: '8811', prod: 'MANTEIGA A 500G', qPed: 1200 }, { pre: '994001', orig: '5', dest: '1', cod: '8812', gtin: '8812', prod: 'MANTEIGA B 500G', qPed: 600 }, { pre: '994001', orig: '5', dest: '1', cod: '7711', gtin: '7711', prod: 'ALCATRA KG', qPed: 400 }]);
    Object.assign(dec('8811'), { tipo: 'unidade', uncx: 12, lay: 10, alt: 5 }); Object.assign(dec('8812'), { tipo: 'unidade', uncx: 12 }); Object.assign(dec('7711'), { tipo: 'peso', kgcx: 20, lay: 5, alt: 4 }); S.obs = { 1: { frig: 'pal', transf: 'pal', q: { 'frig.pal': 2, 'transf.pal': 1 } } }; _cache = null;
    const P = paletesLoja('1'), t = estimativaPaletes('1'); return { ok: JSON.stringify([P.uni, P.peso, P.atac, P.frig, P.transf, P.total]) === '[3,1,0,2,1,7]' && t.length === 1 && !/amarra|falta|un\/cx|pelo menos/i.test(t[0]), det: JSON.stringify(P) + ' · ' + t.join(' | ') }; }));   // 100 + 50 cx de 50 por palete = 3; 20 cx de 20 = 1

  /* ---------- dois PCs na mesma nuvem (juntar.js) ---------- */
  const cop = v => JSON.parse(JSON.stringify(v)), mes = dias => ({ exp: { dias: dias.reduce((o, d) => (o['2026-12-' + String(d).padStart(2, '0')] = { L: { 1: { sep: 'BRUNO', kg: 100 + d } } }, o), {}) }, hist: dias.map(d => ({ turno: String(d).padStart(2, '0') + '/12/2026' })), banco: {}, div: [] });
  const ate = n => Array.from({ length: n }, (_, i) => i + 1), diasDe = M => Object.keys(M.exp.dias).map(d => Number(d.slice(8))).join();
  await caso('Dois PCs: o PC parado no dia 14 não apaga os dias até o 24 (o caso de dezembro)', () => {
    // app antigo gravou 14 dias por cima; o PC do trabalho tem 24 e já tinha mandado até o 20
    const r = jtCadastros({ b: mes(ate(20)), m: mes(ate(24)), t: mes(ate(14)), confia: false }), semBase = jtCadastros({ b: null, m: mes(ate(24)), t: mes(ate(14)), confia: false }), casa = jtCadastros({ b: null, m: mes(ate(14)), t: mes(ate(24)), confia: false });
    return igual([diasDe(r.v), r.velha, r.v.hist.length, diasDe(semBase.v), diasDe(casa.v)], [ate(24).join(), true, 24, ate(24).join(), ate(24).join()]); });
  await caso('Dois PCs: cada um lança num lugar, os dois ficam; o que um apagou some nos dois; no mesmo lugar, fica um e o outro vai para "Conferir"', () => {
    const b = mes([1, 2]), m = cop(b), t = cop(b), D = o => o.exp.dias['2026-12-01'].L[1]; D(m).conf = 'CARLOS'; D(t).fifo = 'DIEGO'; delete t.exp.dias['2026-12-02'].L[1].sep; D(m).kg = 555; D(t).kg = 777;
    const r = jtCadastros({ b, m, t, confia: true }), L = D(r.v); return igual([L.conf, L.fifo, L.kg, r.v.exp.dias['2026-12-02'].L[1].sep || null, r.disputas.length, r.disputas[0].saiu, jtOnde(r.disputas[0].p)], ['CARLOS', 'DIEGO', 777, null, 1, 555, 'Expedição 01/12, loja 1 (KG)']); });
  await caso('Dois PCs: a data em que a regra por item começou não some e só muda quando uma pessoa muda na tela (F-623)', () => {
    const com = (d, h) => { const o = mes([1, 2]); if (d) o.ptsItem = { desde: d, cfg: { itSep: 0.2 } }; if (h) o.pontosCfgHist = h; return o; }, mud = (em, para) => ({ em, por: 'CHEFE', regra: 'Por item: vale a partir de', de: '—', para: br(para) }), A = '2026-12-15', B = '2026-12-21';
    const j = (b, m, t, mais) => { const r = jtCadastros(Object.assign({ b, m, t, confia: true }, mais)); return [r.v.ptsItem.desde, r.v.ptsItem.cfg.itSep, r.disputas.length]; }, h1 = [mud('2026-12-20T10:00', B)], h2 = h1.concat(mud('2026-12-22T10:00', A)), h3 = [{ em: '2026-12-20T11:00', por: 'CHEFE', regra: 'Por item, Separador: item', de: 0.2, para: 0.3 }], so = d => { const o = com(d); delete o.ptsItem.cfg; return o; }, vale = (d, v, h) => { const o = com(d, h); o.ptsItem.cfg.itSep = v; return o; };
    return igual([j(com(A), com(A), com(B)), j(com(A), com(B), com(A)), j(com(A), com(B), com(A), { primeira: true }), j(com(), com(B), com(A)), j(com(A), com(A), com()), j(com(A), com(), com(A)), j(com(A), com(A), com(B, h1)), j(com(A), com(B, h1), com(A), { confia: false }), j(com(B, h1), com(B, h1), com(A, h2)), j(com(A), com(A), com(B), { confia: false }), j(com(A), com(A), so(B)), j(com(A), so(A), com(A), { primeira: true }), j(com(A), com(A), vale(A, 0.3, h3)), j(com(A), vale(A, 0.3, h3), com(A))],
      [[A, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [B, 0.2, 0], [B, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [A, 0.2, 0], [A, 0.3, 0], [A, 0.3, 0]]); });
  await caso('Dois PCs: data da regra por item marcada sozinha, a que foi marcada primeiro vale; voltar ao padrão vale; e os dois PCs param de se mandar (F-623, F-624)', () => {
    const A = '2026-12-14', B = '2026-12-15', D = '2026-12-21', com = (x, h) => { const o = mes([1, 2]); if (x) o.ptsItem = x; if (h) o.pontosCfgHist = h; return o; }, lin = (em, regra, de, para) => ({ em, por: 'CHEFE', regra, de, para }), data = (em, para) => lin(em, 'Por item: vale a partir de', '—', br(para)), j = (b, m, t) => jtCadastros({ b, m, t, confia: true }), d = (b, m, t) => j(b, m, t).v.ptsItem.desde;
    const ontem = { desde: A, em: '2026-12-15T22:00' }, certo = { desde: B, em: '2026-12-15T18:00' }, velha = { desde: B }, h1 = [data('2026-12-20T13:00', D)], h2 = h1.concat(data('2026-12-20T10:30', B)), mao = (x, em) => ({ desde: x, em, mao: 1 });
    const v3 = [lin('2026-12-15T10:00', 'Por item, Separação: Item separado', 0.1, 0.3)], vP = v3.concat(lin('2026-12-15T11:00', 'Por item, Separação: Item separado', 0.3, 0.1)), vC = v3.concat(lin('2026-12-15T11:05', 'Por item, Separação: Pallet da loja', 1, 0.2)), c3 = { desde: B, cfg: { itSep: 0.3 } }, cC = { desde: B, cfg: { itSep: 0.3, palSep: 0.2 } };
    const casos = [[com(), com(ontem), com(certo)], [com(), com(ontem), com(velha)], [com(certo), com(mao(D, '2026-12-20T13:00'), h1), com(mao(B, '2026-12-20T10:30'), h2)], [com(), com(ontem), com(mao(D, '2026-12-20T13:00'), h1)], [com(), com({ desde: B, em: '2026-12-15T18:05' }), com(certo)], [com(c3, v3), com({ desde: B }, vP), com(cC, vC)]];
    const volta = casos.map(([b, m, t]) => { const v = cop(j(b, m, t).v), w = cop(j(b, t, m).v), q = cop(j(v, v, w).v), z = cop(j(t, v, t).v); return [v, w, q, z].map(o => JSON.stringify(Object.keys(o.ptsItem).sort().map(k => o.ptsItem[k]))).filter((x, i, L) => L.indexOf(x) === i).length; });
    return igual([casos.slice(0, 5).map(x => d(...x)), casos.slice(0, 5).map(x => d(x[0], x[2], x[1])), j(...casos[5]).v.ptsItem.cfg, j(casos[5][0], casos[5][2], casos[5][1]).v.ptsItem.cfg, volta], [[B, B, B, D, B], [B, B, B, D, B], { palSep: 0.2 }, { palSep: 0.2 }, [1, 1, 1, 1, 1, 1]]); });
  await caso('Dois PCs: um lote de dias nunca some, nem com a versão certa; um dia só pode ser apagado', () => {
    const um = jtCadastros({ b: mes(ate(10)), m: mes(ate(10)), t: mes(ate(9)), confia: true }), lote = jtCadastros({ b: mes(ate(10)), m: mes(ate(10)), t: mes(ate(3)), confia: true });
    return igual([diasDe(um.v), um.voltou, diasDe(lote.v), lote.voltou], [ate(9).join(), 0, ate(10).join(), 7]); });
  await caso('Dois PCs: a configuração do Drive é de cada PC; duas taras do mesmo fornecedor continuam duas', () => {
    const b = mes([1]), m = cop(b), t = cop(b); m.drive = { pasta: 'A' }; t.drive = { pasta: 'B' }; m.banco['9001'] = [{ forn: 'FRIGO A', cx: 1.2 }]; t.banco['9001'] = [{ forn: 'FRIGO A', cx: 1.4 }];
    const r = jtCadastros({ b, m, t, confia: true }).v; return igual([r.drive.pasta, r.banco['9001'].map(x => x.cx).sort()], ['A', [1.2, 1.4]]); });
  await caso('Dois PCs: duas pessoas acrescentam linha na mesma lista e as duas ficam (Inventário, frigorífico, ressuprimento, Rendimento)', () => {
    const d = '2026-12-14', b = { inv: { atual: { linhas: [{ id: 'i1', cod: '7702', cx: 40 }] } }, contagem: { [d]: { fech: [{ id: 'f1', nome: 'CARNES', reb: '1' }] } }, rend: { hist: [{ id: 1, peso: 80 }] } }, m = cop(b), t = cop(b);
    m.inv.atual.linhas.push({ id: 'i2', cod: '7702', cx: 12 }); t.inv.atual.linhas.push({ id: 'i3', cod: '7702', cx: 9 }); t.inv.atual.linhas[0].cx = 41; m.contagem[d].fech.push({ id: 'f2', nome: 'AVES' }); t.contagem[d].fech.push({ id: 'f3', nome: 'PEIXE' }); t.contagem[d].fech[0].cont = '2';
    m.rend.hist.push({ id: 2, peso: 95.5 }); t.rend.hist.push({ id: 3, peso: 70 }); const x = jtCadastros({ b, m, t, confia: true }), v = x.v, o = L => L.slice().sort((p, q) => p < q ? -1 : 1);
    const T = q => ({ criado: 5, turno: d, recs: [{ pre: '1', dest: '1', cod: '7' }], desceuMais: { 7: q } }), z = jtTurno({ b: T([{ id: 'r1', n: 2 }]), m: T([{ id: 'r1', n: 2 }, { id: 'r2', n: 3 }]), t: T([{ id: 'r1', n: 2 }, { id: 'r3', n: 4 }]), confia: true });
    return igual([o(v.inv.atual.linhas.map(r => r.id + ':' + r.cx)), o(v.contagem[d].fech.map(r => r.id + (r.cont || '') + (r.reb || ''))), o(v.rend.hist.map(r => String(r.peso))), o(z.v.desceuMais[7].map(r => r.id + r.n)), x.disputas.length + z.disputas.length], [['i1:41', 'i2:12', 'i3:9'], ['f121', 'f2', 'f3'], ['70', '80', '95.5'], ['r12', 'r23', 'r34'], 0]); });
  await caso('Dois PCs: dois caminhões postos no mesmo lugar vazio ficam os dois; o mesmo caminhão não vira dois; linha apagada continua apagada', () => {
    const d = '2026-12-14', V = v => ({ contagem: { [d]: { viagens: v } } }), le = r => r.v.contagem[d].viagens.map(q => q.map(c => c.cam + '=' + c.lojas).join(' ')), vz = { cam: '', lojas: '' };
    const a = jtCadastros({ b: V([[vz, vz]]), m: V([[{ cam: 'ABC-1234', lojas: '1 2' }, vz]]), t: V([[{ cam: 'XYZ-9876', lojas: '5' }, vz]]), confia: true }), c = jtCadastros({ b: V([[vz, vz]]), m: V([[{ cam: 'abc 1234', lojas: '1' }, vz]]), t: V([[{ cam: 'ABC-1234', lojas: '' }, vz]]), confia: true });
    const F = L => ({ contagem: { [d]: { fech: L } } }), g = jtCadastros({ b: F([{ id: 'f1', nome: 'A' }, { id: 'f2', nome: 'B' }]), m: F([{ id: 'f2', nome: 'B' }]), t: F([{ id: 'f1', nome: 'A' }, { id: 'f2', nome: 'B2' }]), confia: true });
    return igual([le(a), le(c).map(x => x.replace(/\W/g, '').toUpperCase()), g.v.contagem[d].fech.map(r => r.nome)], [['XYZ-9876=5 ABC-1234=1 2'], ['ABC12341'], ['B2']]); });
  await caso('Dois PCs: o rascunho do Rendimento é de cada PC e não vai para a nuvem; o cálculo salvo vai', () => {
    const M1 = { rend: { atual: { peso: 50 }, hist: [{ id: 1, peso: 80 }] } }, v = jtCadastros({ b: jtSoDados(M1), m: M1, t: { rend: { hist: [{ id: 1, peso: 80 }, { id: 2, peso: 90 }] } }, confia: true }).v;
    return igual([jtSoDados(M1).rend, M1.rend.atual.peso, v.rend.atual, v.rend.hist.length], [{ hist: [{ id: 1, peso: 80 }] }, 50, { peso: 50 }, 2]); });
  await caso('Dois PCs: a lista "Conferir" fala como gente (número com vírgula, sem código da linha, lugar certo)', () => igual(
    [jtValor(206.4), jtValor(''), jtValor(true), jtValor('uma\nduas'), jtValor({ id: 'f1xk', nome: 'CARNES', cont: 2.5 }), jtValor([{ id: 'x' }]), jtOnde('M/contagem/2026-12-14/viagens/1/2/cam'), jtOnde('M/contagem/2026-12-14/fech/f1'), jtOnde('S/desceuMais/7702/r1')],
    ['206,4', '(vazio)', 'marcado', 'uma (e mais)', 'CARNES · 2,5', '1 item', 'Contagem 14/12, 2ª viagem, 3º caminhão', 'Contagem 14/12, frigorífico', 'Empilhador: ressuprimento do produto 7702']));
  await caso('Turno já fechado recebe um lote que faltava: o Controle de pedidos completa a linha e não mexe nas outras', () => {
    const S0 = S, cp0 = M.cp; try { S = diaNovo(); S.turno = '2026-12-14'; S.turnoFixo = true; importarRecs([{ pre: '991101', orig: '5', dest: '1', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 100 }, { pre: '991102', orig: '5', dest: '2', cod: '7702', gtin: '7702', prod: 'PATINHO TESTE KG', qPed: 200 }]);
      const p = dec('7702'); p.tipo = 'peso'; p.caixas = 4; p.lay = 6; p.alt = 6; S.peso['991101|7702'] = { H: 104, I: 4 }; _cache = null; M.cp = linhasControleDia(); const le = () => M.cp.map(r => r[4] + ':' + r[15]).join(' '), antes = le(), um = cop(M.cp.find(r => String(r[4]) === '1'));
      const tarde = cop(S); tarde.peso['991102|7702'] = { H: 206, I: 8 }; const turno = S, n = cpCompletar(tarde), depois = le(), igualUm = jtIgual(um, M.cp.find(r => String(r[4]) === '1')), denovo = cpCompletar(tarde); M.cp = []; const sem = cpCompletar(tarde);
      return igual([/2:Falta pesar/.test(antes), n, /Falta pesar/.test(depois), igualUm, denovo, sem, S === turno], [true, 1, false, true, 0, null, true]); } finally { S = S0; M.cp = cp0; _cache = null; } });
  await caso('Dois PCs: turnos diferentes nunca se misturam; o que saiu com lançamentos vai para o Histórico', () => {
    const T = (criado, turno, peso) => ({ criado, turno, recs: [{ pre: '1', dest: '1', cod: '7' }], peso: peso || {} }), b = T(10, '2026-12-23', { a: { H: 5 } });
    const x = jtTurno({ b, m: T(10, '2026-12-23', { a: { H: 5 }, c: { H: 9 } }), t: T(20, '2026-12-24'), confia: true }), y = jtTurno({ b, m: cop(b), t: T(20, '2026-12-24'), confia: true }), z = jtTurno({ b, m: T(10, '2026-12-23', { a: { H: 6 } }), t: T(10, '2026-12-23', { a: { H: 5 }, d: { H: 7 } }), confia: true });
    return igual([x.v.turno, x.guardar && x.guardar.peso.c.H, y.v.turno, y.guardar, z.v.peso], ['2026-12-24', 9, '2026-12-24', null, { a: { H: 6 }, d: { H: 7 } }]); });
  await caso('Nuvem: dois PCs fazem Novo dia; o turno que sai vai para o Histórico com qualquer lançamento, mesmo sem pedido (F-512)', () => {
    const novo = { turno: '2026-12-15', criado: 20, colab: { 9: 'IRIS' } }, sai = x => jtTurno({ b: { turno: '2026-12-14', criado: 5 }, m: novo, t: Object.assign({ turno: '2026-12-15', criado: 10 }, x), confia: false }).guardar;
    const lugares = { desceuMais: { 7702: [{ id: 'r1', n: 'WASHINGTON', p: 5 }] }, confT: { 3: 'SEVERO' }, confU: { 3: 'SEVERO' }, ajuda: ['CELINA'], colab: { 1: 'KLEBER' }, dec: { 7702: { tipo: 'peso' } } }, foram = Object.keys(lugares).filter(k => !sai({ [k]: lugares[k] }));
    return igual([foram, sai({}), sai({ desceuMais: {}, recs: [], colab: { 1: '' } })], [[], null, null]); });
  await caso('Nuvem: turno novo e vazio de quem nunca viu o turno da equipe não o tira da tela; o que sai só fica sem cópia quando quem fechou o tinha visto (F-534, F-538)', () => {
    const T = (criado, turno, n) => ({ criado, turno, recs: Array.from({ length: n }, (_, i) => ({ pre: String(i), dest: '1', cod: '7' })) }), eq = T(10, '2026-12-21', 157), vz = (c, d) => T(c, d || '2026-12-21', 0), j = o => { const r = jtTurno(o); return [r.v.recs.length, r.v.criado, r.guardar ? r.guardar.recs.length : 0]; };
    return igual([j({ b: cop(eq), m: cop(eq), t: vz(20), confia: false }), j({ b: null, m: vz(20), t: cop(eq), confia: false }), j({ b: T(5, '2026-12-15', 9), m: vz(20), t: cop(eq), confia: true }), j({ b: cop(eq), m: cop(eq), t: vz(20, '2026-12-22'), confia: false }), j({ b: cop(eq), m: cop(eq), t: vz(20), confia: true }), j({ b: cop(eq), m: vz(20), t: cop(eq), confia: true }), j({ b: cop(eq), m: cop(eq), t: T(20, '2026-12-21', 3), confia: false }), j({ b: null, m: cop(eq), t: vz(20, '2026-12-22'), confia: false, prefere: 'aqui' }),
        j({ b: null, m: cop(eq), t: Object.assign(vz(20), { fechou: [10] }), confia: false }), j({ b: null, m: Object.assign(vz(20), { fechou: [15, 10] }), t: cop(eq), confia: false }), j({ b: null, m: cop(eq), t: vz(20), confia: false, hist: ['21/12/2026'] }), j({ b: null, m: cop(eq), t: vz(20), confia: false, hist: ['21/12/2026'], prefere: 'aqui' })],
      [[157, 10, 0], [157, 10, 0], [157, 10, 0], [0, 20, 157], [0, 20, 0], [0, 20, 0], [3, 20, 157], [157, 10, 0], [0, 20, 157], [0, 20, 157], [0, 20, 157], [157, 10, 0]]); });   // fechado antes das 6h, mesma data (F-545): com a marca, daqui, pelo app antigo (Histórico), e recuperado de propósito. Antes: PC antigo · PC novo sem base · PC sem internet desde o dia 15 · app antigo fechou e abriu o dia seguinte · fechado certo por outro · fechado aqui · os dois com pedido · recuperado de propósito
  await caso('Nuvem: turno sem pedido de quem nunca viu o da equipe não o tira da tela, nem com um nome anotado, nem com a data que andou sozinha às 6h (F-546, F-547)', () => {
    const T = (criado, turno, n, x) => Object.assign({ criado, turno, recs: Array.from({ length: n }, (_, i) => ({ pre: String(i), dest: '1', cod: '7' })) }, x), eq = T(10, '2026-12-21', 157), v = (d, x) => T(20, d, 0, x), j = o => { const r = jtTurno(Object.assign({ b: null, confia: false }, o)); return [r.v.criado, r.guardar ? r.guardar.criado : 0]; }, nome = { colab: { 3: 'IRIS' } };
    return igual([j({ m: v('2026-12-21', Object.assign({ fechou: [5] }, nome)), t: cop(eq) }), j({ m: v('2026-12-22', { fechou: [5] }), t: cop(eq) }), j({ m: cop(eq), t: v('2026-12-22', Object.assign({ fechou: [5] }, nome)) }), j({ m: cop(eq), t: v('2026-12-24', { fechou: [5] }) }), j({ m: cop(eq), t: v('2026-12-22', nome) }), j({ m: cop(eq), t: v('2026-12-22', Object.assign({ fechou: [10] }, nome)) }), j({ m: v('2026-12-21', Object.assign({ fechou: [5] }, nome)), t: T(10, '2026-12-21', 0, { colab: { 1: 'KLEBER' } }) })],
      [[10, 20], [10, 0], [10, 20], [20, 10], [20, 10], [20, 10], [20, 10]]); });   // um nome sem internet · vazio que passou das 6h · o mesmo visto pela equipe · três dias à frente · app antigo no dia seguinte · fechado certo · os dois sem pedido: vale o mais novo
  await caso('Nuvem: PC que acabou de sair do app antigo: nada conta como apagado, o que a equipe lançou entra, e o mesmo lugar com dois valores vai para "Conferir" (F-551, F-561, F-564)', () => {
    const viu = { criado: 9, turno: '2026-12-15', recs: [], peso: { L1: { H: 104.5 }, L2: { H: 20 }, L5: { H: 50 } } }, nuvem = cop(viu), junta = aqui => { const r = jtTurno({ b: viu, m: aqui, t: nuvem, confia: true, primeira: true }); return [r.v.peso, r.disputas.map(d => [d.p, d.ficou, d.saiu === undefined ? '-' : d.saiu])]; }; nuvem.peso.L1.H = 140.5; nuvem.peso.L3 = { H: 88.8 };
    const so = cop(viu), falta = cop(viu); so.peso.L5.H = 55; so.peso.L9 = { H: 12 }; delete falta.peso.L2; falta.peso.L5.H = 55;   // só trocou a loja 5: fica a troca. Com buraco, este PC está atrasado: fica o da equipe
    const mm = (cx, outro) => ({ exp: { dias: {} }, banco: Object.assign({ 9001: [{ forn: 'FRIGO A', cx, data: '15/12/2026' }] }, outro || {}) }), bc = jtCadastros({ b: mm('1.5', { 9002: [{ forn: 'FRIGO B', cx: '2', data: '15/12/2026' }] }), m: mm('1.8'), t: mm('1.5', { 9002: [{ forn: 'FRIGO B', cx: '2', data: '15/12/2026' }] }), confia: true, primeira: true }).v.banco;
    return igual([junta(so), junta(falta), bc[9001].length, (bc[9002] || []).length, [10, 9, 8].map(criado => jtSegue('dia', { criado }, viu))],
      [[{ L1: { H: 140.5 }, L2: { H: 20 }, L5: { H: 55 }, L9: { H: 12 }, L3: { H: 88.8 } }, [['S/peso/L5/H', 55, 50]]], [{ L1: { H: 140.5 }, L5: { H: 50 }, L2: { H: 20 }, L3: { H: 88.8 } }, [['S/peso/L5/H', 50, 55], ['S/peso/L2/H', 20, '-']]], 1, 1, [true, true, false]]); });

  await caso('Nuvem: sem versão em comum, o valor que perde vai para "Conferir"; dia anterior com mais de 10 vira uma linha só (F-565, F-570)', () => {
    const t = { criado: 9, turno: '2026-12-15', recs: [], peso: { L1: { H: 104.5 } }, confU: { 3: 'IRIS' } }, m = cop(t); m.peso.L1.H = 140.5; m.confU[3] = 'KLEBER';
    const r = jtTurno({ b: null, m, t, confia: false }), c = (a, b) => ({ exp: { dias: { '2026-12-10': { L: { 1: { kg: a } } }, '2026-12-15': { L: { 1: { kg: a } } } } }, banco: {} }), k = jtCadastros({ b: null, m: c(7), t: c(9), confia: false, aberto: ['2026-12-15'] }),
      g = n => ({ exp: { dias: { '2026-12-10': { L: Object.fromEntries(Array.from({ length: 23 }, (_, i) => [i + 1, { kg: n + i }])) } } }, banco: {} }), G = jtCadastros({ b: null, m: g(7), t: g(900), confia: false, aberto: ['2026-12-15'] });
    return igual([r.disputas.map(d => [d.p, [d.ficou, d.saiu].sort(), !!jtOnde(d.p)]), k.disputas.map(d => d.p), G.disputas.map(d => jtOnde(d.p).split(' lugares')[0])], [[['S/peso/L1/H', [104.5, 140.5], true], ['S/confU/3', ['IRIS', 'KLEBER'], true]], ['M/exp/dias/2026-12-15/L/1/kg', 'M/exp/dias/2026-12-10/L/1/kg'], ['Expedição 10/12: 23']]); });
  await caso('Nuvem: data do turno corrigida no app antigo: o que foi junto não fica nos dois dias, e o que já era do outro dia não se mexe (F-566)', () => {
    const d = (x, l) => ({ exp: { dias: x }, contagem: l, cp: [], banco: {} }), e14 = { L: { 1: { kg: 101.5 }, 2: { kg: 102.5 } } }, c14 = { lojas: { 2: { pal: 7 } } };
    const la = d({ '2026-12-14': cop(e14), '2026-12-15': { L: { 9: { kg: 5 } } } }, { '2026-12-14': cop(c14) }), m = d({ '2026-12-15': { L: { 1: { kg: 101.5 }, 2: { kg: 102.5 }, 9: { kg: 5 } } } }, { '2026-12-15': cop(c14) });
    const so = v => [Object.keys(v.exp.dias).filter(k => jtCheio(v.exp.dias[k])).map(k => [k.slice(8), v.exp.dias[k].L]), Object.keys(v.contagem).filter(k => jtCheio(v.contagem[k])).map(k => k.slice(8))], fim = [[['15', { 1: { kg: 101.5 }, 2: { kg: 102.5 }, 9: { kg: 5 } }]], ['15']];
    const corrigiuAqui = jtCadastros({ b: cop(la), m: cop(m), t: cop(la), confia: true, primeira: true, aberto: ['2026-12-15'], data: [{ de: '2026-12-14', para: '2026-12-15', daqui: false }] }), corrigiuLa = jtCadastros({ b: null, m: cop(la), t: cop(m), confia: false, aberto: ['2026-12-14'], data: [{ de: '2026-12-14', para: '2026-12-15', daqui: true }] });
    return igual([so(corrigiuAqui.v), corrigiuAqui.disputas.length, so(corrigiuLa.v), corrigiuLa.disputas.length], [fim, 0, fim, 0]); });
  await caso('Nuvem: quem juntou a gravação do app antigo é reconhecido; quem não juntou, não (F-571)', () =>
    igual([jtDescende({ a: 3 }, { a: 3, b: 1 }), jtDescende({ a: 3 }, { b: 9 }), jtDescende({ velho: 100 }, { velho: 100, b: 1 }), jtDescende({ velho: 100 }, { velho: 200, b: 1 }), jtDescende({ velho: 100 }, { velho: 200 }), jtDescende({ a: 3, velho: 100 }, { a: 3, b: 2, velho: 200 }), jtDescende({ a: 3 }, { velho: 200 }), jtDescende({}, { a: 1 }), nuvemVV({ ut: '2027-01-01T06:00:00.123456Z', v: {} }), nuvemVV({ ut: 'x', v: { vv: '{"a":2}' } })],
      [true, false, true, false, false, true, false, false, { velho: Date.parse('2027-01-01T06:00:00.123Z') }, { a: 2 }]));
  await caso('Nuvem: data do turno corrigida num PC enquanto o outro lança na antiga: o lançamento novo vai junto, o do turno de ontem fica, e onde o dia novo já tinha valor avisa (F-569)', () => {
    const d = (a, b, c, e) => ({ exp: { dias: { '2026-12-14': { L: a }, '2026-12-15': { L: b } } }, contagem: { '2026-12-14': { lojas: c }, '2026-12-15': { lojas: e } }, cp: [], banco: {} }), ontem = { 30: { kg: 9 } }, pal = n => ({ pal: n });
    const b = d({ 1: { kg: 101 }, ...ontem }, { 20: { kg: 5 } }, { 2: pal(7) }, {}), W = d({ ...ontem }, { 1: { kg: 101 }, 20: { kg: 5 } }, {}, { 2: pal(7) }), L = d({ 1: { kg: 111 }, 8: { kg: 108 }, 20: { kg: 6 }, ...ontem }, { 20: { kg: 5 } }, { 2: pal(7), 4: pal(3) }, {});
    const v = r => [r.v.exp.dias['2026-12-14'].L, r.v.exp.dias['2026-12-15'].L, (r.v.contagem['2026-12-14'] || {}).lojas || {}, r.v.contagem['2026-12-15'].lojas, r.disputas.map(x => [x.p, x.ficou, x.saiu])], ab = ['2026-12-15'], op = (daqui, tinha) => [{ de: '2026-12-14', para: '2026-12-15', daqui, tinha }];
    const fim = [{ 20: { kg: 6 }, ...ontem }, { 1: { kg: 111 }, 8: { kg: 108 }, 20: { kg: 5 } }, {}, { 2: pal(7), 4: pal(3) }, [['M/exp/dias/2026-12-15/L/20/kg', 5, 6]]];
    const aqui = v(jtCadastros({ b: cop(b), m: cop(L), t: cop(W), confia: true, aberto: ab, data: op(true) })), la = v(jtCadastros({ b: cop(b), m: cop(W), t: cop(L), confia: true, aberto: ab, data: op(false) }));
    const L2 = cop(L); L2.exp.dias['2026-12-14'].L[1].kg = 101; const W2 = cop(W); delete W2.exp.dias['2026-12-14']; const semB = v(jtCadastros({ b: null, m: cop(L2), t: W2, confia: false, aberto: ab, data: op(true, { L: ontem }) }));   // sem versão em comum: o que o dia já tinha antes do turno (S.diaTinha) não vai junto
    return igual([aqui, la, semB], [fim, fim, [fim[0], Object.assign({}, fim[1], { 1: { kg: 101 } }), {}, fim[3], fim[4]]]); });
  await caso('Nuvem: a data nova do turno chega antes dos lançamentos de quem a corrigiu: vai tudo o que é do turno, e o que foi apagado ou trocado no dia novo não volta (F-569)', () => {
    const A = '2026-12-14', N = '2026-12-15', cad = (d, L, o) => Object.assign({ exp: { dias: { [d]: { L } } }, contagem: {}, cp: [], banco: {}, turnoDe: '9|' + d }, o), ontem = { 30: { kg: 9 } }, b = cad(A, { 1: { kg: 101 }, 2: { kg: 102 }, ...ontem }), T = { criado: 9, turno: A, diaTinha: { [A]: { L: ontem } } }, deOutro = () => false;
    const m = cop(b); m.exp.dias[A].L[8] = { kg: 108 }; jtDataChega(m, b, T, N, false, { disputas: [] }); const foi = cop(m.exp.dias);   // só a data chegou
    m.turnoDe = '9|' + N; delete m.exp.dias[N].L[1]; m.exp.dias[N].L[2] = { kg: 222 }; const t = cad(N, { 1: { kg: 101 }, 2: { kg: 102 }, 4: { kg: 104 } }, {}); t.exp.dias[A] = { L: ontem }; const S2 = { criado: 9, turno: N }, data = jtDatas({ S: S2, dia: S2, t, b, fica: N, deOutro });
    const r = jtCadastros({ b: cop(b), m, t, confia: true, aberto: [N], data }); const los = [cad(A, {}), cad(A, {})]; los[1].turnoDe = '5|' + A;
    return igual([foi, data, r.v.exp.dias, r.disputas.length, jtDatas({ S: T, dia: S2, t: los[0], b: los[0], fica: N, deOutro }).map(o => [o.daqui, o.de]), jtDatas({ S: S2, dia: T, t: los[1], b: null, fica: N, deOutro })],
      [{ [A]: { L: ontem }, [N]: { L: { 1: { kg: 101 }, 2: { kg: 102 }, 8: { kg: 108 } } } }, [{ de: A, para: N, base: true }], { [A]: { L: ontem }, [N]: { L: { 2: { kg: 222 }, 4: { kg: 104 }, 8: { kg: 108 } } } }, 0, [[false, A], [true, A]], []]); });
  await caso('Nuvem: o Controle de pedidos do turno muda de dia junto com a data, sem ficar nos dois dias, mesmo reenviado em outro PC; item sem pré de dois dias fica nos dois (F-569)', () => {
    const l = (d, n, h, p) => [d + '/12/2026', '', '', '', String(n), p || '50120' + n, '900' + n, 'X', 'Peso', '', 'kg', 10, '', '', '', '', '', h], cad = (d, cp) => ({ exp: { dias: {} }, contagem: {}, cp, banco: {}, turnoDe: '9|2026-12-' + d }), ab = ['2026-12-15'], S2 = { criado: 9, turno: '2026-12-15' };
    const j = (b, m, t) => { const o = { b: cop(b), m: cop(m), t: cop(t) }; return jtCadastros(Object.assign({ confia: true, aberto: ab, data: jtDatas({ S: S2, dia: S2, t, b, fica: ab[0], deOutro: () => false }) }, o)).v.cp.map(r => [r[0].slice(0, 2), r[4], r[17]].join(' ')).sort(); };
    const de = h => [l('14', 1, h), l('14', 2, h)], para = h => [l('15', 1, h), l('15', 2, h)], A = cad('14', de('a')), N = cad('15', para('b'));
    const M1 = cad('14', de('a')); jtDataChega(M1, cad('14', []), { criado: 9, turno: '2026-12-14' }, '2026-12-15', false, { disputas: [] });
    return igual([j(A, cad('15', de('a')), N), j(A, N, cad('15', de('a'))), j(A, cad('15', de('c')), N).map(x => x.slice(0, 4)), j(cad('14', []), cad('15', de('c')), N).map(x => x.slice(0, 4)), j(cad('15', de('a')), N, cad('15', de('c'))).map(x => x.slice(0, 4)), M1.cp.map(r => r[0]), j(cad('15', []), cad('15', [l('13', 1, 'x', 'sem pré')]), cad('15', [l('15', 1, 'y', 'sem pré')]))],
      [['15 1 b', '15 2 b'], ['15 1 b', '15 2 b'], ['15 1', '15 2'], ['15 1', '15 2'], ['15 1', '15 2'], ['15/12/2026', '15/12/2026'], ['13 1 x', '15 1 y']]); });
  await caso('Nuvem: o apagado num PC novo que o app antigo manda de novo fica, e Conferir diz que voltou (pode ser lançamento de verdade); a tara velha não vence a nova (F-572)', () => {
    const cd = (L, banco, pal) => ({ exp: { dias: { '2026-12-06': { L } } }, contagem: pal ? { '2026-12-06': { lojas: pal } } : {}, cp: [], banco: { 9001: banco } }), tara = cx => ({ forn: 'FRIGO A', cx, data: '2026-12-14' });
    const de = cd({ 1: { sep: 'KLEBER 106' }, 2: { kg: 50, sep: 'ANA 2' } }, [tara(1.004)], { 3: { pal: 7 } }), ag = cd({ 1: {} }, [tara(1.014)]), ant = {}; jtTirados(de, ag, 'M', (p, v) => { ant[p] = jtTxt(v); });
    const t = cop(de); t.exp.dias['2026-12-06'].L[2].kg = 77; t.exp.dias['2026-12-06'].L[9] = { kg: 9 }; const J = (a, conf) => jtCadastros({ b: cop(ag), m: cop(ag), t: cop(t), confia: !!conf, aberto: ['2026-12-14'], antes: a });
    const r = J((p, v) => ant[p] === jtTxt(v)), L = r.v.exp.dias['2026-12-06'].L, sem = J(() => false).v.exp.dias['2026-12-06'].L[1].sep;
    const T = n => ({ criado: 5, turno: '2026-12-15', recs: Array.from({ length: n }, (_, i) => ({ pre: '77', dest: String(i + 1), cod: '9001', qPed: 10 })), peso: {} }), a2 = {}; jtTirados(T(12), T(7), 'S', (p, v) => { a2[p] = jtTxt(v); }); const q = jtTurno({ b: T(7), m: T(7), t: T(12), confia: false, antes: (p, v) => a2[p] === jtTxt(v) });
    return igual([Object.keys(ant).length, L, r.v.banco[9001].map(x => x.cx), jtCheio(r.v.contagem['2026-12-06']), r.disputas.map(d => [jtOnde(d.p), jtValor(d.ficou), jtValor(d.saiu), d.antigo]).sort(), sem, q.v.recs.length, q.disputas.map(d => jtOnde(d.p))],
      [5, { 1: { sep: 'KLEBER 106' }, 2: { kg: 77, sep: 'ANA 2' }, 9: { kg: 9 } }, [1.014], true, [['Contagem 06/12, loja 3', '7', '(vazio)', 3], ['Expedição 06/12, loja 1 (' + JT_EXP.sep + ')', 'KLEBER 106', '(vazio)', 3], ['Expedição 06/12, loja 2 (' + JT_EXP.sep + ')', 'ANA 2', '(vazio)', 3], ['Tara do produto 9001, FRIGO A', 'caixa 1,014', 'caixa 1,004', 2]], 'KLEBER 106', 12, [8, 9, 10, 11, 12].map(l => 'Pedido, loja ' + l + ', produto 9001')]); });
  await caso('Nuvem: o valor velho que voltou do app antigo não vence o peso corrigido em outro PC, mesmo entre dois PCs novos (F-572)', () => {
    const T = v => ({ criado: 5, turno: '2026-12-15', recs: [], peso: { L1: v === undefined ? {} : { H: v } } }), an = (p, v) => p === 'S/peso/L1/H' && v === 304.5, j = (b, m, t, confia) => { const r = jtTurno({ b: T(b), m: T(m), t: T(t), confia, antes: an }); return [r.v.peso.L1.H, r.disputas.map(d => [d.ficou, d.saiu, d.antigo])]; };
    return igual([j(undefined, 405.5, 304.5, true), j(undefined, 405.5, 304.5, false), j(undefined, 304.5, 405.5, true), j(undefined, 405.5, 500, true)], [[405.5, [[405.5, 304.5, 2]]], [405.5, [[405.5, 304.5, 2]]], [405.5, [[405.5, 304.5, null]]], [500, [[500, 405.5, null]]]].map(x => x).map(([a, d]) => [a, d.map(y => y[2] === null ? [y[0], y[1], undefined] : y)])); });
  await caso('Nuvem: com o app antigo gravando no meio, o que outro PC novo apagou não é mandado de volta por este, e o que a pessoa lançou de novo aqui fica (F-572)', () => {
    const T = o => ({ criado: 5, turno: '2026-12-15', recs: [], peso: o }), dele = T({ L1: { H: 10 } }), vazio = T({ L1: {} }), B0 = { v: dele, vv: { A: 3 }, sid: 's' }, tinha = jtTinha(B0, { velho: 9 }, '', dele, 'S'), B = { v: vazio, vv: { A: 3, velho: 9 }, cv: { velho: 9 }, tinha };
    const sala = jtPartida(B, { A: 4, velho: 9 }, 1e12, dele, 'S'), a = jtTurno({ b: sala.b, m: dele, t: vazio, confia: sala.confia, antes: () => false }).v.peso.L1.H;   // a sala viu o 10 e tirou: sai daqui também
    const naoViu = jtPartida(B, { C: 1, velho: 9 }, 1e12, dele, 'S'), b = jtTurno({ b: naoViu.b, m: dele, t: vazio, confia: naoViu.confia, antes: () => false }).v.peso.L1.H;   // quem gravou nunca viu o 10: fica
    const semEle = jtTinha(B, { velho: 12 }, '', vazio, 'S'), de = jtPartida(Object.assign({}, B, { tinha: semEle, cv: { velho: 12 } }), { A: 4, velho: 12 }, 1e12, dele, 'S'), c = jtTurno({ b: de.b, m: dele, t: vazio, confia: de.confia, antes: () => false }).v.peso.L1.H;   // apagado e lançado de novo aqui: fica
    return igual([a === undefined ? 'saiu' : a, b, c, jtTinha({ v: dele, vv: { A: 3 }, sid: 's' }, { A: 4 }, 's', dele, 'S') === undefined], ['saiu', 10, 10, true]); });
  await caso('Nuvem: caminhão da Contagem que este PC já mandou, e o app antigo cobriu, não some quando a pessoa lança outro em seguida (F-574)', () => {
    const k = (c, l) => ({ cam: c, lojas: l }), v = L => ({ turnoDe: '5|2026-12-15', exp: { dias: {} }, cp: [], banco: {}, contagem: { '2026-12-15': { lojas: {}, viagens: [L] } } }), um = v([k('AAA1', '1')]), dois = v([k('AAA1', '1'), k('BBB2', '2')]), tres = v([k('AAA1', '1'), k('BBB2', '2'), k('CCC3', '3')]);
    const B = { v: dois, vv: { A: 1, B: 2 }, sid: 's', tinha: jtTinha({ v: um, vv: { A: 1 }, sid: 's' }, null, '', dois, 'M', true) }, L = (m, t) => { const d = jtPartida(B, { A: 1, C: 1, velho: 9 }, 1e12, m, 'M'), r = jtCadastros({ b: d.b, m, t, confia: d.confia, antes: () => false, aberto: [], hist: [], data: [] }); return r.v.contagem['2026-12-15'].viagens[0].map(x => x.cam); };
    return igual([L(tres, um), L(dois, um), L(tres, v([k('AAA1', '1'), k('', ''), k('DDD4', '4')]))], [['AAA1', 'BBB2', 'CCC3'], ['AAA1', 'BBB2'], ['AAA1', 'BBB2', 'DDD4', 'CCC3']]); });
  await caso('Nuvem: caminhão é uma peça só: um limpa e o outro troca a loja fica inteiro, e a junção não repete o mesmo caminhão (F-574)', () => {
    const k = (c, l) => ({ cam: c, lojas: l }), v = L => ({ turnoDe: '5|2026-12-15', exp: { dias: {} }, cp: [], banco: {}, contagem: { '2026-12-15': { lojas: {}, viagens: [L], fech: [] } } });
    const J = (b, m, t, x) => { const r = jtCadastros(Object.assign({ b: v(b), m: v(m), t: v(t), confia: true, antes: () => false, aberto: [], hist: [], data: [] }, x)); return [r.v.contagem['2026-12-15'].viagens[0].map(y => y.cam + y.lojas).filter(Boolean), r.disputas.length]; }, vz = k('', '');
    return igual([J([k('AAA1', '1')], [vz], [k('AAA1', '7')]), J([k('AAA1', '1')], [k('AAA1', '7')], [vz]), J([k('AAA1', '1')], [k('AAA1', '1')], [vz]), J([k('AAA1', '1')], [k('AAA1', '1')], [k('BBB2', '2'), k('AAA1', '7')])],
      [[['AAA17'], 1], [['AAA17'], 1], [[], 0], [['BBB22', 'AAA17'], 0]]); });
  await caso('Nuvem: linha do frigorífico corrigida depois de o app antigo gravar por cima fica corrigida, com aviso (F-574)', () => {
    const v = (n, d) => ({ turnoDe: '5|2026-12-15', exp: { dias: d || {} }, cp: [], banco: {}, contagem: { '2026-12-15': { lojas: { 1: { a: 1 } }, viagens: [], fech: n ? [{ id: 'f1', reb: n }] : [] } } });
    const r = jtCadastros({ b: v(5), m: v(5), t: Object.assign(v(9), { contagem: { '2026-12-15': { lojas: {}, viagens: [], fech: [{ id: 'f1', reb: 9 }] } } }), confia: false, comVelho: true, antes: () => false, aberto: [], hist: [], data: [] }); return igual([r.v.contagem['2026-12-15'].fech[0].reb, r.disputas.some(d => d.ficou === 9 && d.saiu === 5)], [9, true]); });
  await caso('Nuvem: versão atrasada do app antigo com um número que este PC nunca viu: fica o daqui e Conferir mostra os dois (F-574)', () => {
    const v = (kg, d) => ({ turnoDe: '5|2026-12-15', exp: { dias: Object.assign({ '2026-12-14': { L: { 1: { kg } } } }, d ? { '2026-12-15': { L: { 2: { kg: 9 } } } } : {}) }, cp: [], banco: {}, contagem: {} }), B = { v: v(101.5, 1), vv: { A: 2 }, sid: 's' };
    const L = (t, antes) => { const d = jtPartida(B, { velho: 99 }, 0, v(101.5, 1), 'M'), r = jtCadastros({ b: d.b, m: v(101.5, 1), t, confia: d.confia, comVelho: d.comVelho, antes, aberto: [], hist: [], data: [] }); return [r.v.exp.dias['2026-12-14'].L[1].kg, r.v.exp.dias['2026-12-15'].L[2].kg, r.disputas.filter(x => x.ficou === 101.5 && x.saiu === 111.5).length]; };
    const d = jtPartida(B, { velho: 99 }, 0, v(105, 1), 'M'), r = jtCadastros({ b: d.b, m: v(105, 1), t: v(111.5), confia: d.confia, antes: () => false, aberto: [], hist: [], data: [] });
    return igual([L(v(111.5), () => false), L(v(99.5), (p, x) => x === 99.5), [r.v.exp.dias['2026-12-14'].L[1].kg, r.disputas.filter(x => x.saiu === 111.5).length]], [[101.5, 9, 1], [101.5, 9, 0], [105, 1]]); });
  await caso('Nuvem: apagado que volta horas depois da última gravação do app antigo ainda avisa; no dia seguinte não (F-572)', () => {
    const p = h => jtPartida({ v: { criado: 1 }, vv: { A: 1, velho: 1e12 }, sid: 's' }, { A: 1, B: 1, velho: 1e12 }, 1e12 + h * 36e5, { criado: 1 }, 'S').comVelho; return igual([p(0.4), p(2), p(23), p(25)], [true, true, true, false]); });
  await caso('Nuvem: PC que atualiza sem versão em comum avisa que voltaram lugares que faltavam nele; PC vazio não avisa (F-575)', () => {
    const s = P => ({ criado: 5, turno: '2026-12-15', recs: [], peso: Object.fromEntries(Object.entries(P).map(([k, H]) => [k, { H }])) }), D = (m, t, b) => { const r = jtTurno({ b, m: s(m), t: s(t), confia: false, aberto: [], hist: [] }); return [Object.keys(r.v.peso).length, r.disputas.filter(d => d.so && /1 lugar que faltava num PC veio da nuvem/.test(d.p)).length]; };
    return igual([D({ L1: 1 }, { L1: 1, L5: 5 }), D({}, { L1: 1 }), D({ L1: 1 }, { L1: 1 })], [[2, 1], [1, 0], [1, 0]]); });
  await caso('Nuvem: tara trocada que volta do app antigo por outro PC novo não entra ao lado da nova (F-572)', () => {
    const T = cx => ({ forn: 'FRIGO A', cx, te: 9, data: '2026-12-14' }), v = L => ({ turnoDe: '5|2026-12-15', exp: { dias: {} }, cp: [], contagem: {}, banco: { 9001: L } }), A = v([T(1.014)]);
    const J = (t, antes) => { const r = jtCadastros({ b: A, m: A, t: v(t), confia: true, comVelho: true, antes, aberto: [], hist: [], data: [] }); return [r.v.banco['9001'].map(x => x.cx), r.disputas.map(d => d.antigo || 0)]; }, ja = (p, x) => x.cx === 1.004;
    return igual([J([T(1.014), T(1.004)], ja), J([T(1.014), T(1.02)], ja), J([T(1.004)], ja)], [[[1.014], [2]], [[1.014, 1.02], []], [[1.004], [3]]]); });
  await caso('Nuvem: muitos números contra uma versão atrasada: uma linha para cada, e nenhum texto fala em "este PC" (F-576)', () => {
    const v = (k, d, n = 12) => ({ turnoDe: '5|2026-12-15', exp: { dias: Object.assign({ '2026-12-14': { L: Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, { kg: k + i }])) } }, d ? { '2026-12-15': { L: { 2: { kg: 9 } } } } : {}) }, cp: [], banco: {}, contagem: {} }), J = n => { const A = v(101.5, 1, n), r = jtCadastros({ b: A, m: A, t: v(901.5, 0, n), confia: false, antes: () => false, aberto: [], hist: [], data: [] }), so = r.disputas.filter(d => d.so); return [r.v.exp.dias['2026-12-14'].L[12].kg, r.disputas.filter(d => !d.so && d.saiu - d.ficou === 800).length, so.length, so.some(d => /deste PC/.test(d.p)), so.some(d => /mais 10 lugares/.test(d.p))]; };
    return igual([J(12), J(160)], [[112.5, 12, 0, false, false], [112.5, 150, 1, false, true]]); });
  await caso('Nuvem: apagado num PC com o app antigo fica nos outros, e Conferir mostra (F-578, F-579)', () => {
    const c = (cam, lojas, kg) => ({ turnoDe: '5|2026-12-15', exp: { dias: { '2026-12-15': { L: kg ? { 1: { kg } } : {} } } }, cp: [], banco: {}, contagem: { '2026-12-15': { lojas: {}, fech: [], viagens: [[{ cam, lojas }]] } } }), s = (...P) => ({ criado: 5, turno: '2026-12-15', recs: [], peso: Object.fromEntries(P.map(l => [l + '|9001', { H: 300 + l }])) });
    const J = (m, t, viu) => jtCadastros({ b: m, m, t, confia: false, antes: () => false, viuVelho: viu, aberto: [], hist: [], data: [] }), T = (m, t, viu) => jtTurno({ b: m, m, t, confia: false, antes: () => false, viuVelho: viu, aberto: [], hist: [] }), n = r => r.disputas.map(d => d.so ? 'frase' : d.ficou + '/' + d.saiu + '/' + d.antigo);
    const A = c('ABC1D23', '4 e 9', 101.5), P = s(1, 2, 3), r = T(P, s(2, 3), P), M7 = s(1, 2, 3, 4, 5, 6, 7);
    return igual([n(J(A, c('', '', 101.5), A)), n(J(A, c('ABC1D23', '4 e 9'), A)), n(J(A, c('', ''), undefined)), n(J(A, c('', ''), c('', ''))), [r.v.peso['1|9001'].H].concat(n(r)), n(T(s(2), s(2), P)), n(T(M7, s(7), M7)), n(T(P, Object.assign(s(2), { criado: 6 }), P)).filter(x => /\/2$/.test(x))],
      [['ABC1D23/undefined/2'], ['101.5/undefined/2'], [], [], [301, '301/undefined/2'], [], ['frase'], []]); });
  await caso('Nuvem: o PC com o app antigo só "apagou" o que já tinha visto: retrato dele, ou com mais de 75 segundos (F-578)', () => {
    const g = NUV.retratos, h = s => new Date(1.8e12 + s * 1000).toISOString(), viu = (s, por) => nuvemViuVelho({ k: 'dia', ut: h(s), por }); NUV.retratos = {};
    try { nuvemRetrato('dia', h(0), 'r0', 'A'); nuvemRetrato('dia', h(50), 'r50', 'V'); nuvemRetrato('dia', h(60), 'r60', 'A'); const a = [viu(70, 'V'), viu(70, 'W'), viu(80, 'W'), viu(140, 'W'), viu(0, 'V')];
      for (let i = 1; i < 12; i++) nuvemRetrato('dia', h(60 + i), 'x' + i, 'A'); return igual(a.concat(NUV.retratos.dia.length, viu(90, 'W')), ['r50', undefined, 'r0', 'r60', undefined, 5, 'r0']); } finally { NUV.retratos = g; } });
  await caso('Nuvem: o que chega entra nos mesmos objetos, e a janela aberta continua valendo (F-584)', () => {
    const a = { dec: { A: { tara: { cx: 1 }, porLoja: {} } }, recs: [{ pre: '1', dest: '3', cod: '9', qPed: 5 }, { pre: '2', dest: '4', cod: '9', qPed: 6 }], fora: [{ id: 7, prod: 'X' }], sai: 1 };
    const d = a.dec.A, r2 = a.recs[1], f = a.fora[0], L = a.recs;
    const b = { novo: 2, dec: { B: { q: 1 }, A: { tara: { cx: 2 }, porLoja: {} } }, recs: [{ pre: '0', dest: '1', cod: '9', qPed: 1 }, { pre: '2', dest: '4', cod: '9', qPed: 60 }], fora: [{ id: 8, prod: 'Y' }, { id: 7, prod: 'X2' }] }, txt = JSON.stringify(b);
    const v = jtNoLugar(a, JSON.parse(txt), 'S'); d.porLoja['3'] = { cx: 9 };
    return igual([v === a, JSON.stringify(Object.assign({}, v, { dec: b.dec })) === txt, v.dec.A.porLoja['3'].cx, v.recs === L, v.recs[1] === r2, r2.qPed, v.fora[1] === f, f.prod, 'sai' in v], [true, true, 9, true, true, 60, true, 'X2', false]); });
  await caso('Nuvem: o mesmo objeto em dois lugares não muda junto quando chega da nuvem (F-584)', () => { const t = { cx: 1 }, a = { dec: { A: { tara: t } } }, m = { banco: { A: [t] } }; jtNoLugar(a, { dec: { A: { tara: { cx: 2 } } } }, 'S', jtDivididos([a, m])); return igual([a.dec.A.tara.cx, m.banco.A[0].cx], [2, 1]); });
  await caso('Nuvem: Conferir diz a loja do peso, que não está na chave: lá fica o número da pré (F-580)', () => { const g = S.recs; S.recs = [['1335241', '9001', '3'], ['1335242', '9001', '5'], ['1335243', '9002', '7'], ['PESO-AB1', '9001', '8']].map(([pre, cod, dest]) => ({ pre, cod, dest, qPed: 1 }));
    try { return igual(['1335241|9001', '1335241 + 1335242|9001', '1335243|9001', 'PESO-AB1|9001', '999|9001'].map(k => jtOnde('S/peso/' + k + '/H').replace(/, .*/, '')), ['Pesagem: loja 3', 'Pesagem: lojas 3 + 5', 'Pesagem: loja 7', 'Pesagem: loja 8', 'Pesagem: pré 999']); } finally { S.recs = g; } });
  await caso('Nuvem: linha em branco do app antigo não tira o caminhão da viagem (F-574)', () => {
    const v = (cam, lojas) => ({ turnoDe: '5|2026-12-15', exp: { dias: {} }, cp: [], banco: {}, contagem: { '2026-12-15': { lojas: {}, fech: [], viagens: [[{ cam, lojas }]] } } }), A = v('ABC1D23', '4 e 9');
    const J = (m, t, confia) => { const r = jtCadastros({ b: A, m, t, confia, antes: () => false, aberto: ['2026-12-15'], hist: [], data: [] }), x = r.v.contagem['2026-12-15'].viagens[0][0]; return [x.cam, x.lojas, r.disputas.filter(d => d.ficou === 'ABC1D23').length]; };
    return igual([J(A, v('', ''), false), J(A, v('', ''), true), J(v('', ''), A, false)], [['ABC1D23', '4 e 9', 0], ['', '', 0], ['', '', 0]]); });
  await caso('Nuvem: apagado que volta pelas mãos de outro PC novo também vai para Conferir, e o valor velho que ele trouxe não vence o corrigido (F-572)', () => {
    const T = o => ({ criado: 5, turno: '2026-12-15', recs: [], peso: o }), an = (p, v) => /L1\/H$/.test(p) ? v === 10 : v === 304.5, b = T({ L1: {}, L2: { H: 405.5 } }), r = jtTurno({ b, m: b, t: T({ L1: { H: 10 }, L2: { H: 304.5 }, L3: { H: 7 } }), confia: true, comVelho: true, veioVelho: true, antes: an }), n = jtTurno({ b, m: b, t: T({ L1: { H: 10 }, L2: { H: 304.5 } }), confia: true, antes: an });
    return igual([r.v.peso, r.disputas.map(d => [d.p, d.ficou, d.antigo]).sort(), n.v.peso, n.disputas], [{ L1: { H: 10 }, L2: { H: 405.5 }, L3: { H: 7 } }, [['S/peso/L1/H', 10, 3], ['S/peso/L2/H', 405.5, 2]], { L1: { H: 10 }, L2: { H: 304.5 } }, []]); });
  await caso('Nuvem: apagado que volta do app antigo: NF, responsável, justificativa, Rendimento e equipe também têm nome em Conferir; mais de 10 lugares viram uma linha por assunto (F-572)', () => {
    const nomes = ['S/nf/7/qs/9001', 'S/nf/7/n', 'S/resp', 'M/regJust/2026-12-14/x', 'M/exp/dias/2026-12-14/rend/x', 'M/exp/equipe/"ANA"', 'M/pendSep/x', 'M/relTxt/x', 'M/caminhao/max', 'M/taraPal/a', 'M/nunca/9001'].map(jtOnde);
    const T = n => ({ criado: 5, turno: '2026-12-15', recs: Array.from({ length: n }, (_, i) => ({ pre: '77', dest: String(i + 1), cod: '9001', qPed: 10 })), peso: {} }), a = {}; jtTirados(T(20), T(6), 'S', (p, v) => { a[p] = jtTxt(v); }); const q = jtTurno({ b: T(6), m: T(6), t: T(20), confia: false, antes: (p, v) => a[p] === jtTxt(v) });
    return igual([nomes.every(Boolean), nomes[0], q.v.recs.length, q.disputas.map(d => jtOnde(d.p))], [true, 'NF da loja 7, quantidade separada do produto 9001', 20, ['Pedido: 14 lugares que estavam apagados voltaram de um PC com o app desatualizado. Se era para apagar, apague de novo.']]); });
  await caso('Nuvem: linhas do pedido que voltam para o PC que saiu do app antigo: até 3, uma por uma; mais que isso, uma linha por assunto, sempre com aviso (F-567, F-568)', () => {
    const t = { criado: 9, turno: '2026-12-15', recs: Array.from({ length: 12 }, (_, i) => ({ pre: '77', dest: String(i + 1), cod: '9001', qPed: 10 })), peso: {} }, j = tira => { const m = cop(t); m.recs = m.recs.slice(0, 12 - tira); const r = jtTurno({ b: cop(t), m, t: cop(t), confia: true, primeira: true }); return [r.v.recs.length, r.disputas.map(d => jtOnde(d.p))]; };
    const muitos = j(5), um = j(1); return igual([muitos, um[0], um[1].length, /loja 12/.test(um[1][0])], [[12, ['Pedido: 5 linhas que um PC tinha tirado voltaram. Se saiu um PDF novo, importe de novo.']], 12, 1, true]); });

  await caso('Nuvem: o app antigo mandando por cima o valor que já foi corrigido não desfaz a correção; valor que nunca esteve ali entra (F-549)', () => {
    const A = { criado: 5, turno: '2026-12-15', recs: [], peso: { L1: { H: 104.5 }, L2: { H: 7 } }, colab: { 1: 'KLEBER' } }, B = cop(A); B.peso.L1.H = 140.5; B.colab[1] = 'CAMILO'; const antes = {}; jtDifs(A, B, 'S', (p, v) => { antes[p] = jtTxt(v); });
    const t = cop(A); t.peso.L2.H = 9; t.peso.L3 = { H: 212.3 }; const r = jtTurno({ b: cop(B), m: cop(B), t, confia: false, antes: (p, v) => antes[p] === jtTxt(v) });
    return igual([antes, r.v.peso, r.v.colab, r.disputas.map(d => [d.p, d.antigo])], [{ 'S/peso/L1/H': '104.5', 'S/colab/1': '"KLEBER"' }, { L1: { H: 140.5 }, L2: { H: 9 }, L3: { H: 212.3 } }, { 1: 'CAMILO' }, [['S/peso/L1/H', 2], ['S/peso/L2/H', 1], ['S/colab/1', 2]]]); });
  await caso('Nuvem: PC parado há dias que abre o turno de hoje (ou com o relógio adiantado) não desfaz as correções da equipe (F-535)', () => {
    const casa = mes(ate(15)), nuv = mes(ate(20)), mais = (M, d) => { M.exp.dias['2026-12-' + d] = { L: { 1: { sep: 'IRIS' } } }; return M; }; nuv.exp.dias['2026-12-15'].L[1].sep = 'CAMILO'; const le = r => [r.v.exp.dias['2026-12-15'].L[1].sep, Object.keys(r.v.exp.dias).length];
    const frente = cop(casa), atras = mes(ate(10)); frente.exp.dias['2026-12-05'].L[1].sep = 'CERTO';
    return igual([le(jtCadastros({ b: null, m: mais(cop(casa), '21'), t: nuv, confia: false })), le(jtCadastros({ b: null, m: mais(cop(casa), '24'), t: nuv, confia: false })), le(jtCadastros({ b: null, m: mais(mes(ate(20)), '21'), t: nuv, confia: false, aberto: ['2026-12-21'] })), jtCadastros({ b: null, m: frente, t: atras, confia: false }).v.exp.dias['2026-12-05'].L[1].sep], [['CAMILO', 21], ['CAMILO', 21], ['CAMILO', 21], 'CERTO']); });
  await caso('Fechar a janela antes de gravar: o que mudou volta ao abrir, só no mesmo turno e onde ninguém mexeu depois; no PC fica embaralhado (F-544)', async () => {
    const S0 = S, M0 = M, G0 = SAIDA.gravado, B0 = SAIDA.bloco, le = idbLer, on = SEG.on, abre = segAbrir, sj = salvarJa, blo = saidaBloco, ar = ARMAZ, av = aviso, bloco = crypto.getRandomValues(new Uint8Array(4096)), base = { S: { criado: 7, recs: [], peso: { a: { H: 5 } } }, M: { exp: { dias: { d: { L: { 10: { kg: 1 }, 11: { kg: 3 } } } } }, cp: [1, 2] } };
    const volta = async (s, m) => { S = cop(s); M = cop(m); const t = localStorage.getItem(KEY_SAIDA); await saidaVoltar(); localStorage.setItem(KEY_SAIDA, t); return cop([S, M]); };
    try { ARMAZ = 'idb'; aviso = () => {}; salvarJa = () => {}; saidaBloco = async () => {}; SEG.on = true; SAIDA.bloco = bloco; SAIDA.gravado = { S: JSON.stringify(base.S), M: JSON.stringify(base.M) }; idbLer = async () => ({ saida: b64e(bloco) }); segAbrir = async x => x;
      S = cop(base.S); M = cop(base.M); S.peso.b = { H: 104.5 }; delete S.peso.a; M.exp.dias.d.L[10].kg = 250.5; M.exp.dias.d.L[11].kg = 9; saidaGuardar(); const cru = localStorage.getItem(KEY_SAIDA) || '';
      const x = await volta(base.S, base.M), mexeu = cop(base.M); mexeu.exp.dias.d.L[11].kg = 4; const y = await volta(base.S, mexeu), z = await volta(Object.assign(cop(base.S), { criado: 8 }), base.M); saidaTira(); M.nota = 'x'.repeat(5000); S.criado = 7; saidaGuardar(); const grande = localStorage.getItem(KEY_SAIDA);
      return igual([!cru || /criado|250\.5|"kg"/.test(cru), x[0].peso, x[1].exp.dias.d.L[10].kg, x[1].exp.dias.d.L[11].kg, y[1].exp.dias.d.L[10].kg, y[1].exp.dias.d.L[11].kg, z[1].exp.dias.d.L[10].kg, grande], [false, { b: { H: 104.5 } }, 250.5, 9, 250.5, 4, 1, null]);
    } finally { S = S0; M = M0; SAIDA.gravado = G0; SAIDA.bloco = B0; idbLer = le; SEG.on = on; segAbrir = abre; salvarJa = sj; saidaBloco = blo; ARMAZ = ar; aviso = av; saidaTira(); } });
  await caso('Rascunho de saída: cada um usa um pedaço novo do bloco, todos voltam a abrir, e o bloco não é trocado com um rascunho guardado (S-024)', async () => {
    const S0 = S, M0 = M, X0 = Object.assign({}, SAIDA), on = SEG.on, ar = ARMAZ, bloco = crypto.getRandomValues(new Uint8Array(4096)), antes = localStorage.getItem(KEY_SAIDA);
    const le = g => JSON.parse(new TextDecoder().decode(saidaMistura(b64d(g.x), bloco.subarray(g.de)))).L.map(x => JSON.stringify(x.d)).join(), pega = () => JSON.parse(localStorage.getItem(KEY_SAIDA));
    try { ARMAZ = 'idb'; SEG.on = true; S = { criado: 7, recs: [], peso: {} }; M = {}; Object.assign(SAIDA, { bloco, usou: 0, ult: '', vez: 1, guardou: 0, gravado: { S: JSON.stringify(S), M: '{}' } });
      S.peso.a = { H: 104.5 }; saidaGuardar(); const um = pega(); saidaGuardar(); const igualAoUm = SAIDA.usou === b64d(um.x).length; S.peso.a.H = 99.9; saidaGuardar(); const dois = pega(); await saidaBloco();
      return igual([um.de, igualAoUm, dois.de === b64d(um.x).length, /104/.test(le(um)), /99.9/.test(le(dois)), SAIDA.bloco === bloco], [0, true, true, true, true, true]);
    } finally { S = S0; M = M0; SEG.on = on; ARMAZ = ar; Object.assign(SAIDA, X0); if (antes === null) localStorage.removeItem(KEY_SAIDA); else localStorage.setItem(KEY_SAIDA, antes); } });
  await caso('Nuvem: tara corrigida pela equipe não volta em dobro por um PC parado; a segunda tara do fornecedor continua (F-540)', () => {
    const l = (forn, cx, data) => ({ prod: 'P', forn, cx, pcs: '', te: '', data: data || '15/12/2026' }), V = L => Object.assign(mes([1]), { banco: { 9001: L } }), r = jtCadastros({ b: null, m: V([l('FRIGO A', 1.2, '15/12/2026'), l('FRIGO B', 2, '10/12/2026'), l('FRIGO A', 1.3, '12/12/2026')]), t: V([l('Frigo A', 1.5, '18/12/2026'), l('FRIGO C', 3, '18/12/2026')]), confia: false });
    const B = V([l('FRIGO A', 1.5)]), velho = jtCadastros({ b: cop(B), m: cop(B), t: V([l('FRIGO A', 1.2)]), confia: false, prefere: 'aqui' }).v.banco['9001'].map(x => x.cx), nova = jtCadastros({ b: cop(B), m: cop(B), t: V([l('FRIGO A', 1.5), l('FRIGO A', 1.8)]), confia: false, prefere: 'aqui' }).v.banco['9001'].map(x => x.cx);
    return igual([velho, nova, r.v.banco['9001'].map(x => x.cx).sort(), r.disputas.map(d => [jtOnde(d.p), d.ficou, d.saiu])], [[1.5], [1.5, 1.8], [1.3, 1.5, 2, 3], [['Tara do produto 9001, FRIGO A', 'caixa 1,5', 'caixa 1,2']]]); });
  await caso('Dois PCs: quem foi tirado da equipe não volta por um PC atrasado; as chaves de uma pessoa andam juntas', () => {
    const u = (id, nome, senha, papel) => ({ id, nome, papel: papel || 'comum', criado: '2026-12-01', salt: 's' + senha, dek: 'd' + senha }), A = u('a', 'CHEFE', 1, 'admin'), log = [{ em: '2026-12-20', tipo: 'tirou o usuário JONAS', quem: 'CHEFE' }];
    const r = jtPessoas({ b: null, m: { id: 'x', usuarios: [A], log }, t: { id: 'x', usuarios: [A, u('j', 'JONAS', 2)], log: [] }, confia: false }).v, b = { id: 'x', usuarios: [A, u('j', 'JONAS', 2)], log: [] }, m = cop(b), t = cop(b); m.usuarios[1].salt = 's3'; m.usuarios[1].dek = 'd3'; t.usuarios[1].cargo = 'conferente';
    const j = jtPessoas({ b, m, t, confia: true }).v.usuarios[1]; return igual([r.usuarios.map(x => x.nome), j.salt + j.dek, j.cargo], [['CHEFE'], 's3d3', 'conferente']); });
  await caso('Dois PCs: 300 sorteios de lançar, mudar e apagar; nada some e a ordem de quem junta não muda o resultado', () => {
    let x = 7, erro = ''; const r = n => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % n; };
    for (let k = 0; k < 300 && !erro; k++) { const b = mes(ate(3 + r(4))), A = cop(b), B = cop(b), feito = [];
      [A, B].forEach((o, q) => { for (let i = 0; i < 1 + r(5); i++) { const d = '2026-12-' + String(1 + r(8)).padStart(2, '0'), l = 1 + r(3), c = ['sep', 'conf', 'kg'][r(3)], v = q + '-' + k + '-' + i; o.exp.dias[d] = o.exp.dias[d] || { L: {} }; const L = o.exp.dias[d].L; L[l] = L[l] || {}; if (r(5)) L[l][c] = v; else delete L[l][c]; feito.push([q, d, l, c]); } });
      const ab = jtCadastros({ b, m: A, t: B, confia: true }), ba = jtCadastros({ b, m: B, t: A, confia: true }), le = (o, f) => ((o.exp.dias[f[1]] || { L: {} }).L[f[2]] || {})[f[3]];
      feito.forEach(f => { const va = le(A, f), vb = le(B, f), vb0 = le(b, f), v = le(ab.v, f), eu = f[0] ? vb : va, ele = f[0] ? va : vb; if (eu === vb0) return; if (ele === vb0 ? v !== eu && eu !== undefined : v !== va && v !== vb) erro = k + ' ' + f.join(' ') + ': ' + eu + ' virou ' + v; else if (va !== undefined && vb !== undefined && va !== vb && va !== vb0 && vb !== vb0 && !ab.disputas.some(d => d.saiu === va)) erro = k + ' ' + f.join(' ') + ': ' + va + ' saiu sem ir para Conferir'; });
      if (!erro && !ab.disputas.length && !jtIgual(ab.v.exp, ba.v.exp)) erro = k + ': cada PC ficou com um resultado'; }
    return { ok: !erro, det: erro || '300 sorteios' }; });

  await caso('Juntar: lote que mudou de chave num PC (mais uma transferência) é o mesmo lote, e o peso não dobra (F-586, F-589)', () => {
    const A = 'A|7', B = 'B|7', K = 'A + B|7', c = { o: 'c', kg: 20 }, m2 = { o: 'm', kg: 25 }, T = peso => ({ criado: 5, turno: '2026-12-14', peso }), base = { H: 500, I: 10, pal: [c], M: 20 }, novo = Object.assign({ parcial: 1 }, base);
    const j = (b, m, t) => { const r = jtTurno({ b: b && T(b), m: T(m), t: T(t), confia: !!b }); return [Object.keys(r.v.peso).sort().map(k => k + ' ' + r.v.peso[k].H + ' ' + s_(r.v.peso[k].M)).join(' ; '), r.disputas.length]; }, mais = Object.assign({}, base, { pal: [c, m2], M: 45 }), P = x => Object.assign({}, x, { parcial: 1 });
    return igual([j({ [A]: base }, { [A]: mais }, { [K]: novo }), j({ [A]: base }, { [K]: novo }, { [A]: mais }),   // um mexeu na chave antiga, o outro já está na nova
      j({ [A]: base }, { [K]: P(mais) }, { [K]: novo }), j({ [A]: base }, { [K]: novo }, { [A]: base }), j({ [A]: base }, { [A]: Object.assign({}, base, { H: 512.5 }) }, { [K]: Object.assign({}, novo, { H: 530 }) }),   // os dois na nova; só a chave mudou; os dois trocaram o bruto
      j({ [A]: base, [B]: { H: 300, I: 6 } }, { [A]: base, [B]: { H: 310, I: 6 } }, { [K]: { H: 800, I: 16, pal: [c], M: 20 } }), j({ [K]: novo }, { [K]: mais }, { [A]: base }),   // duas pesadas viram uma; a 2ª transferência foi tirada
      j(null, { [A]: { H: 500 } }, { [K]: { H: 700 } }), j({}, { [A]: { H: 500 } }, { 'C|7': { H: 90 }, 'A|8': { H: 80 } })],   // sem versão em comum; lotes de outra loja ou de outro produto não se misturam
      [[K + ' 500 45', 0], [K + ' 500 45', 0], [K + ' 500 45', 0], [K + ' 500 20', 0], [K + ' 530 20', 1], [K + ' 810 20', 0], [A + ' 500 45', 0], [K + ' 700 ', 1], ['A|7 500  ; A|8 80  ; C|7 90 ', 0]]); });
  await caso('Juntar: lote apagado num PC enquanto outro importa mais uma transferência dele continua apagado (F-593)', () => {
    const A = 'A|7', K = 'A + B|7', T = peso => ({ criado: 5, turno: '2026-12-14', peso }), base = { [A]: { H: 91.5 } }, novo = { [K]: { H: 91.5, I: 3, parcial: 1 } };
    const j = (b, m, t, c) => JSON.stringify(jtTurno({ b: T(b), m: T(m), t: T(t), confia: c !== false }).v.peso);
    return igual([j(base, {}, novo), j(base, novo, {}), j(base, {}, base), j(base, {}, { [K]: { H: 95, parcial: 1 } }), j(base, novo, {}, false)],   // quem apagou e quem importou, nos dois sentidos; a mesma chave; quem trocou o peso ganha de quem apagou; do app antigo, o que falta fica
      ['{}', '{}', '{}', '{"A + B|7":{"H":95,"parcial":1}}', '{"A + B|7":{"H":91.5,"I":3,"parcial":1}}']); });
  await caso('Ao vivo: a lista de mudanças leva sempre à mesma versão (1.500 sorteios) e recusa o que não encaixa', () => {
    let x = 11, ruim = 0; const r = n => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor(x / 65536) % n; };
    const gera = f => { const t = r(f > 2 ? 3 : 6); return t < 2 ? r(50) : t === 2 ? 's' + r(9) : t === 3 ? Array.from({ length: r(5) }, () => gera(f + 1)) : Object.fromEntries(Array.from({ length: r(5) }, () => ['k' + r(7), gera(f + 1)])); };
    const muda = v => { if (Array.isArray(v)) { const a = v.slice(), i = r(a.length + 1), q = r(3); if (q === 0) a.splice(i, 0, gera(2)); else if (q === 1) a.splice(i, 1); else if (a.length) a[i % a.length] = muda(a[i % a.length]); return a; } if (v && typeof v === 'object') { const o = Object.assign({}, v), k = 'k' + r(7); if (r(3)) o[k] = o[k] === undefined ? gera(2) : muda(o[k]); else delete o[k]; return o; } return r(50); };
    for (let i = 0; i < 1500; i++) { const a = { x: gera(0), y: gera(0) }; let b = cop(a); for (let j = 0; j <= r(4); j++) b = cop(muda(b)); if (jtTxt(jtPor(cop(a), cop(jtDif(a, b)))) !== jtTxt(b)) ruim++; }
    const recusa = p => { try { jtPor({ a: [1] }, JSON.parse(p)); return false; } catch (e) { return true; } };
    return igual([ruim, recusa('[[["z"]]]'), recusa('[[["a"],3,1,[]]]'), recusa('[[["__proto__","q"],1]]'), ({}).q === undefined], [0, true, true, true, true]); });
  await caso('Ao vivo: dado estragado que chega da nuvem é recusado, o certo passa', () => {
    const cad = { banco: { 1: [{ cx: 1 }] }, hm: [], exp: { dias: {} } }, dia = { recs: [{ cod: '1' }], peso: {} }, U = [{ id: 'a', papel: 'admin', dek: 'd' }];
    return igual([[null, [], 'x', { banco: 5 }, { banco: { 1: {} } }, { banco: {}, exp: [] }].map(v => jtFormato('cad', v, cad)), jtFormato('cad', cop(cad), cad), jtFormato('cad', { banco: {} }, cad), jtFormato('dia', dia, dia), jtFormato('dia', { recs: null }, dia) || jtFormato('dia', { recs: [null] }, dia), jtFormato('seg', { id: 1, usuarios: U }, { id: 1 }), jtFormato('seg', { id: 1, usuarios: [{ id: 'a', dek: 'd' }] }, { id: 1 }) || jtFormato('seg', { id: 2, usuarios: U }, { id: 1 }), jtFormato('turnos-2026-12', [{ id: 1 }]), jtFormato('turnos-2026-12', {})],
      [[false, false, false, false, false, false], true, true, true, false, true, false, true, false]); });

  await caso('Turno só com anotações (antes de o pedido chegar) também é guardado antes de ser trocado', async () => {
    const antes = S; try { S = diaNovo(); const vazio = turnoTemDados(S), nada = await guardarTurno('teste vazio'); S.turno = '2026-12-08'; S.colab = { 1: '' }; const branco = turnoTemDados(S); S.colab = { 1: 'KLEBER' }; await guardarTurno('teste anotação');
      const x = (await turnosLer()).find(t => t.motivo === 'teste anotação'); return igual([vazio, nada, branco, x && x.turno, x && x.S.colab, x && x.linhas], [false, false, false, '2026-12-08', { 1: 'KLEBER' }, 0]); } finally { S = antes; } });

  /* ---------- Relatório e armazenamento ---------- */
  await caso('Relatório: o PDF colorido do dia é gerado', () => { const per = { id: '2026-11-02', nome: 'Segunda-feira, 02/11/2026', datas: ['2026-11-02'] }; const doc = relatorioPdf('dia', per, null); return { ok: !!doc && doc.getNumberOfPages() >= 1, det: doc ? doc.getNumberOfPages() + ' página(s)' : 'sem PDF' }; });
  await caso('Trava de versão: só trava quando a do site é mais nova', () => { const C = [['0.29.47', '0.29.46', true], ['0.29.46', '0.29.45.2', true], ['0.30', '0.29.99', true], ['0.29.46', '0.29.46', false], ['0.29.45.2', '0.29.46', false], ['', '0.29.46', false], ['0.29.47', '', false], ['x', '0.29.46', false]].filter(x => versMaior(x[0], x[1]) !== x[2]); return { ok: !C.length && !VERS.on, det: C.length ? 'errou: ' + JSON.stringify(C) : 'desligada nos testes' }; });
  await caso('Trava de versão: o rodapé, o modo sem internet e a lista de arquivos dizem a mesma versão', async () => { const [h, s] = await Promise.all(['../index.html', '../sw.js'].map(async u => (await fetch(u, { cache: 'no-store' })).text())), v = versDoTexto(h), w = (s.match(/VERSAO = 'noxp2-([\d.]+)'/) || [])[1], falta = [...h.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(a => s.indexOf("'" + a + "'") < 0); return { ok: !!v && v === w && !falta.length, det: 'rodapé ' + v + ' · sem internet ' + w + (falta.length ? ' · fora da lista: ' + falta.join(', ') : '') }; });
  await caso('Trava de versão: cada arquivo bate com a marca do sw.js (senão rode: node teste/carimbo.cjs)', async () => { const s = await (await fetch('../sw.js', { cache: 'no-store' })).text(), L = [...s.matchAll(/'([^']+)': '([0-9a-f]{64})'/g)], lista = s.match(/const ARQUIVOS = \[([^\]]*)\]/)[1].match(/'[^']+'/g).length - 2, ruim = (await Promise.all(L.map(async m => { const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await (await fetch('../' + m[1], { cache: 'no-store' })).arrayBuffer())), b => b.toString(16).padStart(2, '0')).join(''); return h === m[2] ? '' : m[1]; }))).filter(Boolean); return { ok: L.length === lista && !ruim.length, det: ruim.length ? 'não bate: ' + ruim.join(', ') : L.length + ' de ' + lista + ' arquivos com marca certa' }; });
  await caso('Segurança: os testes usam bancos separados e não fazem backup', () => ({ ok: DB_DADOS === 'noxp2-dados-testes' && BK_DB === 'noxp2-backup-testes' && !bkEstado.pasta, det: DB_DADOS + ' · ' + BK_DB }));
  await caso('Armazenamento: grava e lê de volta no banco do navegador (IndexedDB)', async () => { S.resp = 'Teste ' + Date.now(); salvarJa(); await _gravando; const r = await idbLer(['dia']); return { ok: ARMAZ === 'idb' && r.dia && r.dia.resp === S.resp, det: 'armazenamento: ' + ARMAZ }; });

  const ok = R.filter(Boolean).length;
  res.className = ok === R.length ? 'ok' : 'bad';
  res.textContent = ok === R.length ? 'Tudo certo: ' + ok + ' de ' + R.length + ' testes passaram.' : (R.length - ok) + ' teste(s) falharam — ' + ok + ' de ' + R.length + ' passaram.';
  // limpa os dados de teste
  try { if (_db) { _db.close(); _db = null; } } catch (e) {}
  try { [DB_DADOS, BK_DB].forEach(n => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => {}; }); } catch (e) {}
  window.NOX_TESTES = { ok, total: R.length };
})();
