/* NOX P2 — tela da Triagem: classificar, taras, caixas, amarração, divisão por loja, "não separar". */
'use strict';
let aba = 'todos', busca = '', aberto = {}, passo = 100, marcados = {}, loteLj = '*';   // loteLj: a loja do ajuste em lote. Fica guardada: a barra é refeita a cada ajuste, e voltando para "todas" o segundo "+ passo" ia para todas as lojas (F-603)
const TABS = [['todos', 'Todos'], ['', 'A classificar'], ['unidade', 'Unitário'], ['peso', 'Peso'], ['nao_separar', 'Não separar'], ['pend', 'Com pendência'], ['alt', 'Alterados'], ['nunca', 'Nunca separar']];
function pend(i) { return i.tipo && i.tipo !== 'nao_separar' && (i.calc.falta.length || (i.calc.aviso && i.calc.aviso.dif < 0)); }
function campo(c, f, rot, v, o) {
  o = o || {}; const cl = ['in', o.cls || '', o.miss ? 'miss' : '', o.dig ? 'dig' : '', o.sug ? 'sug' : ''].join(' ');
  return '<label class="f" title="' + esc(o.tt || '') + '">' + rot + '<input class="' + cl + '"' + (o.lista ? ' list="' + o.lista + '"' : ' inputmode="decimal"') + ' data-c="' + esc(c) + '" data-f="' + f + '"' + (o.l !== undefined ? ' data-l="' + esc(o.l) + '"' : '') + ' value="' + esc(vaz(v) ? '' : String(v).replace(/^(-?\d+)\.(\d+)$/, '$1,$2')) + '" placeholder="' + esc(o.ph || '') + '"></label>';
}
function statusTri(i) {
  if (i.nunca) return '<span class="st">nunca separar</span>';
  if (i.tipo === 'nao_separar') return '<span class="st">não separar hoje</span>'; if (!i.tipo) return '<span class="st w">a classificar</span>';
  const c = i.calc; if (c.falta.length) return '<span class="st w">falta ' + esc(c.falta[0]) + (c.falta.length > 1 ? ' +' + (c.falta.length - 1) : '') + '</span>';
  if (c.aviso && c.aviso.dif < 0) return '<span class="st bad">faltam ' + cxTxt(-c.aviso.dif) + ' cx</span>'; return '<span class="st ok">pronto · ' + nf(c.cx) + ' cx</span>';
}
/** Quadro do produto: lojas em que a quantidade registrada é diferente da pedida no sistema. */
function alteracoesHtml(i, AL, u) {
  const ec = esc(i.cod), bt = (a, op, rot, on, extra) => '<button class="ac' + (on ? ' on' : '') + '" data-act="alt" data-op="' + op + '" data-c="' + ec + '" data-l="' + esc(a.l) + '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + rot + ' a alteração da loja ' + esc(a.l) + '"' + (extra || '') + '>' + rot + '</button>';
  return '<div class="altq"><div class="tw"><table class="lt"><thead><tr><th>Loja</th><th class="n">Pedido no sistema</th><th class="n">Vai no app</th><th class="n">Diferença</th><th>Situação</th><th></th></tr></thead><tbody>' +
    AL.map(a => '<tr><td>Loja ' + esc(a.l) + '</td><td class="n">' + nf(a.ped) + ' ' + u + '</td><td class="n"><b>' + nf(a.fin) + ' ' + u + '</b> <span class="hint">(' + nf(a.cx) + ' cx)</span></td><td class="n"><b>' + (a.dif > 0 ? '+' : '') + nf(a.dif) + '</b></td><td>' +
      (a.st === 'pendente' ? '<span class="st bad">a decidir</span>' : a.st === 'aceita' ? '<span class="st ok">aceita</span>' : '<span class="st ok">recusada</span>') + (a.menorQueCaixa ? ' <span class="hint">pedido menor que 1 caixa: vai 1 caixa</span>' : '') + '</td><td>' +
      bt(a, 'ok', 'Aceitar', a.st === 'aceita') + ' ' + bt(a, 'nao', 'Recusar', a.st === 'recusada', a.menorQueCaixa ? ' aria-disabled="true" title="O pedido é menor que uma caixa: vai 1 caixa"' : '') + '</td></tr>').join('') +
    '</tbody></table></div></div>';
}
/** Aceitar / Recusar (apertar de novo no que já está marcado desfaz). */
function decidirAlteracao(c, l, op) {
  const d = dec(c), o = d.aj[l] = d.aj[l] || {}, atual = () => alteracoes(achar(c)).find(x => x.l === l);
  const soltar = () => { o.c = o.cAnt || 0; delete o.rec; delete o.cAnt; };
  const antes = atual();
  if (op === 'ok') {
    if (antes && antes.st === 'aceita') delete o.ace;
    else { if (o.rec) { soltar(); mudou(); } const a = atual(); if (a) o.ace = Object.assign({ cx: a.cx, ped: a.ped, un: a.un, por: quemAgora() }, a.queda !== undefined ? { fin: a.fin } : {}); }
  } else if (o.rec) soltar();
  else if (antes && antes.menorQueCaixa) aviso('Loja ' + l + ': o pedido é menor que uma caixa, então não dá para recusar — vai 1 caixa.');
  else if (antes) { delete o.ace; o.cAnt = o.c || 0; o.c = antes.queda !== undefined ? antes.queda : Math.max(1, Math.floor(antes.ped / antes.un)) - Math.ceil(antes.ped / antes.un); o.rec = 1; }
  if (!o.d && !o.ex && vaz(o.fix) && !o.c && vaz(o.lay) && !o.rec && !o.ace) delete d.aj[l];
  depois(c);
}
function cardTri(i) {
  const c = i.calc, d = i.d, ec = esc(i.cod), u = unid(i), open = !!aberto[i.cod];
  const cls = i.tipo === 'nao_separar' ? 'ns' : (!i.tipo || pend(i)) ? 'bad' : 'done';
  let h = '<article class="it ' + cls + '" data-it="' + ec + '"><div class="ih"><input type="checkbox" data-mk="' + ec + '"' + (marcados[i.cod] ? ' checked' : '') + ' aria-label="Marcar para ações em lote" title="Espaço marca · D abre os detalhes do produto">' +
    '<div class="nm" data-act="abrir" data-c="' + ec + '" tabindex="-1" role="button" aria-expanded="' + !!aberto[i.cod] + '"><b>' + esc(i.prod) + '</b><small>Cód. <span class="cpc" title="Clique para copiar o código">' + ec + '</span>' + (i.gtin && i.gtin !== i.cod ? ' · GTIN <span class="cpc" title="Clique para copiar o GTIN">' + esc(i.gtin) + '</span>' : '') + ' · ' + nf(i.total) + ' ' + u + ' · ' + i.nLojas + ' lojas' + (i.ns.length ? ' · ' + i.ns.length + ' fora hoje' : '') + ' · ' + recsDoItem(i.cod).length + ' pré-transf.' + (i.f2 ? ' · 2 fornecedores: ' + esc(nomeF1(i)) + ' + ' + esc(nomeF2(i)) : '') + (semTaraItem(i) ? ' · sem tara (peso anotado já é líquido)' : '') + '</small></div>' + statusTri(i) +
    (i.nunca ? '<button class="bt sm" data-act="nunca" data-c="' + ec + '" title="Tira da lista fixa: o produto volta a aparecer na Triagem">Voltar a separar</button></div>' :
    '<div class="seg" role="group" aria-label="Tipo">' + [['unidade', 'Unitário'], ['peso', 'Peso'], ['nao_separar', 'Não separar']].map(t => '<button data-act="tipo" data-c="' + ec + '" data-v="' + t[0] + '" class="' + (i.tipo === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div><button class="bt sm" data-act="nunca" data-c="' + ec + '" title="Este produto nunca é separado: some da Triagem hoje e nas próximas importações">Nunca separar</button></div>');
  const AL = alteracoes(i), np = AL.filter(a => a.st === 'pendente').length;
  if (AL.length && (open || aba === 'alt')) h += alteracoesHtml(i, AL, u);
  else if (AL.length) h += '<div class="altav"><span class="st ' + (np ? 'bad' : 'ok') + '">' + AL.length + (AL.length === 1 ? ' loja com quantidade diferente do pedido' : ' lojas com quantidade diferente do pedido') + (np ? ' · ' + np + ' a decidir (aba Alterados)' : ' · decidido') + '</span></div>';
  if (!open) return h + '</article>';
  h += '<div class="ib">';
  const dg = k => !vaz(d[k]);
  if (i.tipo === 'unidade') {
    h += '<div class="flds">' + (d.atac ? '<span class="hint" style="align-self:center">Atacado: o pedido já vem em caixas</span>' : campo(i.cod, 'uncx', 'Unidades por caixa', i.uncx, { miss: !pos(i.uncx), dig: dg('uncx') })) + campo(i.cod, 'lay', 'Caixas por camada', i.lay, { miss: !pos(i.lay), dig: dg('lay') }) + campo(i.cod, 'alt', 'Camadas', i.alt, { miss: !pos(i.alt), dig: dg('alt') }) +
      campo(i.cod, 'kgcx', 'Kg da caixa (peso fixo, opcional)', i.kgcx, { dig: dg('kgcx'), tt: 'Preencha só se o produto tem peso fixo por caixa' }) + (!i.f2 && usaForn1(i) ? campo(i.cod, 'tara.forn', 'Fornecedor', d.tara.forn, { cls: 'w', lista: 'dlForn', dig: !!d.tara.forn, tt: 'Traz as unidades por caixa e a amarração guardadas deste fornecedor' }) : '') + '</div>';
    const cA = c.dois ? c.dois.A.calc : c, a = c.aviso, avU = !pos(i.uncx) ? '<span class="hint">Informe as unidades por caixa.</span>' : !a ? '<span class="hint">' + (c.dois ? 'Do ' + esc(nomeF1(i)) : 'Pedido') + ': ' + nf(cA.cx) + ' cx' + (pesoFixo(i) ? ' (≈ ' + nf(cA.cx * i.kgcx, 1) + ' kg)' : '') + '. Se descer outra quantidade, digite aqui.</span>' :
      a.dif < 0 ? '<span class="st bad">FALTAM ' + cxTxt(-a.dif) + ' cx — o pedido pede ' + cxTxt(a.precisa) + '</span>' : '<span class="st ok">' + (a.dif ? 'OK — sobram ' + cxTxt(a.dif) + ' cx ' + (a.modo === 'pedido' ? '(ficam no CD)' : a.sobraFix ? '(foram para as lojas fixas: nenhuma loja livre)' : '(divididas entre as lojas)') : 'OK — caixas exatas') + '</span>';
    h += caixasBox(i, 'desc', avU, divisaoUni(i)) + f2Box(i);
  } else if (i.tipo === 'peso') {
    const t = d.tara, sug = i.taraSug && taraVazia(t), tv = sug ? i.taraSug : t, bl = bancoDe(i);
    h += '<div class="flds">' + campo(i.cod, 'tara.forn', 'Fornecedor', tv.forn, { cls: 'w', lista: 'dlForn', sug: sug, dig: !sug && !!t.forn }) +
      campo(i.cod, 'tara.cx', 'Tara da caixa (kg)', tv.cx, { miss: vaz(tv.cx) && !semTaraItem(i), sug: sug, dig: !sug && !vaz(t.cx) }) + campo(i.cod, 'tara.pcs', 'Peças por caixa', tv.pcs, { miss: vaz(tv.pcs) && !semTaraItem(i), sug: sug, dig: !sug && !vaz(t.pcs) }) +
      campo(i.cod, 'tara.te', 'Tara embalagem (g/peça)', tv.te, { miss: vaz(tv.te) && !semTaraItem(i), sug: sug, dig: !sug && !vaz(t.te) }) +
      (SEM_TARA[i.cod] ? '<p class="hint" style="flex-basis:100%;margin:0">' + (semTaraItem(i) ? 'Sem tara: o peso anotado na Pesagem já é o líquido. Se este produto vier em caixa com tara, preencha a tara aqui (ou escolha do banco) que a Pesagem passa a descontar.' : 'Este produto costumava vir sem tara; com a tara preenchida, a Pesagem desconta caixas e embalagem normalmente.') + '</p>' : '') +
      '<label class="f">Taras do banco<select class="in" data-c="' + ec + '" data-sel="tara" style="width:260px"><option value="">— escolher da lista (' + bl.length + ') —</option>' + bl.map((b, k) => '<option value="' + k + '">' + esc(taraTxt(b)) + '</option>').join('') + '<option value="__nova">Apagar (digitar nova)</option></select></label>' +
      (sug ? '<button class="bt sm" data-act="usarSug" data-c="' + ec + '">Confirmar tara sugerida</button>' : '') + '</div>';
    if (sug) h += '<span class="hint">Tara sugerida do banco (a mais recente). Confirme ou escolha outra.</span>';
    else { h += chkHtml(i, t); if (!taraVazia(t) && !conferirTara(i, t).some(m => m.tipo === 'ok')) h += '<div><button class="bt sm" data-act="bancar" data-c="' + ec + '">Salvar esta tara no banco agora</button> <span class="hint">(senão ela entra no banco no Novo dia)</span></div>'; }
    // tara só de uma loja (outro fornecedor / outra caixa): sempre à vista, sem precisar abrir o "Dividir por loja"
    h += '<div class="tlj"><span class="hint">Tara diferente só para uma loja (Cx, PÇ e TE de outro fornecedor):</span>' + ordL(i.lojas).map(l => { const tl = i.porLoja[l], temT = tl && !vaz(tl.cx);
      return '<button class="ac' + (temT ? ' on' : '') + '" data-act="taraLoja" data-c="' + ec + '" data-l="' + esc(l) + '" title="' + (temT ? 'Esta loja usa outra tara. Clique para ver ou mudar.' : 'Usa a tara de todas as lojas. Clique para pôr outra só nesta loja.') + '">Loja ' + esc(l) + (temT ? ' · ' + esc((tl.forn || 'outra') + ' ' + f2(tl.cx)) : '') + '</button>'; }).join('') + '</div>';
    const kc = pos(i.kgcx) && pos(i.lay) ? Math.round(i.kgcx * i.lay * 10) / 10 : '';
    h += '<div class="flds">' + campo(i.cod, 'kg', 'Kg por pacote (se o pedido vem em pacote)', d.kg, { dig: dg('kg'), ph: 'pedido em kg' }) +
      campo(i.cod, 'kgcx', 'Kg médio da caixa', i.kgcx, { miss: !pos(i.kgcx), dig: dg('kgcx') }) + campo(i.cod, '_kcam', 'Peso da camada (kg)', kc, { tt: 'Ex.: 9 cx = 200 kg → o sistema calcula o kg da caixa' }) +
      campo(i.cod, 'lay', 'Caixas por camada', i.lay, { miss: !pos(i.lay), dig: dg('lay') }) + campo(i.cod, 'alt', 'Camadas', i.alt, { miss: !pos(i.alt), dig: dg('alt') }) + '</div>';
    const a = c.aviso; let av = '<span class="hint">Informe o kg médio e as caixas que desceram.</span>';
    if (a && a.precisa != null) av = !pos(i.caixas) ? '<span class="hint">Precisa de ' + a.precisa + ' cx para o pedido.</span>' : a.dif < 0 ? '<span class="st bad">FALTAM ' + (-a.dif) + ' cx (≈ ' + nf(-a.dif * i.kgcx, 1) + ' kg) — precisa de ' + a.precisa + '</span>' : '<span class="st ok">' + (a.dif ? 'OK — sobram ' + a.dif + ' cx ' + (a.modo === 'pedido' ? '(ficam no CD)' : a.sobraFix ? '(foram para as lojas fixas: nenhuma loja livre)' : '(divididas entre as lojas)') : 'OK — caixas exatas') + '</span>';
    h += caixasBox(i, 'caixas', av, divisaoPeso(i)) + f2Box(i);
  } else if (!i.tipo) h += '<p class="hint">Escolha se o produto é Unitário (sai em caixas fechadas) ou Peso (pesado na balança por loja).</p>';
  h += '<div><div class="hint" style="margin-bottom:6px">Lojas — toque para marcar “não separar hoje para esta loja”.</div><div class="lojas">' + ordL(i.todas).map(l => {
    const x = i.ns.indexOf(l) >= 0, q = i.todas[l], cx = c.porLoja[l];
    return '<button class="lj' + (x ? ' x' : '') + '" data-act="ns" data-c="' + ec + '" data-l="' + esc(l) + '"><b>Loja ' + esc(l) + '</b>' + nf(q) + ' ' + u + (x ? ' · fora hoje' : cx != null && i.tipo !== 'nao_separar' ? ' · ' + cxTxt(cx) + ' cx' : '') + '</button>'; }).join('') + '</div></div></div>';
  return h + '</article>';
}
function chkHtml(i, t, l) {
  const L = conferirTara(i, t); if (!L.length) return '';
  return '<div class="chk">' + L.map(m => '<div class="al"><span class="dot' + (m.tipo === 'ok' ? ' ok' : m.tipo === 'info' ? ' info' : '') + '"></span><div>' + esc(m.txt) + (m.acao ? ' <button class="bt sm" data-act="' + m.acao.act + '" data-c="' + esc(i.cod) + '" data-v="' + esc(m.acao.v) + '"' + (l !== undefined ? ' data-l="' + esc(l) + '"' : '') + '>' + esc(m.acao.rot) + '</button>' : '') + '</div></div>').join('') + '</div>';
}
let abertoDiv = {};
const ICON_CX = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7l9-4 9 4-9 4-9-4z" fill="#c9905a"/><path d="M3 7v10l9 4V11z" fill="#a0683a"/><path d="M21 7v10l-9 4V11z" fill="#8a5a2e"/></svg>';
/** Caixa "CAIXAS QUE DESCERAM": número grande, aviso, pallets e "Dividir por loja" recolhível (como na planilha). */
function caixasBox(i, campoCx, aviso, divisao) {
  const v = campoCx === 'caixas' ? i.caixas : i.desc, ec = esc(i.cod), prec = i.calc.aviso && i.calc.aviso.precisa != null ? i.calc.aviso.precisa : (i.tipo === 'unidade' ? (i.calc.dois ? i.calc.dois.A.calc : i.calc).cx : null);
  return '<div class="cxbox"><div class="cxh">' + ICON_CX + ' CAIXAS QUE DESCERAM' + (i.f2 ? ' DO ' + esc(nomeF1(i).toUpperCase()) : '') + '</div><div class="cxrow"><input class="in big' + (campoCx === 'caixas' && !pos(v) ? ' miss' : !vaz(v) ? ' dig' : '') + '" inputmode="numeric" data-c="' + ec + '" data-f="' + campoCx + '" value="' + esc(cxTxt(v)) + '" placeholder="' + (prec != null && campoCx === 'desc' ? cxTxt(prec) : '') + '" title="Total de caixas que desceram para este produto" aria-label="Caixas que desceram">' +
    '<div class="cxinfo">' + (prec != null ? '<span class="hint">' + (i.calc.dois ? 'Dele o pedido precisa de <b>' : 'Pedido pede <b>') + nf(prec) + ' cx</b></span>' : '') + aviso + '</div></div>' + palMini(i.calc.dois ? i.calc.dois.A : i) +
    '<details class="cxdiv"' + (abertoDiv[i.cod] ? ' open' : '') + ' data-div="' + ec + '"><summary>Dividir por loja</summary>' + divisao + '</details></div>';
}
function divisaoUni(i) {
  if (!pos(i.uncx)) return ''; const ec = esc(i.cod), ls = ordL(i.lojas), D = i.calc.dois;
  return '<div class="dv"><div class="dvh"><b class="gt">Caixas por loja</b><span class="hint">Use − / + para mandar uma caixa a menos ou a mais para a loja.</span>' + (pos(i.desc) ? '<button class="tg' + (i.aj._tudo ? ' on' : '') + '" data-act="tudo" data-c="' + ec + '">' + (i.aj._tudo ? 'Dividindo todas as caixas' : 'Dividir todas as caixas') + '</button>' : '') + '</div><div class="tw"><table class="lt"><thead><tr><th>Loja</th><th>Pré-transf.</th><th class="n">Pedido</th>' + (D ? '' : '<th class="n">Pelo pedido</th>') + '<th>Ajuste</th>' + (D ? '<th class="n">' + esc(nomeF1(i)) + '</th><th>' + esc(nomeF2(i)) + ' (cx)</th>' : '') + '<th class="n">Caixas</th><th class="n">Qtde final</th></tr></thead><tbody>' +
    ls.map(l => { const a = i.aj[l] || {}, el = esc(l), aj1 = Math.round(Number(a.c) || 0), cx = i.calc.porLoja[l]; return '<tr' + (aj1 ? ' class="mx"' : '') + '><td>Loja ' + el + '</td><td>' + esc((i.pres[l] || []).join(' + ')) + '</td><td class="n">' + nf(i.lojas[l]) + ' ' + unid(i) + '</td>' + (D ? '' : '<td class="n">' + (i.d.atac ? cxTxt(i.lojas[l]) : Math.ceil(i.lojas[l] / i.uncx)) + ' cx</td>') + '<td><button class="pm" data-act="uc" data-op="-" data-c="' + ec + '" data-l="' + el + '" aria-label="Uma caixa a menos">−</button> ' + (aj1 > 0 ? '+' : '') + aj1 + ' <button class="pm" data-act="uc" data-op="+" data-c="' + ec + '" data-l="' + el + '" aria-label="Uma caixa a mais">+</button></td>' + (D ? '<td class="n">' + cxTxt(D.a[l]) + '</td><td>' + f2LojaIn(i, l) + '</td>' : '') + '<td class="n"><b class="big">' + cxTxt(cx) + '</b></td><td class="n">' + nf(qtdFinal(i, l)) + ' ' + unid(i) + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
}
function divisaoPeso(i) {
  const aj = i.aj, c = i.calc, ec = esc(i.cod), ls = ordL(i.lojas), a = c.aviso, tem = pos(i.caixas), k = Number(i.kgcx) || 0, D = c.dois;
  let h = '<div class="dv"><div class="dvh"><button class="tg' + (aj._tudo ? ' on' : '') + '" data-act="tudo" data-c="' + ec + '">' + (aj._tudo ? 'Dividindo todas as caixas' : 'Dividir todas as caixas') + '</button><span class="hint">' + (aj._tudo ? 'Todas as caixas que desceram são divididas entre as lojas, proporcional ao pedido (camadas inteiras quando dá).' : 'Desligado: cada loja recebe o próprio pedido em caixas; a sobra fica no CD.') + '</span></div>' +
    '<div class="dvh"><span class="hint">Passo do − / +:</span>' + [50, 100, 200, 500].map(x => '<button class="chip' + (passo === x ? ' on' : '') + '" data-act="passo" data-v="' + x + '">' + x + ' kg</button>').join('') + '<input class="in" style="width:80px" inputmode="decimal" id="passoI" value="' + passo + '" aria-label="Passo em kg"> <span class="hint">kg</span></div>';
  if (!a) return h + '<span class="hint">Informe o kg médio da caixa para ver a divisão.</span></div>';
  h += '<div class="tw"><table class="lt"><thead><tr><th>Loja</th><th class="n">Pedido</th><th>Ajuste (kg)</th><th class="n">Desejado</th><th>Fixar cx</th>' + (D ? '<th class="n">' + esc(nomeF1(i)) + '</th><th>' + esc(nomeF2(i)) + ' (cx)</th>' : '') + '<th class="n">Caixas</th><th class="n">≈ kg</th><th>Tara / pallet da loja</th><th></th></tr></thead><tbody>' +
    ls.map(l => { const o = aj[l] || {}, el = esc(l), mx = o.d || o.ex || !vaz(o.fix), tl = i.porLoja[l], temT = tl && !vaz(tl.cx);
      return '<tr' + (mx ? ' class="mx"' : '') + '><td>Loja ' + el + '</td><td class="n">' + nf(i.lojas[l], 1) + ' ' + unid(i) + '</td>' +
        '<td><button class="pm" data-act="aj" data-op="-" data-c="' + ec + '" data-l="' + el + '" aria-label="Menos">−</button> <input class="in" inputmode="decimal" data-c="' + ec + '" data-l="' + el + '" data-f="aj.d" value="' + (o.d ? String(o.d).replace('.', ',') : '') + '" placeholder="0"> <button class="pm" data-act="aj" data-op="+" data-c="' + ec + '" data-l="' + el + '" aria-label="Mais">+</button></td>' +
        '<td class="n">' + nf(a.desejo[l], 1) + ' kg</td><td><input class="in" inputmode="numeric" data-c="' + ec + '" data-l="' + el + '" data-f="aj.fix" value="' + (vaz(o.fix) ? '' : o.fix) + '" placeholder="auto"></td>' +
        (D ? '<td class="n">' + (tem || a.modo === 'pedido' ? D.a[l] : '—') + '</td><td>' + f2LojaIn(i, l) + '</td>' : '') + '<td class="n"><b class="big">' + (tem || a.modo === 'pedido' ? (a.cx[l] || 0) : '—') + '</b></td><td class="n">' + (k && (tem || a.modo === 'pedido') ? nf(D ? qtdFinal(i, l) : (a.cx[l] || 0) * k, 1) : '—') + '</td>' +
        '<td><button class="ac' + (temT || !vaz(o.lay) ? ' on' : '') + '" data-act="taraLoja" data-c="' + ec + '" data-l="' + el + '">' + (temT ? esc((tl.forn || 'outra') + ' ' + f2(tl.cx)) : 'Alterar') + (!vaz(o.lay) ? ' · ' + o.lay + '×' + o.alt : '') + '</button></td>' +
        '<td><button class="ac' + (o.ex ? ' on' : '') + '" data-act="aj" data-op="ex" data-c="' + ec + '" data-l="' + el + '">' + (o.ex ? 'Mandando o pedido' : 'Mandar só o pedido') + '</button> <button class="ac" data-act="aj" data-op="0" data-c="' + ec + '" data-l="' + el + '">Limpar</button></td></tr>'; }).join('') + '</tbody></table></div>';
  return h + '<span class="hint">“Mandar só o pedido” trava a loja no pedido dela; “Fixar cx” trava a quantidade de caixas; “Alterar” troca a tara ou o pallet só daquela loja. As outras lojas se ajustam.</span></div>';
}
/** F-030/F-031 (25/12): a busca ignora acento e aceita várias palavras, como o Ctrl+K. */
function buscaBate(s) { const n = semAcento(s); return semAcento(busca).split(/\s+/).filter(Boolean).every(p => n.includes(p)); }
function filtraTri(L) { return L.filter(i => (aba === 'nunca' ? i.nunca : !i.nunca) && (aba === 'nunca' || aba === 'todos' || (aba === 'pend' ? pend(i) : aba === 'alt' ? alteracoes(i).length : i.tipo === aba)) && buscaBate(i.prod + ' ' + i.cod + ' ' + (i.gtin || ''))); }
TELAS.triagem = function () {
  const L0 = itens(true), L = L0.filter(i => !i.nunca), nNunca = L0.length - L.length;
  if (!(turnoDigitando && document.activeElement === $('turno'))) $('turno').value = S.turno;   // não atropela quem está digitando a data
  $('entrega').value = br(entrega()); $('resp').value = S.resp;
  const lojas = new Set(S.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest)), ativos = L.filter(i => i.tipo && i.tipo !== 'nao_separar'), cx = ativos.reduce((t, i) => t + (i.calc.cx || 0), 0), cl = L.filter(i => !i.tipo).length, pd = ativos.filter(pend).length, nAlt = ativos.reduce((t, i) => t + alteracoes(i).filter(a => a.st === 'pendente').length, 0);
  $('kpis').outerHTML = kpis([[L.length, 'produtos'], [lojas.size, 'lojas'], [new Set(S.recs.map(r => r.pre)).size, 'pré-transferências'], [cl, 'a classificar', cl > 0], [pd, 'com pendência', pd > 0], [nAlt, 'alterações a decidir', nAlt > 0], [nf(cx), 'caixas a descer']]).replace('<div class="kpis">', '<div class="kpis" id="kpis">');
  $('tabs').innerHTML = TABS.map(t => { const n = t[0] === 'todos' ? L.length : t[0] === 'pend' ? pd : t[0] === 'nunca' ? nNunca : t[0] === 'alt' ? L.filter(i => alteracoes(i).length).length : L.filter(i => i.tipo === t[0]).length; if (t[0] === 'nunca' && !n && aba !== 'nunca') return ''; return '<button data-tab="' + t[0] + '" class="' + (aba === t[0] ? 'on' : '') + '">' + t[1] + ' · ' + n + '</button>'; }).join('') +
    '<button data-act="abrirTodos">Abrir / fechar todos</button><button data-act="cpCods" title="Copia os códigos dos produtos desta aba (um por linha)">Copiar códigos</button><input class="in" id="busca" type="search" placeholder="Buscar produto, código ou GTIN" value="' + esc(busca) + '">';
  const nm = Object.keys(marcados).filter(c => marcados[c]).length;
  $('lote').hidden = !nm; if (!nm) loteLj = '*';
  if (nm) $('lote').innerHTML = '<div class="dvh"><b>' + nm + ' marcado(s)</b><span class="hint">Tipo:</span><button class="chip" data-lt="tipo" data-v="unidade">Unitário</button><button class="chip" data-lt="tipo" data-v="peso">Peso</button><button class="chip" data-lt="tipo" data-v="nao_separar">Não separar</button>' +
    '<span class="hint">Peso — loja</span><select class="in" id="ltLoja"><option value="*">todas</option>' + [...new Set(loteLj === '*' ? lojas : [...lojas, loteLj])].sort((a, b) => a - b).map(l => '<option' + (l === loteLj ? ' selected' : '') + '>' + esc(l) + '</option>').join('') + '</select><span class="hint">passo ' + passo + ' kg</span>' +
    '<button class="chip" data-lt="aj" data-v="-">− passo</button><button class="chip" data-lt="aj" data-v="+">+ passo</button><button class="chip" data-lt="aj" data-v="ex">Mandar o pedido</button><button class="chip" data-lt="aj" data-v="0">Limpar ajustes</button><button class="chip" data-lt="nada">Desmarcar</button></div>';
  const F = filtraTri(L0);   // L não tem os “Nunca separar”: a aba deles saía sempre vazia
  $('list').innerHTML = S.recs.length ? (F.length ? F.map(cardTri).join('') : '<div class="empty">Nada nesta aba.</div>') : semDados('Nenhum pedido importado. Use <b>Importar PDFs do Bluesoft</b> .');
  $('sub').textContent = S.recs.length ? 'Turno de ' + turnoBR() + ' · entrega ' + br(entrega()) + ' · ' + L.length + ' produtos para ' + lojas.size + ' lojas' : 'Importe os PDFs do Bluesoft.';
  $('dlForn').innerHTML = fornTodos().map(f => '<option value="' + esc(f) + '">').join('');
};
function achar(c) { return itens(true).find(i => i.cod === c); }
function depois(c) { mudou(); const i = achar(c); if (i) gravarCadastros(i); mudou(); desenhar(); }
/** Janela do peso fixo (aberta quando digita 0 em Unidades por caixa). */
function pedirPesoFixo(c) {
  const i = achar(c), d = dec(c); if (!i) return;
  janela('Peso fixo — ' + i.prod, '<p>Com <b>0</b> em Unidades por caixa, o produto passa a ser de <b>peso fixo</b>: o pedido é lido em <b>kg</b> e as caixas saem do pedido ÷ kg da caixa.</p>' +
    '<div class="flds"><label class="f">Kg da caixa (peso fixo)<input class="in" id="pfKg" inputmode="decimal" style="width:120px" value="' + esc(pos(i.kgcx) ? String(i.kgcx).replace('.', ',') : '') + '" placeholder="ex.: 10"></label></div>' +
    '<p class="hint" id="pfMsg">Pedido de hoje: ' + nf(i.total) + ' kg.</p>',
    [['Usar peso fixo', 'pri', () => { const kg = numV($('pfKg').value); if (!(kg > 0)) { aviso('Informe o kg da caixa.', 'bad'); return false; }
      d.kgcx = kg; d.uncx = kg; d.pf = 1; depois(c); aviso(i.prod + ': peso fixo de ' + nf(kg, 3) + ' kg por caixa → ' + nf(Math.ceil(i.total / kg)) + ' cx para ' + nf(i.total) + ' kg.'); }],
     ['Cancelar', '', () => { depois(c); }]]);
  const conta = () => { const kg = numV($('pfKg').value); $('pfMsg').textContent = 'Pedido de hoje: ' + nf(i.total) + ' kg' + (kg > 0 ? ' → ' + nf(Math.ceil(i.total / kg)) + ' cx de ' + nf(kg, 3) + ' kg' : '') + '.'; };
  $('pfKg').addEventListener('input', conta); conta(); setTimeout(() => $('pfKg').focus(), 30);
}
function setCampo(c, f, v, l) {
  const d = dec(c);
  if (f.indexOf('f2.') === 0) { const diz = setF2(c, f.slice(3), v, l); if (diz) aviso(diz); return; }
  if (f === '_kcam') { const i = achar(c), vk = numV(v); if (vk > 0 && pos(i.lay)) { const kc = Math.round(vk / Number(i.lay) * 1000) / 1000; if (kc > 100) { aviso('Peso da camada daria ' + nf(kc, 1) + ' kg por caixa (limite 100). Não gravei.', 'bad'); desenhar(); return; } d.kgcx = kc; } return; }
  // 0 em "Unidades por caixa" = produto de peso fixo: o pedido vem em kg e cada caixa tem um peso fixo
  if (f === 'uncx' && numV(v) === 0) { d.uncx = ''; setTimeout(() => pedirPesoFixo(c), 0); return; }
  if (f === 'uncx' && numV(v) > 0) delete d.pf;
  if (f.indexOf('tara.') === 0) {
    const i = achar(c); if (taraVazia(d.tara) && i && i.taraSug) d.tara = Object.assign({}, i.taraSug);   // digitar em cima da sugerida confirma o resto
    const k = f.slice(5); if (k === 'forn' && d.tipo === 'unidade' && normForn(v) !== normForn(d.tara.forn)) { const diz = trocouForn(c, d, s_(v).trim()); if (diz) aviso(diz); soltarAlter(d); } d.tara[k] = k === 'forn' ? s_(v).trim() : numV(v);
    d.semSug = taraVazia(d.tara) && vaz(d.tara.pcs) && vaz(d.tara.te) && !d.tara.forn; return;
  }
  d[f] = ['caixas', 'desc', 'uncx', 'lay', 'alt'].indexOf(f) >= 0 ? numQ(v) : numV(v);
}
function aplicarAj(c, l, op) {
  const d = dec(c), o = d.aj[l] = d.aj[l] || { d: 0, ex: 0 };
  if (op === '+') o.d = (Number(o.d) || 0) + passo; else if (op === '-') o.d = (Number(o.d) || 0) - passo; else if (op === 'ex') { o.ex = o.ex ? 0 : 1; if (o.ex) { o.d = 0; o.fix = ''; } } else { o.d = 0; o.ex = 0; o.fix = ''; }
  if (!o.d && !o.ex && vaz(o.fix) && !o.c && vaz(o.lay)) delete d.aj[l];
}
function taraDaLoja(c, l) {
  const i = achar(c), d = dec(c), t = d.porLoja[l] || {}, a = d.aj[l] || {}, bl = bancoDe(i);
  janela('Tara e pallet só da Loja ' + l + ' — ' + i.prod,
    '<p class="hint">Use quando esta loja recebe de outro fornecedor ou outra caixa. Deixe vazio para usar a tara do produto.</p><div class="flds">' +
    '<label class="f">Do banco<select class="in" id="tlSel" style="width:320px"><option value="">— escolher —</option>' + bl.map((b, k) => '<option value="' + k + '">' + esc(taraTxt(b)) + '</option>').join('') + '</select></label></div><div class="flds" style="margin-top:10px">' +
    '<label class="f">Fornecedor<input class="in w" id="tlF" list="dlForn" value="' + esc(t.forn || '') + '"></label><label class="f">Tara cx (kg)<input class="in" inputmode="decimal" id="tlC" value="' + esc(vaz(t.cx) ? '' : t.cx) + '"></label><label class="f">Peças/cx<input class="in" inputmode="decimal" id="tlP" value="' + esc(vaz(t.pcs) ? '' : t.pcs) + '"></label><label class="f">Tara emb (g)<input class="in" inputmode="decimal" id="tlT" value="' + esc(vaz(t.te) ? '' : t.te) + '"></label>' +
    '<label class="f">Cx por camada<input class="in" inputmode="decimal" id="tlL" value="' + esc(vaz(a.lay) ? '' : a.lay) + '"></label><label class="f">Camadas<input class="in" inputmode="decimal" id="tlA" value="' + esc(vaz(a.alt) ? '' : a.alt) + '"></label></div><div id="tlChk" class="chk"></div>',
    [['Salvar', 'pri', () => { const x = { forn: s_($('tlF').value).trim(), cx: numV($('tlC').value), pcs: numV($('tlP').value), te: numV($('tlT').value) };
      if (vaz(x.cx) && vaz(x.pcs) && vaz(x.te) && !x.forn) delete d.porLoja[l]; else d.porLoja[l] = x;
      const o = d.aj[l] = d.aj[l] || { d: 0, ex: 0 }; o.lay = numV($('tlL').value); o.alt = numV($('tlA').value); if (!o.d && !o.ex && vaz(o.fix) && vaz(o.lay)) delete d.aj[l]; depois(c); }],
     ['Limpar', '', () => { delete d.porLoja[l]; if (d.aj[l]) { d.aj[l].lay = ''; d.aj[l].alt = ''; } depois(c); }], ['Cancelar', '', null]]);
  const ver = () => { const x = { forn: $('tlF').value, cx: numV($('tlC').value), pcs: numV($('tlP').value), te: numV($('tlT').value) }; $('tlChk').innerHTML = conferirTara(i, x).map(m => '<div class="al"><span class="dot' + (m.tipo === 'ok' ? ' ok' : m.tipo === 'info' ? ' info' : '') + '"></span><div>' + esc(m.txt) + (m.acao && m.acao.act === 'usarForn' ? ' <button class="bt sm" data-tlf="' + esc(m.acao.v) + '">' + esc(m.acao.rot) + '</button>' : m.acao ? ' <button class="bt sm" data-tlb="' + m.acao.v + '">' + esc(m.acao.rot) + '</button>' : '') + '</div></div>').join(''); };
  ['tlF', 'tlC', 'tlP', 'tlT'].forEach(id => { $(id).addEventListener('input', ver); });
  $('tlChk').addEventListener('click', e => { const f = e.target.dataset.tlf, b = e.target.dataset.tlb; if (f !== undefined) { $('tlF').value = f; ver(); } if (b !== undefined) { const x = bl[Number(b)]; $('tlF').value = x.forn || ''; $('tlC').value = x.cx; $('tlP').value = x.pcs; $('tlT').value = x.te; ver(); } e.stopPropagation(); });
  ver();
  $('tlSel').onchange = e => { const b = bl[Number(e.target.value)]; if (!b) return; $('tlF').value = b.forn || ''; $('tlC').value = b.cx; $('tlP').value = b.pcs; $('tlT').value = b.te; if (b.lay) { $('tlL').value = b.lay; $('tlA').value = b.alt; } };
}
$('v-triagem').addEventListener('change', e => { if (e.target.id === 'ltLoja') loteLj = e.target.value; });
$('v-triagem').addEventListener('click', e => {
  const mk = e.target.closest('[data-mk]'); if (mk) { marcados[mk.dataset.mk] = mk.checked; desenhar(); return; }
  const lt = e.target.closest('[data-lt]');
  if (lt) { const sel = Object.keys(marcados).filter(c => marcados[c]), v = lt.dataset.v;
    if (lt.dataset.lt === 'nada') marcados = {};
    else if (lt.dataset.lt === 'tipo') sel.forEach(c => { dec(c).tipo = v; marcarQuem('tipo|' + c, v === 'nao_separar'); });   // F-033
    else { const gl = $('ltLoja').value; let n = 0; sel.forEach(c => { const i = achar(c); if (!i || i.tipo !== 'peso') return; n++; Object.keys(i.lojas).forEach(l => { if (gl === '*' || gl === l) aplicarAj(c, l, v); }); }); if (!n) aviso('Os ajustes em lote valem para itens de Peso marcados.', 'bad'); }
    mudou(); sel.forEach(c => { const i = achar(c); if (i) gravarCadastros(i); }); mudou(); desenhar(); return; }
  const t = e.target.closest('[data-act],[data-tab]'); if (!t) return;
  if (t.dataset.tab !== undefined) { aba = t.dataset.tab; desenhar(); return; }
  const c = t.dataset.c, a = t.dataset.act;
  if (a === 'abrir') { aberto[c] = !aberto[c]; desenhar(); }
  else if (a === 'cpCods') { const F = filtraTri(itens(true)); copiarCodigos(codigosValidos(F), 'aba ' + ((TABS.find(t => t[0] === aba) || [, ''])[1]).toLowerCase(), semCodigo(F)); }
  else if (a === 'abrirTodos') { const F = filtraTri(itens(true)), todos = F.every(i => aberto[i.cod]); F.forEach(i => { aberto[i.cod] = !todos; }); desenhar(); }
  else if (a === 'tipo') { const d = dec(c);
    // Enter de novo no tipo que já está marcado (18/12): o cursor agora fica no botão (F-029), e um Enter repetido tirava a classificação (F-034)
    if (e.detail === 0 && d.tipo === t.dataset.v) { const it = achar(c); aviso((it ? it.prod : c) + ' já está como ' + t.textContent.trim() + '. Enter de novo não tira a classificação.'); return; }
    d.tipo = d.tipo === t.dataset.v ? '' : t.dataset.v; marcarQuem('tipo|' + c, d.tipo === 'nao_separar'); if (d.tipo && d.tipo !== 'nao_separar') aberto[c] = true; depois(c); }
  else if (a === 'ns') { const d = dec(c), l = t.dataset.l, k = d.ns.indexOf(l); if (k >= 0) d.ns.splice(k, 1); else d.ns.push(l); marcarQuem('ns|' + c + '|' + l, k < 0); depois(c); }
  else if (a === 'tudo') { const d = dec(c); if (d.aj._tudo) delete d.aj._tudo; else d.aj._tudo = 1; depois(c); }
  else if (a === 'f2') { const mais = t.dataset.op === '+', nm = mais ? '' : nomeF2(achar(c)); if (mais) ligarF2(c); else tirarF2(c); depois(c);
    const un = (achar(c) || {}).tipo === 'unidade' && !s_(dec(c).tara.forn).trim(), alvo = mais ? 'input[data-f="' + (un ? 'tara.forn' : 'f2.forn') + '"]' : '[data-act="f2"]', el = document.querySelector('#v-triagem article.it[data-it="' + CSS.escape(c) + '"] ' + alvo); if (el) el.focus();
    if (!mais) aviso(nm + ' saiu deste produto. Ctrl+Z traz de volta.'); }
  else if (a === 'f2forn') { const d = dec(c); if (d.f2) { const diz = setF2(c, 'forn', t.dataset.v); depois(c); if (diz) aviso(diz); } }
  else if (a === 'passo') { passo = Number(t.dataset.v); desenhar(); }
  else if (a === 'aj') { aplicarAj(c, t.dataset.l, t.dataset.op); depois(c); }
  else if (a === 'alt') decidirAlteracao(c, t.dataset.l, t.dataset.op);
  else if (a === 'uc') { const d = dec(c), o = d.aj[t.dataset.l] = d.aj[t.dataset.l] || {}; delete o.rec; delete o.cAnt; delete o.ace; o.c = Math.round(Number(o.c) || 0) + (t.dataset.op === '+' ? 1 : -1); if (!o.c) delete d.aj[t.dataset.l]; depois(c); }
  else if (a === 'usarSug') { const i = achar(c); dec(c).tara = Object.assign({}, i.taraSug); dec(c).semSug = false; depois(c); }
  else if (a === 'taraLoja') taraDaLoja(c, t.dataset.l);
  else if (a === 'nunca') { const i = achar(c); M.nunca = M.nunca || {};
    if (M.nunca[c]) { delete M.nunca[c]; _cache = null; if (dec(c).tipo === 'nao_separar') dec(c).tipo = ''; mudou(); desenhar(); aviso(i.prod + ' voltou para a Triagem.'); }
    else janela('Nunca separar ' + i.prod + '?', '<p>O produto some da Triagem hoje e em todas as próximas importações (fica como “não separar” sozinho). Para desfazer: aba <b>Nunca separar</b> → Voltar a separar.</p>',
      [['Nunca separar', 'dng', () => { M.nunca[c] = { prod: i.prod, por: quemAgora(), em: new Date().toISOString() }; _cache = null; mudou(); desenhar(); aviso(i.prod + ' foi para a lista “Nunca separar”.'); }], ['Cancelar', '', null]]); }
  else if (a === 'bancar') { if (bancarItem(achar(c))) { mudou(); desenhar(); aviso('Tara salva no banco.'); } }
  else if (a === 'usarForn') { const d = dec(c); d.tara.forn = t.dataset.v; depois(c); }
  else if (a === 'usarBanco') { const b = bancoDe(achar(c))[Number(t.dataset.v)], d = dec(c); if (b) { d.tara = { forn: b.forn, cx: b.cx, pcs: b.pcs, te: b.te }; d.semSug = false; } depois(c); }
});
$('v-triagem').addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'passoI') { const v = numV(t.value); if (v > 0) passo = v; desenhar(); return; }
  if (t.dataset.sel === 'tara') { const c = t.dataset.c, d = dec(c);
    if (t.value === '__nova') { d.tara = { forn: '', cx: '', pcs: '', te: '' }; d.semSug = true; }
    else { const b = bancoDe(achar(c))[Number(t.value)]; if (b) { d.tara = { forn: b.forn, cx: b.cx, pcs: b.pcs, te: b.te }; d.semSug = false; if (b.lay && vaz(d.lay)) { d.lay = b.lay; d.alt = b.alt; } if (b.kgcx && vaz(d.kgcx)) d.kgcx = b.kgcx; } }
    depois(c); return; }
  if (t.dataset.sel === 'tara2') { const c = t.dataset.c, q = dec(c).f2, b = bancoDe(achar(c))[Number(t.value)]; if (q && b && t.value !== '') { q.forn = b.forn; q.tara = { forn: b.forn, cx: b.cx, pcs: b.pcs, te: b.te }; q.lay = b.lay; q.alt = b.alt; q.kgcx = b.kgcx; } depois(c); return; }
  if (!t.dataset.f || !t.dataset.c) return;
  const c = t.dataset.c, f = t.dataset.f, f1 = f.replace(/^f2\./, '');
  if (f.indexOf('aj.') === 0) { const d = dec(c), l = t.dataset.l, o = d.aj[l] = d.aj[l] || { d: 0, ex: 0 }, v = numV(t.value);
    if (f === 'aj.d') { o.d = v === '' ? 0 : v; if (o.d) o.ex = 0; } else { o.fix = v === '' ? '' : Math.max(0, Math.floor(v)); if (o.fix !== '') o.ex = 0; }
    if (!o.d && !o.ex && o.fix === '' && !o.c && vaz(o.lay)) delete d.aj[l]; depois(c); return; }
  if (f1 === 'lay' || f1 === 'alt') { const v = numV(t.value), erro = v !== '' && !(v > 0) ? 'Só número maior que zero.' : cadNumErro(f1, v); if (erro) { aviso(erro, 'bad'); t.value = t.defaultValue; return; } }   // F-131
  // caixa que desce é inteira (meia caixa só no atacado)
  if ((f === 'f2.uncx' || f === 'f2.kgcx') && t.value.trim() && !(numV(t.value) > 0)) { aviso('Só número maior que zero.', 'bad'); t.value = t.defaultValue; return; }
  if ((f1 === 'desc' || f1 === 'caixas' || f1 === 'loja') && numQ(t.value) !== '' && numQ(t.value) % 1) { const i = achar(c); const q = numQ(t.value), at = i && i.d.atac;
    if (i && at && !Number.isInteger(q * 2)) { aviso('Caixas: número inteiro ou meia caixa (ex.: 12 ou 1,5). O número de antes continua.', 'bad'); t.value = t.defaultValue; return; }
    else if (i && !at) { const v = Math.ceil(q); aviso('Caixa não desce quebrada: gravei ' + v + '.', 'bad'); t.value = v; } }
  setCampo(c, f, t.value, t.dataset.l); depois(c);
});
$('v-triagem').addEventListener('toggle', e => { const d = e.target.closest && e.target.closest('[data-div]'); if (d) abertoDiv[d.dataset.div] = d.open; }, true);
$('v-triagem').addEventListener('keydown', e => { const t = e.target; if ((e.key !== 'Enter' && e.key !== ' ' && e.key.toLowerCase() !== 'd') || e.ctrlKey || e.altKey || e.metaKey || !t.classList) return;
  // F-035: a tecla D na caixinha abre o cartão, sem um Tab a mais por produto (o Enter continua descendo para o de baixo)
  if (e.key.toLowerCase() === 'd' && t.dataset.mk) { e.preventDefault(); const c = t.dataset.mk, x = CSS.escape(c), nm = document.querySelector('#v-triagem .nm[data-c="' + x + '"]'); if (nm) nm.click(); const m = document.querySelector('#v-triagem input[data-mk="' + x + '"]'); if (m) m.focus(); return; }
  if (!t.classList.contains('nm') || !t.dataset.act || e.key.toLowerCase() === 'd') return;
  e.preventDefault(); const c = t.dataset.c; t.click(); const n = document.querySelector('#v-triagem .nm[data-c="' + CSS.escape(c) + '"]'); if (n) n.focus(); });
/* item 7 (dono, 25/12): ↑ ↓ vão ao mesmo botão do cartão de cima ou de baixo; ← → andam entre os botões do cartão.
   item 8: Ctrl+Enter vai para o próximo produto pendente, aberto, com o cursor no campo que falta. */
function triPapel(t) { if (t.dataset.mk !== undefined) return 'input[data-mk]'; if (t.classList.contains('nm')) return '.nm'; if (t.dataset.act) return '[data-act="' + t.dataset.act + '"]' + (t.dataset.v ? '[data-v="' + t.dataset.v + '"]' : ''); return ''; }
function triProximoPendente(de) {
  const L = [...document.querySelectorAll('#v-triagem article.it')]; if (!L.length) return;
  const i0 = L.indexOf(de), ordem = L.slice(i0 + 1).concat(L.slice(0, i0 + 1)), alvo = ordem.find(a => a.classList.contains('bad'));
  if (!alvo) { aviso('Nenhum produto pendente nesta lista.'); return; }
  const c = alvo.dataset.it; if (!aberto[c]) { aberto[c] = true; desenhar(); }
  const a = document.querySelector('#v-triagem article.it[data-it="' + CSS.escape(c) + '"]'); if (!a) return;
  const f = a.querySelector('.ib input.miss') || (/faltam \d+ cx/.test((a.querySelector('.ih') || a).textContent) && a.querySelector('.cxbox input')) || a.querySelector('.seg button.on') || a.querySelector('.seg button'); if (f) { a.scrollIntoView({ block: 'nearest' }); f.focus(); if (f.select) f.select(); }
}
$('v-triagem').addEventListener('keydown', e => { const t = e.target, art = t.closest && t.closest('article.it');
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.altKey) { e.preventDefault(); e.stopPropagation(); if (art && t.tagName === 'INPUT' && t.dataset.f) t.blur(); setTimeout(() => triProximoPendente(art ? document.querySelector('#v-triagem article.it[data-it="' + CSS.escape(art.dataset.it) + '"]') : null), 0); return; }
  if (!art || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !/^Arrow/.test(e.key)) return; const p = triPapel(t); if (!p) return;
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { const L = [...document.querySelectorAll('#v-triagem article.it')], n = L[L.indexOf(art) + (e.key === 'ArrowDown' ? 1 : -1)]; e.preventDefault(); const f = n && (n.querySelector(p) || n.querySelector('input[data-mk]')); if (f) { n.scrollIntoView({ block: 'nearest' }); f.focus(); } return; }
  const B = [...art.querySelector('.ih').querySelectorAll('input[data-mk], .nm, button')], k = B.indexOf(t); if (k < 0) return; e.preventDefault(); const f = B[k + (e.key === 'ArrowRight' ? 1 : -1)]; if (f) f.focus(); });
$('v-triagem').addEventListener('input', e => { if (e.target.id !== 'busca') return; busca = e.target.value; const p = e.target.selectionStart; desenhar(); const b = $('busca'); b.focus(); try { b.setSelectionRange(p, p); } catch (x) {} });
/* Data do Turno (F-032, 18/12): enquanto a pessoa digita, o navegador monta datas no meio do caminho (01/12, ano 0002,
   0020…). Gravar cada uma criava dias falsos na Expedição e chegou a regravar um dia já fechado. Agora a data digitada
   só vale com Enter. Sair do campo antes (Tab, clique, Ctrl+K, outra janela) volta para a data que estava, com aviso:
   uma data pela metade (12/01 no lugar de 12/12) não pode valer sozinha. Escolher no calendário (sem digitar) vale na
   hora. Esc volta para a data que estava. Ano fora de 2000–2099 não vale. */
let turnoDigitando = 0;
function turnoAplicar() {
  const el = $('turno'), v = el.value; turnoDigitando = 0;
  if (!v) { el.value = S.turno; return; }
  if (v === S.turno) return;
  const ano = Number(v.slice(0, 4));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || !(ano >= 2000 && ano <= 2099)) { el.value = S.turno; aviso('Data do turno não aceita (' + v + '). Continua ' + turnoBR() + '.', 'bad'); return; }
  const era = S.turno, vale = levar => { const reab = S.reaberto === era, meu = !reab || cpDoTurno(br(era), linhasControleDia()), foi = !!S.cpEnviado || (reab && meu);   // reaberto: vê no Controle se as linhas do dia são dele (F-398)
    const foram = mudarTurnoDeDia(era, v, levar, () => { if (foi && meu) cpTirarTurno(era); else if (foi) { S.cpEnviado = ''; delete S.cpAntes; } S.reaberto = ''; S.turno = v; S.turnoFixo = true; if (diaFechado(v)) S.diaLiberado = v; });
    el.value = v; if (foi) cpEnviar(); mudou(); desenhar();
    const diz = foram ? ((foram.txt ? 'Foi junto para ' + br(v) + ': ' + foram.txt + '.' + (foram.ficou ? ' Onde ' + br(v) + ' já tinha valor, ficou o dele: ' + foram.ficou + ' lançamento(s) continuam em ' + br(era) + '.' : '') : '') + (foram.iguais ? ' Ficou só em ' + br(era) + ', porque é igual ao que ele já tinha: ' + foram.iguais + '. Se também é deste turno, digite em ' + br(v) + '.' : '') + (foram.voltou ? ' ' + foram.voltou : '') + (foram.resto ? ' Continua em ' + foram.resto + '.' : '')).trim() : ''; if (diz) aviso(diz, foram.ficou || foram.resto || foram.iguais || foram.voltou ? 'bad' : ''); };
  // o que foi lançado à mão vai junto; se o dia novo já tem lançamento, ou se a data era a do relógio e ainda não há pedido (pode ser outro dia de verdade), pergunta antes
  const segue = () => { const X = doTurnoTxt(doTurnoNoDia(era)), tem = X && diaTemTxt(v); if (!X || (!tem && (S.turnoFixo || S.recs.length || (S.fora || []).length))) { vale(true); return; } el.value = era;
    janela('Levar o que foi lançado em ' + br(era) + '?', '<p>Em <b>' + br(era) + '</b> foi lançado: ' + esc(X) + '.</p>' + (tem ? '<p>O dia <b>' + br(v) + '</b> já tem: ' + esc(tem) + '.</p><p class="hint">Onde os dois dias têm valor no mesmo lugar, fica o de ' + br(v) + ' e o outro continua em ' + br(era) + '.' + (abrirLugar(v, (S.diaSobra || {})[v], doTurnoNoDia(era), true) ? ' Onde este turno já tinha trocado o valor de ' + br(v) + ', vale o deste turno.' : '') + '</p>' : ''),
      [['Levar para ' + br(v), 'pri', () => vale(true)], ['Deixar em ' + br(era), '', () => vale(false)], ['Cancelar', '', null]]); };
  if (diaFechado(v)) { el.value = S.turno; autorizarDiaFechado(v).then(sim => { if (sim) segue(); }); return; }   // F-045 (D-011)
  segue();
}
$('turno').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); turnoAplicar(); }
  else if (e.key === 'Escape') { if (turnoDigitando) { e.preventDefault(); e.stopPropagation(); turnoDigitando = 0; $('turno').value = S.turno; } }
  else if (!/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) turnoDigitando = Date.now();
});
$('turno').addEventListener('change', () => { if (Date.now() - turnoDigitando > 1500) turnoAplicar(); });   // calendário: vale na hora; digitando: espera terminar
$('turno').addEventListener('blur', () => {   // saiu no meio (Tab, clique, Ctrl+K, outra janela): a data digitada não vale
  if (!turnoDigitando) return; turnoDigitando = 0; const el = $('turno'); if (el.value === S.turno) return;
  el.value = S.turno; aviso('A data do Turno só muda com Enter (ou escolhendo no calendário). Continua ' + turnoBR() + '.', 'bad');
});
$('resp').addEventListener('change', e => { S.resp = e.target.value.trim() || RESP_PADRAO; M.resp = S.resp; mudou(); desenhar(); });
function msgT(t, c) { $('msg').className = 'msg ' + (c || ''); $('msg').textContent = t; }
$('exemplo').addEventListener('click', () => {
  const r = () => {
    if (typeof guardarTurno === 'function') guardarTurno('Usar pedido de exemplo');
    const resp = S.resp, tf = S.turnoFixo ? S.turno : null, f = turnosFechados(); S = diaNovo(); S.resp = resp; S.fechou = f; if (tf) { S.turno = tf; S.turnoFixo = true; }
    importarRecs(AMOSTRA.map(a => ({ pre: a[0], orig: '5', dest: a[1], cod: a[2], gtin: a[3], prod: a[4], qPed: a[5] })));
    const SEED = { 801224: { tipo: 'unidade' }, 789043: { tipo: 'unidade' }, 678736: { tipo: 'unidade' }, 691093: { tipo: 'unidade' }, 974335: { tipo: 'unidade' }, 915231: { tipo: 'unidade' }, 1222732: { tipo: 'unidade' }, 1120924: { tipo: 'unidade' }, 684563: { tipo: 'unidade' },
      529433: { tipo: 'peso', kgcx: 20, lay: 7, alt: 7 }, 697892: { tipo: 'peso', kgcx: 12, lay: 8, alt: 6, tara: { forn: 'Bordon', cx: 0.8, pcs: 45, te: 6 }, sobra: 2 }, 7702: { tipo: 'peso', kgcx: 25, lay: 6, alt: 6, tara: { forn: 'Frijob', cx: 1, pcs: 5, te: 10 }, sobra: 0 }, 640058: { tipo: 'peso', kgcx: 22, lay: 6, alt: 7, tara: { forn: 'Frigotil', cx: 0.9, pcs: 9, te: 15 }, sobra: -3 } };
    Object.keys(SEED).forEach(c => { const s = SEED[c], d = dec(c); Object.keys(s).forEach(k => { if (k !== 'sobra') d[k] = JSON.parse(JSON.stringify(s[k])); }); });
    AMARR_ARQ.forEach(a => { if (SEED[a.cod] && !M.pal[a.cod]) M.pal[a.cod] = { cod: a.cod, prod: a.prod, tipo: a.tipo, forn: '', lay: a.lay, alt: a.alt, kgcx: a.kgcx, uncx: a.uncx, data: hojeBR() }; });
    mudou(); itens().forEach(i => { const s = SEED[i.cod]; if (s && s.sobra !== undefined && i.calc.aviso) dec(i.cod).caixas = i.calc.aviso.precisa + s.sobra; });
    mudou(); undoZerar(); aba = 'todos'; aberto = {}; marcados = {}; desenhar(); msgT('Pedido de exemplo carregado: 14 produtos, 12 lojas. Caixas que desceram e algumas taras são simuladas.', 'ok');
  };
  if (S.recs.length) janela('Trocar pelo pedido de exemplo?', '<p>O dia atual (' + S.recs.length + ' linhas de pedido) vai ser substituído pelo exemplo, sem ir para o histórico. Os cadastros (banco de tara, paletização, médias) continuam.</p>', [['Usar o exemplo', 'pri', r], ['Cancelar', '', null]], 1); else r();
});
/** Lojas do turno com item sem quem separou: { u: unidades, p: peso, n: quantos itens, quando a loja tem só parte anotada }. Olha a Expedição, que junta o marcado na Separação e o digitado lá (dono, 01/01/2027). */
function semSeparador() {
  const o = { u: [], p: [], n: { u: {}, p: {} } }; if (!S.turno) return o; syncExpTurno(); const dia = expDia(S.turno), I = itensLojas(dadosSeparacao());
  const ve = (q, l, K, tot) => { const f = itensSemNome(expLinha(dia, l), K, tot); if (!(f > 0)) return; o[q].push(l); if (f < tot) o.n[q][l] = f; };
  dadosSeparacao().forEach(g => { const l = g.loja, t = I[l] || [0, 0]; ve('u', l, ['sep', 'atac', 'fifo'], t[0]); ve('p', l, ['pesos'], t[1]); }); return o;
}
/** Aviso na hora de fechar o turno: a parte sem nome não dá ponto a ninguém (dono, 01/01/2027; F-521). */
function semSeparadorHtml() {
  let F; try { F = semSeparador(); } catch (e) { console.error(e); return ''; } if (!F.u.length && !F.p.length) return '';
  const lj = (L, N) => (L.length > 1 ? 'lojas ' : 'loja ') + L.map(l => l + (N[l] ? ' (' + N[l] + (N[l] === 1 ? ' item' : ' itens') + ')' : '')).join(', ');
  return '<p class="msg bad" id="ndSemSep"><b>Falta anotar quem separou:</b> ' + esc([F.u.length ? lj(F.u, F.n.u) : '', F.p.length ? 'peso: ' + lj(F.p, F.n.p) : ''].filter(Boolean).join(' · ')) + '.' + (ptsNova(S.turno) ? ' Os pontos dessa parte não vão para ninguém.' : '') + ' <a href="#separacao" data-ckir="1">Anotar agora</a></p>';
}
/** Checklist do fim do turno (14/12): o que ainda falta antes do Novo dia. [{ok, txt, v (tela)}] */
function checklistTurno() {
  const C = [], add = (ok, txt, v) => C.push({ ok, txt, v }); let T = []; try { T = itens(); } catch (e) {}
  const sc = T.filter(i => !i.tipo), cl = sc.length; add(!cl, cl ? cl + ' produto(s) ainda a classificar — ficaram de fora da Folha de separação: ' + sc.slice(0, 6).map(i => i.prod).join(', ') + (cl > 6 ? ' e mais ' + (cl - 6) : '') : 'Todos os produtos classificados', 'triagem');
  try { const P = pesoPreenchido(), sp = Object.values(P.semPeso).reduce((a, b) => a + b, 0), tem = P.lojas.length || sp;
    if (tem) { add(!sp, sp ? sp + ' linha(s) da pesagem sem peso bruto' : 'Pesagem completa', 'peso'); add(!!S.mcTs && !memoriaVelha(), memoriaVelha() ? 'A pesagem mudou depois da memória gerada em ' + S.mcTs + ': gere de novo' : S.mcTs ? 'Memória de cálculo gerada (' + S.mcTs + ')' : 'Memória de cálculo ainda não gerada (PDF ou Word)', 'memoria'); } } catch (e) {}
  try { const F = semSeparador(), semU = F.u, semP = F.p;
    add(!semU.length && !semP.length, semU.length || semP.length ? 'Sem “quem separou”: ' + [semU.length ? 'loja ' + semU.join(', ') : '', semP.length ? 'peso da loja ' + semP.join(', ') : ''].filter(Boolean).join(' · ') : 'Quem separou cada loja anotado', 'separacao'); } catch (e) {}
  const emp = empConta(), sem = emp.tot - emp.ok - emp.mais;
  if (emp.tot) add(emp.ok >= emp.tot, emp.ok >= emp.tot ? 'Quem desceu anotado em todos os produtos' : [sem ? sem + ' produto(s) sem “quem desceu” no Empilhador' : '', emp.mais ? emp.mais + ' produto(s) com pedido maior do que o que desceu' : ''].filter(Boolean).join(' · '), 'empilhador');
  const ct = (M.contagem || {})[S.turno], temCt = !!ct && Object.values(ct.lojas || {}).some(o => n_(o.pal) > 0);
  add(temCt, temCt ? 'Contagem de paletes lançada' : 'Contagem de paletes do dia não lançada', 'contagem');
  return C;
}
function checklistHtml(C) {
  const f = C.filter(c => !c.ok).length;
  return '<div class="ckT"><b>Checklist do fim do turno</b> <span class="st ' + (f ? 'w' : 'ok') + '">' + (f ? f + ' pendente(s)' : 'tudo certo') + '</span></div><ul class="ckL">' +
    C.map(c => '<li class="' + (c.ok ? 'ok' : 'pd') + '"><span class="ckI">' + (c.ok ? '✓' : '!') + '</span>' + esc(c.txt) + (c.ok || !c.v ? '' : ' <a href="#' + c.v + '" data-ckir="1">abrir</a>') + '</li>').join('') + '</ul>';
}
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ckir]')) fecharJanela(); });
$('novodia').addEventListener('click', () => {
  if (!S.recs.length) { aviso('O dia já está vazio.'); return; }
  // médias de caixa (14/12): atualizam sozinhas no Novo dia, por fornecedor; as que mudaram >10% pedem decisão aqui
  const conta = () => { try { return S.mediasEm ? (S.mediasLotes ? propostaMedias(S.mediasLotes) : []) : propostaMedias(); } catch (e) { console.error(e); return []; } }; let L = conta();   // F-253: o que foi pesado depois de atualizar entra agora
  const al = L.filter(p => p.alerta), pc = v => v === '' ? '—' : (v > 0 ? '+' : '') + nf(v * 100, 1) + '%';
  const med = !L.length ? '' : '<p>Médias de caixa: <b>' + L.length + '</b> produto(s)/fornecedor(es) pesados hoje vão atualizar a média sozinhos.</p>' +
    (al.length ? '<p class="msg bad"><b>' + al.length + ' mudaram mais de ' + Math.round(HM_LIMITE * 100) + '%</b> (o fornecedor pode ter trocado a caixa). Escolha abaixo se ficam na média normal ou se trocam pelo valor de hoje.</p><div class="tw"><table class="lt"><thead><tr><th>Produto</th><th>Fornecedor</th><th class="n">Guardada</th><th class="n">Hoje</th><th class="n">Var.</th><th class="n">Cx cheia var.</th></tr></thead><tbody>' +
      al.map(p => '<tr class="neg"><td class="w">' + esc(p.cod + ' ' + p.prod) + '</td><td>' + esc(p.forn || '—') + '</td><td class="n">' + (p.ant > 0 ? f3(p.ant) : '—') + '</td><td class="n">' + f3(p.novo) + '</td><td class="n">' + pc(p.varL) + '</td><td class="n">' + pc(p.varC) + '</td></tr>').join('') + '</tbody></table></div>' : '');
  const fim = trocar => { L = conta(); L.forEach(p => { if (p.alerta && !al.some(q => q.cod === p.cod && q.forn === p.forn)) p.alerta = false; });   // o que outro PC pesou com a janela aberta entra; só troca a média que a pessoa viu na lista
    novoDia(L.length ? { L, trocar } : null); aberto = {}; marcados = {}; desenhar(); aviso('Novo dia pronto. O turno anterior foi guardado por inteiro no Histórico de dias.' + (L.length ? ' Médias de caixa atualizadas: ' + L.length + (trocar && al.length ? ' (' + al.length + ' trocadas pelo valor de hoje)' : '') + '.' : '')); };
  const bts = [[al.length ? 'Novo dia (média normal em todas)' : 'Novo dia', 'pri', () => fim(false)]];
  if (al.length) bts.push(['Novo dia e trocar as ' + al.length + ' que mudaram', '', () => fim(true)]);
  bts.push(['Cancelar', '', null]);
  const CK = checklistTurno(), pend = CK.filter(c => !c.ok).length; if (pend) bts[0][0] = bts[0][0].replace('Novo dia', 'Novo dia mesmo assim');
  const velho = turnoAntigo(); janela('Começar um novo dia?', (velho ? '<p class="msg bad">' + turnoAntigoTxt(velho) + ' Se puder, espere a internet.</p>' : '') + semSeparadorHtml() + checklistHtml(CK) + '<p>O resumo do dia ' + turnoBR() + ' vai para o <b>Histórico de dias</b>, e pedidos, triagem, pesagem e conferências são limpos.</p><p>Ficam guardados: tipo de cada produto, amarração, Un/cx, kg/cx, banco de tara, paletização e médias.</p>' + med + '<p class="hint">Dica: antes, baixe os PDFs que ainda precisar.</p>', bts, bts.length - 1); $('modal').dataset.solta = '1';   // cursor no Cancelar (18/12): Enter duas vezes não começa o dia novo sem querer
});
const mudTxt = mud => '<p>' + mud.slice(0, 8).map(m => 'Loja ' + esc(m.r.dest) + ' · ' + esc(m.r.prod) + ': ' + nf(m.r.qPed) + ' → <b>' + nf(m.para) + '</b>').join('<br>') + (mud.length > 8 ? '<br>…' : '') + '</p>';
/** Importa PDFs: pré-transferência do Bluesoft ou pedido de compra de atacado (reconhece sozinho). */
const importarArquivos = fs => lendo(importarPdfs(fs));
async function importarPdfs(fs) {
  if (typeof precisaBibliotecas === 'function' && !window.pdfjsLib) { msgT('Preparando o leitor de PDF…'); await precisaBibliotecas(); }
  if (!fs.length) return;
  if (!window.pdfjsLib) { msgT(semLib('o leitor de PDF'), 'bad'); return; }
  const mud = [], doDia = S.recs.filter(r => !r.atac && !r.manual && n_(r.qPed) > 0), noPdf = {}, mal = new Set();   // F-355: o que já estava no dia × o que veio agora, por pré
  let tot = 0, dup = 0, nAt = 0; const av = [];
  for (const f of fs) {
    try { msgT('Lendo ' + f.name + '…'); const doc = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise, pgs = [];
      for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(); pgs.push(tc.items.map(t => ({ s: t.str, x: t.transform[4], y: t.transform[5], w: t.width }))); }
      if (ehAtacado(pgs)) { const r = extrairAtacado(pgs); if (!r.prods.length) { av.push(f.name + ': não achei produtos no pedido de atacado'); continue; }
        const ja = atacImportar(r, f.name); nAt++; if (r.problemas.length) av.push(f.name + ': ' + r.problemas.join(' · ')); if (ja) av.push('pedido ' + r.pedido + ' já estava no dia — foi substituído'); continue; }
      const r = extrairRegistros(pgs); if (!r.ok) av.push(f.name + ': ' + r.recs.length + ' de ' + (r.regsEsperados == null ? '?' : r.regsEsperados) + ' registros' + (r.problemas.length ? ' · ' + r.problemas[0] : '') + (r.totalRodape != null && Math.abs(r.soma - r.totalRodape) >= 0.0005 ? ' · a soma das linhas é ' + nf(r.soma, 3) + ' e o PDF diz ' + nf(r.totalRodape, 3) : '') + ' — confira');
      r.recs.forEach(y => { const p = s_(y.pre); (noPdf[p] = noPdf[p] || new Set()).add(s_(y.cod)); if (!r.ok) mal.add(p); });
      const x = importarRecs(r.recs); tot += x.n; dup += x.dup; mud.push(...x.mud);
    } catch (err) { av.push(f.name + ': ' + err.message); }
  }
  if (tot || nAt) { mudou(); undoZerar(); }
  const av0 = av.slice(), fim = () => (av0.length ? ' ATENÇÃO: ' + av0.join(' | ') : ''), cor = () => av0.length ? 'bad' : 'ok';
  // PDF revisado: linha do dia, de uma pré que está no PDF, que não veio nele. Se a leitura falhou, não pergunta: pode ter faltado no leitor
  const sumiu = doDia.filter(r => noPdf[r.pre] && !mal.has(r.pre) && !noPdf[r.pre].has(r.cod) && S.recs.indexOf(r) >= 0);
  const usar = () => { mud.forEach(m => { m.r.qPed = m.para; }); }, tirar = () => { S.recs = S.recs.filter(r => sumiu.indexOf(r) < 0); }, pronto = txt => { mudou(); undoZerar(); desenhar(); msgT(txt + fim(), cor()); };
  const nMud = mud.length + ' quantidade(s) atualizada(s) pelo PDF novo.', nTir = sumiu.length + ' linha(s) que saíram do PDF foram tiradas do dia.';
  if (sumiu.length) { const LP = linhasPeso().flatMap(g => g.linhas), T = {}; itens(true).forEach(i => { T[i.cod] = i; });
    const feito = r => { const x = LP.find(y => y.loja === r.dest && y.cod === r.cod && y.pre.split(' + ').indexOf(r.pre) >= 0), i = T[r.cod]; return x && !vaz(x.H) ? 'já pesado: ' + f3(n_(x.H)) + ' kg brutos' : i && !vaz(i.caixas) ? 'caixas já digitadas: ' + nf(n_(i.caixas)) : ''; };
    janela('O PDF novo está sem ' + (sumiu.length === 1 ? 'um produto' : sumiu.length + ' linhas'), '<p>Estava no dia e <b>não veio</b> no PDF novo da mesma pré:</p><p>' + sumiu.slice(0, 8).map(r => { const f = feito(r); return 'Loja ' + esc(r.dest) + ' · ' + esc(r.prod) + ': <b>' + nf(r.qPed) + ' ' + esc(T[r.cod] ? unid(T[r.cod]) : '') + '</b>' + (f ? ' <span class="st w">' + esc(f) + '</span>' : ''); }).join('<br>') + (sumiu.length > 8 ? '<br>e mais ' + (sumiu.length - 8) : '') + '</p>' +
      (mud.length ? '<p>E ' + mud.length + ' linha(s) vieram com outra quantidade:</p>' + mudTxt(mud) : '') + '<p class="hint">Se a loja cancelou, tire do dia. Se o PDF é só uma parte da pré, mantenha.</p>',
      mud.length ? [['Só trocar as quantidades', 'pri', () => { usar(); pronto(nMud + ' ' + sumiu.length + ' linha(s) que não vieram no PDF continuam no dia.'); }], ['Trocar as quantidades e tirar o que não veio', 'dng', () => { usar(); tirar(); pronto(nMud + ' ' + nTir); }], ['Manter tudo como estava', '', null]]
        : [['Tirar do dia', 'dng', () => { tirar(); pronto(nTir); }], ['Manter no dia', '', null]]);
  } else if (mud.length) janela('PDF com quantidade diferente', '<p>' + mud.length + ' linha(s) já importada(s) vieram com outra quantidade:</p>' + mudTxt(mud),
    [['Usar as quantidades novas', 'pri', () => { usar(); pronto(nMud); }], ['Manter as antigas', '', null]]);
  // enquanto ninguém escolher as novas, valem as antigas: a mensagem não pode ficar verde (F-366, 26/12)
  if (mud.length) av.unshift(mud.length + ' linha(s) do PDF com quantidade diferente: ficaram as antigas');
  if (sumiu.length) av.unshift(sumiu.length + ' linha(s) do dia não vieram no PDF novo: continuam no dia');
  desenhar(); msgT((tot ? tot + ' registros novos' : '') + (nAt ? (tot ? ' · ' : '') + nAt + ' pedido(s) de atacado — confira em Pedidos de atacado' : '') + (!tot && !nAt ? 'Nada novo' : '') + (dup ? ' · ' + dup + ' repetidos ignorados' : '') + (av.length ? ' · ATENÇÃO: ' + av.join(' | ') : ' · totais conferidos'), av.length ? 'bad' : 'ok');
  if (nAt) aviso(nAt + ' pedido(s) de atacado lido(s). Confira as caixas por loja em Pedidos de atacado.' + (av.length ? ' ATENÇÃO: ' + av.join(' | ') : ''), av.length ? 'bad' : '');   // F-068 (20/12): o aviso diz o que foi, inclusive 'foi substituído'
  if (S.turnoPerg) quandoLivre(perguntarTurno);   // a pergunta das quantidades pode ter tomado o lugar da pergunta do turno
}
$('arq').addEventListener('change', async e => { const fs = [...e.target.files]; e.target.value = ''; await importarArquivos(fs); });
