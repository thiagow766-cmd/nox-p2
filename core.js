/* NOX P2 — núcleo: dados, memória do navegador e as regras da Triagem (portadas da planilha v23). */
'use strict';
const SEM_TARA = { '7111': 1, '7139': 1 };          // peso anotado já é o líquido (Costela Suína, Coração Bovino)
const HM_LIMITE = 0.10;                              // alerta quando a caixa muda mais de 10%
const MAXCOL = 10;                                   // lotes por tabela na memória de cálculo
/* window.NOX_NS separa os dados (a página de testes usa 'testes' e nunca encosta nos dados reais). */
const NS_ = window.NOX_NS ? '-' + window.NOX_NS : '';
const KEY_DIA = 'noxp2-dia-v2' + NS_, KEY_CAD = 'noxp2-cad-v2' + NS_, DB_DADOS = 'noxp2-dados' + NS_;
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const s_ = v => String(v == null ? '' : v);
const n_ = v => { const x = Number(String(v == null ? '' : v).replace(',', '.')); return isNaN(x) ? 0 : x; };
const vaz = v => v === '' || v === null || v === undefined;
const numV = v => { if (vaz(v)) return ''; const x = Number(String(v).replace(',', '.')); return isNaN(x) ? '' : x; };
/** Quantidade digitada (caixas, unidades): '1.130' é mil cento e trinta, como a tela escreve (F-041, 20/12). Só para texto de campo de contagem; peso continua com numV. */
const numQ = v => { if (typeof v === 'string' && /^\s*-?\d{1,3}(\.\d{3})+(,\d*)?\s*$/.test(v)) v = v.replace(/\./g, ''); return numV(v); };
/* ---------- guarda dos campos de número (25/12, decisões do dono) ----------
   Letra num número: avisa, não grava e fica o valor anterior. Ponto seguido de 3 algarismos num campo de peso/valor
   ("1.068"): pergunta, não grava. Em campo de contagem, "1.130" é mil cento e trinta (F-041). Campos que já prendem o
   cursor até corrigir (Pesagem, quantidade separada) usam a própria conferência. */
const MILHAR = /(^|[^\d.,])[1-9]\d{0,2}(\.\d{3})+(?![\d,.])/;
const milharTxt = v => 'Ficou em dúvida: "' + v + '" é ' + v.replace(/\./g, '') + ' ou ' + v.replace('.', ',') + '? Digite sem o ponto (milhar) ou com vírgula (decimal).';
const numAntes = new WeakMap();
function numErro(t) {
  if (!t || !t.matches || !t.matches('input[inputmode="decimal"], input[inputmode="numeric"], input[data-kg]') || t.matches('[data-pk], [data-obq], [data-nfq], [data-af], [type="password"]')) return '';   // estes já avisam e mantêm o anterior do jeito deles
  const v = String(t.value).trim(); if (!v || t.value === t.defaultValue) return '';
  if (/[^\d\s.,+\-*\/xX×÷()=R$%]/.test(v)) return '"' + v + '" tem letra: não gravei.';
  if (t.inputMode === 'decimal' && !t.matches('[data-kg], [data-df]') && MILHAR.test(v)) return milharTxt(v) + ' Não gravei.';   // Expedição e Divergências já leem '1.068' como mil e sessenta e oito
  return numImpossivel(t, v);
}
/* Bateria às cegas (25/12): "-5", "170+10", "x" ou "12,3,4" apagavam o valor que estava no campo, e negativos ou absurdos
   eram gravados. O que não é número é recusado; o que passa do teto do campo também. Tetos bem folgados, de propósito. */
const NUM_TETOS = [
  ['[data-f="caixas"], [data-f="desc"]', 20000, 'caixas'], ['[data-f="uncx"], [data-pf="uncx"]', 1000, 'unidades por caixa'], ['[data-f="lay"], [data-bf="lay"], [data-pf="lay"]', 60, 'caixas por camada'], ['[data-f="alt"], [data-bf="alt"], [data-pf="alt"]', 30, 'camadas'],
  ['[data-f="tara.cx"], [data-bf="cx"], #tlC, #nX, [data-pf$=".pcx"]', 20, 'kg de tara da caixa'], ['[data-f="tara.pcs"], [data-bf="pcs"], #nPc, [data-pf$=".pcs"]', 1000, 'peças por caixa'], ['[data-f="tara.te"], [data-bf="te"], #nT', 2000, 'g por embalagem'],
  ['[data-f="kgcx"], [data-f="kg"], [data-bf="kgcx"], [data-pf="kgcx"], #mcxCheia, #mcxFinal', 100, 'kg por caixa'], ['[data-ctp], [data-cff$=".reb"], [data-cff$=".cont"], [data-cff$=".pux"], [data-dmp]', 200, 'paletes'], ['#mpA, #mpM', 100, 'kg de palete'], ['[data-rd="quebra"], [data-rc$=".pct"]', 100, '%'], ['[data-df="env"], [data-df="rec"]', 100000, '(confira a quantidade)']];
function numImpossivel(t, v) {
  const s = v.replace(/R\$|%/g, '').trim(); if (!s) return '';
  const conta = t.matches('[data-kg], [data-rd], [data-rc]');   // campos que fazem conta ("24,9+101,1")
  let n;
  if (conta) n = contaV(s); else if (/^-?(\d{1,3}(\.\d{3})+(,\d+)?|\d+([.,]\d*)?|[.,]\d+)$/.test(s)) n = /,/.test(s) || /^-?\d{1,3}(\.\d{3})+$/.test(s) && t.inputMode === 'numeric' ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s); else n = '';
  if (n === '' || isNaN(n)) return '"' + v + '" não é um número: não gravei.';
  if (t.matches('[data-ctp], [data-cff$=".reb"], [data-cff$=".cont"], [data-cff$=".pux"]') && !Number.isInteger(n)) return '"' + v + '": aqui é número inteiro. Não gravei.';   // antes o valor voltava só depois de o cursor já ter descido
  if (n < 0 && !t.matches('[data-f="aj.d"]')) return '"' + v + '" é negativo: não gravei.';
  const teto = NUM_TETOS.find(x => t.matches(x[0]));
  return teto && n > teto[1] ? '"' + v + '" passa de ' + nf(teto[1], 0) + ' ' + teto[2] + ': não gravei.' : '';
}
function numGuarda(e) {
  const t = e.target, erro = numErro(t);
  if (!erro) { if (e.type === 'change' && t.matches && t.matches('input[inputmode]')) numAntes.set(t, t.value); return; }
  if (e.type === 'input') { e.stopImmediatePropagation(); return; }   // ainda digitando: só não grava
  if (e.type === 'keydown') { if (!/^(Enter|ArrowUp|ArrowDown)$/.test(e.key)) return; e.preventDefault(); }
  e.stopImmediatePropagation();
  t.value = numAntes.has(t) ? numAntes.get(t) : t.defaultValue;
  if (t.dataset.ik) t.dispatchEvent(new Event('input', { bubbles: true }));   // Inventário grava enquanto digita: volta o anterior
  aviso(erro + (t.value ? ' Continua ' + t.value + '.' : ''), 'bad'); if (e.type === 'keydown') try { t.select(); } catch (x) {}   // no Tab/clique o cursor segue
}
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('focusin', e => { const t = e.target; if (t && t.matches && t.matches('input[inputmode]')) numAntes.set(t, t.value); }, true);
  ['input', 'change', 'keydown'].forEach(n => window.addEventListener(n, numGuarda, true));
}
/** Campo que funciona como calculadora: "24,9+101,1", "3*25", "=(10+5)/2". Número com vírgula = jeito brasileiro (1.068,5).
    Sem conta, igual a numV. Sem eval: só números, + − * / x e parênteses. Conta inválida → ''. */
function contaV(v) {
  if (vaz(v)) return '';
  const s = String(v).trim().replace(/^=/, '').replace(/[xX×]/g, '*').replace(/÷/g, '/').replace(/\s+/g, '');
  if (!/[-+*/()]/.test(s.replace(/^-/, ''))) { const t = /,/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s; const x = Number(t); return isNaN(x) ? '' : x; }
  const tk = s.match(/\d[\d.,]*|[-+*/()]/g); if (!tk || tk.join('') !== s) return '';
  let i = 0; const num = t => Number(/,/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t);
  const prim = () => { const t = tk[i++]; if (t === '(') { const x = soma(); if (tk[i++] !== ')') throw 0; return x; } if (t === '-') return -prim(); if (t === '+') return prim(); const x = num(t); if (isNaN(x)) throw 0; return x; };
  const mult = () => { let x = prim(); while (tk[i] === '*' || tk[i] === '/') { const op = tk[i++], y = prim(); x = op === '*' ? x * y : x / y; } return x; };
  const soma = () => { let x = mult(); while (tk[i] === '+' || tk[i] === '-') { const op = tk[i++], y = mult(); x = op === '+' ? x + y : x - y; } return x; };
  try { const r = soma(); if (i !== tk.length || !isFinite(r)) return ''; return Math.round(r * 1000) / 1000; } catch (e) { return ''; }
}
/** Tira o ponto de milhar de cada número do texto: "1.130+200" vira "1130+200"; "24.9" e "0.125" ficam como estão (D-015, F-389). */
const semMilhar = v => String(v).replace(/(^|[^\d.,])([1-9]\d{0,2}(?:\.\d{3})+)(?![\d.])/g, (m, a, n) => a + n.replace(/\./g, ''));
const pos = v => Number(v) > 0;
const cod_ = v => { const t = s_(v).trim(); return /^0+\d/.test(t) ? t.replace(/^0+/, '') : t; };
const nf = (n, d) => Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: d === undefined ? 3 : d });
const f2 = x => (Math.round(x * 1000) / 1000).toFixed(2).replace('.', ',');
const f3 = x => (Math.round(x * 1000) / 1000).toFixed(3).replace('.', ',');
const fkg = x => nf(x, 3) + ' kg';
const ordL = o => Object.keys(o).sort((a, b) => Number(a) - Number(b) || (a < b ? -1 : 1));
const normForn = s => s_(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const hojeBR = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
const dnum = t => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(s_(t)); return m ? Number(m[3] + m[2] + m[1]) : 0; };
const br = iso => { const p = s_(iso).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };

/* ---------- estado ---------- */
let S = null;   // o dia: pedidos, triagem, pesagem, conferências
let M = null;   // cadastros que ficam: memória de produtos, banco de tara, paletização, médias, histórico
/** Data do turno pela hora daqui (não UTC): antes das 6 h ainda é o turno da noite anterior. */
function turnoHoje() { const d = new Date(); if (d.getHours() < 6) d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const RESP_PADRAO = (typeof window !== 'undefined' && window.NOX_RESP_TESTE) || 'Responsável';   // responsável da expedição em todas as folhas e relatórios
function diaNovo() { return { turno: turnoHoje(), criado: Date.now(), turnoFixo: false, resp: (S && S.resp) || RESP_PADRAO, recs: [], dec: {}, peso: {}, emp: {}, fs: {}, mcTs: '' }; }
/** O turno novo leva a marca dos que foram fechados antes dele: é como outro PC sabe que quem abriu este tinha visto o dele (F-545). */
const turnosFechados = () => [S.criado || 0].concat(S.fechou || []).filter(Boolean).slice(0, 60);
function cadNovo() {
  const banco = {};
  (window.SEMENTE_TARA || []).forEach(r => { const c = cod_(r[0]); (banco[c] = banco[c] || []).push({ prod: r[1], forn: r[2], cx: r[3] === null ? '' : r[3], pcs: r[4] === null ? '' : r[4], te: r[5] === null ? '' : r[5], data: r[6], lay: '', alt: '', kgcx: '' }); });
  return { mem: {}, banco: banco, pal: {}, medias: {}, hm: [], hist: [], resp: RESP_PADRAO };
}
/* ---------- onde os dados ficam: IndexedDB (centenas de MB), com o localStorage (≈5 MB) só como reserva ---------- */
let ARMAZ = 'ls';   // 'idb' quando o IndexedDB funciona
function idbDados() {
  return new Promise((ok, falha) => { if (!window.indexedDB) { falha(new Error('sem IndexedDB')); return; }
    const r = indexedDB.open(DB_DADOS, 1); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => falha(r.error); r.onblocked = () => falha(new Error('IndexedDB bloqueado')); });
}
let _db = null;
/** Transação de escrita com durability 'strict': o navegador só confirma depois de gravar no disco (sem isso, se o PC desligar de repente, o que estava só na memória do Windows se perde). */
function idbTxForte(db, loja) { try { return db.transaction(loja, 'readwrite', { durability: 'strict' }); } catch (e) { return db.transaction(loja, 'readwrite'); } }
async function idbLer(chaves) { const db = _db || (_db = await idbDados()); return new Promise((ok, falha) => { const tx = db.transaction('kv', 'readonly'), st = tx.objectStore('kv'), out = {}; chaves.forEach(k => { const q = st.get(k); q.onsuccess = () => { out[k] = q.result; }; }); tx.oncomplete = () => ok(out); tx.onerror = () => falha(tx.error); }); }
/** Todas as chaves do banco que começam com um prefixo (ex.: 'df_', as fotos das divergências). */
async function idbChaves(prefixo) { const db = _db || (_db = await idbDados()); return new Promise((ok, falha) => { const tx = db.transaction('kv', 'readonly'), q = tx.objectStore('kv').getAllKeys(); tx.oncomplete = () => ok((q.result || []).filter(k => String(k).indexOf(prefixo) === 0)); tx.onerror = () => falha(tx.error); }); }
async function idbGravar(pares) { if (janelaPerdeu()) return; const db = _db || (_db = await idbDados()); return new Promise((ok, falha) => { const tx = idbTxForte(db, 'kv'), st = tx.objectStore('kv'); Object.keys(pares).forEach(k => st.put(pares[k], k)); try { if (tx.commit) tx.commit(); } catch (e) { /* fecha sozinha */ } tx.oncomplete = () => ok(); tx.onerror = () => falha(tx.error); tx.onabort = () => falha(tx.error || new Error('gravação cancelada')); }); }
/** Carrega o turno (S) e os cadastros (M). Na primeira vez traz os dados que estavam no localStorage para o IndexedDB. */
let SALVO_EM = 0;   // quando o turno que abriu foi gravado pela última vez (vai junto com ele no banco): o vigia do backup só fala de sumiço se a cópia for mais nova (F-446, 26/12)
async function carregar() {
  let dia = null, cad = null, veioDoLs = false;
  try { const r = await idbLer(['dia', 'cad', 'seg', 'salvo']); SALVO_EM = Number(r.salvo) || 0; dia = r.dia || null; cad = r.cad || null; ARMAZ = 'idb';
    if (r.seg && typeof segLoginInicial === 'function') { await segLoginInicial(r.seg); dia = await segAbrir(dia); cad = await segAbrir(cad); } }
  catch (e) { if (typeof SEG !== 'undefined' && SEG.on) throw e; console.warn('IndexedDB indisponível, usando localStorage:', e); ARMAZ = 'ls'; }
  if (!dia && !cad && !(typeof SEG !== 'undefined' && SEG.on)) { try { dia = JSON.parse(localStorage.getItem(KEY_DIA)); } catch (e) { dia = null; } try { cad = JSON.parse(localStorage.getItem(KEY_CAD)); } catch (e) { cad = null; } veioDoLs = !!(dia || cad); }
  S = dia; M = cad;
  if (!S || !Array.isArray(S.recs)) { S = diaNovo(); S.criado = 0; SALVO_EM = 0; }   // criado 0 = o app abriu sem turno (não foi um Novo dia): o vigia do backup confere se algo sumiu
  if (!M || !M.banco) M = cadNovo();
  ['peso', 'emp', 'fs', 'dec'].forEach(k => { if (!S[k]) S[k] = {}; });
  await saidaVoltar();
  if (ARMAZ === 'idb' && veioDoLs) {   // migração: grava no IndexedDB e só então libera o localStorage
    try { await idbGravar({ dia: S, cad: M }); localStorage.removeItem(KEY_DIA); localStorage.removeItem(KEY_CAD); console.info('NOX P2: dados levados do localStorage para o IndexedDB.'); }
    catch (e) { console.warn('Migração para o IndexedDB falhou; fica no localStorage:', e); ARMAZ = 'ls'; }
  }
}
let _tSalvar = null, _gravando = Promise.resolve(), _nGravando = 0, semGravar = false;   // _nGravando: gravações que ainda não terminaram; semGravar: os dados deste PC estão sendo trocados, o que está na memória é velho (F-460)
/* Só a última janela aberta grava (25/12): com duas abertas, quem gravava por último apagava o que a outra tinha feito,
   e uma janela parada trazia de volta o turno fechado. O Modo TV (#tv) só mostra: abrir nele não toma a vez. */
const KEY_JANELA = 'noxp2-janela' + NS_, JANELA_ID = Date.now() + '-' + Math.random().toString(36).slice(2);
let janelaParada = false, janelaTV = location.hash === '#tv';   // aberta pelo atalho do Modo TV
const emModoTV = () => janelaTV || (typeof TV !== 'undefined' && !!TV.on);
function janelaTomarVez() { if (janelaTV) { janelaParada = true; return; } try { localStorage.setItem(KEY_JANELA, JANELA_ID); janelaParada = false; } catch (e) {} }
janelaTomarVez();   // já aqui, antes dos outros arquivos: a nuvem grava o selo ao carregar e, sem a vez, achava que a página anterior era outra janela e prendia o PC no aviso (F-543)
function janelaPerdeu() {
  if (!janelaParada) { let dono = null; try { dono = localStorage.getItem(KEY_JANELA); } catch (e) {} if (!dono || dono === JANELA_ID) return false; janelaParada = true; }
  if (!emModoTV() && !document.getElementById('janelaParada')) {
    const d = document.createElement('div'); d.id = 'janelaParada'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true');
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;font-size:18px';
    d.innerHTML = '<b style="font-size:22px">O app foi aberto em outra janela</b><span>Esta janela parou de gravar, para não apagar o que a outra fizer.<br>Continue na outra, ou traga o trabalho para cá.</span><button type="button" class="bt pri">Usar esta janela</button>';
    d.querySelector('button').onclick = () => location.reload(); document.body.appendChild(d); d.querySelector('button').focus();
    document.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  }
  return true;
}
window.addEventListener('storage', e => { if (e.key === KEY_JANELA) janelaPerdeu(); });
function salvar() { clearTimeout(_tSalvar); _tSalvar = setTimeout(salvarJa, 250);
  // toda gravação vira um passo do Ctrl+Z, marcado com a tela (a Contagem grava sem passar pelo mudou())
  if (!UNDO.parado) { UNDO.tela = typeof telaAtual !== 'undefined' ? telaAtual : ''; clearTimeout(UNDO.t); UNDO.t = setTimeout(undoMarcar, 600); } }
function salvarJa() {
  clearTimeout(_tSalvar); _tSalvar = null;
  if (!S || !M || semGravar) return;   // dados ainda não abertos (tela de entrar, app carregando): gravar aqui apagava o turno e os cadastros (26/12)
  if (janelaPerdeu()) return;
  if (ARMAZ === 'idb') {
    let dia, cad, foto; const vez = ++SAIDA.vez; try { foto = { S: JSON.stringify(S), M: JSON.stringify(M) }; dia = JSON.parse(foto.S); cad = JSON.parse(foto.M); } catch (e) { aviso('Não consegui preparar os dados para guardar: ' + e.message, 'bad'); return; }
    const seg = typeof SEG !== 'undefined' && SEG.on, salvo = typeof bkEspera !== 'undefined' && bkEspera ? SALVO_EM : Date.now();   // com a pergunta do turno perdido na tela, ela volta depois do F5
    _nGravando++; _gravando = _gravando.then(async () => idbGravar(seg ? { dia: await segFechar(dia), cad: await segFechar(cad), seg: SEG.meta, salvo } : { dia, cad, salvo })).then(() => saidaGravou(vez, foto)).catch(e => {
      console.error(e);
      if (seg) { aviso('NÃO consegui guardar no navegador (' + e.message + '). Baixe um backup em Cadastros agora.', 'bad'); return; }   // com login nada vai para a reserva em texto puro
      try { localStorage.setItem(KEY_DIA, JSON.stringify(S)); localStorage.setItem(KEY_CAD, JSON.stringify(M)); ARMAZ = 'ls'; aviso('O banco do navegador falhou (' + e.message + '); guardei na reserva. Faça um backup em Cadastros.', 'bad'); }
      catch (e2) { aviso('NÃO consegui guardar no navegador: ' + e2.message + '. Baixe um backup em Cadastros agora.', 'bad'); } }).then(() => { _nGravando--; });
    return;
  }
  if (typeof SEG !== 'undefined' && SEG.on) { aviso('O banco do navegador não está funcionando: com login ativado não guardo em texto puro. Baixe um backup agora.', 'bad'); return; }
  try { localStorage.setItem(KEY_DIA, JSON.stringify(S)); localStorage.setItem(KEY_CAD, JSON.stringify(M)); }
  catch (e) { aviso('NÃO consegui guardar no navegador (' + e.message + '). Baixe um backup em Cadastros agora.', 'bad'); }
}
/* ---------- saída às pressas (F-544, 31/12) ----------
   Fechar no X ou recarregar com o mouse com um número ainda no campo: gravar com senha leva alguns milésimos e a página some antes.
   O que mudou desde a última gravação vai na hora para o localStorage e volta ao abrir, depois da senha. Com login ele vai embaralhado
   com um bloco sorteado, que fica cifrado no banco: sem a senha ninguém lê. Cada rascunho usa um pedaço novo do bloco, nunca o mesmo duas vezes. */
const KEY_SAIDA = 'noxp2-saida' + NS_, SAIDA = { vez: 0, guardou: 0, gravado: null, bloco: null, usou: 0, ult: '' };
const saidaMistura = (u, b) => u.map((x, i) => x ^ b[i]);
function saidaTira() { SAIDA.ult = ''; try { localStorage.removeItem(KEY_SAIDA); } catch (e) {} }
function saidaGravou(vez, foto) { if (janelaParada) return; SAIDA.gravado = foto; if (vez < SAIDA.guardou) return; saidaTira(); if (SAIDA.bloco && SAIDA.usou > SAIDA.bloco.length / 2) _gravando.then(saidaBloco).catch(e => console.warn('Saída:', e)); }
function saidaGuardar() {
  const seg = typeof SEG !== 'undefined' && SEG.on; if (!SAIDA.gravado || semGravar || janelaParada || !S || !M || ARMAZ !== 'idb' || (seg && !SAIDA.bloco)) return;
  try {
    const L = [['S', S], ['M', M]].reduce((o, [k, v]) => { const agora = JSON.stringify(v); return agora === SAIDA.gravado[k] ? o : undoDif(JSON.parse(SAIDA.gravado[k]), JSON.parse(agora), [k], o); }, []).filter(x => !x.some); if (!L.length) return;
    const txt = JSON.stringify({ criado: S.criado || 0, L }); if (txt === SAIDA.ult) { SAIDA.guardou = SAIDA.vez; return; } const t = new TextEncoder().encode(txt), de = SAIDA.usou; if (seg && t.length > SAIDA.bloco.length - de) return;   // mudança enorme (um backup restaurado, por exemplo): ou vai inteira ou não vai; um pedaço deixaria o turno misturado
    localStorage.setItem(KEY_SAIDA, JSON.stringify(seg ? { x: b64e(saidaMistura(t, SAIDA.bloco.subarray(de))), de } : { t: txt })); SAIDA.guardou = SAIDA.vez; SAIDA.ult = txt; if (seg) SAIDA.usou = de + t.length;
  } catch (e) { console.warn('Saída:', e); }
}
/** Ao abrir: põe de volta só o que não chegou a ser gravado, no mesmo turno, e onde ninguém mexeu depois. */
async function saidaVoltar() {
  if (janelaParada || ARMAZ !== 'idb') return; SAIDA.gravado = { S: JSON.stringify(S), M: JSON.stringify(M) }; let g = null, n = 0; const fora = []; try { g = JSON.parse(localStorage.getItem(KEY_SAIDA)); } catch (e) {}
  if (g) { try { const b = g.x ? b64d(await segAbrir((await idbLer(['saida'])).saida)) : null, j = JSON.parse(g.x ? new TextDecoder().decode(saidaMistura(b64d(g.x), b.subarray(g.de || 0))) : g.t);
    if ((S.criado || 0) === j.criado) j.L.forEach(x => { const p = x.p.slice(1), k = p.pop(); const onde = x.p[0] === 'S' ? S : M; let o = p.reduce((q, c) => undoObj(q) ? q[c] : undefined, onde); const v = undoObj(o) ? o[k] : undefined; if (undoTxt(v) === undoTxt(x.d)) return;
      if (undoTxt(v) !== undoTxt(x.a)) { const t = typeof jtOnde === 'function' && !undoObj(x.d) ? jtOnde(x.p.join('/')) : ''; if (t) fora.push(t + ': ' + jtValor(x.d) + ' (agora está ' + jtValor(v) + ')'); return; }
      if (!undoObj(o)) { if (x.a !== undefined || x.d === undefined) return; o = p.reduce((q, c) => (q[c] = undoObj(q[c]) ? q[c] : {}), onde); } if (x.d === undefined) delete o[k]; else o[k] = x.d; n++; }); } catch (e) { console.warn('Saída:', e); } }
  if (n) salvarJa(); else saidaTira();
  const diz = (n ? 'Recuperei o que estava sendo digitado quando o app fechou. ' : '') + (fora.length ? 'O app fechou antes de gravar ' + fora.slice(0, 3).join('; ') + '. Não pus de volta porque o lugar mudou depois. Confira.' : ''); if (diz) setTimeout(() => aviso(diz.trim(), fora.length ? 'bad' : undefined), 900);
  _gravando.then(saidaBloco).catch(e => console.warn('Saída:', e));
}
/** Bloco novo a cada abertura, e quando passa da metade. Com um rascunho ainda guardado, fica o bloco que o abre. */
async function saidaBloco() {
  try { if (localStorage.getItem(KEY_SAIDA)) return; } catch (e) {} SAIDA.bloco = null; SAIDA.usou = 0; if (!(typeof SEG !== 'undefined' && SEG.on)) return; const b = new Uint8Array(262144); for (let i = 0; i < b.length; i += 65536) crypto.getRandomValues(b.subarray(i, i + 65536));
  await idbGravar({ saida: await segFechar(b64e(b)) }); SAIDA.bloco = b;
}
// ao fechar ou trocar de aba, grava o que ainda estava esperando
window.addEventListener('pagehide', () => { if (_tSalvar) salvarJa(); if (_nGravando > 0) saidaGuardar(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') return; if (_tSalvar) salvarJa(); if (_nGravando > 0) saidaGuardar(); });
function entrega() { const d = new Date(S.turno + 'T12:00:00'); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
function turnoBR() { return br(S.turno); }
function stamp() { return S.turno.replace(/-/g, ''); }

/* ---------- banco de tara ---------- */
function codigoNoNome(prod) { const m = /(?:\bKG|\bCOD[.:]?|VACUO)\s*(\d{3,6})\b/i.exec(s_(prod)); return m ? cod_(m[1]) : ''; }
function codigosDe(i) { const l = [cod_(i.cod)]; [i.gtin ? cod_(i.gtin) : '', codigoNoNome(i.prod)].forEach(c => { if (c && l.indexOf(c) < 0) l.push(c); }); return l; }
function bancoDe(i) {
  let l = []; codigosDe(i).forEach(c => { l = l.concat(M.banco[c] || []); });
  l.sort((a, b) => dnum(b.data) - dnum(a.data));
  const v = {}; return l.filter(b => { const k = [normForn(b.forn), b.cx, b.pcs, b.te, b.lay, b.alt].join('|'); if (v[k]) return false; v[k] = 1; return true; });
}
function fornecedores() { const v = {}, l = []; Object.keys(M.banco).forEach(c => M.banco[c].forEach(b => { const n = normForn(b.forn); if (n && !v[n]) { v[n] = 1; l.push(b.forn); } })); return l.sort(); }
function taraVazia(t) { return !t || vaz(t.cx); }
/** Produto "sem tara" (peso anotado já é o líquido): só os da lista SEM_TARA e só enquanto NÃO tiverem tara
    (digitada, do banco ou por loja). Com tara cadastrada, a Pesagem desconta normalmente (correção de 09/12: Costela Suína RAINHA). */
function semTaraItem(i) { return !!(i && SEM_TARA[i.cod]) && taraVazia(i.taraEf) && !Object.values(i.porLoja || {}).some(x => x && !vaz(x.cx)); }
function taraTxt(b) { return (b.forn || 's/ fornecedor') + ': ' + (vaz(b.cx) ? '?' : f2(b.cx)) + ' kg · ' + (vaz(b.pcs) ? '?' : b.pcs) + ' pç · ' + (vaz(b.te) ? '?' : b.te) + ' g' + (b.lay ? ' · ' + b.lay + '×' + b.alt : '') + (b.data ? ' (' + b.data + ')' : ''); }
/** Grava taras confirmadas (uma linha por produto + fornecedor; atualiza se já existe). */
function bancar(lista) {
  const hoje = hojeBR(), grafia = {};
  Object.keys(M.banco).forEach(c => M.banco[c].forEach(b => { const n = normForn(b.forn); if (n && !grafia[n]) grafia[n] = b.forn; }));
  // F-232 (25/12, decisão do dono): tara diferente do mesmo produto e fornecedor vira MAIS UMA linha; nada é trocado.
  // É a mesma linha quando nenhum número preenchido dos dois lados é diferente (só completa o que faltava).
  const num = (b, f) => numV(b[f]), mesma = (a, b) => ['cx', 'pcs', 'te'].every(f => vaz(num(a, f)) || vaz(num(b, f)) || num(a, f) === num(b, f));
  lista.forEach(t => {
    const c = cod_(t.cod), nf_ = normForn(t.forn), forn = nf_ ? (grafia[nf_] || s_(t.forn)) : '', l = M.banco[c] = M.banco[c] || [];
    const nova = { prod: t.prod, forn: forn, cx: numV(t.cx), pcs: numV(t.pcs), te: numV(t.te), data: hoje, lay: numV(t.lay), alt: numV(t.alt), kgcx: numV(t.kgcx) };
    const doForn = l.filter(b => normForn(b.forn) === nf_), igual = x => ['cx', 'pcs', 'te'].every(f => num(x, f) === num(nova, f));
    const velha = doForn.find(igual) || doForn.find(b => mesma(b, nova));
    if (velha) { ['cx', 'pcs', 'te', 'lay', 'alt', 'kgcx'].forEach(f => { if (vaz(nova[f]) && !vaz(velha[f])) nova[f] = velha[f]; }); l[l.indexOf(velha)] = nova; }
    else { ['lay', 'alt', 'kgcx'].forEach(f => { const b = doForn.find(x => !vaz(x[f])); if (vaz(nova[f]) && b) nova[f] = b[f]; }); l.unshift(nova); }
  });
}

/* ---------- paletização (amarração, mestre) ---------- */
function palDe(i) { return M.pal[cod_(i.cod)] || (i.gtin ? M.pal[cod_(i.gtin)] : null) || null; }
function palAtualizar(lista) {
  const hoje = hojeBR();
  lista.forEach(n => {
    const k = cod_(n.cod); let x = M.pal[k];
    if (!x) x = M.pal[k] = { cod: k, prod: n.prod, tipo: n.tipo, forn: s_(n.forn), lay: '', alt: '', kgcx: '', uncx: '', data: '' };
    if (!x.forn && s_(n.forn)) x.forn = s_(n.forn);
    ['lay', 'alt', 'kgcx', 'uncx'].forEach(c => { const v = numV(n[c]); if (v !== '' && x[c] !== v) { x[c] = v; x.data = hoje; } });
    if (!x.tipo && n.tipo) x.tipo = n.tipo; if (!x.prod && n.prod) x.prod = n.prod;
  });
}

/* ---------- itens do dia (equivale ao getEstado da planilha) ---------- */
function dec(c) { const d = S.dec[c] = S.dec[c] || {}; if (!d.tara) d.tara = { forn: '', cx: '', pcs: '', te: '' }; if (!d.aj) d.aj = {}; if (!d.porLoja) d.porLoja = {}; if (!d.ns) d.ns = []; return d; }
let _cache = null;
function mudou() { _cache = null; salvar(); }
/* ---------- Desfazer (Ctrl+Z) ----------
   Desde 25/12 (pedido do dono): desfaz UM passo por vez e SÓ da tela em que se está. Cada passo guarda apenas o que mudou
   (antes e depois); o que foi mexido depois em outra tela fica como está. Só nesta sessão; Novo dia, entrar e travar zeram. */
const UNDO = { pilha: [], base: null, t: null, parado: false, tela: '', em: null, segue: false };
const UNDO_FORA = { hist: 1, trein: 1, pontosCfg: 1, pontosCfgHist: 1, ptsItem: 1 };   // F-243: Ctrl+Z não mexe na regra dos pontos nem apaga o registro das mudanças
function undoFoto() { const m = {}; Object.keys(M || {}).forEach(k => { if (!UNDO_FORA[k]) m[k] = M[k]; }); return JSON.stringify({ S, m }); }
const undoObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
const undoTxt = v => undoObj(v) ? '{' + Object.keys(v).sort().map(k => k + ':' + undoTxt(v[k])).join() + '}' : JSON.stringify(v);
/** Lista o que mudou: [{ p: caminho, a: antes, d: depois }]. Listas contam como um valor só. */
function undoDif(a, d, p, out, dentro) {
  if (a === undefined && undoObj(d)) {   // criado neste passo: item por item (o que outra tela mudar depois fica) e, se sobrar vazio, sai
    Object.keys(d).forEach(k => undoDif(undefined, d[k], p.concat(k), out, true)); if (!dentro) out.push({ p, some: true }); return out; }
  if (undoObj(a) && undoObj(d)) new Set(Object.keys(a).concat(Object.keys(d))).forEach(k => undoDif(a[k], d[k], p.concat(k), out));
  else if (undoTxt(a) !== undoTxt(d)) out.push({ p, a, d });
  return out;
}
// cada campo é um passo: ao sair dele, o que mudou é marcado na hora (sem isso, digitar depressa juntava linhas num passo só)
if (typeof document !== 'undefined' && document.addEventListener) { document.addEventListener('focusout', () => { if (UNDO.t) undoMarcar(); });
  // F-450 (26/12): ao confirmar um número a tela é refeita e o navegador nem sempre avisa que o cursor saiu. Então o passo de antes fecha também
  // assim que se começa a digitar em outro campo, ou antes de o valor novo entrar. "em" = campo que está sendo digitado (ele mesmo não se divide)
  document.addEventListener('input', e => { if (UNDO.t && UNDO.em !== e.target) undoMarcar(); UNDO.em = e.target; UNDO.segue = false; }, true);
  document.addEventListener('change', e => { if (UNDO.t && UNDO.em !== e.target) undoMarcar(); UNDO.em = null; }, true);
  // logo depois de um Ctrl+Z o app põe o cursor de volta no campo: o Ctrl+Z seguinte continua voltando passos até a pessoa fazer outra coisa
  document.addEventListener('keydown', e => { if (!/^(Control|Meta|z|Z)$/.test(e.key) || (/^z$/i.test(e.key) && !e.ctrlKey && !e.metaKey)) UNDO.segue = false; }, true);
  document.addEventListener('pointerdown', () => { UNDO.segue = false; }, true); }
const undoVazio = v => undoObj(v) && Object.values(v).every(undoVazio);
function undoMarcar() { clearTimeout(UNDO.t); UNDO.t = null; if (!S || !M) return; let f; try { f = undoFoto(); } catch (e) { return; }
  if (UNDO.base === null) { UNDO.base = f; return; } if (f === UNDO.base) return;
  // o que o app calcula sozinho não vira passo: memória de cálculo guardada e, fora da Expedição, a cópia que ela faz da Pesagem
  const antes = JSON.parse(UNDO.base), agora = JSON.parse(f), mx = x => Object.keys((((x.S || {}).diaTinha || {})[S.turno] || {}).mexeu || {}), ja = mx(antes), mexeu = mx(agora).filter(q => ja.indexOf(q) < 0);   // mexeu: lugares em que se mexeu pela 1ª vez neste passo (F-468)
  const difs = undoDif(antes, agora, [], []).filter(x => !(x.p[0] === 'm' && (x.p[1] === 'memHist' || x.p[1] === 'turnoDe' || x.p[1] === 'drive' || (x.p[1] === 'exp' && !/^exp/.test(UNDO.tela) && !(UNDO.tela === 'rendimento' && x.p[4] === 'rend')))) && !(x.p[0] === 'S' && (x.p[1] === 'diaAntes' || x.p[1] === 'diaTinha' || x.p[1] === 'diaSobra'))); UNDO.base = f; if (!difs.length) return;
  UNDO.pilha.push({ tela: UNDO.tela, difs, mexeu, dia: S.turno }); if (UNDO.pilha.length > 100) UNDO.pilha.shift(); }
/** Chegou da nuvem o que outro PC lançou: os passos daqui continuam valendo, e o que é dos outros não vira passo (Ctrl+Z não desfaz o trabalho alheio). */
function undoSeguir() { if (typeof fechMarcarTudo === 'function') fechMarcarTudo(); try { UNDO.base = undoFoto(); } catch (e) {} }
function undoZerar() { clearTimeout(UNDO.t); UNDO.t = null; UNDO.pilha = []; UNDO.base = null; if (typeof fechMarcarTudo === 'function') fechMarcarTudo(); try { UNDO.base = undoFoto(); } catch (e) {} }
const UNDO_CAMPO = { cb: 'caixa branca', liq: 'peso líquido', H: 'peso bruto', I: 'quantidade de caixas', J: 'tara da caixa', K: 'peças por caixa', L: 'tara da embalagem', M: 'tara do palete', pal: 'tara do palete', uncx: 'unidades por caixa', lay: 'caixas por camada', alt: 'camadas', desc: 'caixas que desceram', caixas: 'caixas que desceram', tipo: 'tipo', aj: 'ajuste da loja', tara: 'tara', porLoja: 'tara da loja', ns: 'loja fora', f2: '2º fornecedor' };
/** Frase curta do que o passo mexeu (para o aviso). */
function undoDesc(difs) {
  const nome = c => { c = codBase(c); const i = itens(true).find(x => x.cod === c); return i ? i.prod : c; }, out = [];
  difs.forEach(x => {
    const [r, k1, k2, k3] = x.p; let t = '';
    if (r === 'S' && k1 === 'turno') t = 'data do turno de ' + br(x.d) + ' para ' + br(x.a);
    else if (r === 'S' && k1 === 'peso' && k2) t = nome(k2.split('|')[1]) + (UNDO_CAMPO[k3] ? ' (' + UNDO_CAMPO[k3] + ')' : ' (pesagem)');
    else if (r === 'S' && k1 === 'dec' && k2) t = nome(k2) + (UNDO_CAMPO[k3] ? ' (' + UNDO_CAMPO[k3] + ')' : '');
    else if (k1 === 'recs') t = 'itens do pedido';
    else if (k1 === 'obs' && k2) t = 'marcação da loja ' + k2;
    else if ((k1 === 'desceu' || k1 === 'desceuMais' || k1 === 'empQ' || k1 === 'desceuQ') && k2) t = nome(k2) + ' (quem desceu)';
    else if (k1 === 'contagem') t = 'contagem de paletes';
    else if (k1 === 'inv') t = 'inventário';
    if (t && out.indexOf(t) < 0) out.push(t);
  });
  return out.length ? ': ' + out.slice(0, 3).join(', ') + (out.length > 3 ? ' e mais ' + (out.length - 3) : '') : '';
}
const nadaAqui = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
function desfazer() {
  if (UNDO.t) undoMarcar();   // grava a última mudança antes de voltar
  const tela = typeof telaAtual !== 'undefined' ? telaAtual : '';
  let k = UNDO.pilha.length - 1; while (k >= 0 && UNDO.pilha[k].tela !== tela) k--;
  if (k < 0) { aviso('Nada para desfazer nesta tela.'); return false; }
  const passo = UNDO.pilha.splice(k, 1)[0], raiz = { S, m: M }; let feitos = 0, pulados = 0;
  const data = passo.difs.find(x => x.p[0] === 'S' && x.p[1] === 'turno'); const volta = data && S.turno === data.d && typeof mudarTurnoDeDia === 'function';
  const aplicar = () => passo.difs.forEach(x => {
    if (volta && x.p[0] === 'm' && /^(contagem|rend|exp)$/.test(x.p[1])) return;   // quem leva isso de volta é mudarTurnoDeDia
    let o = raiz;
    for (let j = 0; j < x.p.length - 1; j++) { if (!undoObj(o[x.p[j]])) { if (x.a === undefined) return; o[x.p[j]] = {}; } o = o[x.p[j]]; }
    const c = x.p[x.p.length - 1];
    if (x.some) { if (undoObj(o[c]) && undoVazio(o[c])) delete o[c]; return; }
    if (undoTxt(o[c]) !== undoTxt(x.d) && !(nadaAqui(o[c]) && nadaAqui(x.d))) { pulados++; return; }   // mudou de novo depois: não mexe (vazio e ausente são a mesma coisa, F-474)
    if (x.a === undefined) delete o[c]; else o[c] = JSON.parse(JSON.stringify(x.a));
    feitos++;
  });
  const foram = volta ? mudarTurnoDeDia(data.d, data.a, 'desfazer', aplicar) : aplicar();   // desfazer a troca de data também não deixa nada nos dois dias
  if (!volta && !pulados && passo.dia === S.turno) { const T = (S.diaTinha || {})[S.turno]; if (T && T.mexeu) (passo.mexeu || []).forEach(q => { delete T.mexeu[q]; }); }
  // desfazer o Lançar do Rendimento: a peça sai inteira do dia, sem sobrar vazia (F-411, 26/12)
  if (tela === 'rendimento') Object.values((M.exp || {}).dias || {}).forEach(d => { if (!d.rend) return; Object.keys(d.rend).forEach(k => { if (undoVazio(d.rend[k])) delete d.rend[k]; }); if (!Object.keys(d.rend).length) delete d.rend; });
  const desc = undoDesc(passo.difs);
  UNDO.parado = true; try { mudou(); } finally { UNDO.parado = false; }
  UNDO.base = undoFoto();
  if (typeof desenhar === 'function') desenhar();
  const mais = UNDO.pilha.filter(p => p.tela === tela).length; UNDO.segue = mais > 0;
  if (!feitos) aviso('Não desfiz' + desc + ' — esses valores já foram mudados depois.', 'bad');
  else aviso('Desfeito nesta tela' + desc + (pulados ? ' (o que foi mudado depois ficou como está)' : '') + (foram && foram.ficou ? '. Onde ' + br(data.a) + ' já tinha valor, ficou o dele: ' + foram.ficou + ' lançamento(s) continuam em ' + br(data.d) : '') + (mais ? '. Ctrl+Z de novo volta mais um passo.' : '.') + (foram && foram.voltou ? ' ' + foram.voltou : ''), foram && (foram.ficou || foram.voltou) ? 'bad' : '');
  return true;
}
window.addEventListener('hashchange', () => { if (UNDO.t) undoMarcar(); });   // o que ficou pendente é da tela anterior
window.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || (e.key !== 'z' && e.key !== 'Z')) return;
  const a = document.activeElement; if (a && !UNDO.segue && (a.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !/^(checkbox|radio)$/.test(a.type)))) return;   // dentro do campo: o desfazer do próprio campo; a caixinha não tem um (F-371, 26/12)
  if ((typeof SEG !== 'undefined' && SEG.travado) || document.body.classList.contains('segon') || !$('modal').hidden) return;
  if (typeof acNivel === 'function' && typeof telaAtual !== 'undefined' && acNivel(telaAtual) < 2) { aviso('Nesta tela você só consulta: o Ctrl+Z não desfaz.'); return; }   // F-026
  e.preventDefault(); desfazer();
});
/** tela=true: também os produtos com todas as lojas fora hoje (para poder voltar a separar). */
function itens(tela) {
  if (!_cache) _cache = montarItens();
  return tela ? _cache : _cache.filter(i => i.nLojas > 0);
}
/* F-061 (D-001, 20/12): produto do atacado com o mesmo código de um da pré-transferência de hoje fica SEPARADO (código + '-AT'),
   sem juntar os dois nem mudar o Un/cx do outro. */
function codsDaPre() { return new Set(S.recs.filter(r => !r.atac && n_(r.qPed) > 0).map(r => r.cod)); }
const ehAtac = c => /-AT$/.test(c), codTela = c => codBase(c).replace(/-AT$/, ' (atacado)');   // a chave interna não aparece para a pessoa (F-416)
const codAT = c => /-AT$/.test(c) ? c : c + '-AT';
const codDoAtac = (c, pre) => pre.has(c) ? c + '-AT' : c;
function montarItens() {
  const by = {}, daPre = codsDaPre();
  S.recs.forEach(r => {
    const c = r.atac ? codDoAtac(r.cod, daPre) : r.cod; if (!r.cod || !(n_(r.qPed) > 0)) return;   // loja com pedido zero no PDF não conta como pedido
    const o = by[c] = by[c] || { cod: c, prod: r.prod, gtin: '', todas: {}, presT: {} };
    if (!o.gtin) o.gtin = cod_(r.gtin);
    o.todas[r.dest] = (o.todas[r.dest] || 0) + n_(r.qPed);
    const pl = o.presT[r.dest] = o.presT[r.dest] || []; if (r.pre && pl.indexOf(r.pre) < 0) pl.push(r.pre);
  });
  const L = Object.keys(by).map(c => {
    const o = by[c]; let d = dec(c);
    if (daPre.has(c) && d.atac) { d = Object.assign({}, d); delete d.atac; if (Number(d.uncx) === 1) delete d.uncx; }   // o atacado chegou antes da pré: a marca era dele
    if (/-AT$/.test(c)) { d.atac = 1; if (!d.tipo) d.tipo = 'unidade'; if (vaz(d.uncx)) d.uncx = 1; }
    const m = M.mem[c] || null, ns = d.ns || [], lojas = {}, pres = {}, excl = {};
    Object.keys(o.todas).forEach(l => { if (ns.indexOf(l) >= 0) excl[l] = o.todas[l]; else { lojas[l] = o.todas[l]; pres[l] = o.presT[l]; } });
    const pick = k => !vaz(d[k]) ? d[k] : (m && !vaz(m[k]) ? m[k] : '');
    const i = { cod: c, prod: o.prod, gtin: o.gtin, todas: o.todas, lojas: lojas, pres: pres, presT: o.presT, lojasExcl: excl, ns: ns,
      total: Object.values(lojas).reduce((a, b) => a + b, 0), nLojas: Object.keys(lojas).length,
      tipo: (M.nunca || {})[c] ? 'nao_separar' : (d.tipo || ''), nunca: !!(M.nunca || {})[c], kg: vaz(d.kg) ? '' : d.kg, d: d, tara: d.tara, porLoja: d.porLoja, aj: d.aj, caixas: vaz(d.caixas) ? '' : d.caixas, desc: vaz(d.desc) ? '' : d.desc,
      kgcx: pick('kgcx'), lay: pick('lay'), alt: pick('alt'), uncx: pick('uncx'), semSug: !!d.semSug, origem: {} };
    const p = palDe(i);   // o que foi digitado HOJE vale mais; depois a Paletização (mestre); depois a Memória
    if (p) {
      if ((vaz(d.lay) || vaz(d.alt)) && !vaz(p.lay) && !vaz(p.alt)) { if (vaz(d.lay)) i.lay = p.lay; if (vaz(d.alt)) i.alt = p.alt; i.origem.lay = 'pal'; }   // F-037: campo a campo, o digitado hoje vale
      if (vaz(d.uncx) && !vaz(p.uncx)) { i.uncx = p.uncx; i.origem.uncx = 'pal'; }
      if (vaz(i.kgcx) && !vaz(p.kgcx)) { i.kgcx = p.kgcx; i.origem.kgcx = 'pal'; }
      // Unitário com o nome do fornecedor (28/12): valem o un/cx e a amarração guardados dele, não os do outro
      const pf_ = i.tipo === 'unidade' && s_((d.tara || {}).forn).trim() ? palForn(i, d.tara.forn) : null;
      if (pf_ && pf_ !== p) { if (vaz(d.lay) && vaz(d.alt) && pos(pf_.lay) && pos(pf_.alt)) { i.lay = pf_.lay; i.alt = pf_.alt; } if (vaz(d.uncx) && pos(pf_.uncx)) i.uncx = pf_.uncx; if (vaz(d.kgcx)) i.kgcx = pf_.kgcx; }
    }
    const at = d.atac && M.mem[codAT(c)]; if (at) { if (vaz(d.lay) && !vaz(at.lay)) i.lay = at.lay; if (vaz(d.alt) && !vaz(at.alt)) i.alt = at.alt; }   // a amarração lembrada do atacado vale antes da do produto
    if (d.atac && i.tipo === 'unidade') i.uncx = 1;   // o pedido de atacado já vem em caixas: a embalagem (12 UN) não entra na conta (F-354, 26/12)
    if (i.tipo === 'peso' && !i.semSug && taraVazia(i.tara)) {   // sugere a tara mais recente do banco
      const b = bancoDe(i)[0];
      if (b) { i.taraSug = { forn: b.forn, cx: b.cx, pcs: b.pcs, te: b.te }; if (vaz(i.lay) && b.lay) { i.lay = b.lay; i.alt = b.alt; } if (vaz(i.kgcx) && b.kgcx) i.kgcx = b.kgcx; }
    }
    i.taraEf = taraVazia(i.tara) && i.taraSug ? i.taraSug : i.tara;
    // amarração do FORNECEDOR do dia (12/12): o mesmo produto pode ter amarração diferente em cada fornecedor.
    // Se o banco tem a amarração deste fornecedor e hoje ninguém digitou outra, vale a dele (em vez da Paletização geral).
    // kg médio da caixa do FORNECEDOR do dia (14/12): se hoje ninguém digitou, vale a média deste fornecedor (banco ou médias)
    if (i.tipo === 'peso' && vaz(d.kgcx) && i.taraEf && s_(i.taraEf.forn).trim()) { const fb = bancoDe(i).find(b => normForn(b.forn) === normForn(i.taraEf.forn) && pos(b.kgcx)), mf = mediaForn(i.cod, i.taraEf.forn), kf = fb ? fb.kgcx : mf && pos(mf.final) ? mf.final : ''; if (pos(kf)) { i.kgcx = Number(kf); i.origem.kgcx = 'forn'; } }
    if (i.tipo === 'peso' && (vaz(d.lay) || vaz(d.alt)) && i.taraEf && s_(i.taraEf.forn).trim()) { const bf = bancoDe(i).find(b => normForn(b.forn) === normForn(i.taraEf.forn) && pos(b.lay) && pos(b.alt)); if (bf) { if (vaz(d.lay)) i.lay = bf.lay; if (vaz(d.alt)) i.alt = bf.alt; i.origem.lay = 'forn'; } }
    i.f2 = f2De(i); i.calc = calc(i);
    return i;
  });
  return L.sort((a, b) => b.total - a.total);
}
/** Ao mexer na Triagem: grava Memória, Banco de tara e Paletização (como o "Salvar" da planilha). */
function gravarCadastros(i) {
  const d = i.d, t = i.tipo; if (t !== 'unidade' && t !== 'peso') return;
  // F-092 (25/12): o "1 por caixa" do atacado vale só para o pedido do atacado; não vira o Un/cx do produto
  // F-348 (26/12): nem o tipo, o nome, os quilos e a amarração. A do atacado fica na chave própria (código-AT) e só vale para o atacado
  if (d.atac) { if (!vaz(d.lay) || !vaz(d.alt)) M.mem[codAT(i.cod)] = { prod: i.prod, tipo: '', kg: '', kgcx: '', lay: numV(i.lay), alt: numV(i.alt), uncx: '', pf: '' }; return; }
  M.mem[i.cod] = { prod: i.prod, tipo: t, kg: t === 'peso' ? numV(d.kg) : '', kgcx: t === 'peso' ? numV(i.kgcx) : numV(M.mem[i.cod] && M.mem[i.cod].kgcx), lay: numV(i.lay), alt: numV(i.alt), uncx: numV(i.uncx), pf: d.pf ? 1 : '' };
  const ps = t === 'unidade' && s_((d.tara || {}).forn).trim() ? palDe(i) : null;   // Unitário de outro fornecedor: os números digitados são dele, não trocam os do fornecedor do cadastro
  if (ps && normForn(ps.forn) && normForn(ps.forn) !== normForn(d.tara.forn)) { if (!vaz(d.lay) || !vaz(d.uncx)) palGuardar(i, d.tara.forn, { uncx: d.uncx, lay: d.lay, alt: d.alt, kgcx: d.kgcx }, true); return; }
  if (!vaz(d.lay) || !vaz(d.uncx) || (t === 'peso' && !vaz(d.kgcx))) palAtualizar([{ cod: i.cod, prod: i.prod, tipo: t, forn: (d.tara || {}).forn, lay: d.lay, alt: d.alt, kgcx: t === 'peso' ? d.kgcx : '', uncx: d.uncx }]);
}
/** Grava no Banco de tara as taras digitadas no produto (no Novo dia ou pelo botão "Salvar no banco"). */
function bancarItem(i) {
  const d = i.d, t = i.tipo;
  if (t === 'peso') {
    const lst = [], tr = d.tara || {};
    if (!vaz(tr.cx)) lst.push({ cod: i.cod, prod: i.prod, forn: tr.forn, cx: tr.cx, pcs: tr.pcs, te: tr.te, lay: i.lay, alt: i.alt, kgcx: i.kgcx });
    Object.keys(d.porLoja || {}).forEach(l => { const x = d.porLoja[l] || {}, a = d.aj[l] || {}; if (!vaz(x.cx)) lst.push({ cod: i.cod, prod: i.prod, forn: x.forn, cx: x.cx, pcs: x.pcs, te: x.te, lay: vaz(a.lay) ? i.lay : a.lay, alt: vaz(a.alt) ? i.alt : a.alt, kgcx: normForn(x.forn || '') === normForn(tr.forn || '') ? i.kgcx : '' }); });   // outro fornecedor: não leva o kg médio do principal
    const f = i.f2; if (f && f.forn && !vaz(f.tara.cx)) lst.push({ cod: i.cod, prod: i.prod, forn: f.forn, cx: f.tara.cx, pcs: f.tara.pcs, te: f.tara.te, lay: f.lay, alt: f.alt, kgcx: i.kgcx === '' ? '' : f.kgcx });   // 2º fornecedor (média do dia já aplicada: não volta a antiga)
    if (lst.length) { bancar(lst); return true; }
  } else if (t === 'unidade' && !d.atac) {   // Unitário e peso fixo: un/cx e amarração de cada fornecedor ficam na Paletização
    const a = s_((d.tara || {}).forn).trim(), f = i.f2, v = (o, kg) => ({ uncx: o.uncx, lay: o.lay, alt: o.alt, kgcx: kg });
    if (a) palGuardar(i, a, v(i, d.pf || !vaz(d.kgcx) ? i.kgcx : ''), true);
    if (f && f.forn && normForn(f.forn) !== normForn(a)) palGuardar(i, f.forn, v(f, f.kgcx));
    return !!a || !!(f && f.forn);
  }
  return false;
}

/* ---------- regras de caixas (iguais à planilha) ---------- */
function alocar(o) {
  const ls = Object.keys(o.lojas), k = Number(o.kgcx) > 0 ? Number(o.kgcx) : 0, C = Math.max(0, Math.floor(Number(o.caixas) || 0)), des = {}, need = {}, cx = {}, fixo = {};
  let precisa = 0;
  ls.forEach(l => { const a = (o.aj && o.aj[l]) || {}; des[l] = Math.max(0, (Number(o.lojas[l]) || 0) * (Number(o.kg) > 0 ? Number(o.kg) : 1) + (Number(a.d) || 0)); cx[l] = 0;
    fixo[l] = !vaz(a.fix) && !isNaN(Number(a.fix));
    need[l] = fixo[l] ? Math.max(0, Math.floor(Number(a.fix))) : k ? (des[l] > 0 ? Math.max(1, Math.round(des[l] / k)) : 0) : 0; precisa += need[l]; });
  if (!(o.aj && o.aj._tudo) && k > 0 && C > 0 && precisa <= C) { ls.forEach(l => { cx[l] = need[l]; }); return { cx, desejo: des, precisa, dif: C - precisa, difKg: (C - precisa) * k, modo: 'pedido' }; }
  let rest = C; const livres = [];
  ls.slice().sort((a, b) => des[b] - des[a]).forEach(l => { const a = (o.aj && o.aj[l]) || {}; if (fixo[l] || (a.ex && k)) { const g = Math.min(need[l], rest); cx[l] = g; rest -= g; } else livres.push(l); });
  const soma = livres.reduce((t, l) => t + des[l], 0), LY = Number(o.lay) > 0 ? Math.floor(Number(o.lay)) : 0, ativos = livres.filter(l => des[l] > 0);
  if (rest > 0 && soma > 0 && LY > 1 && o.camada !== 0 && Math.floor(rest / LY) >= ativos.length) {
    const nCam = Math.floor(rest / LY), soltas = rest - nCam * LY; let usadas = 0;
    const fc = ativos.map(l => { const q = nCam * des[l] / soma, f = Math.floor(q); usadas += f; cx[l] = f * LY; return { l, r: q - f }; }); fc.sort((a, b) => b.r - a.r);
    for (let j = 0; j < nCam - usadas; j++) cx[fc[j % fc.length].l] += LY;
    ativos.forEach(l => { if (cx[l] === 0) { const mx = ativos.slice().sort((a, b) => cx[b] - cx[a])[0]; if (cx[mx] > LY) { cx[mx] -= LY; cx[l] = LY; } } });
    if (soltas > 0) cx[fc[0].l] += soltas;
  } else if (rest > 0 && soma > 0) {
    let base = 0; const fr = livres.map(l => { const q = rest * des[l] / soma, f = Math.floor(q); base += f; cx[l] = f; return { l, r: q - f }; }); fr.sort((a, b) => b.r - a.r);
    for (let x = 0; x < rest - base; x++) cx[fr[x % fr.length].l]++;
  }
  // F-087 (20/12): com todas as lojas fixas (ou sem loja livre com pedido), a sobra não pode descer sem loja: vai para as lojas do pedido, proporcional
  let sob = C - ls.reduce((t, l) => t + cx[l], 0), sobraFix = 0;
  if (sob > 0 && !(soma > 0)) { const alvo = ls.filter(l => des[l] > 0), sd = alvo.reduce((t, l) => t + des[l], 0);
    if (alvo.length && sd > 0) { sobraFix = sob; let base = 0; const fr = alvo.map(l => { const q = sob * des[l] / sd, f = Math.floor(q); base += f; cx[l] += f; return { l, r: q - f }; }); fr.sort((a, b) => b.r - a.r); for (let x = 0; x < sob - base; x++) cx[fr[x % fr.length].l]++; } }
  const ok = k > 0 || ls.every(l => fixo[l]);
  return { sobraFix, cx, desejo: des, precisa: ok ? precisa : null, dif: ok ? C - precisa : null, difKg: ok && k ? (C - precisa) * k : null, modo: 'tudo' };
}
function caixasUnit(i, l) { if (i._descPor && i._descPor[l] !== undefined) return i._descPor[l]; return caixasUnitBase(i, l); }
function caixasUnitBase(i, l) { const u = Number(i.uncx); if (!(u > 0)) return null; const a = (i.aj && i.aj[l]) || {}; const q = (Number(i.lojas[l]) || 0) / u; return Math.max(0, (i.d && i.d.atac ? Math.round(q * 100) / 100 : Math.ceil(q)) + Math.round(Number(a.c) || 0)); }   // no atacado meia caixa vale
/* Alteração de quantidade (pedido do dono, 25/12): loja em que o que vai (caixas × un/cx) é diferente do que o sistema pediu.
   Na Triagem dá para aceitar (fica como está) ou recusar (volta para as caixas que não passam do pedido; no mínimo 1). */
function alteracoes(i) {
  if (i.tipo !== 'unidade' || (i.d && i.d.atac) || !pos(i.uncx) || !i.calc || i.calc.cx == null) return [];
  const u = Number(i.uncx), r3 = v => Math.round(v * 1000) / 1000;
  return ordL(i.lojas).map(l => {
    const a = (i.aj && i.aj[l]) || {}, cx = i.calc.porLoja[l], D = i.calc.dois; if (cx == null) return null;
    const ped = n_(i.lojas[l]), fin = D ? qtdFinal(i, l) : r3(cx * u), dif = r3(fin - ped); if (!dif && !a.rec) return null;
    const ac = a.ace, st = a.rec ? 'recusada' : ac && ac.cx === cx && ac.ped === ped && ac.un === u && (ac.fin === undefined || ac.fin === fin) ? 'aceita' : 'pendente';
    if (!D) return { l, ped, cx, fin, dif, un: u, st, menorQueCaixa: ped < u };
    // com dois fornecedores, a caixa que se tira é a do 1º (ou a do 2º, na loja que só leva a dele); loja com os dois pode ficar sem nenhuma do 1º
    const b = n_(D.b[l]), q = n_(D.A.lojas[l]), un = q > 0 ? D.uA : D.uB, base = q > 0 ? q : ped, min = q > 0 && b > 0 ? 0 : 1;
    return { l, ped, cx, fin, dif, un: u, st, menorQueCaixa: min === 1 && base < un, queda: Math.max(min, Math.floor(base / un + 1e-9)) - Math.ceil(base / un - 1e-9) };
  }).filter(Boolean);
}
/** Divisão em meias caixas: a loja que pediu caixa inteira não recebe caixa quebrada, a não ser que não haja outra saída (F-399, 26/12). */
function semQuebrar(cx, need, parte) {
  const inteira = l => !(need[l] % 1), frac = l => (need[l] * parte) % 1;
  const imp = Object.keys(cx).filter(l => inteira(l) && cx[l] % 1).sort((a, b) => frac(b) - frac(a));
  while (imp.length > 1) { cx[imp.shift()] += 0.5; cx[imp.pop()] -= 0.5; }
  if (!imp.length) return; const l = imp[0], H = Object.keys(cx).filter(x => !inteira(x)), falta = H.find(x => cx[x] < need[x]), tem = H.find(x => cx[x] > 0);
  if (falta) { cx[l] -= 0.5; cx[falta] += 0.5; } else if (tem) { cx[l] += 0.5; cx[tem] -= 0.5; }
}
const calc = i => i.f2 ? calcDois(i) : calcUm(i);   // dois fornecedores no mesmo produto: dois.js
function calcUm(i) {
  const r = { falta: [], cx: null, porLoja: {}, aviso: null };
  if (i.tipo === 'unidade') {
    if (!pos(i.uncx)) r.falta.push('un/cx'); if (!pos(i.lay)) r.falta.push('amarração'); if (!pos(i.alt)) r.falta.push('camadas');
    if (pos(i.uncx)) { let t = 0; const need = {}; ordL(i.lojas).forEach(l => { const c = caixasUnitBase(i, l); need[l] = c; r.porLoja[l] = c; t += c; }); r.cx = t;
      if (pos(i.desc)) {   // caixas que desceram (indicadas por você): divide entre as lojas como no Peso
        // no atacado desce meia caixa: com meia no pedido ou no que desceu, a divisão é feita em meias (F-359/F-360, 26/12); no resto, em caixas inteiras (F-399)
        const at = i.d && i.d.atac ? 2 : 1, D = Math.abs(i.desc - t) < 0.001 ? t : Math.floor(i.desc * at) / at, m = at === 2 && (D % 1 || Object.values(need).some(v => v % 1)) ? 2 : 1, vezes = (o, k) => Object.fromEntries(Object.keys(o).map(l => [l, o[l] * k]));
        const a = alocar({ lojas: vezes(need, m), kg: 1, aj: i.aj && i.aj._tudo ? { _tudo: 1 } : {}, kgcx: 1, caixas: D * m, lay: i.lay * m }); a.cx = vezes(a.cx, 1 / m); if (m === 2) semQuebrar(a.cx, need, D / t); a.precisa = t; a.dif = Math.round((D - t) * 100) / 100;
        if (a.dif >= 0 && !(i.aj && i.aj._tudo)) { a.cx = need; a.modo = 'pedido'; }
        // alteração recusada na Triagem: a loja não recebe mais que o pedido (em caixas fechadas; no mínimo 1)
        Object.keys(a.cx).forEach(l => { if (!(i.aj[l] || {}).rec) return; const teto = Math.max(1, Math.floor((Number(i.lojas[l]) || 0) / i.uncx)); if (a.cx[l] > teto) { a.dif += a.cx[l] - teto; a.cx[l] = teto; } });
        i._descPor = a.cx; r.porLoja = a.cx; r.aviso = a; r.cx = D; } }
  } else if (i.tipo === 'peso') {
    const t = i.taraEf || {}, sem = semTaraItem(i);
    if (!sem) { if (vaz(t.cx)) r.falta.push('tara da caixa'); if (vaz(t.pcs)) r.falta.push('peças/cx'); if (vaz(t.te)) r.falta.push('tara embalagem'); }
    if (!pos(i.kgcx)) r.falta.push('kg médio/cx'); if (!pos(i.caixas)) r.falta.push('caixas que desceram'); if (!pos(i.lay)) r.falta.push('amarração'); if (!pos(i.alt)) r.falta.push('camadas');
    if (pos(i.kgcx) || pos(i.caixas)) { const a = alocar({ lojas: i.lojas, kg: i.kg, aj: i.aj, kgcx: i.kgcx, caixas: i.caixas || 0, lay: i.lay }); r.porLoja = a.cx; r.aviso = a; r.cx = pos(i.caixas) ? Math.floor(i.caixas) : a.precisa; }
  }
  if (r.cx != null && pos(i.lay) && pos(i.alt)) { const P = i.lay * i.alt; r.P = P; r.n = Math.floor(r.cx / P); r.rest = r.cx % P; }
  return r;
}
/** Caixas como texto: vírgula no lugar do ponto (2,5), sem ponto de milhar (F-361, 26/12: 2.5 no papel pode ser lido como 25). */
const cxTxt = v => vaz(v) ? '' : String(v).replace('.', ',');
function palTxt(c, lay, alt) { if (c.dois) return c.dois.partes.map(p => palTxt(p.calc, p.lay, p.alt)).filter(Boolean).join(' + '); if (c.P == null) return ''; return (c.n ? c.n + (c.n === 1 ? ' pallet de ' : ' pallets de ') + c.P + ' cx' : '') + (c.rest ? (c.n ? ' + ' : '') + '1 com ' + cxTxt(c.rest) + ' cx' : '') + (lay ? ' (' + lay + ' × ' + alt + ')' : ''); }
function palCurto(c) { if (c.P == null) return null; if (!c.cx) return '0'; return (c.n ? c.n + (c.n === 1 ? ' pallet' : ' pallets') : '') + (c.rest ? (c.n ? ' + ' : '') + '1 pallet incompleto' : ''); }
/** Soma do pedido por unidade (F-091, 20/12): '40.638 un + 65 cx', nunca unidades e caixas juntas. */
function somaPedido(L) { const o = {}; L.forEach(i => { const u = unid(i); o[u] = (o[u] || 0) + n_(i.total); }); return Object.keys(o).map(u => nf(o[u]) + ' ' + u).join(' + '); }
function unid(i) { return i.tipo === 'peso' ? (pos(i.kg) ? 'pct' : 'kg') : (i.d && i.d.atac ? 'cx' : i.d && i.d.pf ? 'kg' : 'un'); }
function pesoFixo(i) { return i.tipo === 'unidade' && pos(i.kgcx); }
function faltaCadastro(i) {
  const f = [], semL = !pos(i.lay), semA = !pos(i.alt);
  if (semL && semA) f.push('amarração e altura do pallet'); else if (semL) f.push('amarração'); else if (semA) f.push('altura do pallet');
  if (i.tipo === 'unidade' && !pesoFixo(i) && !pos(i.uncx)) f.push('itens por caixa (Un/cx)');
  if (i.tipo === 'peso' && !pos(i.kgcx)) f.push('kg médio da caixa');
  if (i.f2) f.push(...i.f2.falta.filter(x => !/^(caixas|tara|peças|o nome)/.test(x)).map(x => x + ' fornecedor'));
  if (!f.length) return '';
  const t = f.length === 1 ? f[0] : f.slice(0, -1).join(', ') + ' e ' + f[f.length - 1]; return t.charAt(0).toUpperCase() + t.slice(1);
}
/** Divide as caixas da loja entre as pré-transferências do mesmo produto, proporcional ao pedido. */
function dividirPorPre(i, l, tot) {
  const out = {}, recs = recsDoItem(i.cod).filter(r => r.dest === l), soma = recs.reduce((t, r) => t + n_(r.qPed), 0); let usado = 0;
  const fr = recs.map((r, k) => { const q = soma > 0 ? tot * n_(r.qPed) / soma : (k === 0 ? tot : 0), f = Math.floor(q); usado += f; out[r.pre] = f; return { k: r.pre, r: q - f }; });
  fr.sort((a, b) => b.r - a.r); for (let j = 0; j < tot - usado; j++) out[fr[j % fr.length].k]++;
  return out;
}
/** Caixas previstas por pré-transferência (Peso): com caixas que desceram = divisão da Triagem; sem = pedido ÷ kg/cx. */
function caixasPrevistas(i) {
  if (i.tipo !== 'peso' || semTaraItem(i)) return {};
  let porLoja = null;
  if (!vaz(i.caixas)) porLoja = i.calc.aviso ? i.calc.aviso.cx : null;
  else if (pos(i.kgcx)) { porLoja = {}; Object.keys(i.lojas).forEach(l => { const a = i.aj[l] || {}, des = Math.max(0, i.lojas[l] * (pos(i.kg) ? Number(i.kg) : 1) + (Number(a.d) || 0)), fx = !vaz(a.fix) && !isNaN(Number(a.fix)); porLoja[l] = fx ? Math.max(0, Math.floor(Number(a.fix))) : (des > 0 ? Math.max(1, Math.round(des / i.kgcx)) : 0); }); }
  if (!porLoja) return {};
  const out = {}; Object.keys(porLoja).forEach(l => { const p = dividirPorPre(i, l, porLoja[l]); Object.keys(p).forEach(pre => { out[pre + '|' + i.cod] = p[pre]; }); });
  return out;
}

/* ---------- pesagem (aba Peso) ---------- */
/* Mesmo código vindo de 2 transferências na mesma loja = UMA linha, com os dois números ("123 + 456") e o pedido somado
   (pedido do dono, 25/12). O lançado à mão ("+ Item de peso", PESO-…) continua em linha própria. */
/** Linhas do pedido de um produto. Com o mesmo código na pré e no atacado, as do atacado são de outro item (código-AT): caixa não soma com quilo (F-406, 26/12). */
function recsDoItem(cod) { const R = S.recs.filter(r => r.cod === cod), P = R.filter(r => !r.atac); return P.length ? P : R; }
function gruposPeso(cod) {
  const g = [], por = {}, daPre = recsDoItem(cod);
  daPre.forEach(r => {
    const k = r.manual && /^PESO-/.test(r.pre) ? r.pre + '|' + r.dest : r.dest;
    let o = por[k]; if (!o) { o = por[k] = { r, pres: [], origs: [], ped: 0 }; g.push(o); }
    if (o.pres.indexOf(r.pre) < 0) o.pres.push(r.pre);
    if (o.origs.indexOf(r.orig) < 0) o.origs.push(r.orig);
    o.ped += n_(r.qPed);
  });
  return g;
}
/** Caixa branca (dono, 31/12): o lote vem com tudo já descontado e só o peso líquido é digitado. Vale para o produto na noite
    (S.dec[cod].cb) ou só para um lote (S.peso[k].cb: 1 = é, 0 = não é). O líquido fica em S.peso[k].liq; o bruto, as caixas e as taras
    que já estavam digitados continuam guardados e voltam se a pessoa desfizer.
    F-517 (31/12): lote sem marca própria que já tem peso conta do jeito que foi pesado, e não pela marca do produto. O colega pesava a
    loja 2 noutro PC enquanto "todas as lojas" era marcado aqui, e o peso dele saía da conta sem ninguém ver. */
const ehCaixaBranca = (dg, i) => dg.cb !== undefined && dg.cb !== '' ? !!Number(dg.cb) : !vaz(dg.H) && vaz(dg.liq) ? false : !vaz(dg.liq) && vaz(dg.H) ? true : !!(i.d && i.d.cb);
/** O que já foi digitado para a linha. Se estava guardado separado por transferência (ou a junção mudou), soma tudo na chave nova.
    Se só parte das transferências tinha peso, a linha fica marcada "parcial" até o peso bruto ser conferido. */
function pesoDaLinha(pres, cod, prev) {
  const k = pres.join(' + ') + '|' + cod;
  const velhas = Object.keys(S.peso).filter(c => { const p = c.split('|'); return c !== k && p[1] === cod && p[0].split(' + ').some(x => pres.indexOf(x) >= 0); });
  if (!velhas.length) return S.peso[k] || {};
  const partes = (S.peso[k] ? [k] : []).concat(velhas), J = jtPesoJunto(partes.map(c => [c, S.peso[c]]), p => n_(prev[p + '|' + cod])), o = J.o; partes.forEach(c => { delete S.peso[c]; });
  const feitos = o.cb || !J.comPeso.length ? J.comLiq : J.comPeso; if (feitos.length && pres.some(p => feitos.indexOf(p) < 0)) o.parcial = 1;
  S.peso[k] = o;
  return o;
}
/** Lote que conta como pesado: tem peso bruto e o líquido é maior que zero. Líquido zero ou negativo é erro de digitação e conta como falta pesar (F-393, 26/12). */
const lotePesado = x => !vaz(x.H) && n_(x.N) > 0;
const LONGE = { baixo: 0.5, alto: 1.5 };   // limites escolhidos pelo dono (27/12)
/** Linhas da pesagem: uma por produto de Peso e loja, agrupadas por loja. Valores padrão calculados; o digitado fica em S.peso. */
function linhasPeso() {
  const P = itens().filter(i => i.tipo === 'peso'), porLoja = {};
  P.forEach(i => {
    // dois fornecedores (28/12): a linha é do 1º e as caixas do 2º já vêm como "+ fornecedor", com a tara dele; loja que só leva o 2º usa a tara do 2º
    const D = !semTaraItem(i) && i.calc.dois, prev = caixasPrevistas(D ? D.A : i), prevB = D ? caixasPrevistas(Object.assign({}, D.B, { cod: i.cod })) : {}, tB = D ? D.B.tara : null;
    gruposPeso(i.cod).forEach(G => {
      const r = G.r; if (!i.lojas[r.dest]) return;
      const pre = G.pres.join(' + '), k = pre + '|' + r.cod, temPrev = G.pres.some(p => prev[p + '|' + r.cod] !== undefined), sem = semTaraItem(i); let prevL = temPrev ? G.pres.reduce((t, p) => t + n_(prev[p + '|' + r.cod]), 0) : '', tl = (!sem && ((i.porLoja[r.dest] && !vaz(i.porLoja[r.dest].cx)) ? i.porLoja[r.dest] : (taraVazia(i.taraEf) ? null : i.taraEf))) || null;
      const cxB = D ? G.pres.reduce((t, p) => t + n_(prevB[p + '|' + r.cod]), 0) : 0, soB = cxB > 0 && !(n_(prevL) > 0), extPad = cxB > 0 && !soB ? [{ forn: i.f2.forn || '2º fornecedor', cx: cxB, pcx: n_(tB.cx), pcs: n_(tB.pcs), emb: n_(tB.te) / 1000 }] : [];
      if (soB) { prevL = cxB; if (!(i.porLoja[r.dest] && !vaz(i.porLoja[r.dest].cx))) tl = tB; }
      const dg = pesoDaLinha(G.pres, r.cod, D ? Object.fromEntries(G.pres.map(p => [p + '|' + r.cod, n_(prev[p + '|' + r.cod]) || (soB ? n_(prevB[p + '|' + r.cod]) : 0)])) : prev), padrao = { I: sem ? '' : prevL, J: tl ? tl.cx : '', K: tl && !vaz(tl.pcs) ? tl.pcs : '', L: tl && !vaz(tl.te) ? tl.te / 1000 : '' };
      const v = k2 => vaz(dg[k2]) ? padrao[k2] : dg[k2];
      // F-518 (31/12): S.peso[k].cxv = 'caixas|caixas do 2º fornecedor' que a pessoa via quando pesou. As caixas contadas são o total do palete:
      // se o 2º fornecedor entra (ou sai) na Triagem depois, muda de quem elas são, e não quantas são
      const cxv = !sem && dg.cxv ? s_(dg.cxv).split('|').map(n_) : null, cxE = extPad.reduce((t, e) => t + e.cx, 0), contou = cxv && !vaz(dg.I) && !Array.isArray(dg.ext) && cxE !== cxv[1] ? Math.max(0, n_(dg.I) - cxE + cxv[1]) : v('I');
      const pal = Array.isArray(dg.pal) && dg.pal.length ? dg.pal : null;
      const x = { k, pre, parcial: !!dg.parcial, orig: G.origs.join(' + '), loja: r.dest, cod: r.cod, gtin: r.gtin, prod: r.prod, ped: G.ped, sem, H: vaz(dg.H) ? '' : dg.H, I: contou, J: v('J'), K: v('K'), L: v('L'), M: pal ? somaPal(pal) : vaz(dg.M) ? '' : dg.M, pal, forn: tl && tl.forn ? s_(tl.forn).trim() : tl && tl === tB ? '2º fornecedor' : '', padrao, dg, extPad,
        media: sem ? '' : ((tl && tl.forn && mediaForn(r.cod, tl.forn) || {}).cheia || (M.medias[cod_(r.cod)] || {}).cheia || '') };
      if (ehCaixaBranca(dg, i)) { x.cb = x.sem = true; x.H = vaz(dg.liq) ? '' : dg.liq; x.I = x.J = x.K = x.L = x.M = x.media = ''; x.pal = null; }   // só o líquido conta
      // outro(s) fornecedor(es) no mesmo lote (12/12): cada um com as suas caixas e a sua tara — o líquido desconta todos
      x.ext = x.sem ? [] : (Array.isArray(dg.ext) ? dg.ext.filter(e => n_(e.cx) > 0) : extPad); x.extTara = x.ext.reduce((a, e) => a + n_(e.cx) * (n_(e.pcx) + n_(e.pcs) * n_(e.emb)), 0); x.cxTot = n_(x.I) + x.ext.reduce((a, e) => a + n_(e.cx), 0);
      const kgB = D ? n_(D.B.kgcx) : 0, kgRef = soB ? kgB : D && x.ext.length && x.cxTot > 0 && pos(i.kgcx) ? (n_(x.I) * n_(i.kgcx) + (x.cxTot - n_(x.I)) * kgB) / x.cxTot : i.kgcx;
      if (pos(x.media) && x.ext.length && x.cxTot > 0) x.media = x.ext.reduce((t, e) => t + n_(e.cx) * n_((mediaForn(r.cod, e.forn) || {}).cheia || x.media), n_(x.I) * n_(x.media)) / x.cxTot;   // lote com dois fornecedores: a média de cada um, pelo número de caixas
      x.deQuem = D && x.cxTot > 0 ? nf(n_(x.I)) + ' cx ' + (x.forn || '1º fornecedor') : '';   // de quem são as caixas desta linha (as do outro aparecem embaixo)
      x.N = vaz(x.H) ? '' : x.sem ? n_(x.H) : n_(x.H) - n_(x.I) * (n_(x.J) + n_(x.K) * n_(x.L)) - x.extTara - n_(x.M);
      x.st = vaz(x.H) ? 'falta' : x.N <= 0 ? 'neg' : (x.cxTot > 0 && pos(x.media) && Math.abs(n_(x.H) - n_(x.M) - x.cxTot * x.media) * 10 > x.cxTot * x.media) ? 'fora' : 'ok';
      // F-106 (pedido do dono, 25/12): sem média da caixa cheia, um peso absurdo passava como ok. Compara com o kg da caixa do
      // cadastro (folga de metade ou dobro, para não incomodar); sem nenhum dos dois, só acusa mais de 60 kg por caixa.
      if (x.st === 'ok' && !x.sem && !pos(x.media) && x.cxTot > 0) { const por = (n_(x.H) - n_(x.M)) / x.cxTot, ref = pos(kgRef) ? Number(kgRef) : 0;
        if (ref ? por > ref * 2 || por < ref / 2 : por > 60) { x.st = 'fora'; x.semMedia = ref ? 'esperado perto de ' + nf(ref, 1) : 'muito para uma caixa'; } }
      if (x.st === 'fora' && dg.ok) x.st = 'aceito';
      if (x.parcial && !dg.ok && x.st !== 'falta' && x.st !== 'neg') x.st = 'fora';   // juntou transferências e só uma parte estava pesada   // fora da média, mas autorizado pelo responsável (clique na situação)
      // F-110 (dono, 27/12): peso do lote longe do que a loja pediu (menos da metade ou mais de uma vez e meia). Só avisa, a linha continua
      // valendo. Uma caixa só não se divide: pedido menor que a caixa não acusa para cima. Quem já foi acusado ou aceito pela média não repete.
      // Sem a tara do palete marcada, o líquido ainda leva o palete: para cima, desconta dois pela média antes de comparar (F-482).
      x.pedKg = G.ped * (pos(i.kg) ? Number(i.kg) : 1); x.longe = 0;
      if ((x.st === 'ok' || x.st === 'fora') && x.pedKg > 0) { const mp = mediasPal(), semPal = !x.sem && vaz(x.M) ? 2 * Math.max(mp.a, mp.m) : 0, alto = (x.N - semPal) / x.pedKg > LONGE.alto && x.cxTot !== 1;
        if (alto || x.N / x.pedKg < LONGE.baixo) { if (x.st === 'fora') x.longeFora = 1; else { x.longe = dg.okPed && dg.okPed.ped === x.pedKg ? 2 : 1; x.longePct = alto && !pos(i.kg); } } }   // 1 = conferir · 2 = aceito · longeFora = já acusado pela média (só para o aviso na hora, F-519)
      // caixas que vieram da Triagem e mudaram depois do peso: a linha pede para conferir (o líquido já é o das caixas de agora)
      if (cxv && !x.cb && x.st !== 'falta' && x.st !== 'neg' && vaz(dg.I) && cxv[0] > 0 && x.cxTot !== cxv[0]) { x.cxMudou = cxv[0]; x.st = 'fora'; x.longe = 0; }
      (porLoja[r.dest] = porLoja[r.dest] || []).push(x);
    });
  });
  return ordL(porLoja).map(l => ({ loja: l, linhas: porLoja[l] }));
}
/* ---------- tara do palete: de onde veio cada pallet ----------
   c = tara do conferente que recebeu (•) · a = média pallet azul · m = média pallet marrom/PBR (—) · p = pesado na balança do CD (B).
   S.peso[k].pal = [{ o, kg }]; a Tara palete (M) é a soma. O kg da média fica gravado no pallet (mudar a média depois não mexe no que já foi). */
const ORIG_PAL = { c: { nome: 'Tara do conferente', marca: '•' }, a: { nome: 'Média — pallet azul', marca: 'Az' }, m: { nome: 'Média — pallet marrom', marca: 'Mr' }, p: { nome: 'Pesado na balança do CD', marca: 'B' } };
function mediasPal() { const t = M.taraPal || {}; return { a: pos(t.a) ? n_(t.a) : 30, m: pos(t.m) ? n_(t.m) : 25 }; }
function somaPal(pal) { return Math.round(pal.reduce((a, p) => a + n_(p.kg), 0) * 1000) / 1000; }
function palMarcas(pal) { return (pal || []).map(p => ((ORIG_PAL[p.o] || {}).marca || '?') + ' ' + nf(n_(p.kg), n_(p.kg) % 1 ? 1 : 0)).join(' · '); }
/** Pallets do turno por loja: { loja: { c, a, m, p, s } } (s = lote pesado com tara sem marca de origem). */
function resumoTaraTurno() {
  const out = {};
  linhasPeso().forEach(g => g.linhas.forEach(x => { if (vaz(x.H) || x.sem) return; const o = out[g.loja] = out[g.loja] || { c: 0, a: 0, m: 0, p: 0, s: 0 };
    if (x.pal) x.pal.forEach(p => { if (o[p.o] !== undefined) o[p.o]++; }); else o.s++; }));
  return out;
}
/* ---------- quem tirou / não separou (vai para a Expedição e os relatórios) ----------
   S.quem[chave] = { por, em } no momento da decisão. Chaves: 'tipo|cod' (Não separar hoje), 'ns|cod|loja' (não separou para a loja),
   'af|pedido|k|loja' (atacado: loja desmarcada). S.excl = pedidos de atacado tirados do dia. Futuro login: trocar quemAgora(). */
function quemAgora() { return (typeof SEG !== 'undefined' && SEG.on && SEG.user && SEG.user.nome) || (S && S.resp) || (M && M.resp) || RESP_PADRAO; }
function marcarQuem(chave, liga, m) { S.quem = S.quem || {}; if (liga) S.quem[chave] = Object.assign({ por: quemAgora(), em: new Date().toISOString() }, m ? { m } : {}); else delete S.quem[chave]; }
/* Por que o item saiu da loja (dono, 31/12): pergunta na Separação e na Pesagem. Na pontuação por item só "o colaborador não pegou" tira o ponto. */
const NS_MOT = { d: ['Decisão do coordenador'], f: ['Faltou no estoque'], p: ['Produto com problema'], c: ['O colaborador não pegou'] };
const nsMotivo = x => x && x.m && NS_MOT[x.m] ? NS_MOT[x.m][0] : '';
/** Tudo o que foi pedido e não vai: [{ loja, cod, prod, q, motivo, por, em }] por loja e produto. */
function naoSeparadosTurno() {
  const Q = S.quem || {}, out = [], quem = k => Q[k] || { por: quemAgora(), em: '' };
  itens(true).forEach(i => {
    const u = unid(i);
    if (i.nunca) return;
    if (i.tipo === 'nao_separar') ordL(i.todas).forEach(l => { const q = quem('tipo|' + i.cod); out.push({ loja: l, cod: i.cod, prod: i.prod, q: nf(i.todas[l]) + ' ' + u, motivo: 'Não separar hoje (produto)', por: q.por, em: q.em }); });
    else ordL(i.lojasExcl || {}).forEach(l => { const q = quem('ns|' + i.cod + '|' + l); out.push({ loja: l, cod: i.cod, prod: i.prod, q: nf(i.lojasExcl[l]) + ' ' + u, motivo: 'Não separado para a loja' + (nsMotivo(q) ? ': ' + nsMotivo(q).toLowerCase() : ''), por: q.por, em: q.em }); });
  });
  Object.values(S.atac || {}).forEach(A => A.itens.forEach((p, k) => ordL(p.fora || {}).forEach(l => { if (!(n_(p.cx[l]) > 0)) return; const q = quem('af|' + A.pedido + '|' + k + '|' + l);
    out.push({ loja: l, cod: p.cod, prod: p.prod, q: nf(n_(p.cx[l])) + ' cx', motivo: 'Atacado: loja desmarcada (pedido ' + A.pedido + ')', por: q.por, em: q.em }); })));
  (S.excl || []).forEach(x => out.push(x));
  return out.sort((a, b) => Number(a.loja) - Number(b.loja) || a.prod.localeCompare(b.prod));
}
/* ---------- histórico da memória de cálculo (fica depois do Novo dia; base para as divergências) ----------
   M.memHist[turno] = { em, lojas: [{ loja, itens: [{ pre, cod, gtin, prod, ped, bruto, cx, pcx, pcs, emb, pal, palO, tc, te, tt, liq }] }] } */
function guardarMemoriaDia() {
  if (!S || !S.turno || !S.recs || !S.recs.length) return false;
  const P = pesoPreenchido(), L = P.lojas.map(g => ({ loja: g.loja, itens: g.itens.map(i => { const v = calcVals(i), x = (S.peso[i.pre + '|' + i.cod] || {});
    return Object.assign({}, i, { palO: !i.sem && Array.isArray(x.pal) ? x.pal.map(p => p.o + ':' + p.kg).join(' ') : '', tc: v.tc, te: v.te, tt: v.tt, liq: Math.round(v.liq * 1000) / 1000 }); }) }));
  M.memHist = M.memHist || {};
  // F-108 (D-011, 24/12): dia já fechado (sem a liberação do administrador) só ganha linhas novas; nada é apagado nem trocado
  if (M.memHist[S.turno] && S.diaLiberado !== S.turno && typeof diaFechado === 'function' && diaFechado(S.turno)) {
    // as linhas do fechamento ficam como estão; as que chegaram depois (marcadas "aberto") continuam acompanhando a pesagem (F-116)
    const h = M.memHist[S.turno], antes = JSON.stringify(h.lojas), de = g => i => g.loja + '|' + i.pre + '|' + i.cod;
    const lojas = h.lojas.map(g => ({ loja: g.loja, itens: g.itens.filter(i => !i.aberto) })), ja = new Set([].concat(...lojas.map(g => [].concat(...g.itens.map(i => String(i.pre).split(' + ').map(p => g.loja + '|' + p + '|' + i.cod))))));
    L.forEach(g => g.itens.forEach(i => { if (String(i.pre).split(' + ').some(p => ja.has(g.loja + '|' + p + '|' + i.cod)) || ja.has(de(g)(i))) return; let d = lojas.find(x => x.loja === g.loja); if (!d) lojas.push(d = { loja: g.loja, itens: [] }); d.itens.push(Object.assign({}, i, { aberto: 1 })); }));
    const depois = lojas.filter(g => g.itens.length);
    if (JSON.stringify(depois) === antes) return false;
    h.lojas = depois; return true;
  }
  if (!L.length) { if (M.memHist[S.turno]) { delete M.memHist[S.turno]; return true; } return false; }
  const novo = JSON.stringify(L); if (M.memHist[S.turno] && JSON.stringify(M.memHist[S.turno].lojas) === novo) { if (M.memHist[S.turno].resp === S.resp) return false; M.memHist[S.turno].resp = S.resp; return true; }
  const depoisDoFechamento = !M.memHist[S.turno] && S.diaLiberado !== S.turno && typeof diaFechado === 'function' && diaFechado(S.turno);
  M.memHist[S.turno] = { em: new Date().toISOString(), resp: S.resp, lojas: depoisDoFechamento ? L.map(g => ({ loja: g.loja, itens: g.itens.map(i => Object.assign({}, i, { aberto: 1 })) })) : L };
  const ds = Object.keys(M.memHist).sort(); ds.slice(0, Math.max(0, ds.length - 400)).forEach(d => delete M.memHist[d]);   // guarda ~400 dias
  return true;
}
/** Memória de cálculo guardada de uma loja num dia (ou null). */
function memoriaDoDia(d, loja) { const h = (M.memHist || {})[d]; return h ? (h.lojas.find(g => g.loja === String(loja)) || null) : null; }
function calcVals(i) { if (i.sem === undefined ? SEM_TARA[i.cod] : i.sem) return { sem: true, tc: 0, te: 0, pal: 0, tt: 0, liq: i.bruto }; const X = i.ext || [], tc = i.cx * i.pcx + X.reduce((a, e) => a + e.cx * e.pcx, 0), te = i.cx * i.pcs * i.emb + X.reduce((a, e) => a + e.cx * e.pcs * e.emb, 0), tt = tc + te + i.pal; return { sem: false, tc, te, pal: i.pal, tt, liq: i.bruto - tt }; }
/** Pesagem preenchida para a memória de cálculo: [{loja, itens:[{pre,cod,gtin,prod,ped,bruto,cx,pcx,pcs,emb,pal}]}]. */
function pesoPreenchido() {
  const semPeso = {}, lojas = [];
  linhasPeso().forEach(g => { const it = []; g.linhas.forEach(x => { if (!lotePesado(x)) semPeso[g.loja] = (semPeso[g.loja] || 0) + 1; if (vaz(x.H)) return;   // líquido zero ou negativo também falta pesar (F-407), mas continua na memória, com o aviso
    it.push({ pre: x.pre, cod: x.cod, gtin: x.gtin, prod: x.prod, forn: x.forn || '', sem: x.sem, cb: x.cb ? 1 : undefined, ped: x.ped, bruto: n_(x.H), cx: n_(x.I), pcx: n_(x.J), pcs: n_(x.K), emb: n_(x.L), pal: n_(x.M), ext: (x.ext || []).map(e => ({ forn: e.forn || '', cx: n_(e.cx), pcx: n_(e.pcx), pcs: n_(e.pcs), emb: n_(e.emb) })) }); });
    if (it.length) lojas.push({ loja: g.loja, itens: it }); });
  return { lojas, semPeso };
}

/* ---------- painel ---------- */
function painel() {
  const T = itens(), nPre = new Set(S.recs.map(r => r.pre)).size, nL = new Set(S.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest)).size, grp = { peso: [], unidade: [], fixo: [], nao_separar: [], vazio: [] };
  T.forEach(i => { if (i.tipo === 'peso') grp.peso.push(i); else if (i.tipo === 'unidade') (pesoFixo(i) ? grp.fixo : grp.unidade).push(i); else if (i.tipo === 'nao_separar') grp.nao_separar.push(i); else grp.vazio.push(i); });
  const tot = { cx: 0, cheios: 0, inc: 0 }, resumo = [];
  // F-046 (D-022, 20/12): pedido em kg (pacote = pacotes × kg do pacote) e o peso que de fato vai para as lojas (líquido da Pesagem)
  const kgPed = i => pos(i.kg) ? i.total * Number(i.kg) : i.total, LP = linhasPeso(), pesadas = LP.reduce((t, g) => t.concat(g.linhas.filter(lotePesado)), []), pTot = LP.reduce((t, g) => t + g.linhas.length, 0);
  [['Peso', 'peso'], ['Unitário', 'unidade'], ['Unitário · peso fixo', 'fixo'], ['Não separar', 'nao_separar'], ['Sem classificar', 'vazio']].forEach(g => {
    const l = grp[g[1]]; let cx = 0, ch = 0, kg = 0; const temKg = g[1] === 'peso' || g[1] === 'fixo';
    l.forEach(i => { if (g[1] === 'nao_separar' || g[1] === 'vazio') return; const c = i.calc; if (c.cx == null) { if (g[1] === 'peso') kg += kgPed(i); return; }
      cx += c.cx; partesDe(i).forEach(p => { if (p.calc.P) { ch += p.calc.n; if (p.calc.rest) tot.inc++; } }); if (g[1] === 'peso') kg += kgPed(i); else if (g[1] === 'fixo') kg += partesDe(i).reduce((t, p) => t + p.calc.cx * n_(p.kgcx), 0); });
    const env = g[1] === 'peso' ? pesadas.reduce((t, x) => t + n_(x.N), 0) : temKg ? kg : '';
    tot.cx += cx; tot.cheios += ch; resumo.push([g[0], l.length, cx, ch, temKg ? kg : '', env, g[1] === 'peso' && pesadas.length < pTot ? pesadas.length + ' de ' + pTot + ' pesadas' : '']);
  });
  const cls = T.length - grp.vazio.length, pOk = pesadas.length;
  const emp = empConta();
  const passos = [
    { t: '1. Importou pedidos', ok: S.recs.length > 0, det: S.recs.length ? nPre + ' pré-transferências de ' + nL + ' lojas · ' + T.length + ' produtos' : 'nada importado', ir: 'triagem' },
    { t: '2. Classificou', ok: T.length > 0 && cls >= T.length, and: cls > 0 && cls < T.length, det: T.length ? cls + ' de ' + T.length + ' produtos (Peso ' + grp.peso.length + ' · Unitário ' + grp.unidade.length + ' · peso fixo ' + grp.fixo.length + ' · Não separar ' + grp.nao_separar.length + ')' : '—', ir: 'triagem' },
    { t: '3. Empilhador desceu', ok: emp.tot > 0 && emp.ok >= emp.tot, and: emp.ok > 0 && emp.ok < emp.tot, det: emp.tot ? emp.ok + ' de ' + emp.tot + ' produtos com “quem desceu”' : '—', ir: 'empilhador' },
    { t: '4. Separação das lojas', ok: false, and: Object.keys(S.fs).length > 0, det: Object.keys(S.fs).length ? Object.keys(S.fs).length + ' linhas anotadas' : 'anote na tela Separação ou imprima a folha', ir: 'separacao' },
    { t: '5. Pesou', ok: (pTot > 0 && pOk >= pTot) || (cls > 0 && !grp.peso.length), and: pOk > 0 && pOk < pTot, det: !T.length ? '—' : pTot ? pOk + ' de ' + pTot + ' linhas da pesagem' : (grp.peso.length ? '—' : 'sem produtos de peso hoje'), ir: 'peso' },
    { t: '6. Gerou a memória', ok: !!S.mcTs && !memoriaVelha(), det: memoriaVelha() ? 'a pesagem mudou depois de ' + S.mcTs + ': gere de novo' : S.mcTs ? 'gerada em ' + S.mcTs : 'depois que a pesagem estiver completa', ir: 'memoria' }];
  { const L = new Set(T.filter(i => i.tipo === 'unidade' || i.tipo === 'peso').flatMap(i => Object.keys(i.lojas))), comU = new Set(T.filter(i => i.tipo === 'unidade').flatMap(i => Object.keys(i.lojas))),
      ok = [...L].filter(l => (S.colab || {})[l] || (!comU.has(l) && typeof equipeSep === 'function' && equipeSep(l, 'p').length)).length;   // F-039: loja só de peso conta pelo peso
    passos[3].ok = L.size > 0 && ok >= L.size; passos[3].and = ok > 0 && ok < L.size; passos[3].det = L.size ? ok + ' de ' + L.size + ' lojas com colaborador anotado' : '—'; }
  const alertas = [];
  const ult = M.hm.length ? M.hm[M.hm.length - 1][0] : '', visto = {};
  M.hm.slice().reverse().forEach(r => { if (r[0] === ult && r[11] && !visto[r[1]]) { visto[r[1]] = 1; const v = r[7] !== '' && Number(r[7]) !== 0 ? Number(r[7]) : Number(r[10]); alertas.push(['bad', 'Caixa mudou ' + (v > 0 ? '+' : '') + Math.round(v * 100) + '%', r[1] + ' ' + r[2], 'Conferir com o fornecedor; se for caixa nova, trocar a média (' + ult + ')']); } });
  LP.forEach(g => g.linhas.forEach(x => { const q = 'Loja ' + x.loja + ' · pré ' + x.pre + ' · ' + codTela(x.cod) + ' ' + x.prod;
    if (x.st === 'neg') alertas.push(['bad', 'Peso líquido negativo', q, 'Conferir tara do palete, da caixa e da embalagem']); else if (x.st === 'fora') alertas.push(['warn', x.cxMudou ? 'Caixas mudaram depois de pesar' : x.semMedia ? 'Peso estranho por caixa' : 'Peso fora de 10%', q, 'Pesar de novo ou conferir a quantidade de caixas']); else if (x.longe === 1) alertas.push(['warn', 'Peso longe do pedido', q, 'Conferir a vírgula do peso' + (x.longePct ? ', o Kg por pacote na Triagem' : '') + ' ou aceitar na Pesagem']); }));
  grp.unidade.concat(grp.fixo).forEach(i => { const p = i.calc && i.calc.aviso ? i.calc.aviso.precisa : i.calc && i.calc.cx; const desceu = vaz(i.caixas) ? i.desc : i.caixas; if (!vaz(desceu) && p > Number(desceu)) alertas.push(['warn', 'Faltam ' + cxTxt(Math.round((p - Number(desceu)) * 100) / 100) + ' cx', i.prod, 'Conferir as caixas que desceram']); });
  grp.peso.forEach(i => { if (vaz(i.caixas) || !pos(i.kgcx)) return; const a = i.calc.aviso || {}; if (a.precisa > Number(i.caixas)) alertas.push(['warn', 'Faltam ' + (a.precisa - Number(i.caixas)) + ' cx', codTela(i.cod) + ' ' + i.prod, 'Desceram ' + Number(i.caixas) + ' de ' + a.precisa + ' caixas do pedido']); });
  const pend = []; T.forEach(i => { if (i.tipo !== 'peso' && i.tipo !== 'unidade') return; const f = faltaCadastro(i); if (f) pend.push([codTela(i.cod), i.prod, i.tipo === 'peso' ? 'Peso' : pesoFixo(i) ? 'Unitário · peso fixo' : 'Unitário', f]); });
  return { nPre, nL, nP: T.length, resumo, tot, passos, alertas, pend, grp };
}

/* ---------- médias de caixa ---------- */
/* Médias por FORNECEDOR (14/12): cada fornecedor tem a sua caixa, então a média líquida e a da caixa cheia
   ficam guardadas por produto + fornecedor (M.medias[cod].f[fornecedor]). A Triagem usa a do fornecedor do dia;
   a Pesagem usa a caixa cheia do fornecedor da loja. Lote com caixas de outro fornecedor junto fica fora da conta
   (não dá para separar o peso de cada um). No "Novo dia" a média atualiza sozinha (as que mudaram >10% pedem decisão). */
function mediaForn(cod, forn) { const m = M.medias[cod_(cod)], k = normForn(forn || ''); return m && m.f && k && m.f[k] ? m.f[k] : null; }
const chaveLote = (loja, i) => [loja, cod_(i.cod), normForn(i.forn), i.cx, i.bruto].join('|');
/** fora: lotes que já entraram numa atualização de hoje (F-253): não contam de novo. */
function propostaMedias(fora) {
  const P = {}, fornDia = {}, princ = c => normForn(fornDia[c]);
  itens().forEach(i => { fornDia[cod_(i.cod)] = s_((i.taraEf || {}).forn).trim(); });
  pesoPreenchido().lojas.forEach(L => L.itens.forEach(i => {
    if (calcVals(i).sem || !(i.cx > 0) || !(i.bruto > 0) || !(calcVals(i).liq > 0) || (i.ext && i.ext.length) || i.forn === '2º fornecedor' || (fora && fora[chaveLote(L.loja, i)])) return;
    const c = cod_(i.cod), f = s_(i.forn).trim() || fornDia[c] || '', key = c + '|' + normForn(f), v = calcVals(i);
    const p = P[key] = P[key] || { cod: c, prod: i.prod, forn: f, cx: 0, bruto: 0, liq: 0, pal: 0, lojas: [] };
    p.cx += i.cx; p.bruto += i.bruto; p.liq += v.liq; p.pal += i.pal || 0; p.lojas.push({ loja: L.loja, cx: i.cx, bruto: i.bruto, liq: v.liq });
  }));
  const lista = Object.values(P).filter(p => p.cx > 0 && p.liq > 0);
  lista.forEach(p => {
    const mb = M.medias[p.cod] || {}, mf = mediaForn(p.cod, p.forn) || {}, b = p.forn ? (M.banco[p.cod] || []).find(x => normForn(x.forn) === normForn(p.forn) && pos(x.kgcx)) : null, mm = M.mem[p.cod];
    p.cheiaNova = Math.round((p.bruto - p.pal) / p.cx * 1000) / 1000;
    p.cheiaAnt = pos(mf.cheia) ? Number(mf.cheia) : pos(mb.cheia) ? Number(mb.cheia) : '';
    p.cheia = p.cheiaAnt > 0 ? Math.round((p.cheiaAnt + p.cheiaNova) / 2 * 1000) / 1000 : p.cheiaNova;
    p.novo = Math.round(p.liq / p.cx * 1000) / 1000;
    p.ant = b ? Number(b.kgcx) : pos(mf.final) ? Number(mf.final) : (mm && pos(mm.kgcx) ? Number(mm.kgcx) : '');
    p.final = p.ant > 0 ? Math.round((p.ant + p.novo) / 2 * 1000) / 1000 : p.novo;
    p.varL = p.ant > 0 ? (p.novo - p.ant) / p.ant : ''; p.varC = p.cheiaAnt > 0 ? (p.cheiaNova - p.cheiaAnt) / p.cheiaAnt : '';
    p.alerta = (p.varL !== '' && Math.abs(p.varL) > HM_LIMITE) || (p.varC !== '' && Math.abs(p.varC) > HM_LIMITE);
  });
  return lista.sort((a, b) => (normForn(a.forn) === princ(a.cod) ? 1 : 0) - (normForn(b.forn) === princ(b.cod) ? 1 : 0));   // o principal do dia por último: a média geral do produto fica sendo a dele
}
function aplicarMedias(lista, trocarAlertas) {
  const hoje = turnoBR(), real = hojeBR();
  lista.forEach(p => {
    if (p.alerta && trocarAlertas) { p.final = p.novo; p.cheia = p.cheiaNova; p.trocou = true; }
    const temForn = !!normForn(p.forn || '');
    (M.banco[p.cod] || []).forEach(x => { if (temForn && normForn(x.forn) === normForn(p.forn)) { x.kgcx = p.final; x.data = real; } });
    const mm = M.mem[p.cod] = M.mem[p.cod] || { prod: p.prod, tipo: 'peso', kg: '', kgcx: '', lay: '', alt: '', uncx: '' }; mm.kgcx = p.final;
    palAtualizar([{ cod: p.cod, prod: p.prod, tipo: 'peso', forn: p.forn, kgcx: p.final }]);
    const g = M.medias[p.cod] = Object.assign(M.medias[p.cod] || {}, { prod: p.prod, cheia: p.cheia, final: p.final, cx: p.cx, data: real });
    if (temForn) { g.f = g.f || {}; g.f[normForn(p.forn)] = { nome: p.forn, cheia: p.cheia, final: p.final, cx: p.cx, data: real }; }
    M.hm.push([hoje, p.cod, p.prod, p.forn || '', p.cx, p.novo, p.ant > 0 ? p.ant : '', p.varL, p.cheiaNova, p.cheiaAnt > 0 ? p.cheiaAnt : '', p.varC,
      p.alerta ? 'caixa mudou mais de ' + Math.round(HM_LIMITE * 100) + '%' + (p.trocou ? ' — média trocada pelo valor do dia' : ' — média normal') : '']);
  });
  if (lista.length && S) { S.mediasLotes = S.mediasLotes || {}; pesoPreenchido().lojas.forEach(L => L.itens.forEach(i => { S.mediasLotes[chaveLote(L.loja, i)] = 1; }));
    S.mediasEm = Date.now(); M.mediasDias = M.mediasDias || {}; M.mediasDias[S.turno] = S.mediasEm; }
  mudou();
}

/* ---------- novo dia ---------- */
function arquivarDia() {
  if (!S.recs.length) return;
  const T = itens(), LP = linhasPeso(), pT = LP.reduce((t, g) => t + g.linhas.length, 0), pO = LP.reduce((t, g) => t + g.linhas.filter(lotePesado).length, 0);
  const c = t => T.filter(i => i.tipo === t).length, ped = {};
  T.forEach(i => { ped[i.cod] = { prod: i.prod, tipo: i.tipo, lojas: i.todas, ns: i.ns, cx: i.calc.cx, porLoja: i.calc.porLoja }; });
  M.hist = M.hist.filter(h => h.turno !== turnoBR());   // dia reaberto e fechado de novo: fica o resumo mais novo
  M.hist.push({ data: new Date().toLocaleString('pt-BR'), turno: turnoBR(), linhas: S.recs.length, produtos: T.length, lojas: new Set(S.recs.filter(r => n_(r.qPed) > 0).map(r => r.dest)).size, uni: c('unidade'), peso: c('peso'), nao: c('nao_separar'), sem: c(''), pesadas: pO + '/' + pT, mc: S.mcTs, ped });
  if (M.hist.length > 400) M.hist = M.hist.slice(-400);
}
function lembrarGtin(recs) { M.gtin = M.gtin || {}; (recs || S.recs).forEach(r => { const g = cod_(r.gtin), c = cod_(r.cod); if (g && c && g !== c) M.gtin[g] = { cod: c, prod: s_(r.prod) }; }); }
function novoDia(med) { const msg = $('msg'); if (msg) { msg.textContent = ''; msg.className = 'msg'; } if (typeof syncExpTurno === 'function') { try { syncExpTurno(); } catch (e) { console.error(e); } } if (typeof guardarTurno === 'function') guardarTurno('Novo dia'); (((M.memHist || {})[S.turno] || {}).lojas || []).forEach(g => g.itens.forEach(i => delete i.aberto)); lembrarGtin(); itens(true).forEach(i => bancarItem(S.mediasEm ? Object.assign({}, i, { kgcx: '' }) : i)); if (med && med.L && med.L.length) { try { aplicarMedias(med.L, !!med.trocar); } catch (e) { console.error(e); } } if (S.recs.length && typeof cpEnviar === 'function') { try { cpEnviar(); } catch (e) { console.error(e); } } arquivarDia(); try { guardarMemoriaDia(); } catch (e) { console.error(e); } const r = S.resp, f = turnosFechados(); S = diaNovo(); S.resp = r; S.fechou = f; if (typeof telasNoTurno === 'function') telasNoTurno(); mudou(); salvarJa(); undoZerar(); }

/* ---------- importação ---------- */
/* Novo dia e o pedido seguinte antes das 6h: o turno novo pegava a data do que acabou de fechar, e o Controle de pedidos
   dele era substituído no próximo Novo dia (25/12). Quando a data já foi fechada, o app pergunta. */
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('beforeunload', () => { const a = document.activeElement, campo = a && a.matches && a.matches('input, textarea') && a.blur; if (campo) a.blur(); if (campo || _tSalvar) salvarJa(); if (_nGravando > 0) saidaGuardar(); });
/* F5 com um número ainda no campo, ou logo depois de marcar um botão ou dar Ctrl+Z (F-451, 26/12): grava primeiro, recarrega depois
   (o aviso de saída não dá tempo de gravar). Gravação que trava não prende a tela: em 3 segundos recarrega assim mesmo. */
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('keydown', e => {
  if (!(e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.code === 'KeyR'))) return;
  if (!S || !M) return;   // na tela de entrar não há o que gravar: recarrega direto
  const a = document.activeElement, campo = !!a && !!a.matches && a.matches('input, textarea'); if (!campo && !_tSalvar && !_nGravando) return;
  e.preventDefault(); if (campo) a.blur(); if (campo || _tSalvar) salvarJa(); Promise.race([_gravando, new Promise(r => setTimeout(r, 3000))]).then(() => location.reload(), () => location.reload()); });
/** Turno vazio (sem pedido nem data escolhida) acompanha o relógio: depois de um Novo dia antes das 6h ele ficava na data
    já fechada, e a contagem da noite seguinte gravava por cima da de ontem. */
function turnoEmDia() {
  if (typeof contEmAndamento === 'function' && contEmAndamento()) return false;
  if (!S || S.turnoFixo || (S.recs || []).length || (S.fora || []).length || !(S.turno < turnoHoje())) return false;
  S.turno = turnoHoje(); salvar(); return true;
}
/* Tela deixada aberta de uma noite para a outra (F-346, 26/12): confere o relógio a cada minuto e ao voltar para a janela.
   Com um número pela metade no campo ou uma janela aberta, espera. */
function turnoRelogio() {
  if (!S || !M || S.turnoFixo || !(S.turno < turnoHoje()) || typeof desenhar !== 'function' || !$('modal') || !$('modal').hidden) return;
  const a = document.activeElement; if (a && a.matches && a.matches('input, textarea') && a.value !== a.defaultValue) return;
  const era = S.turno; desenhar(); if (S.turno !== era && typeof aviso === 'function') aviso('Turno novo pelo relógio: ' + br(S.turno) + '. O dia ' + br(era) + ' ficou como estava.');
}
if (typeof window !== 'undefined' && window.addEventListener) { setInterval(turnoRelogio, 60 * 1000); window.addEventListener('focus', turnoRelogio); }
/** A data entra com o primeiro pedido do turno (pré ou atacado). */
function datarTurno() { if (!S.turnoFixo) { S.turno = turnoHoje(); S.turnoFixo = true; if (turnoJaFechado(S.turno)) { S.turnoPerg = S.turno; setTimeout(() => quandoLivre(perguntarTurno), 0); } } }
function turnoJaFechado(t) { return (M.hist || []).some(h => h.turno === br(t)); }
function diaSeguinte(iso) { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
/** A pergunta fica aberta até alguém responder: Esc não fecha, e depois do F5 (ou da senha) ela volta (F-429, 26/12). A resposta não se desfaz com Ctrl+Z (F-431). */
/** Turno parado de outro dia num PC que abriu e ainda não ouviu a nuvem (F-541): há quantos dias ele é. 0 = nada a avisar. */
function turnoAntigo() {
  if (!S || !S.turno || typeof nuvemAtiva !== 'function' || !nuvemAtiva() || SEG.travado || !SEG.user || NUV.ult) return 0;
  const n = diasEntre(S.turno, isoHoje()); return n >= 2 && (S.recs.length || (S.fora || []).length) ? n : 0;
}
const turnoAntigoTxt = n => 'Este turno é de <b>' + br(S.turno) + '</b>, há <b>' + n + ' dias</b>, e este PC ainda não recebeu nada da nuvem desde que abriu. A equipe pode estar em outro turno.';
let tuVisto = '', tuDesde = 0;
/** A faixa espera 10 s: com internet, a nuvem responde antes e ela nem aparece. Não trava nada e some sozinha quando a nuvem responde. */
function turnoAntigoFaixa() {
  const f = $('tuAntigo'), n = turnoAntigo(); if (!f) return; if (!n) { tuDesde = 0; if (!f.hidden) { f.hidden = true; f.innerHTML = ''; } return; }
  tuDesde = tuDesde || Date.now(); if (!f.hidden || tuVisto === S.turno || Date.now() - tuDesde < 10000 || (typeof emModoTV === 'function' && emModoTV())) return;
  f.innerHTML = '<span>' + turnoAntigoTxt(n) + ' Espere a internet antes de contar ou fazer Novo dia.</span><button class="bt" id="tuOk">Entendi</button>'; f.hidden = false;
}
setInterval(turnoAntigoFaixa, 2000);
document.addEventListener('click', e => { if (e.target && e.target.id === 'tuOk') { tuVisto = S.turno; $('tuAntigo').hidden = true; if (typeof focarTela === 'function') focarTela(); } });
function perguntarTurno() {
  if (S.turnoPerg !== S.turno || !turnoJaFechado(S.turno)) { if (S.turnoPerg) { delete S.turnoPerg; mudou(); } return; }
  const atual = S.turno; let novo = diaSeguinte(atual); for (let k = 0; k < 7 && turnoJaFechado(novo); k++) novo = diaSeguinte(novo);
  janela('Que turno é este?', '<p>O turno de <b>' + br(atual) + '</b> já foi fechado com o Novo dia.</p><p class="hint">Se este pedido é da próxima noite, escolha o turno novo. Se for o mesmo turno sendo refeito, a memória guardada no fechamento não muda sem a senha do administrador.</p>',
    [['Turno novo: ' + br(novo), 'pri', () => { if (typeof limparAutoDia === 'function') limparAutoDia(S.turno); S.turno = novo; delete S.turnoPerg; mudou(); undoZerar(); desenhar(); }], ['É o mesmo turno de ' + br(atual), '', () => { delete S.turnoPerg; mudou(); undoZerar(); }]], 0);
  $('modal').dataset.preso = '1'; $('modal').dataset.diz = 'Escolha de que turno é este pedido.'; $('modal').dataset.perg = atual;
}
/** A pergunta abre em cada PC que entra. Quando alguém responde num deles, ela fecha nos outros: uma segunda resposta trocaria a data de todos de novo (F-583). */
function turnoPergChegou() {
  const t = $('modal').dataset.perg; if ($('modal').hidden || !t || (S.turnoPerg === t && S.turno === t)) return;
  fecharJanela(); if (S.turnoPerg) quandoLivre(perguntarTurno); else aviso('A pergunta do turno já foi respondida em outro PC: é o turno de ' + br(S.turno) + '.');
}
/** O atacado chegou antes da pré: o que foi decidido para ele (caixas, lojas fora, Não separar, Quem desceu, Quem fez este item) vai para a linha própria
    (código + '-AT') e o produto da pré começa limpo (F-349, 26/12). */
function separarAtac(c) {
  const k = codAT(c); ['dec', 'emp', 'empQ', 'desceuQ', 'desceu', 'desceuMais'].forEach(m => { const o = S[m]; if (o) [[c, k], [c + F2_SUF, k + F2_SUF]].forEach(p => { if (o[p[0]] === undefined) return; if (o[p[1]] === undefined) o[p[1]] = o[p[0]]; delete o[p[0]]; }); });
  Object.values(S.sepq || {}).forEach(o => { if (o['u:' + c] === undefined) return; if (o['u:' + k] === undefined) o['u:' + k] = o['u:' + c]; delete o['u:' + c]; });   // quem fez este item
  Object.values(S.nf || {}).forEach(o => { const q = o && o.qs; if (!q || q[c] === undefined) return; if (q[k] === undefined) q[k] = q[c]; delete q[c]; });   // quantidade separada na loja com NF com problema (F-439)
  Object.keys(S.quem || {}).forEach(q => { const p = q.split('|'); if ((p[0] !== 'tipo' && p[0] !== 'ns') || p[1] !== c) return; p[1] = k; const n = p.join('|'); if (!S.quem[n]) S.quem[n] = S.quem[q]; delete S.quem[q]; });   // quem tirou do dia
}
function importarRecs(lidos) {
  // o mesmo produto em duas linhas da mesma pré soma, como no total do PDF (F-356, 26/12)
  const J = {}, recs = []; lidos.forEach(r => { const k = [r.pre, r.cod, r.dest].map(s_).join('|'); if (J[k]) { J[k].qPed = n_(J[k].qPed) + n_(r.qPed); return; } J[k] = Object.assign({}, r); recs.push(J[k]); });
  const tem = {}; S.recs.forEach(r => { if (!r.atac) tem[r.pre + '|' + r.cod] = r; }); let n = 0, dup = 0; const mud = [];
  const antes = new Set(S.recs.filter(r => !r.atac).map(r => r.cod));
  recs.forEach(r => { const k = s_(r.pre) + '|' + s_(r.cod); const ja = tem[k];
    if (ja) { if (ja.seq !== recs && n_(r.qPed) !== n_(ja.qPed) && s_(r.dest) === s_(ja.dest)) mud.push({ r: ja, para: n_(r.qPed) }); else dup++; return; }
    if (!(n_(r.qPed) > 0)) return; tem[k] = { seq: recs, qPed: n_(r.qPed), dest: s_(r.dest) };
    S.recs.push({ pre: s_(r.pre), orig: s_(r.orig), dest: s_(r.dest), cod: s_(r.cod), gtin: s_(r.gtin), prod: s_(r.prod), qPed: n_(r.qPed) }); n++;
    if (!antes.has(s_(r.cod)) && (S.dec[s_(r.cod)] || {}).atac) separarAtac(s_(r.cod));
    const d = dec(s_(r.cod));
    if (!d.tipo && M.mem[s_(r.cod)] && M.mem[s_(r.cod)].tipo) { d.tipo = M.mem[s_(r.cod)].tipo; if (d.tipo === 'peso' && !vaz(M.mem[s_(r.cod)].kg)) d.kg = M.mem[s_(r.cod)].kg; if (M.mem[s_(r.cod)].pf) d.pf = 1; } });
  if (n) datarTurno();
  if (n && S.atac) Object.keys(S.atac).forEach(p => atacAplicar(p));   // com a pré no dia, o atacado do mesmo código vai para a linha própria
  lembrarGtin(); mudou(); if (n) undoZerar();   // F-023 (25/12, decisão do dono): Ctrl+Z não desfaz importação; para tirar, só pelo Novo dia
  return { n, dup, mud };
}

/* ---------- conferência de fornecedor e tara com o banco ---------- */
function parecido(a, b) {
  a = normForn(a); b = normForn(b); if (!a || !b) return 0; if (a === b) return 1;
  if (a.length >= 4 && b.length >= 4 && (a.indexOf(b) >= 0 || b.indexOf(a) >= 0)) return 0.9;
  const m = a.length, n = b.length, d = []; for (let i = 0; i <= m; i++) { d[i] = [i]; } for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}
/** Compara o que foi digitado (fornecedor, cx, pç, te) com o Banco de tara. Devolve avisos: {tipo:'ok'|'warn'|'info', txt, acao}. */
function conferirTara(i, t) {
  const out = []; if (!t || (!s_(t.forn).trim() && vaz(t.cx) && vaz(t.pcs) && vaz(t.te))) return out;
  const forns = fornecedores(), nfT = normForn(t.forn), bl = bancoDe(i);
  let nome = nfT ? forns.find(f => normForn(f) === nfT) : null;
  if (nfT && !nome) {
    const best = forns.map(f => ({ f, p: parecido(f, t.forn) })).sort((a, b) => b.p - a.p)[0];
    if (best && best.p >= 0.7) { out.push({ tipo: 'warn', txt: 'Fornecedor “' + t.forn + '” parecido com “' + best.f + '”, que já está no banco.', acao: { act: 'usarForn', v: best.f, rot: 'Usar “' + best.f + '”' } }); nome = best.f; }
    else out.push({ tipo: 'info', txt: 'Fornecedor novo: “' + t.forn + '” ainda não está no banco.' });
  }
  const dif = (a, b) => vaz(a) || vaz(b) ? false : Math.abs(Number(a) - Number(b)) > 0.0005;
  const fmtB = b => f2(b.cx) + ' kg · ' + (vaz(b.pcs) ? '?' : b.pcs) + ' pç · ' + (vaz(b.te) ? '?' : b.te) + ' g' + (b.data ? ' (' + b.data + ')' : '');
  const k = nome ? bl.findIndex(b => normForn(b.forn) === normForn(nome)) : -1;
  if (k >= 0) {
    const b = bl[k], d = [];
    if (dif(t.cx, b.cx)) d.push('caixa ' + f2(t.cx) + ' × ' + f2(b.cx) + ' kg'); if (dif(t.pcs, b.pcs)) d.push('peças ' + t.pcs + ' × ' + b.pcs); if (dif(t.te, b.te)) d.push('embalagem ' + t.te + ' × ' + b.te + ' g');
    const parecida = d.length && ['cx', 'pcs', 'te'].every(c => vaz(t[c]) || vaz(b[c]) || Math.abs(Number(t[c]) - Number(b[c])) <= Math.max(0.0005, Math.abs(Number(b[c])) * 0.15));
    if (!d.length) out.push({ tipo: 'ok', txt: 'Confere com o banco: ' + b.forn + ' — ' + fmtB(b) + '.' });
    else out.push({ tipo: 'warn', txt: (parecida ? 'Parecido, mas diferente do banco' : 'Diferente do banco') + ' (' + b.forn + ' — ' + fmtB(b) + '): ' + d.join(' · ') + '.', acao: { act: 'usarBanco', v: k, rot: 'Usar a do banco' } });
  } else if (bl.length) {
    const igual = bl.findIndex(b => !dif(t.cx, b.cx) && !dif(t.pcs, b.pcs) && !dif(t.te, b.te) && !vaz(t.cx) && !vaz(t.pcs) && !vaz(t.te));
    if (igual >= 0) out.push({ tipo: 'info', txt: 'Estes valores são os mesmos de “' + bl[igual].forn + '” no banco.', acao: { act: 'usarBanco', v: igual, rot: 'Usar “' + bl[igual].forn + '”' } });
    else out.push({ tipo: 'info', txt: 'Este produto ainda não tem tara deste fornecedor. No banco: ' + bl.slice(0, 2).map(b => b.forn + ' ' + fmtB(b)).join('; ') + '.' });
  }
  return out;
}
