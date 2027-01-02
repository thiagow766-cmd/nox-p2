/* NOX P2 — juntar os dados de dois PCs sem perder nada (27/12/2026, F-487).
   Antes, o PC trocava tudo o que tinha pelo que estava na nuvem: um PC parado há dias, só de abrir, apagava os dias novos do outro.
   Agora cada lançamento é comparado em três versões: a última em que este PC e a nuvem estavam iguais (base), a deste PC e a da nuvem.
     - só um lado mudou: vale a mudança (inclusive apagar);
     - os dois mudaram o mesmo lugar: fica o da nuvem, e o outro valor vai para a lista de disputas, com aviso;
     - a versão da nuvem não descende da base (app antigo ou PC atrasado gravou por cima): ninguém apaga nada, os dois lados somam.
   Só funções de conta, sem tela, sem rede e sem gravar: são conferidas em teste/testes.html. */
'use strict';
const jtObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
function jtIgual(a, b) {
  if (a === b) return true; if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!jtIgual(a[i], b[i])) return false; return true; }
  for (const k in a) if (a[k] !== undefined && !jtIgual(a[k], b[k])) return false;
  for (const k in b) if (b[k] !== undefined && a[k] === undefined) return false;
  return true;
}
const jtTxt = v => Array.isArray(v) ? '[' + v.map(jtTxt).join() + ']' : jtObj(v) ? '{' + Object.keys(v).sort().map(k => k + ':' + jtTxt(v[k])).join() + '}' : JSON.stringify(v);

/* Como reconhecer a mesma linha nos dois lados. Lista que não está aqui conta como um valor só. "soma": nunca apaga linha (registros). */
const JT_LISTAS = [
  [/^S\/recs$/, r => [r.pre, r.dest, r.cod, r.atac || ''].join('|')], [/^S\/fora$/, r => r.id || jtTxt(r)], [/^S\/(excl|ajuda|lojasExtra)$/, jtTxt], [/^S\/dec\/[^/]+\/ns$/, jtTxt],
  [/^M\/div$/, r => r.id || jtTxt(r)], [/^M\/cp$/, r => [r[0], r[4], r[5], r[6]].join('|')], [/^M\/hist$/, r => r.turno], [/^M\/hm$/, r => [r[0], r[1], r[3]].join('|')],
  [/^M\/banco\/[^/]+$/, r => [String(r.forn || '').trim().toUpperCase(), r.cx, r.pcs, r.te].join('|')], [/^M\/exp\/(equipe|saiu|lojas)$/, jtTxt],
  [/^M\/inv\/hist$/, r => r.data || r.id || jtTxt(r)], [/^M\/inv\/(atual|hist\/[^/]+)\/linhas$/, r => r.id || r.cod || jtTxt(r)],   // F-503: cada pallet tem o seu número; dois pallets do mesmo produto continuam dois
  [/^M\/contagem\/[^/]+\/fech$/, r => r.id || jtTxt(r)], [/^M\/rend\/hist$/, r => r.id || jtTxt(r)], [/^S\/desceuMais\/[^/]+$/, r => r.id || jtTxt(r)],   // F-500, F-502, F-501
  [/^M\/pontosCfgHist$/, jtTxt, 'soma'], [/^M\/disputas$/, r => r.id, 'soma'], [/^U\/usuarios$/, r => r.id], [/^U\/log$/, jtTxt, 'soma'], [/^T$/, r => r.id]
];
/* Conjuntos que só fazem sentido inteiros: misturar a caixa de uma tara com a embalagem de outra daria uma tara que não existe. */
const JT_INTEIRO = /^S\/dec\/[^/]+\/(tara|porLoja\/[^/]+|f2\/tara)$|^S\/quem\/[^/]+$|^M\/medias\/[^/]+$|^M\/memHist\/[^/]+$|^M\/hist\/|^M\/rend\/hist\/|^M\/cp\/|^M\/hm\/|^M\/banco\/[^/]+\/|^T\/|^U\/rec$|^U\/usuarios\/[^/]+\/_chaves$/;
const jtLista = p => JT_LISTAS.find(x => x[0].test(p));
/** Linhas com chave; repetida ganha um número (duas linhas iguais continuam duas). */
function jtPorChave(L, fn) { const o = new Map(), n = {}; (L || []).forEach(x => { const k = String(fn(x)), i = n[k] = (n[k] || 0) + 1; o.set(i > 1 ? k + '#' + i : k, x); }); return o; }

/** Põe em `a` o conteúdo de `b` sem trocar os objetos. Uma janela aberta segura os dados de quando abriu: com objetos novos, o que ela salvasse depois cairia fora do app e sumiria sem aviso (F-584). Linha de lista é achada pela chave dela, não pela posição. `b` tem de ser uma cópia que ninguém mais usa; `dois` são os objetos que aparecem em mais de um lugar (`jtDivididos`): esses são trocados, senão mudar um mudaria o outro. */
function jtNoLugar(a, b, p, dois) {
  if (a === b || (dois && dois.has(a))) return b;   // o mesmo objeto dos dois lados: esvaziar um esvaziaria o outro
  if (Array.isArray(a) && Array.isArray(b)) { if (!b.some(x => x && typeof x === 'object')) { a.length = 0; b.forEach(x => a.push(x)); return a; }
    const l = jtLista(p), N = [], A = l ? jtPorChave(a, l[1]) : null;
    if (l) jtPorChave(b, l[1]).forEach((x, k) => N.push(A.has(k) ? jtNoLugar(A.get(k), x, p + '/' + k, dois) : x)); else b.forEach((x, i) => N.push(i < a.length ? jtNoLugar(a[i], x, p + '/' + i, dois) : x));
    a.length = 0; N.forEach(x => a.push(x)); return a; }
  if (jtObj(a) && jtObj(b)) { const K = Object.keys(b), A = Object.keys(a); let era = a; if (A.length !== K.length || A.some((k, i) => k !== K[i])) { era = Object.assign({}, a); A.forEach(k => { delete a[k]; }); }   // só refaz o objeto quando os campos mudaram
    K.forEach(k => { const x = b[k], y = era[k]; a[k] = x && typeof x === 'object' ? jtNoLugar(y, x, p + '/' + k, dois) : x; }); return a; }
  return b;
}
/** Os objetos que estão em mais de um lugar dentro de L. */
function jtDivididos(L) { const visto = new Set(), dois = new Set(), anda = o => { if (!o || typeof o !== 'object') return; if (visto.has(o)) { dois.add(o); return; } visto.add(o); if (Array.isArray(o)) o.forEach(anda); else for (const k in o) anda(o[k]); }; L.forEach(anda); return dois; }

/** Quem separa a loja: loja dividida é o normal do turno. Dois PCs que só acrescentaram nomes ao mesmo tempo ficam com os dois (dono, 01/01/2027, F-532).
    Se um deles tirou ou trocou alguém que já estava lá, é disputa, como nos outros lugares. */
const JT_NOMES = /^S\/(colab|colabP)\/[^/]+$/;
function jtNomes(b, m, t) { const [B, M_, T_] = [b, m, t].map(x => nomesSep(typeof x === 'string' ? x : '')); return M_.length && T_.length && B.every(n => M_.indexOf(n) >= 0 && T_.indexOf(n) >= 0) ? T_.concat(M_.filter(n => T_.indexOf(n) < 0)).join(', ') : ''; }

/** C: { confia: a versão da nuvem descende da base; temBase; velha: a da nuvem está atrasada; prefere: 'aqui' | 'la' (sem base); disputas: [], perdeu: 0; primeira: este PC acabou de sair do app antigo (faltam: quantos lugares da nuvem não estão aqui) } */
function jtUm(b, m, t, p, C) {
  if (jtIgual(m, t)) return m;
  if (/^S\/quem\/[^/]+$/.test(p) && jtObj(m) && jtObj(t) && (m.m || '') === (t.m || '')) return t;   // os dois deram o mesmo motivo: só mudam a hora e quem marcou (F-527)
  if (C.primeira) { const r = jtPrimeira(b, m, t, p, C); if (r) return r.v; }
  if (C.confia && !C.primeira) {
    if (m === undefined) return jtIgual(t, b) ? m : jtVeDeNovo(C) ? jtVoltou(t, p, C) : t;
    if (!jtIgual(m, b)) { if (jtIgual(t, b) || t === undefined) return m; }   // um apagou e o outro mudou: fica a mudança
    else if (!C.veioVelho || !jtTemDentro(m, t, p)) { if (C.veioVelho && t !== undefined && C.antes && C.antes(p, t) && !C.antes(p, m)) { C.disputas.push({ p, ficou: m, saiu: t, antigo: 2 }); return m; }   // o valor velho do app antigo, trazido por outro PC novo (F-572)
      return jtVeDeNovo(C) ? jtVoltou(t, p, C, m) : t; } }
  else if (!C.primeira) { if (C.temBase && jtIgual(t, b)) return m; if (t === undefined) return m; if (m === undefined) return jtVeDeNovo(C) ? jtVoltou(t, p, C) : t; }
  if (!JT_INTEIRO.test(p)) {
    if (jtObj(m) && jtObj(t)) return jtCampos(jtObj(b) ? b : {}, m, t, p, C);
    if (Array.isArray(m) && Array.isArray(t)) { if (JT_CAMINHOES.test(p)) return jtCaminhoes(Array.isArray(b) ? b : [], m, t, p, C); if (JT_VIAGENS.test(p)) return jtViagens(Array.isArray(b) ? b : [], m, t, p, C); const L = jtLista(p); if (L) return jtLinhas(Array.isArray(b) ? b : [], m, t, p, L, C); }
  }
  // o mesmo lugar com dois valores
  if (C.primeira) { const la = !jtIgual(t, b) || C.prefere === 'la'; C.disputas.push(la ? { p, ficou: t, saiu: m } : { p, ficou: m, saiu: t }); return la ? t : m; }   // não dá para saber qual é o mais novo: os dois valores vão para "Conferir"
  if (!C.confia && C.temBase && jtIgual(m, b)) { if (C.velha && jtCheio(t) && C.antes && !C.antes(p, t)) { if (jtCheio(m)) { C.perdeu++; C.duvida.push({ p, ficou: m, saiu: t, antigo: 2 }); return m; } C.disputas.push({ p, ficou: t, saiu: m }); return t; }   // a versão é atrasada porque o app antigo gravou por cima, mas este valor nunca passou por aqui (F-574). Lugar vazio: alguém lançou depois, e fica. Lugar com número: pode ser correção nova ou número de um PC parado há dias; fica o daqui e Conferir mostra os dois
    if (C.velha) { C.perdeu++; return m; } if (C.antes && C.antes(p, t)) { C.disputas.push({ p, ficou: m, saiu: t, antigo: 2 }); return m; }   // o app antigo manda o turno inteiro a cada lançamento: o valor que já foi trocado não volta por cima da correção (F-549)
    C.disputas.push({ p, ficou: t, saiu: m, antigo: 1 }); return t; }   // app antigo gravou por cima: não dá para saber se a pessoa viu o valor de antes, então ele fica na lista
  if (C.temBase && C.antes && C.antes(p, t) && !C.antes(p, m)) { C.disputas.push({ p, ficou: m, saiu: t, antigo: 2 }); return m; }   // o da nuvem já foi trocado ou apagado antes, e o daqui é novo: o velho que voltou não vence a correção (F-572)
  if (C.temBase && C.confia && JT_NOMES.test(p)) { const j = jtNomes(b, m, t); if (j) return j; }
  const aqui = C.temBase ? C.velha && !C.confia : C.prefere === 'aqui'; if (C.temBase && !aqui) C.disputas.push({ p, ficou: t, saiu: m }); else { C.perdeu++; if (C.temBase && jtCheio(m) && jtCheio(t) && C.antes && !C.antes(p, t)) C.duvida.push({ p, ficou: m, saiu: t, antigo: 2 }); if (!C.temBase && C.sem) C.sem.push(aqui ? { p, ficou: m, saiu: t } : { p, ficou: t, saiu: m }); }   // F-565, F-570: sem base, nenhum dos dois some calado
  return aqui ? m : t;
}
/** O app antigo manda o turno inteiro a cada lançamento, com o que já foi apagado num PC novo. Não dá para saber se é envio velho ou se a pessoa lançou de novo o mesmo valor: o valor fica, e "Conferir" diz que ele estava apagado e voltou (F-572).
    Tirar o valor, como era antes, sumia com lançamento de verdade. Só a tara velha continua fora, quando já há uma mais nova do mesmo fornecedor (`jtTaras`). */
const jtVeDeNovo = C => C.temBase && (!C.confia || C.comVelho) && !C.primeira && !!C.antes;
/** Dá para comparar por dentro (campos ou linhas), em vez de trocar o bloco inteiro? */
const jtTemDentro = (m, t, p) => !JT_INTEIRO.test(p) && ((jtObj(m) && jtObj(t)) || (Array.isArray(m) && Array.isArray(t) && (JT_CAMINHOES.test(p) || JT_VIAGENS.test(p) || !!jtLista(p))));
function jtVoltou(t, p, C, m) { if (m === undefined && C.antes(p, t)) C.voltaram.push({ p, v: t }); else jtTirados(t, m, p, (q, v) => { if (C.antes(q, v)) C.voltaram.push({ p: q, v }); }); return t; }
/** Os avisos disso: até 10 lugares, um por um; mais que isso, uma linha por assunto. */
function jtVoltaramAvisa(C, v) {
  const L = C.voltaram.map(x => { const q = /^M\/banco\/([^/]+)\/(.*)$/.exec(x.p); if (!q) return { p: x.p, ficou: /^S\/recs\//.test(x.p) ? x.v.qPed : x.v }; return ((v.banco || {})[q[1]] || []).some(z => jtLista('M/banco/x')[1](z) === q[2]) ? { p: 'M/banco/' + q[1] + '/' + s_(x.v.forn), ficou: jtTaraTxt(x.v) } : null; }).filter(x => x && jtOnde(x.p)), G = {};
  if (L.length <= 10) { L.forEach(x => C.disputas.push({ p: x.p, ficou: x.ficou, saiu: undefined, antigo: 3 })); return; } L.forEach(x => { const g = jtAssunto(x.p); G[g] = (G[g] || 0) + 1; });
  Object.keys(G).forEach(g => C.disputas.push({ p: 'N/' + g + ': ' + jtN(G[g], 'lugar que estava apagado voltou', 'lugares que estavam apagados voltaram') + ' de um PC com o app desatualizado. Se era para apagar, apague de novo.', so: true, antigo: 3 }));
}
/** Este PC acabou de sair do app antigo, que não diz o que foi apagado de propósito: um backup de hoje cedo, ou um Ctrl+Z sem internet, deixa aqui os mesmos buracos (F-561, F-564). Então nada conta como apagado: o que falta aqui volta da nuvem.
    O que voltou vai para "Conferir" (`jtBuracos`), para quem apagou de propósito poder apagar de novo. Devolve { v } quando já decidiu. */
function jtPrimeira(b, m, t, p, C) {
  if (jtIgual(m, b)) return { v: t }; if (t === undefined) return { v: m }; if (jtCheio(m)) return jtCheio(t) ? null : { v: m };
  if (!jtCheio(t) || !jtIgual(t, b)) return { v: t }; if (jtObj(t) && !JT_INTEIRO.test(p)) return { v: jtCampos(b, {}, t, p, C) };
  C.buracos.push({ p, v: typeof t === 'object' ? 'o da nuvem' : t, n: Array.isArray(t) ? t.length : 1 }); return { v: t };
}
/** O que faltava neste PC e voltou da nuvem: até 3 lugares, um por um; mais que isso, uma linha por assunto (F-567). `so`: a linha já é a frase inteira. */
function jtBuracos(C) {
  const L = (C.buracos || []).filter(x => jtOnde(x.p)), G = {}; if (L.length <= 3) { L.forEach(x => C.disputas.push({ p: x.p, ficou: x.v, saiu: undefined })); return; }
  L.forEach(x => { const g = jtAssunto(x.p); G[g] = (G[g] || 0) + (x.n || 1); });
  Object.keys(G).forEach(g => jtFrase(C, g === 'Pedido' ? 'Pedido: ' + jtN(G[g], 'linha que um PC tinha tirado voltou', 'linhas que um PC tinha tirado voltaram') + '. Se saiu um PDF novo, importe de novo.' : g + ': ' + jtN(G[g], 'lugar que um PC não tinha voltou', 'lugares que um PC não tinha voltaram') + ' da nuvem. Se alguém apagou de propósito, apague de novo.'));
}
/** Número que ficou contra o de uma versão atrasada do app antigo: uma linha para cada, com os dois valores. A lista vai pela nuvem e é lida em todos os PCs: nada de "deste PC" no texto (F-576).
    O que passa de 150 (a lista guarda 200) vira uma frase por assunto. */
function jtDuvida(C) {
  const L = C.duvida.filter(x => jtOnde(x.p)), G = {}; L.slice(0, 150).forEach(x => C.disputas.push(x)); L.slice(150).forEach(x => { const g = jtAssunto(x.p); G[g] = (G[g] || 0) + 1; });
  Object.keys(G).forEach(g => jtFrase(C, g + ': mais ' + jtN(G[g], 'lugar tinha', 'lugares tinham') + ' outro valor num PC com o app desatualizado, que não entrou. Ele está nas cópias do PC que juntou os dois (Cadastros → Backup).'));
}
/** Apagado num PC com o app antigo: o valor fica nos outros, porque o que falta na gravação dele quase sempre é só o que ele ainda não viu. `a` é o último retrato da nuvem que aquele PC com certeza viu (nuvemViuVelho):
    o que estava lá, não veio na gravação dele e continua aqui vai para "Conferir" (F-578, F-579). Mais de 5 de uma vez é PC que ficou sem internet: uma frase por assunto. */
function jtApagouVelho(C, a, t, v, r) {
  if (!a || (r === 'S' && (a.criado || 0) !== (t.criado || 0))) return; const K = new Set(), ja = {}, L = [], G = {}; jtTirados(a, t, r, p => { K.add(p); }); if (!K.size) return;
  jtTirados(v, t, r, (p, x) => { if (!K.has(p)) return; const q = /^M\/banco\/([^/]+)\//.exec(p), p2 = q ? 'M/banco/' + q[1] + '/' + s_(x.forn) : p, o = jtOnde(p2); if (!o || ja[o]) return; ja[o] = 1; L.push({ p: p2, ficou: q ? jtTaraTxt(x) : /^S\/recs\//.test(p) ? x.qPed : x, saiu: undefined, antigo: 2 }); });
  if (L.length <= 5) { L.forEach(x => C.disputas.push(x)); return; } L.forEach(x => { const g = jtAssunto(x.p); G[g] = (G[g] || 0) + 1; });
  Object.keys(G).forEach(g => jtFrase(C, g + ': ' + jtN(G[g], 'lugar faltava', 'lugares faltavam') + ' num PC com o app desatualizado e ' + (G[g] === 1 ? 'ficou como estava' : 'ficaram como estavam') + '. Se alguém apagou naquele PC, apague num PC atualizado.'));
}
const jtN = (n, um, mais) => n + ' ' + (n === 1 ? um : mais), jtFrase = (C, t) => C.disputas.push({ p: 'N/' + t, so: true });
const jtAssunto = p => { const [r, a, b, c] = p.split('/'), dia = d => jtIso(d) ? ' ' + br(d).slice(0, 5) : ''; return r === 'S' ? { recs: 'Pedido', peso: 'Pesagem' }[a] || 'Separação e nomes do turno' : a === 'exp' ? 'Expedição' + dia(c) : a === 'contagem' ? 'Contagem' + dia(b) : a === 'banco' ? 'Tara' : 'Cadastros'; };
/** Sem versão em comum, o que era diferente nos dois lados (C.sem). No turno aberto, um por um. Dia anterior e cadastro: até 10, um por um; mais que isso, uma linha por dia ou assunto (F-570). Pedido diferente não se corrige na tela: pede o PDF. */
function jtSemVersao(C, aberto) {
  const L = (C.sem || []).filter(x => jtOnde(x.p)), R = L.filter(x => /^S\/recs\//.test(x.p)), G = {}, vivo = p => { const d = /^M\/(?:exp\/dias|contagem)\/(\d{4}-\d\d-\d\d)\//.exec(p); return /^S\//.test(p) || (!!d && (aberto || []).indexOf(d[1]) >= 0); };
  const poe = x => C.disputas.push(x), fora = L.filter(x => !vivo(x.p)); L.filter(x => vivo(x.p) && (R.length <= 10 || R.indexOf(x) < 0)).forEach(poe);
  if (C.soUm || R.length > 10) jtFrase(C, 'Pedido: ' + [C.soUm ? jtN(C.soUm, 'linha estava', 'linhas estavam') + ' só num dos PCs (' + (C.soUm === 1 ? 'ficou' : 'ficaram todas') + ')' : '', R.length > 10 ? R.length + ' quantidades eram diferentes (ficou uma delas)' : ''].filter(Boolean).join(' e ') + '. Se saiu um PDF novo, importe de novo.');
  if (fora.length <= 10) { fora.forEach(poe); return; } fora.forEach(x => { const g = jtAssunto(x.p); G[g] = (G[g] || 0) + 1; });
  Object.keys(G).forEach(g => jtFrase(C, g + ': ' + jtN(G[g], 'lugar', 'lugares') + ' com valor diferente em dois PCs. O valor que saiu está na cópia “juntar com a nuvem” (Cadastros → Backup).'));
}
/** Sem versão em comum não dá para saber se o que falta neste PC foi apagado aqui ou lançado pela equipe depois: volta tudo, e uma frase só pede para conferir (F-575). PC vazio não avisa: não tinha o que apagar. */
function jtVieram(C, m, t, p, onde) { const n = C.sem && !C.temBase && jtCheio(m) ? jtSomem(t, m, p) : 0; if (n) jtFrase(C, onde + ': ' + jtN(n, 'lugar que faltava num PC veio', 'lugares que faltavam num PC vieram') + ' da nuvem quando ele atualizou. Se alguém apagou algum número nesse PC antes, confira se não voltou.'); }
/** A data do turno foi corrigida num PC (F-566, F-569). L: um lado que ainda está na data antiga (dl); W: o lado que já está na nova (dw); b: a versão em comum (null: não há); tinha: o que o dia antigo já tinha antes deste turno (S.diaTinha).
    Passa de dl para dw, em L: o que W já levou (sem isto os mesmos KG e paletes ficavam nos dois dias) e o que L lançou depois, sem saber da troca (sem isto ficava preso no dia antigo).
    Com W = {} e b = null ninguém levou nada ainda: vai tudo o que é deste turno. Onde o dia novo já tem valor, fica o dele, o outro continua no dia antigo e C avisa. Mexe em L. */
function jtNaData(L, W, dl, dw, b, tinha, C) {
  const s = (o, k) => jtObj(o) ? o[k] : undefined, tem = jtTem, T = tinha || {}, decide = (v, bv, y0, y1, tv) => ({ levou: !tem(y0) && tem(y1), novo: b ? !jtIgual(v, bv) && (!tem(y0) || jtIgual(y0, bv)) : !tem(y0) && !jtIgual(v, tv) });
  const passa = (a, b0, w0, w1, z, t, p) => Object.keys(a).forEach(k => { const v = a[k], bv = s(b0, k), y0 = s(w0, k), y1 = s(w1, k), tv = s(t, k), q = p + '/' + k; if (!tem(v)) return;
    if (jtObj(v)) { const o = jtObj(z[k]) ? z[k] : {}; passa(v, bv, y0, y1, o, tv, q); if (tem(o)) z[k] = o; if (!tem(v)) delete a[k]; return; }
    const li = Array.isArray(v) && jtLista(q); if (li) { const M_ = x => jtPorChave(Array.isArray(x) ? x : [], li[1]), B = M_(bv), A0 = M_(y0), A1 = M_(y1), T_ = M_(tv), Z = M_(z[k]), fica = [], vai = [];   // linha a linha (Frigorífico)
      M_(v).forEach((x, c) => { const d = decide(x, B.get(c), A0.get(c), A1.get(c), T_.get(c)); if (!d.levou && !d.novo) fica.push(x); else if (!Z.has(c)) { vai.push(x); if (b && B.has(c) && A0.has(c)) fica.push(B.get(c)); } else if (!(d.levou && jtIgual(Z.get(c), x))) fica.push(x); }); if (vai.length) z[k] = (z[k] || []).concat(vai); if (fica.length) a[k] = fica; else delete a[k]; return; }
    const d = decide(v, bv, y0, y1, tv); if (!d.levou && !d.novo) return;
    if (tem(z[k])) { if (jtIgual(z[k], v)) { if (d.levou) delete a[k]; } else if (d.novo && C) C.disputas.push({ p: q, ficou: z[k], saiu: v }); return; }
    z[k] = v; if (b && tem(bv) && tem(y0)) a[k] = bv; else delete a[k]; });
  const dia = (fn, t, p) => { const D = fn(L), a = D[dl]; if (!jtObj(a)) return; const z = D[dw] || {}, auto = a.auto, tinhaL = s(t, 'L'), era = {}; Object.keys(a.L || {}).forEach(l => { era[l] = jtTxt(a.L[l]); }); if (auto) delete a.auto;
    passa(a, fn(b)[dl], fn(W)[dl], fn(W)[dw], z, t, p + dw);
    // o que a Expedição calculou sozinha acompanha a loja: sem isto o KG calculado passava por digitado no dia novo
    if (jtObj(auto)) { Object.keys(auto).forEach(l => { if (s(tinhaL, l) !== undefined && jtTxt(s(a.L, l)) === era[l]) return; if (b && s(s(fn(W)[dl], 'auto'), l) && jtTxt(s(a.L, l)) === era[l]) return; z.auto = z.auto || {}; if (!z.auto[l]) z.auto[l] = auto[l]; delete auto[l]; }); if (Object.keys(auto).length) a.auto = auto; }
    if (tem(z)) D[dw] = z; if (!tem(a)) delete D[dl]; };
  dia(o => jtExp(o), { L: T.L, rend: T.rend }, 'M/exp/dias/'); dia(o => (o || {}).contagem || {}, T.cont, 'M/contagem/');
  return L;
}
/** O Controle de pedidos tem outra regra: o dia é de quem enviou, e quem corrige a data já troca as linhas dele. Aqui passa de dl para dw a linha que W já tirou de dl e pôs em dw, e a que L enviou depois da versão em comum. */
function jtCpNaData(L, W, dl, dw, b) {
  const k = r => [r[4], r[5], r[6]].join('|'), no = (o, d) => new Set(((o || {}).cp || []).filter(r => jtIso(r[0]) === d).map(k)), A = no(W, dl), B = no(W, dw), E = no(b, dl), ja = no(L, dw); if (!(L || {}).cp) return;
  L.cp = L.cp.filter(r => { if (jtIso(r[0]) !== dl || A.has(k(r)) || !(B.has(k(r)) || (b && !E.has(k(r))))) return true; if (ja.has(k(r))) return false; r[0] = br(dw); return true; });
}
/** A linha do Controle que W tirou de um dia e pôs em outro foi mudada de data, não apagada: muda também em cada um dos outros. Sem isto, se alguém reenviasse o Controle no dia antigo, o pedido inteiro ficava nos dois dias (F-569).
    Enviado pela primeira vez nos dois lados, cada um numa data: vale a do turno (fica). Só com número de pré, que é de um pedido só; o item “sem pré” pode ser mesmo de dois dias. */
function jtCpMudou(b, W, outros, fica) {
  const k = r => [r[4], r[5], r[6]].join('|'), por = o => { const X = new Map(); ((o || {}).cp || []).forEach(r => { const c = k(r); if (!X.has(c)) X.set(c, new Set()); X.get(c).add(r[0]); }); return X; }, B = por(b), N = por(W), foi = new Map();
  B.forEach((D, c) => { const w = N.get(c); if (!w) return; const novo = [...w].find(d => !D.has(d)); if (novo) D.forEach(d => { if (!w.has(d)) foi.set(d + '|' + c, novo); }); });
  const f = fica && br(fica), nos2 = (r, c) => f && r[0] !== f && /\d/.test(s_(r[5])) && !B.has(c) && N.has(c) && N.get(c).has(f) && !N.get(c).has(r[0]) ? f : '';
  outros.forEach(o => { const ja = por(o); o.cp = (o.cp || []).filter(r => { const c = k(r), d = foi.get(r[0] + '|' + c) || nos2(r, c); if (!d) return true; if (ja.get(c).has(d)) return false; r[0] = d; return true; }); });
}
/** Em que data está cada lado dos cadastros: [{ de, para, daqui, tinha, fechado }], um por lado que ainda não está em `fica`; { base: true } quando só a versão em comum ficou para trás.
    S: o turno deste PC; dia: o turno da nuvem; t, b: os cadastros da nuvem e a versão em comum (turnoDe diz de que turno e data são; o app antigo não diz, e vale a data do turno da nuvem). */
function jtDatas({ S, dia, t, b, fica, deOutro }) {
  const meu = S.criado || 0, data = o => { const [c, d] = String((o || {}).turnoDe || '').split('|'); return d ? (Number(c) === meu ? d : '') : null; }, tinha = (s, x) => ((s || {}).diaTinha || {})[x], L = [];
  const la = data(t) === null ? (dia && (dia.criado || 0) === meu ? dia.turno : '') : data(t), db = data(b);
  if (la && la !== fica) L.push({ de: la, para: fica, daqui: false, tinha: tinha(dia, la), fechado: deOutro(la) });
  if (S.turno !== fica) L.push({ de: S.turno, para: fica, daqui: true, tinha: tinha(S, S.turno), fechado: deOutro(S.turno) });
  if (db && db !== fica && !L.some(o => o.de === db)) L.push({ de: db, para: fica, base: true });
  return L;
}
/** A data nova do turno chegou antes dos lançamentos de quem a corrigiu: passa para ela, em M, tudo o que é deste turno. B: os últimos cadastros vindos da nuvem; se já eram da data nova, eles dizem o que fica no dia antigo. */
function jtDataChega(M, B, S, para, deOutro, C) { B = B || {}; const so = deOutro || String(B.turnoDe || '') === (S.criado || 0) + '|' + para; jtCpNaData(M, so ? B : {}, S.turno, para, B); return jtNaData(M, so ? B : {}, S.turno, para, so ? B : null, (S.diaTinha || {})[S.turno], C); }
/** Tem alguma coisa de verdade? Viagem com os caminhões em branco não conta. */
const jtTem = v => jtObj(v) ? Object.values(v).some(jtTem) : Array.isArray(v) ? v.some(jtTem) : v !== undefined && v !== null && v !== '';
/** Cada lugar em que `d` ficou diferente de `a`, com o valor de antes. Os mesmos caminhos do jtUm. */
function jtDifs(a, d, p, fn) {
  if (jtIgual(a, d)) return;
  if (!JT_INTEIRO.test(p)) {
    if (jtObj(a) && jtObj(d)) { Object.keys(a).forEach(k => { if (k !== '__proto__') jtDifs(a[k], d[k], p + '/' + k, fn); }); return; }
    if (Array.isArray(a) && Array.isArray(d)) { const L = jtLista(p); if (JT_CAMINHOES.test(p) || JT_VIAGENS.test(p)) { a.forEach((x, i) => jtDifs(x, d[i], p + '/' + i, fn)); return; } if (L) { const D = jtPorChave(d, L[1]); jtPorChave(a, L[1]).forEach((x, k) => jtDifs(x, D.get(k), p + '/' + k, fn)); return; } }
  }
  if (a !== undefined && d !== undefined) fn(p, a);
}
/** Cada lugar preenchido em `a` que não existe mais em `d`, com o valor que tinha (F-572). */
function jtTirados(a, d, p, fn) {
  if (!jtCheio(a) || jtIgual(a, d)) return; if (!JT_INTEIRO.test(p)) {
    if (jtObj(a) && (d === undefined || jtObj(d))) { Object.keys(a).forEach(k => { if (k !== '__proto__') jtTirados(a[k], (d || {})[k], p + '/' + k, fn); }); return; }
    if (Array.isArray(a) && (d === undefined || Array.isArray(d))) { if (JT_CAMINHOES.test(p) || JT_VIAGENS.test(p)) { a.forEach((x, i) => jtTirados(x, (d || [])[i], p + '/' + i, fn)); return; }
      const L = jtLista(p); if (L) { if (L[2] === 'soma') return; const D = jtPorChave(d || [], L[1]); jtPorChave(a, L[1]).forEach((x, k) => { if (!D.has(k)) fn(p + '/' + k, x); }); return; } } }
  if (!jtCheio(d)) fn(p, a);
}
/** O app antigo gravou por cima, e a base passou a ser a versão dele. Onde o daqui é igual ao que a nuvem tinha antes dele (`a`), ninguém mexeu aqui: a base volta a ser aquele valor (F-572). Sem isso, este PC achava que tinha lançado de novo o que outro PC apagou. */
function jtBaseDe(b, a, m, p) {
  if (a === undefined || m === undefined || m === b) return b;
  if (!jtTemDentro(m, a, p)) return (b === undefined || b === '') && jtIgual(m, a) ? a : b;   // só onde a versão do velho não tem nada: o valor diferente dele este PC já viu e recusou
  if (jtObj(m)) { const B = jtObj(b) ? b : {}; let r = B; for (const k of Object.keys(a)) { const x = B[k]; if (k === '__proto__' || m[k] === undefined || (x !== undefined && x !== '' && typeof x !== 'object')) continue; const v = jtBaseDe(x, a[k], m[k], p + '/' + k); if (v === x) continue; if (r === B) r = Object.assign({}, B); r[k] = v; } return r === B && b === undefined ? b : r; }
  if (Array.isArray(b) && b.length === m.length && b.every((x, i) => jtIgual(x, m[i]))) return b; const L = jtLista(p); if (!L) { const Z = Array.isArray(b) ? b : []; return Array.from({ length: Math.max(Z.length, m.length) }, (_, i) => { const v = jtBaseDe(Z[i], a[i], m[i], p + '/' + i); return v === undefined ? (JT_VIAGENS.test(p) ? [] : {}) : v; }); }   // viagens e caminhões valem pelo lugar (F-574)
  const B = jtPorChave(Array.isArray(b) ? b : [], L[1]), D = jtPorChave(m, L[1]); jtPorChave(a, L[1]).forEach((x, k) => { const v = jtBaseDe(B.get(k), x, D.get(k), p + '/' + k); if (v !== undefined) B.set(k, v); }); return [...B.values()];
}
/** A versão que chegou não viu a última deste PC (`b`), só uma de antes (`a`). O que ninguém mexeu aqui desde `b` parte de `a`; o que foi trocado ou apagado aqui depois parte de `b`. */
function jtBaseFora(b, a, m, p) {
  if (jtIgual(m, b)) return a; if (m === undefined || b === undefined || !jtTemDentro(m, b, p)) return b;
  if (jtObj(m)) { const A = jtObj(a) ? a : {}, r = {}; Object.keys(Object.assign({}, A, b)).forEach(k => { const v = k === '__proto__' ? undefined : jtBaseFora(b[k], A[k], m[k], p + '/' + k); if (v !== undefined) r[k] = v; }); return r; }
  const L = jtLista(p); if (!L) return m.map((x, i) => jtBaseFora(b[i], (Array.isArray(a) ? a : [])[i], x, p + '/' + i)).concat(b.slice(m.length));   // viagens e caminhões valem pelo lugar (F-574)
  const A = jtPorChave(Array.isArray(a) ? a : [], L[1]), B = jtPorChave(b, L[1]), D = jtPorChave(m, L[1]), r = [];
  new Set([...A.keys(), ...B.keys()]).forEach(k => { const v = jtBaseFora(B.get(k), A.get(k), D.get(k), p + '/' + k); if (v !== undefined) r.push(v); }); return r;
}
/** De `a`, só o que continua igual ao que está neste PC (`m`). O que foi trocado, apagado ou lançado de novo aqui sai. */
function jtSoIgual(a, m, p) {   // passa por tudo uma vez só e devolve o próprio `a` quando nada mudou: roda a cada envio
  if (a === m) return a; if (a === undefined || m === undefined || !jtTemDentro(m, a, p)) return jtIgual(a, m) ? a : undefined;
  if (jtObj(a)) { let r = a; for (const k of Object.keys(a)) { const x = a[k], y = m[k]; if (x === y) continue; const v = typeof x !== 'object' || x === null || k === '__proto__' ? undefined : jtSoIgual(x, y, p + '/' + k); if (v === x) continue; if (r === a) r = Object.assign({}, a); if (v === undefined) delete r[k]; else r[k] = v; } return r; }
  if (a.length === m.length && a.every((x, i) => jtIgual(x, m[i]))) return a; const L = jtLista(p); if (!L) return a.map((x, i) => jtSoIgual(x, m[i], p + '/' + i));
  const D = jtPorChave(m, L[1]), r = []; jtPorChave(a, L[1]).forEach((x, k) => { const v = jtSoIgual(x, D.get(k), p + '/' + k); if (v !== undefined) r.push(v); }); return r;
}
/** De que versão parte a junção, e se dá para confiar nela. B.tinha: o que este PC tinha igual a uma versão que os outros também viram, antes de mandar a dele ou de o app antigo gravar por cima. */
function jtPartida(B, vv, quando, m, r) {   // quando: a hora da gravação; 0 = foi o app antigo que gravou
  const sid = !!quando;
  const T = B.tinha, era = B.cv || B.vv, mesmo = (x, y) => !!x && !!y && (r === 'S' ? x.criado === y.criado && x.turno === y.turno : x.turnoDe === y.turnoDe), confia = B.v !== undefined && jtDescende(era, vv);
  const veioVelho = B.v !== undefined && !!sid && ((vv || {}).velho || 0) > ((era || {}).velho || 0), comVelho = veioVelho || (sid && B.v !== undefined && (!!(T && T.velho) || quando - ((vv || {}).velho || 0) < 864e5));   // há um PC com o app antigo gravando: o que volta a aparecer depois de apagado vai para "Conferir"
  if (!T || !sid || B.v === undefined || (confia && !T.velho) || !jtDescende(T.vv, vv) || !mesmo(T.v, B.v) || !mesmo(T.v, m)) return { b: B.v, confia, comVelho, veioVelho };
  return { b: confia ? jtBaseDe(B.v, T.v, m, r) : jtBaseFora(B.v, T.v, m, r), confia: true, comVelho, veioVelho };
}
/** O `tinha` depois de receber uma versão (vv, sid) ou de mandar a deste PC (mandou). m: como ficou aqui. Quem gravou depois de ver tudo isto encerra a lembrança. */
function jtTinha(B, vv, sid, m, r, mandou) {
  if (B.v === undefined) return undefined; const T = B.tinha; if (!mandou && sid && (jtDescende(B.cv || B.vv, vv) || (T && jtDescende(T.vv, vv)))) return undefined;
  if (!T && !B.sid) return undefined; return { v: jtSoIgual(T ? T.v : B.v, m, r), vv: T ? T.vv : B.cv || B.vv, velho: !!(T && T.velho) || (!mandou && !sid) };
}
function jtCampos(b, m, t, p, C) {
  const r = {}; Object.keys(m).concat(Object.keys(t).filter(k => m[k] === undefined)).forEach(k => { if (k === '__proto__') return; const v = jtUm(b[k], m[k], t[k], p + '/' + k, C); if (v !== undefined) r[k] = v; }); return r;
}
function jtLinhas(b, m, t, p, L, C) {
  const B = jtPorChave(b, L[1]), A = jtPorChave(m, L[1]), T = jtPorChave(t, L[1]), r = [], soma = L[2] === 'soma';
  if (C.sem && !C.temBase && p === 'S/recs' && A.size && T.size) C.soUm = [...T.keys()].filter(k => !A.has(k)).length + [...A.keys()].filter(k => !T.has(k)).length;   // F-567: um dos dois pedidos é o velho, e não dá para saber qual
  const um = k => { if (C.primeira && !soma && !A.has(k) && T.has(k) && jtIgual(T.get(k), B.get(k))) { C.buracos.push({ p: p + '/' + k, v: p === 'S/recs' ? T.get(k).qPed : T.get(k) }); r.push(T.get(k)); return; }
    const v = soma ? (A.has(k) ? A.get(k) : T.get(k)) : jtUm(B.get(k), A.get(k), T.get(k), p + '/' + k, C); if (v !== undefined) r.push(v); };
  T.forEach((x, k) => um(k)); A.forEach((x, k) => { if (!T.has(k)) um(k); }); return r;
}

/* As viagens da Contagem não têm número: valem pelo lugar (2ª viagem, 3º caminhão). F-500: dois PCs que puseram caminhões
   diferentes no mesmo lugar vazio ficam com os dois; o deste PC vai para o próximo lugar vago. */
const JT_VIAGENS = /^M\/contagem\/[^/]+\/viagens$/, JT_CAMINHOES = /^M\/contagem\/[^/]+\/viagens\/\d+$/;
function jtViagens(b, m, t, p, C) { const r = []; for (let i = 0; i < Math.max(m.length, t.length); i++) { const v = jtUm(b[i], m[i], t[i], p + '/' + i, C); if (v !== undefined) r.push(v); } return r; }
function jtCaminhoes(b, m, t, p, C) {
  // quem pôs outro caminhão aqui pode não ter visto o deste PC, porque o app antigo gravou por cima: ficam os dois, e Conferir mostra
  const semVer = i => !C.confia && C.temBase && C.comVelho && !(C.antes && C.antes(p + '/' + i + '/cam', t[i].cam));
  const mudou = (x, y) => tem(x) && tem(y) && cam(x) !== cam(y) && String(x.lojas || '') !== String(y.lojas || ''), outro = i => tem(m[i]) && tem(t[i]) && !jtIgual(m[i], t[i]) && ((mudou(m[i], b[i]) && !jtIgual(t[i], b[i])) || (mudou(t[i], b[i]) && (!jtIgual(m[i], b[i]) || semVer(i))));   // um tirou o caminhão e pôs outro no lugar, o outro mexeu no que estava: são dois caminhões. Só a placa corrigida continua o mesmo
  // um limpou o lugar e o outro mexeu no caminhão: fica o caminhão inteiro, não só o campo mexido (F-574)
  const inteiro = i => { if (tem(m[i]) === tem(t[i])) return null; const x = tem(m[i]) ? m[i] : t[i], ja = k => !!C.antes && C.antes(p + '/' + i + '/' + k, x[k]); if (x === t[i] && x.cam && x.lojas && ja('cam') !== ja('lojas')) return x; if (!tem(b[i])) return tem(m[i]) ? x : null; if (x === m[i] && !C.confia && !C.primeira) return x;   // linha em branco que o app antigo mandou não tira o caminhão: como o peso que falta lá, fica o daqui
    if (jtIgual(x, b[i]) || (x === t[i] && !C.confia)) return null; C.disputas.push({ p: p + '/' + i + '/lojas', ficou: x.lojas, saiu: '' }); return x; };
  const r = [], sobra = [], tem = x => !!x && [x.cam, x.lojas].some(y => String(y || '').trim()), cam = x => String(x.cam || '').replace(/\W/g, '').toUpperCase();
  for (let i = 0; i < Math.max(m.length, t.length); i++) { const novo = !tem(b[i]) && tem(m[i]) && tem(t[i]) && !jtIgual(m[i], t[i]) && !(cam(m[i]) && cam(m[i]) === cam(t[i])) || outro(i); if (novo) { sobra.push(m[i]); if (tem(b[i]) && jtIgual(m[i], b[i])) C.disputas.push({ p: p + '/' + i + '/lojas', ficou: t[i].cam + ' e ' + m[i].cam, saiu: '' }); } if (novo && jtVeDeNovo(C)) jtVoltou(t[i], p + '/' + i, C); const v = novo ? t[i] : inteiro(i) || jtUm(b[i], m[i], t[i], p + '/' + i, C); if (v !== undefined) r.push(v); }
  sobra.filter(x => !r.some(y => jtIgual(x, y))).forEach(x => { const k = r.findIndex(y => !tem(y)); if (k >= 0) r[k] = x; else r.push(x); });
  // a junção não põe o mesmo caminhão duas vezes na viagem: fica o que mudou
  const reps = L => { const n = {}; L.forEach(x => { if (tem(x) && cam(x)) n[cam(x)] = (n[cam(x)] || 0) + 1; }); return n; }, M = reps(m), T = reps(t), R = reps(r);
  Object.keys(R).filter(k => R[k] > Math.max(M[k] || 0, T[k] || 0)).forEach(k => { const is = r.map((x, i) => i).filter(i => tem(r[i]) && cam(r[i]) === k), velho = x => b.some(y => jtIgual(x, y)) || (C.antes && is.some(i => C.antes(p + '/' + i + '/lojas', x.lojas))), sai = is.find(i => velho(r[i])), q = sai === undefined ? is[is.length - 1] : sai, fica = is.find(i => i !== q);
    if (!jtIgual(r[q], r[fica])) C.disputas.push({ p: p + '/' + fica + '/lojas', ficou: r[fica].lojas, saiu: r[q].lojas }); r[q] = { cam: '', lojas: '' }; });
  return r;
}

/* ---------- dias inteiros: o que nunca some em lote ---------- */
const jtIso = d => { const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(d || ''); return m ? m[3] + '-' + m[2] + '-' + m[1] : /^\d{4}-\d\d-\d\d$/.test(d || '') ? d : ''; };
const jtCheio = v => jtObj(v) ? Object.values(v).some(jtCheio) : Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== '';
const jtExp = M => ((M || {}).exp || {}).dias || {};
/** Dias com dado em cada parte dos cadastros. */
function jtDias(M) {
  M = M || {}; const c = o => Object.keys(o || {}).filter(d => jtIso(d) && jtCheio(o[d]));
  return { exp: Object.keys(jtExp(M)).filter(d => jtCheio((jtExp(M)[d] || {}).L)), contagem: c(M.contagem), hist: (M.hist || []).map(h => h.turno), cp: [...new Set((M.cp || []).map(r => r[0]))] };
}
/** O dia mais novo já trabalhado (fechado ou contado na Expedição). Serve para saber qual lado está mais adiantado. */
function jtUltimoDia(M, menos) { const D = jtDias(M); return D.exp.concat(D.contagem, D.hist.map(jtIso), D.cp.map(jtIso)).filter(d => d && (menos || []).indexOf(d) < 0).sort().pop() || ''; }
/** Devolve a `r` os dias inteiros que estão em `de` e faltam nele, se forem `min` ou mais. Devolve quantos dias voltaram. */
function jtDiasDeVolta(r, de, min) {
  const cop = v => v === undefined ? v : JSON.parse(JSON.stringify(v));
  const A = jtDias(r), D = jtDias(de), falta = {}; Object.keys(D).forEach(k => { const tem = new Set(A[k]); falta[k] = D[k].filter(d => !tem.has(d)); });
  const dias = new Set(Object.keys(falta).flatMap(k => falta[k].map(jtIso))); if (dias.size < (min || 1)) return 0;
  if (falta.exp.length) { r.exp = r.exp || {}; r.exp.dias = r.exp.dias || {}; falta.exp.forEach(d => { r.exp.dias[d] = cop(de.exp.dias[d]); }); }
  if (falta.contagem.length) { r.contagem = r.contagem || {}; falta.contagem.forEach(d => { r.contagem[d] = cop(de.contagem[d]); }); }
  if (falta.hist.length) r.hist = (r.hist || []).concat(cop(de.hist.filter(h => falta.hist.indexOf(h.turno) >= 0)));
  if (falta.cp.length) r.cp = (r.cp || []).concat(cop(de.cp.filter(x => falta.cp.indexOf(x[0]) >= 0)));
  dias.forEach(d => ['memHist', 'mediasDias'].forEach(k => { if (de[k] && de[k][d] && !(r[k] || {})[d]) { r[k] = r[k] || {}; r[k][d] = cop(de[k][d]); } }));
  jtOrdem(r); return dias.size;
}
/** Listas na ordem em que o app as guarda. */
function jtOrdem(M) {
  const d = x => jtIso(String(x || '').slice(0, 10)), c = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  if (M.cp) M.cp = M.cp.slice().sort((a, b) => c(d(a[0]), d(b[0])) || Number(a[4]) - Number(b[4]) || String(a[7] || '').localeCompare(String(b[7] || '')));
  if (M.hist) M.hist = M.hist.slice().sort((a, b) => c(d(a.turno), d(b.turno))).slice(-400); if (M.hm) M.hm = M.hm.slice().sort((a, b) => c(d(a[0]), d(b[0])));
  if (M.pontosCfgHist) M.pontosCfgHist = M.pontosCfgHist.slice().sort((a, b) => c(a.em, b.em)).slice(-200); if (M.disputas) { const L = M.disputas.slice().sort((a, b) => c(a.em, b.em)), q = L.filter(x => x.antigo).slice(-200), n = L.filter(x => !x.antigo).slice(-200), fica = new Set(q.concat(n)); M.disputas = L.filter(x => fica.has(x)); }
  return M;
}

/* ---------- cada tipo de dado ---------- */
const jtSem = (o, k) => { const r = Object.assign({}, o); k.forEach(x => delete r[x]); return r; };
/** O que é de cada PC e não vai para a nuvem: o controle do Drive e o cálculo que está sendo digitado no Rendimento (dois rascunhos misturados dariam uma peça que não existe; os salvos vão para todos). */
function jtSoDados(o) { if (!o) return o; const r = jtSem(o, ['drive', 'bkIgnorar']); if (r.rend && r.rend.atual !== undefined) r.rend = jtSem(r.rend, ['atual']); return r; }
/** O dia em que a regra por item começou (M.ptsItem.desde): cada PC que ainda não tem a data marca a do próprio turno, sozinho (`ptsIniciar`). Um PC que o app antigo deixou sem ela marcava a de hoje, passava por cima nos outros, e os dias do meio mudavam de regra (F-623, 02/01).
    Então a data nunca some e só muda quando alguém muda na tela. Vale, nesta ordem: a mudança que o outro lado ainda não viu (não depende do relógio: quem corrigiu depois de ver tem as duas linhas em pontosCfgHist); a mudada na tela (`mao`) sobre a marcada sozinha; entre duas marcadas sozinhas, a que foi marcada primeiro (`em`; sem hora é a da v0.29.46, mais velha), e não a do dia menor: um PC que ficou com o turno de ontem aberto marcava ontem e mudava o dia já fechado.
    Os valores da regra (cfg) seguem o mesmo; mudados dos dois lados, juntam valor por valor, e voltar ao padrão também é mudança (F-624).
    A escolha dá o mesmo resultado em qualquer PC: se cada um ficasse com o seu, um mandaria para o outro sem parar. */
function jtRegraDesde(b, m, t, v, C) {
  const I = o => (o || {}).ptsItem || {}, a = I(m), d = I(t), nK = c => Object.keys(c || {}).length, txt = o => JSON.stringify(Object.keys(o || {}).sort().map(k => [k, o[k]])); if (!a.desde && !d.desde && !nK(a.cfg) && !nK(d.cfg)) return;
  const so = (x, y, r) => (x.pontosCfgHist || []).filter(e => r.test(e.regra) && !(y.pontosCfgHist || []).some(z => jtIgual(z, e))), DATA = /^Por item: vale a partir de/, VALOR = /^Por item, /, hora = L => L.map(e => s_(e.em)).sort().pop() || '';
  const dM = so(m, t, DATA), dT = so(t, m, DATA), vM = so(m, t, VALOR).length, vT = so(t, m, VALOR).length, ult = ((v.pontosCfgHist || []).filter(e => DATA.test(e.regra)).pop() || {}).para, mao = x => !!x.mao || br(x.desde) === ult;
  // a ordem entre duas datas que os dois lados já conhecem: -1 = vale x
  const ordem = (x, y) => mao(x) !== mao(y) ? (mao(x) ? -1 : 1) : s_(x.em) !== s_(y.em) ? ((s_(x.em) < s_(y.em)) !== mao(x) ? -1 : 1) : x.desde !== y.desde ? (x.desde < y.desde ? -1 : 1) : x.mao ? -1 : 1;
  const so1 = !a.desde ? d : !d.desde ? a : null, hM = hora(dM), hT = hora(dT), fica = so1 || (a.desde === d.desde ? (ordem(a, d) < 0 ? a : d) : dM.length && dT.length && hM !== hT ? (hM > hT ? a : d) : dM.length && !dT.length ? a : dT.length && !dM.length ? d : ordem(a, d) < 0 ? a : d);
  ['disputas', 'duvida', 'voltaram', 'buracos', 'sem'].forEach(k => { if (C[k]) C[k] = C[k].filter(x => !/^M\/ptsItem(\/|$)/.test(x.p)); });
  const cfg = vM && vT ? jtCampos(I(b).cfg || {}, a.cfg || {}, d.cfg || {}, 'M/ptsItem/cfg', C) : vM ? a.cfg : vT ? d.cfg : nK(a.cfg) !== nK(d.cfg) ? (nK(a.cfg) > nK(d.cfg) ? a.cfg : d.cfg) : txt(a.cfg) < txt(d.cfg) ? a.cfg : d.cfg;
  if (dM.length && dT.length && a.desde && d.desde && a.desde !== d.desde) C.disputas.push({ p: 'M/ptsItem/desde', ficou: fica.desde, saiu: (fica === a ? d : a).desde });
  v.ptsItem = {}; ['desde', 'em', 'mao'].forEach(k => { if (fica[k]) v.ptsItem[k] = fica[k]; }); if (nK(cfg)) v.ptsItem.cfg = Object.assign({}, cfg);
}
/** Cadastros (M). x: { b, m, t, confia, antiga: gravada por app sem o registro de versões, prefere }. */
function jtCadastros(x) {
  const f = jtSoDados, m = f(x.m); let b = f(x.b), t = f(x.t); const C = { confia: !!(x.confia && b), temBase: !!b, disputas: [], buracos: [], duvida: [], voltaram: [], perdeu: 0, antes: x.antes, comVelho: x.comVelho, veioVelho: x.veioVelho };
  const solta = o => o && Object.assign(jtSem(o, []), JSON.parse(JSON.stringify({ exp: o.exp, contagem: o.contagem, cp: o.cp })));
  // os dois lados ainda na data antiga (a data nova chegou antes dos lançamentos de quem a corrigiu): ninguém levou nada, e vai tudo o que é do turno
  const dt = (x.data || []).filter(o => !o.base), soB = (x.data || []).find(o => o.base), tudo = dt.length === 2 && dt[0].de === dt[1].de && !dt[0].fechado;
  if (tudo) { const { de, para } = dt[0], la = dt.find(o => !o.daqui), aqui = dt.find(o => o.daqui), tinha = aqui.tinha || la.tinha, b0 = b; if (b) b = jtNaData(solta(b), {}, de, para, null, tinha); t = jtNaData(solta(t), {}, de, para, null, tinha, C); jtNaData(m, {}, de, para, null, tinha, C); if (b0) [m, t].forEach(o => jtCpNaData(o, {}, de, para, b0)); }
  else dt.forEach(({ de, para, daqui, tinha }) => { const vb = x.primeira ? null : b, W = daqui ? t : m, nb = b && jtNaData(solta(b), W, de, para, vb, tinha); if (daqui) { jtNaData(m, W, de, para, vb, tinha, C); jtCpNaData(m, W, de, para, vb); } else { t = jtNaData(solta(t), W, de, para, vb, tinha, C); jtCpNaData(t, W, de, para, vb); } b = nb; });
  // só a versão em comum está na data antiga: sem passar também, o que foi apagado ou trocado no dia novo parecia lançado do outro lado, e voltava
  if (soB && b) [m, t].forEach(W => { b = jtNaData(solta(b), W, soB.de, soB.para, b, undefined); });
  if (b && x.data) { b = solta(b); t = solta(t); const fica = (x.data[0] || {}).para || (x.aberto || [])[0], b1 = { cp: (b.cp || []).map(r => r.slice()) }; jtCpMudou(b1, m, [t, b], fica); jtCpMudou(b1, t, [m, b], fica); }
  if (!x.tv && !x.prefere) C.sem = [];
  C.velha = !C.confia && !!b && (jtUltimoDia(t) < jtUltimoDia(m) || jtFaltam(b, t) > 0); // sem registro da última troca, vale o lado que tem mais dias; o último dia só desempata. Um PC parado há 6 dias que abre o turno de hoje (ou com o relógio adiantado) tem o dia mais novo, mas não tem os do meio (F-535)
  // o dia que está aberto não conta: a primeira loja lançada hoje num PC parado não o deixa mais adiantado que quem corrigiu os dias de trás
  const fM = jtFaltam(t, m, x.aberto), fT = jtFaltam(m, t, x.aberto), uM = jtUltimoDia(m, x.aberto), uT = jtUltimoDia(t, x.aberto); C.prefere = fM !== fT ? (fM > fT ? 'la' : 'aqui') : uM !== uT ? (uM > uT ? 'aqui' : 'la') : x.prefere || 'la';
  if (x.primeira && b) { C.primeira = true; C.faltam = jtFaltam(b, m) + jtSomem(jtSem(b, ['memHist', 'hist', 'hm', 'disputas', 'pontosCfgHist', 'banco']), m, 'M') + Object.keys(b.banco || {}).reduce((n, c) => n + (b.banco[c] || []).filter(y => !((m.banco || {})[c] || []).some(z => normForn(z.forn) === normForn(y.forn))).length, 0); C.prefere = x.atrasado || C.faltam ? 'la' : 'aqui'; }   // tara trocada não é tara que falta
  const v = jtOrdem(jtCampos(b || {}, m, t, 'M', C)); jtRegraDesde(b, m, t, v, C); let voltou = 0; if (!C.confia || C.primeira) jtTaras(m, t, v, C); if (jtVeDeNovo(C)) jtTarasDeVolta(m, t, v, C); C.buracos = C.buracos.filter(y => { const q = /^M\/banco\/([^/]+)\/(.*)$/.exec(y.p); return !q || ((v.banco || {})[q[1]] || []).some(z => jtLista('M/banco/x')[1](z) === q[2]); }); jtBuracos(C); jtDuvida(C); jtApagouVelho(C, (x.data || []).length ? null : x.viuVelho, t, v, 'M'); jtVoltaramAvisa(C, v); new Set(x.aberto || []).forEach(d => { const e = o => (((o.exp || {}).dias || {})[d] || {}).L, c = o => (o.contagem || {})[d], q = br(d).slice(0, 5); jtVieram(C, e(m), e(t), 'M/exp/dias/' + d + '/L', 'Expedição ' + q); jtVieram(C, c(m), c(t), 'M/contagem/' + d, 'Contagem ' + q); }); jtSemVersao(C, x.aberto);
  // nem com a versão certa um lote de dias some: dois dias ou mais que faltam de um lado voltam
  if (C.confia) voltou = Math.max(jtDiasDeVolta(v, m, 2), jtDiasDeVolta(v, t, 2));
  if (x.m.drive) v.drive = x.m.drive; else if (x.t.drive) v.drive = x.t.drive; if (x.m.bkIgnorar) v.bkIgnorar = x.m.bkIgnorar; if ((x.m.rend || {}).atual) v.rend = Object.assign({}, v.rend, { atual: x.m.rend.atual });
  return { v, disputas: C.disputas, perdeu: C.perdeu, velha: C.velha, voltou };
}
/** Banco de tara sem registro da última troca (primeira vez no app novo, ou PC no app antigo mandando por cima): o mesmo fornecedor com um número aqui e outro na nuvem é quase sempre uma correção, não duas taras. Fica a linha de data mais nova e a outra vai para "Conferir"
    (somar as duas punha a tara errada de volta na média). Linha a mais de um dos lados continua: o mesmo fornecedor pode ter várias. */
const jtTaraTxt = x => 'caixa ' + jtValor(x.cx) + (vaz(x.pcs) ? '' : ', ' + jtValor(x.pcs) + ' pç') + (vaz(x.te) ? '' : ', embalagem ' + jtValor(x.te));
function jtTaras(m, t, v, C) {
  const L = jtLista('M/banco/x')[1], nome = x => normForn(x.forn), dia = x => jtIso(x.data) || '', txt = jtTaraTxt;
  Object.keys(m.banco || {}).forEach(c => { const A = m.banco[c] || [], T = (t.banco || {})[c]; if (!Array.isArray(T) || !(v.banco || {})[c]) return;
    const kA = new Set(A.map(L)), kT = new Set(T.map(L)), so = T.filter(y => !kA.has(L(y)));
    A.filter(x => !kT.has(L(x))).forEach(x => { const i = so.findIndex(y => nome(y) === nome(x)); if (i < 0) return; const y = so.splice(i, 1)[0], dx = dia(x), dy = dia(y), velha = jtVeDeNovo(C) && C.antes('M/banco/' + c + '/' + L(y), y), aqui = velha || (dx !== dy ? dx > dy : C.prefere === 'aqui'), sai = aqui ? y : x, fica = aqui ? x : y; if (![x, y].every(z => v.banco[c].some(w => L(w) === L(z)))) return;
      v.banco[c] = v.banco[c].filter(z => L(z) !== L(sai)); C.disputas.push({ p: 'M/banco/' + c + '/' + s_(x.forn), ficou: txt(fica), saiu: txt(sai), ...(velha ? { antigo: 2 } : {}) }); }); });
}
/** A tara trocada aqui volta ao lado da nova quando quem traz é outro PC novo, que a recebeu do app antigo. As duas juntas erram a média: fica a nova, e Conferir mostra a que saiu (F-572). */
function jtTarasDeVolta(m, t, v, C) {
  const L = jtLista('M/banco/x')[1], nome = x => normForn(x.forn);
  Object.keys(t.banco || {}).forEach(c => { const A = (m.banco || {})[c] || [], kA = new Set(A.map(L)), ja = x => C.antes('M/banco/' + c + '/' + L(x), x); if (!Array.isArray(t.banco[c]) || !A.length) return;
    t.banco[c].filter(y => !kA.has(L(y)) && ja(y) && (v.banco[c] || []).some(z => L(z) === L(y))).forEach(y => { const x = A.find(z => nome(z) === nome(y) && !ja(z) && v.banco[c].some(w => L(w) === L(z))); if (!x) return;
      v.banco[c] = v.banco[c].filter(z => L(z) !== L(y)); C.disputas.push({ p: 'M/banco/' + c + '/' + s_(x.forn), ficou: jtTaraTxt(x), saiu: jtTaraTxt(y), antigo: 2 }); }); });
}
function jtFaltam(b, t, menos) { const B = jtDias(b), T = jtDias(t); let n = 0; Object.keys(B).forEach(k => { const s = new Set(T[k]); n += B[k].filter(d => !s.has(d) && (menos || []).indexOf(jtIso(d)) < 0).length; }); return n; }
/** Quantos lugares preenchidos de b não existem em m (linha de lista inteira conta um). Conta lugar por lugar: o total enganava, porque o que foi lançado depois cobria o que faltava (F-558). */
function jtSomem(b, m, p) {
  if (!jtCheio(b)) return 0;
  if (jtObj(b)) return jtObj(m) || !jtCheio(m) ? Object.keys(b).reduce((a, k) => a + jtSomem(b[k], (m || {})[k], p + '/' + k), 0) : 0;
  if (!jtCheio(m)) return Array.isArray(b) ? b.length : 1; if (!Array.isArray(b) || !Array.isArray(m)) return 0;
  if (JT_CAMINHOES.test(p) || JT_VIAGENS.test(p)) return b.reduce((a, x, i) => a + jtSomem(x, m[i], p + '/' + i), 0);
  const L = jtLista(p); if (!L) return 0; const A = jtPorChave(m, L[1]); let n = 0; jtPorChave(b, L[1]).forEach((x, k) => { if (!A.has(k)) n++; }); return n;
}
/** O retrato b serve de comparação para o que está neste PC (m)? Turno aberto antes do da nuvem não é a continuação dele (F-557). */
function jtSegue(k, m, b) {
  return jtObj(m) && jtObj(b) && (k !== 'dia' || (m.criado || 0) >= (b.criado || 0));
}
const jtFolhas = v => jtObj(v) ? Object.values(v).reduce((a, x) => a + jtFolhas(x), 0) : Array.isArray(v) ? v.length : v === undefined || v === null || v === '' ? 0 : 1;
const jtTurnoCheio = s => !!s && (typeof TURNO_NOTAS !== 'undefined' ? TURNO_NOTAS : ['recs', 'fora', 'peso', 'emp', 'colab', 'obs', 'atac', 'desceu', 'desceuMais']).concat('dec').some(k => jtCheio(s[k]));   // a mesma lista do Histórico: faltava o ressuprimento, e o turno sem pedido saía sem cópia (F-512)
/** Soma num lote só o que está em mais de uma chave de S.peso: [[chave, lote]…]. cx(p): as caixas previstas da transferência p, para quem pesou sem contar. A Pesagem e a junção dos PCs usam a mesma conta. */
function jtPesoJunto(L, cx) {
  const o = {}, comPeso = [], comLiq = [], cb = L.map(x => x[1]).filter(d => !vaz(d.H) || !vaz(d.liq) || d.cb !== undefined);
  if (cb.length && cb.every(d => d.cb !== undefined && d.cb === cb[0].cb)) o.cb = cb[0].cb;   // caixa branca só continua se todas as partes eram
  L.forEach(([c, d]) => { const ps = c.split('|')[0].split(' + ');
    ['J', 'K', 'L'].forEach(f => { if (vaz(o[f]) && !vaz(d[f])) o[f] = d[f]; });
    if (!vaz(d.liq)) { o.liq = n_(o.liq) + n_(d.liq); comLiq.push(...ps); }
    if (!vaz(d.H)) { o.H = n_(o.H) + n_(d.H); comPeso.push(...ps); const q = vaz(d.I) ? (cx ? ps.reduce((t, p) => t + cx(p), 0) : '') : n_(d.I); if (q !== '') o.I = n_(o.I) + q; }
    else if (!vaz(d.I)) o.I = n_(o.I) + n_(d.I);
    if (d.pal && d.pal.length) o.pal = (o.pal || []).concat(d.pal); if (!vaz(d.M)) o.M = n_(o.M) + n_(d.M); if (d.ext) o.ext = (o.ext || []).concat(d.ext); if (d.parcial) o.parcial = 1; });
  if (o.pal) o.M = somaPal(o.pal); return { o, comPeso, comLiq };
}
/** O lote é guardado pelos números das transferências ("1335241|cod"). Quando um PC importa mais uma do mesmo produto para a mesma loja, a chave dele muda para "1335241 + 1999999|cod", e quem mexeu no lote sem ter recebido isso ainda grava na antiga.
    Para a junção eram dois lotes: ficavam os dois, a Pesagem somava, e 500 kg viravam 1.000 sem aviso (F-589). Aqui os dois lados e a versão em comum passam para a chave de quem mudou, e a comparação volta a ser campo a campo. Devolve [b, m, t] prontos. */
function jtMesmaChave(b, m, t) {
  const P = [b, m, t].map(x => (x || {}).peso), [B, A, T] = P.map(x => x || {}), pr = k => k.split('|')[0].split(' + '), por = Object.create(null), troca = []; if (!jtObj(A) || !jtObj(T)) return [b, m, t];
  [...new Set([].concat(Object.keys(B), Object.keys(A), Object.keys(T)))].forEach(k => { const c = k.split('|'); if (c.length === 2 && jtObj(A[k] || T[k] || B[k])) (por[c[1]] = por[c[1]] || []).push(k); });
  Object.values(por).forEach(K => { if (K.length < 2) return; let G = [];   // chaves do mesmo produto com transferência em comum: é o mesmo lote
    K.forEach(k => { const p = new Set(pr(k)), liga = G.filter(g => g.some(y => pr(y).some(q => p.has(q)))); G = G.filter(g => liga.indexOf(g) < 0).concat([[k].concat(...liga)]); });
    G.forEach(g => { if (g.length < 2) return; const de = o => g.filter(k => o[k] !== undefined), kb = de(B), ka = de(A), kt = de(T), igual = (x, y) => x.length === y.length && x.every(k => y.indexOf(k) >= 0); if (!ka.length || !kt.length) { const k = ka.length ? ka : kt; if (k.length === 1 && kb.length && !igual(k, kb)) troca.push([k[0], kb, ka, kt, A[k[0]] || T[k[0]]]); return; }   // um lado apagou o lote e o outro só mudou a chave: a versão em comum muda junto, senão o peso apagado voltava (F-593)
      const alvo = igual(ka, kt) ? (igual(ka, kb) ? null : ka) : igual(ka, kb) ? kt : igual(kt, kb) ? ka : Math.max(...ka.map(k => pr(k).length)) > Math.max(...kt.map(k => pr(k).length)) ? ka : kt; if (alvo && alvo.length === 1) troca.push([alvo[0], kb, ka, kt]); }); });
  if (!troca.length) return [b, m, t];
  return [b, m, t].map((x, i) => { if (!x || !jtObj(P[i])) return x; const o = Object.assign({}, P[i]); let foi = false;
    troca.forEach(z => { const q = z[i + 1]; if (!q.length || (q.length === 1 && q[0] === z[0])) return; const v = jtPesoJunto(q.map(k => [k, o[k]])).o; q.forEach(k => { delete o[k]; }); if (!i && z[4] && z[4].parcial) { v.parcial = 1; if (vaz(v.I) && !vaz(z[4].I)) v.I = z[4].I; }   /* a Pesagem põe sozinha, ao juntar: a marca "parcial" e as caixas previstas de quem pesou sem contar */ o[z[0]] = v; foi = true; }); return foi ? Object.assign({}, x, { peso: o }) : x; });
}
/** Turno aberto (S). O mesmo turno (aberto na mesma hora) se junta; turnos diferentes nunca se misturam: fica o mais novo e o outro vai para o Histórico. */
function jtTurno(x) {
  const { b, m, t } = x, C = { confia: !!(x.confia && b), temBase: !!b, disputas: [], buracos: [], duvida: [], voltaram: [], perdeu: 0, antes: x.antes, comVelho: x.comVelho, veioVelho: x.veioVelho, sem: !x.tv && !x.prefere ? [] : null };
  if ((m.criado || 0) === (t.criado || 0) && (m.criado || m.turno === t.turno)) {
    const bb = b && (b.criado || 0) === (m.criado || 0) ? b : null; if (!bb) { C.confia = false; C.temBase = false; }
    C.velha = !C.confia && !!bb && jtFolhas(t) + 3 < jtFolhas(bb); C.prefere = jtFolhas(m) > jtFolhas(t) ? 'aqui' : x.prefere || 'la';
    if (x.primeira && bb) { C.primeira = true; C.faltam = jtSomem(jtSemHora(bb), m, 'S'); C.prefere = x.atrasado || C.faltam ? 'la' : 'aqui'; }
    const [kb, km, kt] = jtMesmaChave(bb, m, t), v = jtCampos(kb || {}, km, kt, 'S', C); jtBuracos(C); jtDuvida(C); jtApagouVelho(C, x.viuVelho, kt, v, 'S'); jtVoltaramAvisa(C, v); ['peso', 'colab', 'atac', 'dec'].forEach(k => jtVieram(C, km[k], kt[k], 'S/' + k, k === 'peso' ? 'Pesagem' : k === 'colab' ? 'Separação' : k === 'atac' ? 'Atacado' : 'Decisões da Triagem')); jtSemVersao(C); return { v, disputas: C.disputas, perdeu: C.perdeu, velha: C.velha };
  }
  const cB = b && b.criado; let fica = cB && cB === t.criado ? 'aqui' : cB && cB === m.criado ? (x.confia || (t.criado || 0) > (m.criado || 0) ? 'la' : 'aqui') : (m.criado || 0) > (t.criado || 0) ? 'aqui' : 'la';
  // turno novo e vazio (ou sem pedido, F-546), aberto por quem nunca viu o turno que está cheio (app antigo, ou PC sem internet), não tira o da equipe da tela (F-534, F-538)
  // a data do vazio anda sozinha às 6h (F-547): com a marca de quem fechou o quê, um dia à frente ainda é a mesma noite; do app antigo, que não deixa marca, só a mesma data ou uma anterior
  // quem fechou certo deixa a marca no turno novo; o app antigo não deixa, mas a data já está no Histórico. Fechado antes das 6h, o turno novo fica com a MESMA data (F-545)
  const novo = fica === 'aqui' ? m : t, cheio = fica === 'aqui' ? t : m, viu = (!!cB && (fica === 'aqui' ? cB === t.criado : !!x.confia && cB === m.criado)) || (novo.fechou || []).indexOf(cheio.criado) >= 0 || (x.hist || []).indexOf(br(cheio.turno)) >= 0;
  const ped = s => (s.recs || []).length + (s.fora || []).length > 0, menos = jtTurnoCheio(cheio) && (!jtTurnoCheio(novo) || (ped(cheio) && !ped(novo))), frente = Math.round((Date.parse(novo.turno + 'T12:00:00Z') - Date.parse(cheio.turno + 'T12:00:00Z')) / 864e5);
  if (!x.tv && menos && ((!viu && frente <= (novo.fechou ? 1 : 0)) || (cheio === m && x.prefere === 'aqui'))) fica = fica === 'aqui' ? 'la' : 'aqui';
  // "quem fechou já guardou" só vale se quem fechou tinha visto este turno: o app antigo fecha o que está na tela DELE
  const sai = fica === 'aqui' ? t : m, jaGuardado = b && x.confia && ((sai.recs || []).length > 0 || (sai.fora || []).length > 0) && jtIgual(jtSemHora(sai), jtSemHora(b));   // quem fechou o turno só guarda o que tem pedido
  return { v: fica === 'aqui' ? m : t, disputas: [], perdeu: 0, outroTurno: true, fica, guardar: jtTurnoCheio(sai) && !jaGuardado ? sai : null };
}
const jtSemHora = s => jtSem(s || {}, ['fechou', 'mcTs', 'resp', 'turnoPerg', 'diaTinha', 'diaAntes', 'diaSobra']);
/** Login e equipe. As chaves de uma pessoa andam juntas; quem foi tirado da equipe não volta por um PC atrasado. */
function jtPessoas(x) {
  const K = ['salt', 'iter', 'dek', 'admk', 'senha'], f = o => o && Object.assign({}, o, { usuarios: (o.usuarios || []).map(u => { const c = {}; K.forEach(k => { if (u[k] !== undefined) c[k] = u[k]; }); return Object.assign(jtSem(u, K), { _chaves: c }); }) });
  const b = f(x.b), C = { confia: !!(x.confia && b), temBase: !!b, disputas: [], perdeu: 0, prefere: 'la' }, v = jtCampos(b || {}, f(x.m), f(x.t), 'U', C);
  v.log = (v.log || []).slice().sort((a, c) => a.em < c.em ? -1 : a.em > c.em ? 1 : 0).slice(-200);
  const saiu = u => u.papel !== 'admin' && v.log.some(l => l.tipo === 'tirou o usuário ' + u.nome && l.em > (u.criado || ''));
  v.usuarios = v.usuarios.filter(u => !saiu(u)).map(u => Object.assign(jtSem(u, ['_chaves']), u._chaves)); return { v, disputas: [], perdeu: 0 };
}
/** Turnos guardados de um mês: soma pelos dois lados; só some o que alguém descartou de propósito. */
function jtGuardados(x) { const C = { confia: !!(x.confia && x.b), temBase: !!x.b, disputas: [], perdeu: 0, prefere: 'la' }; return { v: jtLinhas(x.b || [], x.m || [], x.t || [], 'T', jtLista('T'), C), disputas: [], perdeu: 0 }; }

/* ---------- quem descende de quem: um contador por PC ---------- */
/** true se quem gravou `b` já tinha juntado a versão `a` da nuvem. O app antigo não deixa contador: a gravação dele é reconhecida pela hora do servidor (`velho`), e só quem juntou justamente essa a leva adiante (F-571).
    Antes valia a soma de tudo o que este PC já viu: depois de um PC no app antigo gravar por cima, essa soma nunca mais aparecia na nuvem, e a linha de pedido tirada num PC atualizado voltava pelo outro. */
const jtDescende = (a, b) => { if (!a || !b) return false; const n = Object.keys(a).filter(k => k !== 'velho'); return n.length ? n.every(k => (b[k] || 0) >= a[k]) : !!a.velho && a.velho === b.velho; };
const jtVersao = (a, b, eu) => { const r = Object.assign({}, a || {}); Object.keys(b || {}).forEach(k => { r[k] = Math.max(r[k] || 0, b[k]); }); if (eu) r[eu] = (r[eu] || 0) + 1; return r; };

/* ---------- a disputa em português ---------- */
const JT_EXP = { sep: 'Separador', atac: 'Atacado', fifo: 'FIFO', pesos: 'Pesos', cUni: 'Conf. unidades', cPeso: 'Conf. peso', cTot: 'Conf. total', kg: 'KG' };   // os nomes das colunas na tela (EXP_COLS)
/** S.quem: 'ns|cod|loja' (saiu da loja) · 'tipo|cod' (não separar hoje) · 'af|pedido|k|loja' (atacado). */
function jtOndeQuem(b) { const [t, c, l, l2] = String(b || '').split('|'), i = t !== 'af' && typeof itens === 'function' ? itens(true).find(x => x.cod === c) : null, prod = i ? i.prod : 'produto ' + codTela(c || '');
  return t === 'ns' ? 'Loja ' + l + ', por que ' + prod + ' saiu' : t === 'af' ? 'Atacado, loja ' + l2 + ' desmarcada' : 'Não separar hoje, ' + prod; }
/** De que loja é o lote: a chave do peso guarda o número da pré ("1335241|9001", ou várias com " + "), e a loja está no pedido (F-580). */
function jtLojaPeso(b) {
  const [pres, cod] = String(b || '').split('|'), R = (typeof S !== 'undefined' && S && S.recs) || [], L = []; if (!cod) return '';
  pres.split(' + ').forEach(p => { const d = R.filter(x => s_(x.pre) === p), e = d.filter(x => s_(x.cod) === cod); (e.length ? e : d).forEach(x => { const l = s_(x.dest); if (l && L.indexOf(l) < 0) L.push(l); }); });
  return L.length ? (L.length > 1 ? 'lojas ' : 'loja ') + L.join(' + ') : 'pré ' + pres;
}
/** Onde foi, em palavras. Vazio: detalhe que o app calcula sozinho e não precisa de aviso. */
function jtOnde(p) {
  if (/^N\//.test(p)) return p.slice(2); const [r, a, b, c, d, e] = p.split('/'), dia = x => String(x || '').slice(8, 10) + '/' + String(x || '').slice(5, 7);
  if (r === 'S') { if (/^(peso|dec|obs|emp)$/.test(a) && typeof undoDesc === 'function') { let t = ''; try { t = undoDesc([{ p: p.split('/') }]); } catch (er) {} t = String(t).replace(/^[\s:]+/, ''); const lj = a === 'peso' ? jtLojaPeso(b) : ''; return a === 'peso' ? 'Pesagem: ' + (lj ? lj + ', ' : '') + (t || b) : t ? 'Separação: ' + t : ''; }   // a loja vai no nome: o mesmo produto é pesado para 40 (F-580)
    return { colab: 'Colaborador da loja ' + b, turno: 'Data do turno', desceu: 'Empilhador: quem desceu o produto ' + codTela(b || ''), quem: jtOndeQuem(b), desceuMais: 'Empilhador: ressuprimento do produto ' + b, recs: 'Pedido' + (/\|/.test(b || '') ? ', loja ' + b.split('|')[1] + ', produto ' + codTela(b.split('|')[2]) : ''),
      colabP: 'Colaborador do peso da loja ' + b, confU: 'Conferente das unidades da loja ' + b, confT: 'Conferente total da loja ' + b, sepq: 'Quantidade separada na loja ' + b, atac: 'Atacado, pedido ' + b, excl: 'Atacado, pedido tirado do dia', resp: 'Responsável do turno', nf: 'NF da loja ' + b + (c === 'qs' ? ', quantidade separada do produto ' + codTela(d || '') : ''), ajuda: 'Ajudante do empilhador', lojasExtra: 'Loja incluída à mão', fora: 'Produto fora da pré' }[a] || ''; }
  if (r !== 'M') return ''; if (a === 'exp' && b === 'dias' && d === 'L') return /^(arqs|nota|lotes)$/.test(p.split('/')[6] || '') ? '' : 'Expedição ' + dia(c) + ', loja ' + e + (p.split('/')[6] ? ' (' + (JT_EXP[p.split('/')[6]] || p.split('/')[6]) + ')' : '');
  if (a === 'exp' && b === 'dias' && d === 'rend') return 'Expedição ' + dia(c) + ', Rendimento'; if (a === 'exp' && b === 'equipe') return 'Equipe da Expedição';
  const nm = { pendSep: 'Separação: pendência resolvida', regJust: 'Registros: justificativa de ' + dia(b), relTxt: 'Relatório: texto escrito à mão', caminhao: 'Paletes que cabem no caminhão', taraPal: 'Média de peso do palete', nunca: 'Nunca separar, produto ' + codTela(b || '') }[a]; if (nm) return nm;
  if (a === 'contagem') return 'Contagem ' + dia(b) + (c === 'viagens' ? ', ' + (Number(d) + 1) + 'ª viagem' + (e ? ', ' + (Number(e) + 1) + 'º caminhão' : '') : c === 'fech' ? ', frigorífico' : c === 'crImp' ? ', crachá impresso da loja ' + d : c === 'confCracha' ? ', crachá de quem conferiu' : d ? ', loja ' + d : '');
  if (a === 'rend') return b === 'hist' ? 'Rendimento, cálculo salvo' : 'Rendimento'; if (a === 'div') return 'Divergências'; if (a === 'pontosCfg' || a === 'ptsItem') return 'Regra dos pontos'; if (a === 'pal') return 'Paletização, produto ' + b; if (a === 'banco') return 'Tara do produto ' + codTela(b) + (c && !/\|/.test(c) ? ', ' + c : ''); if (a === 'medias') return 'Média de peso, produto ' + b; if (a === 'cargos') return 'Permissões do cargo ' + b; if (a === 'inv') return 'Inventário';
  return '';
}
/** O valor como a pessoa lê: vírgula no número, só a primeira linha do texto, sem o código de controle da linha. */
function jtValor(v) {
  if (v === undefined || v === null || v === '') return '(vazio)'; if (typeof v === 'number') return v.toLocaleString('pt-BR', { maximumFractionDigits: 3 }); if (typeof v === 'boolean') return v ? 'marcado' : 'desmarcado';
  if (jtIso(v) && /-/.test(v)) return br(v); if (typeof v !== 'object') { const L = String(v).trim().split('\n'); return L[0].slice(0, 60) + (L.length > 1 || L[0].length > 60 ? ' (e mais)' : ''); }
  if (v.por && v.em) return nsMotivo(v).toLowerCase() || 'marcado por ' + v.por;   // S.quem
  const t = (Array.isArray(v) ? v : Object.keys(v).filter(k => !/^(id|auto|man|em|por|k)$/.test(k)).map(k => v[k])).filter(x => jtCheio(x)); if (!t.length) return '(vazio)';
  const s = t.filter(x => typeof x !== 'object').map(jtValor).join(' · '); return s ? s.slice(0, 60) : t.length + (t.length === 1 ? ' item' : ' itens');
}

/* ---------- mudanças pequenas: o que vai de um PC para o outro (27/12) ----------
   Em vez de mandar tudo a cada lançamento, vai só a lista de passos que leva a versão de antes à de agora:
   [caminho, valor] põe · [caminho] tira · [caminho, início, quantos, itens] troca um trecho de lista. */
function jtDif(a, b, p, out) {
  p = p || []; out = out || []; if (jtIgual(a, b)) return out;
  if (jtObj(a) && jtObj(b)) { Object.keys(a).forEach(k => { if (a[k] !== undefined && b[k] === undefined) out.push([p.concat(k)]); }); Object.keys(b).forEach(k => { if (b[k] !== undefined) { if (a[k] === undefined) out.push([p.concat(k), b[k]]); else jtDif(a[k], b[k], p.concat(k), out); } }); return out; }
  if (Array.isArray(a) && Array.isArray(b)) {
    let i = 0, f = 0; while (i < a.length && i < b.length && jtIgual(a[i], b[i])) i++; while (f < a.length - i && f < b.length - i && jtIgual(a[a.length - 1 - f], b[b.length - 1 - f])) f++;
    const troca = [p, i, a.length - i - f, b.slice(i, b.length - f)];
    if (a.length === b.length) { const um = []; for (let j = i; j < a.length - f; j++) jtDif(a[j], b[j], p.concat(j), um); if (JSON.stringify(um).length <= JSON.stringify(troca).length) { um.forEach(x => out.push(x)); return out; } }
    out.push(troca); return out; }
  out.push([p, b === undefined ? null : b]); return out;
}
/** Aplica a lista de passos em v (muda o próprio v e o devolve). Passo que não encaixa é erro: quem chama busca tudo de novo. */
function jtPor(v, passos) {
  const ruim = () => { throw new Error('a mudança não encaixa nesta versão'); }, tem = (o, k) => o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k); let raiz = { v };
  passos.forEach(x => { if (!Array.isArray(x) || !Array.isArray(x[0]) || x[0].some(k => k === '__proto__' || (typeof k !== 'string' && typeof k !== 'number'))) ruim();
    const p = ['v'].concat(x[0]), c = p.pop(); let o = raiz; p.forEach(k => { if (!tem(o, k)) ruim(); o = o[k]; }); if (o === null || typeof o !== 'object') ruim();
    if (x.length === 4) { const L = o[c]; if (!Array.isArray(L) || x[1] < 0 || x[1] + x[2] > L.length || !Array.isArray(x[3])) ruim(); L.splice(x[1], x[2], ...x[3]); }
    else if (x.length === 1) { if (!tem(o, c)) ruim(); delete o[c]; } else o[c] = x[1]; });
  return raiz.v;
}

/* ---------- o que chega tem o formato do NOX P2? ----------
   Um dado estragado (vazio, ou lista no lugar de ficha) não pode entrar nem parar a troca dos outros PCs. */
function jtFormato(k, v, meu) {
  const obj = jtObj, L = x => x === undefined || (Array.isArray(x) && x.every(i => i !== null && typeof i === 'object'));
  if (/^turnos-/.test(k)) return Array.isArray(v) && v.every(obj); if (!obj(v)) return false;
  if (k === 'seg') return Array.isArray(v.usuarios) && v.usuarios.length > 0 && v.usuarios.every(u => obj(u) && u.id && u.dek) && v.usuarios.some(u => u.papel === 'admin') && (!meu || !meu.id || v.id === meu.id);
  if (k === 'dia' && !L(v.recs) || k === 'cad' && v.banco !== undefined && !(obj(v.banco) && Object.values(v.banco).every(Array.isArray))) return false;
  return Object.keys(v).every(c => { const a = (meu || {})[c], b = v[c]; return a === undefined || a === null || b === null || typeof a !== 'object' || (Array.isArray(a) ? Array.isArray(b) : obj(b)); });
}
