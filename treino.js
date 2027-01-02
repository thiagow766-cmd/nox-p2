/* NOX P2 — treinamento guiado (pedido do dono, 07/12/2026; linguagem profissional, sem cara de jogo).
   - Login novo: janela de boas-vindas com as etapas = as telas que a pessoa pode usar (pelo cargo e permissões).
   - Na primeira vez que abre cada tela, o app escurece tudo e destaca uma parte de cada vez, com a explicação
     (Próximo / Voltar / Pular; Enter e setas também). Só explica o que a pessoa pode fazer: quem "só vê" não aprende a mexer.
   - Tela concluída conta no progresso; o botão "?" no alto repete a explicação da tela aberta a qualquer hora.
   - O progresso fica guardado na pessoa (com login) ou neste PC (sem login). */
'use strict';
// passos de cada tela: [onde destacar (o primeiro que estiver na tela), texto, 'mexe' = só para quem pode mexer]
const TREINO = {
  painel: [
    ['#v-painel .kpis', 'Os números do turno: pré-transferências, lojas, produtos, caixas a descer, pallets e alertas. Em vermelho é o que precisa de atenção.'],
    ['#v-painel .steps', 'Os passos do dia, em ordem. Verde = feito; o destacado é o próximo. Clique num passo para ir direto para a tela dele.'],
    ['#v-painel .grid2', 'Resumo por grupo e os alertas do turno (produto sem cadastro, peso fora da média…). Resolva os alertas antes de imprimir as folhas.'],
    ['#amPainel', '<b>Amarração por fornecedor</b>: os produtos + fornecedor que ainda não têm caixas por camada e camadas. Vá preenchendo aqui conforme conferir no físico; vale para os próximos turnos.', 'mexe', 'n'],
    ['#menuTog', 'O botão ☰ muda o menu: <b>aberto</b>, <b>só ícones</b> (abre ao passar o mouse) ou <b>escondido</b> (aparece ao encostar o mouse na borda esquerda). Fica do jeito que você deixar.', '', 'n'],
    ['#qkBt', '<b>Busca rápida</b> (Ctrl+K): digite o nome ou código de um produto, o número de uma loja, o nome de uma pessoa ou de uma tela e vá direto para ela.', '', 'n3'],
    ['#cpTog', '<b>Copiar cód.</b>: ligado, basta clicar num código (coluna Cód. ou GTIN de qualquer tabela) para copiar. Clique aqui para ligar ou desligar.', '', 'n']
  ],
  triagem: [
    ['#turno', 'A data do turno. A entrega (dia seguinte) e o responsável ficam do lado.', 'mexe'],
    ['label[for=arq]', 'Comece por aqui: importe os PDFs do Bluesoft (ou de atacado). O app lê lojas, produtos e quantidades sozinho.', 'mexe'],
    ['#tabs', 'Filtros da lista: todos, por tipo, os que estão com pendência… O número mostra quantos tem em cada um.'],
    ['#busca', 'Procure um produto pelo nome, código ou código de barras.'],
    ['#tabs [data-act="cpCods"]', '<b>Copiar códigos</b>: copia os códigos dos produtos desta aba, um por linha, para colar em outro sistema. Clicar no código de um produto copia só ele.', '', 'n'],
    ['#v-triagem .lista,#v-triagem .tw,#v-triagem table,#list', 'Cada produto do pedido. Classifique como Unitário, Peso ou Não separar e confira a amarração (caixas por camada × camadas).', 'mexe'],
    ['#list', 'Produto de peso: o <b>kg médio da caixa</b> e a amarração vêm do <b>fornecedor do dia</b> (cada fornecedor tem a sua caixa). Se a caixa de hoje for diferente, digite o valor: o digitado vale mais.', 'mexe', 'n'],
    ['#list', '<b>Dois fornecedores no mesmo produto</b> (Peso, Unitário e peso fixo): abra o produto e aperte <b>+ 2º fornecedor</b>. Digite o nome, a caixa e a amarração dele e quantas caixas desceram: essas caixas enchem lojas inteiras, na ordem, e o resto fica com o 1º fornecedor. Em “Dividir por loja” dá para trocar. No Empilhador e nos Pallets 3D cada fornecedor aparece na sua linha.', 'mexe', 'n4'],
    ['#novodia', 'Antes de limpar, o <b>Novo dia</b> mostra o <b>checklist do fim do turno</b>: classificação, pesagem, memória de cálculo, quem separou, quem desceu e contagem de paletes. O que faltar tem o link para abrir a tela.', 'mexe', 'n3'],
    ['#novodia', 'No começo do próximo turno: “Novo dia”. O turno de hoje fica guardado inteiro no Histórico de dias e as <b>médias de caixa</b> de cada fornecedor atualizam sozinhas com a pesagem do dia (se alguma mudou mais de 10%, o app pergunta).', 'mexe', 'n']
  ],
  atacado: [
    ['#v-atacado .tw,#v-atacado table,#v-atacado .card', 'Os pedidos por caixa com as lojas já definidas. Confira as caixas de cada loja, corrija o que vier errado e escolha o que separar.']
  ],
  empilhador: [
    ['#empCp', '<b>Copiar códigos</b>: copia os códigos de todos os produtos do empilhador, um por linha.', '', 'n'],
    ['#v-empilhador .tw,#v-empilhador table', 'Para o empilhador: quantas caixas descer de cada produto e como montar os pallets (cheios e o que sobra).'],
    ['.dmAdd', 'Em “Quem desceu”, anote quem desceu os pallets do produto. Se outra pessoa precisou descer mais pallets para completar a demanda (ressuprimento), use o <b>+</b>: “NOME desceu mais N pallets”. Esses pallets contam para ela e saem da conta de quem começou.', 'mexe'],
    ['#v-empilhador [data-desc]', 'Com o nome em <b>Quem desceu</b>, o produto já conta como feito. Se o pedido aumentar depois, aparece quanto falta e o botão <b>Já desceu</b>.', 'mexe', 'n4']
  ],
  separacao: [
    ['#sepLoja', 'Escolha a loja para ver os itens dela.'],
    ['#v-separacao .tw,#v-separacao table', 'Anote quem separou cada loja. Se um item não foi separado, toque em “Não separou” e aperte o número do motivo: ele sai da loja em todas as telas e dá para voltar. Só o motivo “O colaborador não pegou” tira ponto.', 'mexe'],
    ['#v-separacao .tw,#v-separacao table', 'Aqui você confere quem separou cada loja e o que ficou sem separar.', 'ver'],
    ['#lojaAdd', '<b>+ Adicionar loja</b>: loja que não veio no pedido do dia, mas tem frigorífico, transferência ou algo para puxar. Ela aparece aqui e sai na folha de separação.', 'mexe', 'n'],
    ['#pesoAdd', '<b>+ Item de peso</b>: produto de peso que não veio no pedido. Entra no turno como uma linha de pedido (Triagem, Pesagem, Memória e folhas acompanham).', 'mexe', 'n'],
    ['#v-separacao .pendS', '<b>Pendentes da semana</b>: itens não separados em turnos anteriores que ainda precisam sair. Começa fechado; abra para ver, agrupado por dia, produto e motivo.', '', 'n']
  ],
  peso: [
    ['#pesoLoja', 'Escolha a loja (ou todas).'],
    ['#v-peso .tw,#v-peso table', 'Digite o peso bruto, as caixas e a tara do palete. O líquido sai sozinho. Produto que vem na caixa branca, com tudo já descontado: botão Caixa branca, e só o peso líquido é digitado. Enter e as setas ↑ ↓ ← → andam entre os campos, igual planilha.', 'mexe'],
    ['#v-peso .tw,#v-peso table', 'Dica: nos campos de kg dá para fazer conta, por exemplo 512,4+498 — o app soma para você.', 'mexe'],
    ['#v-peso [data-pext]', '<b>+ fornecedor</b>: quando o mesmo lote tem caixas de outro fornecedor, lance as caixas e a tara dele aqui. O líquido desconta as duas taras.', 'mexe', 'n'],
    ['#v-peso .tw,#v-peso table', 'O alerta de 10% (peso fora da média) compara com a caixa cheia <b>do fornecedor da loja</b>.', '', 'n']
  ],
  memoria: [
    ['#v-memoria .card,#v-memoria .tw', 'A memória de cálculo de cada loja (pedido, peso líquido por lote e legenda) e o resumo para emitir a nota.']
  ],
  pallets: [
    ['#plist', 'Escolha o produto para ver a montagem do pallet.'],
    ['#stage', 'O pallet em 3D. Arraste para girar e use a rodinha do mouse para aproximar.']
  ],
  folhas: [
    ['#fTipo', 'Escolha a folha: separação, balança, tara, empilhador, resumo do dia, pesagem…'],
    ['#fOri', 'Deitada ou em pé.'],
    ['#v-folhas .bar', 'Veja a prévia e baixe o PDF para imprimir.']
  ],
  expedicao: [
    ['#v-expedicao .tabs', 'As abas da expedição.'],
    ['#expDs', 'Escolha o dia.'],
    ['#v-expedicao .tw,#v-expedicao table', 'O lançamento do dia por loja: quem separou, caixas, peso e pallets. Boa parte vem sozinha do turno; confira e complete.', 'mexe'],
    ['#v-expedicao .tw,#v-expedicao table', 'O que foi expedido no dia, loja por loja.', 'ver']
  ],
  exppainel: [
    ['#v-exppainel .kpis,#v-exppainel .card', 'Os números da expedição do mês: caixas, kg, pallets e a comparação com o mês anterior.'],
    ['#regCard', 'Registros do período: o que foi registrado em cada dia (contagem, quem desceu, frigorífico, conferência, divergências). Onde aparece <b>falta</b>, os pontos do dia ficam incompletos e o administrador escreve a justificativa.']
  ],
  cpedidos: [
    ['#v-cpedidos [data-cpa="cx"]', '<b>Caixas por loja</b>: quantas caixas cada loja costuma pedir em cada dia da semana (últimas 8 semanas). O Painel do dia também mostra a previsão do dia do turno.', '', 'n3'],
    ['#v-cpedidos .tabs', 'Escolha como ver: por loja, por produto, por turno.'],
    ['#v-cpedidos .tw,#v-cpedidos table', 'Pedido × enviado: o que a loja pediu e o que foi de verdade.']
  ],
  divergencias: [
    ['#v-divergencias .tabs', 'As abas: lista, lançamento e resumo.'],
    ['#v-divergencias .tw,#v-divergencias table,#v-divergencias .card', 'As reclamações das lojas por NF e produto. Lance a divergência com loja, NF e produto; o app calcula se passou da tolerância.', 'mexe'],
    ['#v-divergencias .tw,#v-divergencias table,#v-divergencias .card', 'As reclamações das lojas por NF e produto.', 'ver'],
    ['#dvNova', 'Na divergência dá para anexar até 4 <b>fotos</b> (etiqueta, caixa, balança). No celular abre a câmera. As fotos ficam só neste PC; na lista aparece 📷 com o número de fotos.', 'mexe', 'n3'],
    ['#dvSt', 'Situação <b>“Aceita — erro do fornecedor”</b>: a loja tinha razão, mas o erro veio do fornecedor. Ninguém do CD perde ponto.', '', 'n']
  ],
  relatorios: [
    ['#rlSel', 'Escolha o período: dia, semana ou mês.'],
    ['#v-relatorios .bar', 'Baixe o relatório em PDF para mandar à gerência.']
  ],
  contagem: [
    ['#ctDia', 'O dia da contagem.'],
    ['#v-contagem [data-g]', 'Digite quantos paletes saíram para cada loja. Enter e as setas andam entre os campos.', 'mexe'],
    ['#ctAddF', 'Frigorífico, transferência e peso: para cada colaborador, quantos pallets rebateu do frigorífico, quantos contou (frigorífico e pallet de transferência) e quantos pallets de peso puxou. Cada pallet vale ponto; o valor fica em Sistema de pontuação.', 'mexe'],
    ['#ctCracha', 'Crachá do palete: uma folha A4 por palete, com o número da loja bem grande, para colar no palete.', 'mexe'],
    ['#ctPdf', 'A folha da contagem em PDF, igual à de papel.'],
    ['#ctCam', '<b>Folha paletes por câmara</b>: loja, paletes, quem separou e uma coluna em branco para escrever à mão a câmara onde o palete ficou.', '', 'n']
  ],
  rendimento: [
    ['#rdTipo', 'Escolha a peça (traseiro, dianteiro, porco…).'],
    ['#v-rendimento [data-rd="loja"]', '<b>Loja (peça inteira)</b>: quando a peça toda vai para uma loja só, preencha aqui e todos os cortes ficam com ela (o mesmo para “Quem separou”).', 'mexe', 'n'],
    ['#v-rendimento .tw,#v-rendimento table', 'Digite os pesos dos cortes: o app calcula rendimento, custo e margem. “Lançar na Expedição” soma os cortes nos pesos do dia.', 'mexe']
  ],
  inventario: [
    ['#ivData', 'O dia do inventário.'],
    ['#v-inventario .tw,#v-inventario table', 'Uma linha por pallet: código, fornecedor, peso bruto, caixas e tara. As colunas cinza são automáticas.', 'mexe']
  ],
  cadastros: [
    ['#v-cadastros .tabs', 'Banco de tara, paletização e memória de produtos. A Triagem usa estes cadastros todo dia.'],
    ['#cadBusca', 'Procure o produto.'],
    ['#cadPend', '<b>Só pendentes</b>: mostra só os produtos + fornecedor sem amarração (caixas por camada e camadas) para ir completando.', '', 'n'],
    ['#v-cadastros .tw,#v-cadastros table', 'Corrija a tara da caixa, as peças e a amarração. Cada fornecedor tem a sua linha (a sua caixa). Vale para os próximos turnos.', 'mexe']
  ],
  medias: [
    ['#v-medias .tw,#v-medias table', 'As médias de caixa de cada produto <b>por fornecedor</b>: líquida (quantas caixas descer) e caixa cheia (alerta de 10% na pesagem).', '', 'n'],
    ['#mAtual', 'As médias atualizam sozinhas no <b>Novo dia</b>. Este botão atualiza na hora, com a pesagem de hoje (lote com caixas de outro fornecedor junto fica fora da conta).', 'mexe', 'n']
  ],
  colaboradores: [
    ['#colK', 'Escolha o período: dia, semana, mês ou ano.'],
    ['#v-colaboradores table', 'Cada pessoa com itens, conferências, pallets e pontos. Clique no nome para ver o dia a dia; o botão PDF gera o relatório.'],
    ['#v-colaboradores table', '<b>Diverg. por 1.000 itens</b>: divergências aceitas nos itens que a pessoa separou, a cada 1.000 itens separados (quem separa muito não fica em desvantagem). <b>Constância</b>: 100% = pontos parecidos todo dia.', '', 'n3']
  ],
  meuspontos: [
    ['#v-meuspontos .kpis', 'Os seus pontos no período, com os itens e os pallets que você separou. Aqui aparecem só os seus números.'],
    ['#mpK', 'Escolha o dia, a semana, o mês ou o ano.'],
    ['#mpTab', 'Um dia por linha. <b>De onde vem</b> mostra cada loja e cada desconto daquele dia.']
  ],
  pontuacao: [
    ['#v-pontuacao table', 'O valor de cada regra dos pontos. Mude o número e ele vale na hora para todos os quadros; cada mudança fica registrada.', 'mexe'],
    ['#v-pontuacao table', 'O valor de cada regra dos pontos e descontos.', 'ver'],
    ['#v-pontuacao table', 'Regras novas: <b>Meta da equipe</b> (todos do turno ganham quando ele fecha sem divergência aceita) e <b>Bônus de constância</b> no fim do mês. Valem a partir de 15/12/2026.', '', 'n3'],
    ['#v-pontuacao table', '<b>Pontuação por item</b>: cada item e cada pallet valem ponto, para quem separou, desceu e conferiu. Começa na data escolhida no alto da tela; os dias antes dela não mudam.', '', 'n4']
  ],
  historico: [
    ['#hsMes', 'Escolha o mês.'],
    ['#v-historico .tw,#v-historico table,#v-historico .card', 'Os turnos guardados e o resumo de cada dia.']
  ],
  seguranca: [
    ['#suMinha', 'Troque a sua senha quando quiser. Não conte a sua senha para ninguém.']
  ]
};
/* Novidades (14/12): passos marcados com 'n' são o que mudou desde o treinamento. Quem já concluiu a tela vê só eles,
   uma vez, ao abrir a tela (ou pelo botão ? → "O que mudou"). Subir TREINO_VER quando entrar novidade nova. */
const TREINO_VER = 4;
const trVerP = p => p[3] === 'n' ? 2 : p[3] === 'n3' ? 3 : p[3] === 'n4' ? 4 : 0;   // em que versão do treinamento o passo entrou
const TR = { on: false, v: null, passos: [], k: 0, modo: null };
const trVisto = (P, v) => Number((P._nv || {})[v]) || 1;
const trNovPend = (P, v) => (TREINO[v] || []).some(p => trVerP(p) > trVisto(P, v));
function trNovVisto(v) { const P = trProg(); P._nv = P._nv || {}; P._nv[v] = TREINO_VER; trSalvar(); }
function trProg() {
  if (typeof SEG !== 'undefined' && SEG.on && SEG.user) return (SEG.user.trein = SEG.user.trein || {});
  if (!M) return {}; return (M.trein = M.trein || {});
}
/** Telas que entram no treinamento de quem está usando. */
function trMissoes() { return AC_FUN.filter(f => f[0] !== 'pontos' && acNivel(f[0]) >= 1 && TREINO[f[0]]).map(f => f[0]); }
/* O progresso guarda o nível com que a pessoa concluiu cada tela (1 = consulta, 2 = consulta e lançamento).
   Se o administrador liberar mais (só vê → vê e mexe), a tela volta a ficar pendente só com os passos de lançar. */
const trFeita = (P, v) => (Number(P[v]) || 0) >= acNivel(v);
const trSoLanc = (P, v) => Number(P[v]) === 1 && acNivel(v) === 2;
function trNiveis() { const o = {}; trMissoes().forEach(v => { o[v] = acNivel(v); }); return o; }
const trNome = v => v === 'seguranca' ? 'Segurança e login' : (acFun(v) || [v, v])[1];
function trVisivel(sel) { if (!sel) return null; for (const el of document.querySelectorAll(sel)) { const r = el.getBoundingClientRect(); if (r.width > 4 && r.height > 4 && el.offsetParent !== null) return el; } return null; }
/** Monta os passos da tela conforme o que a pessoa pode fazer nela. */
function trPassos(v, soNovo) {
  const nov = soNovo === 'nov' || soNovo === 'novTodas', todas = soNovo === 'novTodas'; if (nov) soNovo = false;
  const niv = acNivel(v), f = acFun(v), P = [['#nav a[data-v="' + v + '"]', soNovo ? '<b>' + esc(trNome(v)) + '</b> — agora você também pode <b>lançar</b> nesta tela. Veja o que mudou.' : '<b>' + esc(trNome(v)) + '</b> — ' + esc(f ? f[4] : 'Aqui você troca a sua senha.') + ' Fica aqui no menu.']];
  (TREINO[v] || []).forEach(p => { if (p[2] === 'mexe' && niv < 2) return; if (p[2] === 'ver' && niv !== 1) return; if (soNovo && p[2] !== 'mexe') return; if (nov && !(todas ? trVerP(p) > 0 : trVerP(p) > trVisto(trProg(), v))) return; P.push(p); });
  if (nov) P[0] = [P[0][0], '<b>' + esc(trNome(v)) + '</b> — <b>o que mudou</b> nesta tela desde o seu treinamento.'];
  if (niv === 1 && f && f[3] === 2) P.push(['.acSoVer', 'Nesta tela o seu acesso é <b>somente consulta</b>: você pode olhar, filtrar e imprimir. Os campos ficam bloqueados. Para alterar algo, fale com o administrador.']);
  P.push(['#trAjuda', 'Para rever esta explicação a qualquer momento, use o botão <b>?</b>.']);
  return P.filter((p, k, a) => k === 0 || k === a.length - 1 || trVisivel(p[0]) || p[0] === '.acSoVer');
}
function trAbrir(v, soNovo) {
  if (soNovo === undefined) soNovo = trSoLanc(trProg(), v);   // subiu para "vê e mexe": só os passos de lançar
  const volta = TR.on ? TR.volta : document.activeElement;   // para onde o cursor volta quando o treino fechar (18/12)
  trFechar(true); TR.v = v; TR.modo = soNovo === 'nov' || soNovo === 'novTodas' ? 'nov' : null; TR.passos = trPassos(v, soNovo); TR.k = 0;
  if (TR.modo === 'nov' && TR.passos.length <= 2) { trNovVisto(v); if (soNovo === 'novTodas') aviso('Nenhuma novidade visível nesta tela agora.'); return; }   // nada novo visível nesta tela agora
  TR.on = true; TR.volta = volta && volta !== document.body && !(volta.closest && volta.closest('#trOv')) ? volta : null;
  const ov = document.createElement('div'); ov.id = 'trOv'; ov.innerHTML = '<div class="trHole" id="trHole"></div><div class="trBox" id="trBox" role="dialog" aria-live="polite"></div>'; document.body.appendChild(ov);
  ov.addEventListener('click', e => { const b = e.target.closest('[data-tr]'); if (!b) return; const a = b.dataset.tr; if (a === 'prox') trIr(1); else if (a === 'volta') trIr(-1); else if (a === 'pular') trPular(); });
  window.addEventListener('resize', trDesenhar);
  trDesenhar();
}
function trIr(d) { const k = TR.k + d; if (k < 0) return; if (k >= TR.passos.length) { trConcluir(); return; } TR.k = k; trDesenhar(); }
function trDesenhar() {
  if (!TR.on) return; const p = TR.passos[TR.k], el = trVisivel(p[0]), hole = $('trHole'), box = $('trBox'), M_ = trMissoes(), nM = M_.indexOf(TR.v), feitas = M_.filter(x => trFeita(trProg(), x)).length;
  box.innerHTML = '<div class="trTop"><span class="trMis">' + (nM >= 0 ? 'Etapa ' + (nM + 1) + ' de ' + M_.length + ' · ' : '') + esc(trNome(TR.v)) + '</span><span class="trXp">' + feitas + ' de ' + M_.length + ' concluídas</span></div>' +
    '<div class="trTxt">' + p[1] + '</div><div class="trDots">' + TR.passos.map((x, k) => '<i class="' + (k < TR.k ? 'ok' : k === TR.k ? 'on' : '') + '"></i>').join('') + '</div>' +
    '<div class="trBt"><button class="bt sm" data-tr="pular">Pular</button><span class="sp"></span>' + (TR.k ? '<button class="bt sm" data-tr="volta">Voltar</button>' : '') + '<button class="bt sm pri" data-tr="prox">' + (TR.k === TR.passos.length - 1 ? 'Concluir' : 'Próximo') + '</button></div>';
  if (el) { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  const r = el ? el.getBoundingClientRect() : null, pad = 6, W = innerWidth, H = innerHeight;
  if (r) { const rr = { x: Math.max(4, r.left - pad), y: Math.max(4, r.top - pad), w: Math.min(r.width + pad * 2, W - 8), h: Math.min(r.height + pad * 2, H - 8) };
    Object.assign(hole.style, { display: 'block', left: rr.x + 'px', top: rr.y + 'px', width: rr.w + 'px', height: rr.h + 'px' }); $('trOv').classList.remove('trSem');
    const bw = Math.min(380, W - 24), bh = box.offsetHeight || 170; let x = rr.x, y = rr.y + rr.h + 12;
    if (y + bh > H - 8) y = rr.y - bh - 12; if (y < 8) { y = Math.min(H - bh - 8, rr.y + 12); x = rr.x + rr.w + 12; if (x + bw > W - 8) x = Math.max(8, rr.x - bw - 12); }
    x = Math.max(8, Math.min(x, W - bw - 8)); Object.assign(box.style, { left: x + 'px', top: Math.max(8, y) + 'px', width: bw + 'px', transform: '' });
  } else { hole.style.display = 'none'; $('trOv').classList.add('trSem'); Object.assign(box.style, { left: '50%', top: '40%', width: Math.min(420, W - 24) + 'px', transform: 'translate(-50%,-50%)' }); }
  const b = box.querySelector('[data-tr="prox"]'); if (b) b.focus({ preventScroll: true });
}
function trFechar(semVolta) {
  TR.on = false; const o = $('trOv'); if (o) o.remove(); window.removeEventListener('resize', trDesenhar);
  const v = TR.volta; TR.volta = null; if (semVolta || !v) return; const a = document.activeElement; if (a && a !== document.body && a.isConnected) return;
  if (v.isConnected && v.getClientRects().length) v.focus();   // Esc, Pular ou Concluir: o cursor volta para onde estava (ex.: o botão ?)
}
function trSalvar() { if (typeof salvarJa === 'function' && S && M) salvarJa(); }
function trConcluir() {
  const v = TR.v, P = trProg();
  if (TR.modo === 'nov') { trFechar(); trNovVisto(v); aviso('Novidades vistas: ' + trNome(v) + '.'); return; }
  const novo = !trFeita(P, v); P[v] = Math.max(Number(P[v]) || 0, acNivel(v)); P._nv = P._nv || {}; P._nv[v] = TREINO_VER; trFechar(); trSalvar();
  const M_ = trMissoes(), feitas = M_.filter(x => trFeita(P, x)).length;
  if (novo && feitas === M_.length && M_.length) { trTrofeu(); return; }
  aviso((novo ? 'Treinamento concluído: ' : 'Revisto: ') + trNome(v) + ' (' + feitas + ' de ' + M_.length + ')' + (feitas < M_.length ? '. Abra outra tela do menu para continuar.' : '.'));
}
function trPular() { if (TR.modo === 'nov') { const v = TR.v; trFechar(); trNovVisto(v); aviso('Use o botão ? no alto para ver as novidades da tela de novo.'); return; } trFechar(); const P = trProg(); P._pulou = 1; trSalvar(); aviso('Treinamento pausado. Use o botão ? no alto para ver a explicação de uma tela quando quiser.'); }
function trTrofeu() {
  janela('Treinamento concluído', '<p>Você concluiu o treinamento das ' + trMissoes().length + ' telas liberadas para o seu cargo.</p><p class="hint">Para rever a explicação de qualquer tela, use o botão <b>?</b> no alto.</p>', [['Fechar', 'pri', null]]);
  if (typeof acJanelaLivre === 'function') acJanelaLivre();
}
/** Lista de etapas (boas-vindas e botão "Meu treinamento"). */
function trPainel(boasVindas) {
  const P = trProg(), M_ = trMissoes(), feitas = M_.filter(x => trFeita(P, x)).length, nome = typeof SEG !== 'undefined' && SEG.on && SEG.user ? SEG.user.nome : '';
  const cargo = typeof SEG !== 'undefined' && SEG.on && SEG.user ? (SEG.user.papel === 'admin' ? 'Administrador' : acNomeCargo(acUsuario(SEG.user).cargo)) : '';
  const prox = M_.find(x => !trFeita(P, x));
  janela(boasVindas ? 'Bem-vindo(a) ao NOX P2' + (nome ? ', ' + nome.split(' ')[0] : '') + '!' : 'Meu treinamento',
    (boasVindas ? '<p>Este treinamento apresenta as telas liberadas para o seu cargo. Em cada tela, o sistema destaca as partes principais, uma de cada vez, e explica como usá-las. Leva poucos minutos.</p>' : '') +
    (cargo ? '<p class="hint">Cargo: <b>' + esc(cargo) + '</b> · ' + M_.length + ' telas liberadas para você.</p>' : '') +
    '<div class="trBarra"><i style="width:' + (M_.length ? Math.round(feitas / M_.length * 100) : 0) + '%"></i></div><p class="hint">' + feitas + ' de ' + M_.length + ' telas concluídas</p>' +
    '<div class="trLista">' + M_.map((v, k) => { const niv = acNivel(v), ok = trFeita(P, v); return '<button class="trMi' + (ok ? ' ok' : '') + '" data-trm="' + v + '"><span class="trN">' + (ok ? '✓' : k + 1) + '</span><span><b>' + esc(trNome(v)) + '</b><br><small>' + (trSoLanc(P, v) ? 'novo: lançamento' : niv === 2 ? 'consulta e lançamento' : 'somente consulta') + '</small></span></button>'; }).join('') + '</div>',
    [[prox ? (feitas ? 'Continuar: ' + trNome(prox) : 'Começar o treinamento') : 'Fechar', 'pri', () => { if (prox) trComecar(prox); }], ['Mais tarde', '', () => { P._ok = 1; trSalvar(); }]]);
  if (typeof acJanelaLivre === 'function') acJanelaLivre();
  $('mbox').querySelectorAll('[data-trm]').forEach(b => b.addEventListener('click', () => { fecharJanela(); trComecar(b.dataset.trm); }));
}
function trComecar(v) {
  const P = trProg(); P._ok = 1; delete P._pulou; trSalvar();
  if (telaAtual === v) { setTimeout(() => trAbrir(v), 120); return; }
  TR.pendente = v; location.hash = '#' + v;
}
/** Chamado ao abrir uma tela: começa o treinamento dela sozinho na primeira vez (para quem entrou com login novo). */
function treinoAoAbrir(v) {
  if (TR.pendente === v) { TR.pendente = null; setTimeout(() => trAbrir(v), 250); return; }
  if (TR.on) { if (TR.v !== v) trFechar(); return; }
  if (!trAuto()) return; const P = trProg();
  if (P._ok && !P._pulou && !trFeita(P, v) && trMissoes().indexOf(v) >= 0) setTimeout(() => { if (telaAtual === v && !TR.on && $('modal').hidden) trAbrir(v); }, 450);
  else if (P._ok && trFeita(P, v) && trMissoes().indexOf(v) >= 0 && trNovPend(P, v)) setTimeout(() => { if (telaAtual === v && !TR.on && $('modal').hidden) trAbrir(v, 'nov'); }, 700);
}
/** Treinamento automático: só para quem entra com login e não é o administrador. */
const trAuto = () => typeof SEG !== 'undefined' && SEG.on && SEG.user && SEG.user.papel !== 'admin' && !SEG.travado;
/** Depois de entrar: login novo ganha as boas-vindas; quem já fez o treinamento é avisado do que foi liberado depois. */
function treinoChecar() {
  if (!trAuto() || TR.on) return; const P = trProg();
  if (!P._ok && !P._pulou) { P._vistas = trNiveis(); trSalvar(); if ($('modal').hidden) trPainel(true); return; }
  const vis = P._vistas, agora = trNiveis(); P._vistas = agora;
  const novas = vis ? Object.keys(agora).filter(v => (Number(vis[v]) || 0) < agora[v] && !trFeita(P, v)) : [];
  trSalvar();
  if (novas.length && $('modal').hidden) { trNovas(novas, vis); return; }   // aparece mesmo para quem pulou: é função nova
  treinoAoAbrir(telaAtual);
}
/** Aviso de novas funções liberadas pelo administrador. */
function trNovas(novas, vis) {
  janela('Novas funções liberadas', '<p>O administrador liberou para você:</p><ul>' + novas.map(v => '<li><b>' + esc(trNome(v)) + '</b> — ' + (acNivel(v) === 2 ? 'consulta e lançamento' : 'somente consulta') + ((Number(vis[v]) || 0) === 1 ? ' <span class="hint">(antes: somente consulta)</span>' : '') + '</li>').join('') + '</ul><p class="hint">O treinamento mostra, passo a passo, como usar ' + (novas.length > 1 ? 'cada uma' : 'esta função') + '.</p>',
    [['Ver treinamento', 'pri', () => { trComecar(novas[0]); }], ['Mais tarde', '', null]]);
  if (typeof acJanelaLivre === 'function') acJanelaLivre();
}
// teclado durante o treinamento: Enter/→ próximo, ← volta, Esc pausa
window.addEventListener('keydown', e => {
  if (!TR.on || document.body.classList.contains('segon')) return; const k = e.key;   // F-260: com a tela travada, as teclas são da trava
  if (k === 'Enter' || k === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); trIr(1); }
  else if (k === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); trIr(-1); }
  else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); trPular(); }
  else if (k === 'Tab') { e.preventDefault(); }
}, true);
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('#trAjuda'); if (!b) return;
  if (!TREINO[telaAtual] || acNivel(telaAtual) < 1) { trPainel(false); return; }
  janela('Ajuda — ' + trNome(telaAtual), '<p>Quer ver a explicação desta tela passo a passo?</p>', [['Explicar esta tela', 'pri', () => { setTimeout(() => trAbrir(telaAtual, false), 60); }]].concat((TREINO[telaAtual] || []).some(p => trVerP(p)) ? [['O que mudou', '', () => { setTimeout(() => trAbrir(telaAtual, 'novTodas'), 60); }]] : []).concat([ ['Meu treinamento', '', () => { setTimeout(() => trPainel(false), 60); return true; }], ['Fechar', '', null]]));
  if (typeof acJanelaLivre === 'function') acJanelaLivre();
});
