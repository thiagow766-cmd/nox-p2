/* Equipe do Tribunal (27/12): vários computadores, várias pessoas e até versões diferentes do app ao mesmo tempo, com nuvem e
   Google Drive de mentira (nuvem-falsa.cjs). Nada sai desta máquina: toda rede externa é cortada em dois lugares (rota e DNS).
   Uso: node robo.cjs equipe <roteiro.json> [--velha <versão>]      um roteiro escrito
        node robo.cjs equipe sorteio [--n 12] [--semente 7] [--so 3] [--velha publicada]     roteiros ao acaso
   Como escrever: references/equipe.md.

   O que prova: um LIVRO anota cada lançamento depois que o PC gravou (quem, onde, valor e o que aquele PC via antes). No fim, cada
   lançamento tem de estar em todos os PCs, ou ter sido trocado por alguém que o viu, ou estar numa cópia com aviso.
   PCs iguais não bastam: dois PCs podem concordar e os dois terem perdido o trabalho.
   Os lançamentos (lancar, apagar, pedido, novoDia) entram pelas funções e dados do app, não pelo teclado: provam o dado, não a tela.
   Para provar a tela, use os passos tela, tecla e digitar. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const { criar } = require('./nuvem-falsa.cjs');
const OFICIAL = 'thiagow766-cmd.github.io', PASTA = '/nox-p2/', RITMO = 40;   // 1 minuto do app = 1,5 s do teste
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const LIB = [[/pdf\.worker/, 'pdf.worker-3.11.174.min.js'], [/\/pdf(\.min)?\.js/, 'pdf-3.11.174.min.js'], [/three/, 'three-r128.min.js'], [/autotable/, 'jspdf-autotable-3.8.2.min.js'], [/jspdf/, 'jspdf-2.5.1.umd.min.js'], [/jszip/, 'jszip-3.10.1.min.js'], [/xlsx/, 'xlsx-0.18.5.full.min.js']];
const senhaDe = n => 'senha' + String(n).toLowerCase().replace(/[^a-z]/g, '') + '2026';
const iso = d => d.toISOString().slice(0, 10), dorme = ms => new Promise(r => setTimeout(r, ms));

/** Pasta do app numa versão: 'atual', 'publicada' (origin/main), uma pasta, 'v0.29.6' ou qualquer commit. */
function versao(raiz, v) {
  if (!v || v === 'atual') return raiz; if (v === 'proxima') return proxima(raiz); if (fs.existsSync(path.join(v, 'index.html'))) return path.resolve(v);
  const git = a => cp.execFileSync('git', a, { cwd: raiz, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
  let ref = v === 'publicada' ? 'origin/main' : v; if (/^v\d/.test(v)) { ref = (git(['log', '--format=%h %s', 'origin/main']).split('\n').find(l => l.split(' ')[1] === v + ':') || '').split(' ')[0]; if (!ref) throw new Error('não achei a versão ' + v + ' em origin/main'); }
  const sha = git(['rev-parse', '--short', ref + '^{commit}']), dir = path.join(os.tmpdir(), 'noxp2-versoes', sha);
  if (!fs.existsSync(path.join(dir, 'index.html'))) { fs.mkdirSync(dir, { recursive: true }); cp.execSync('git archive ' + sha + ' | tar -x -C ' + JSON.stringify(dir), { cwd: raiz }); } return dir;
}

/** Cópia do app com o número da versão seguinte, para testar a publicação com os PCs abertos. */
function proxima(raiz) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'noxp2-proxima-')); fs.readdirSync(raiz).filter(f => !/^(\.|node_modules|claude$|teste$)/.test(f)).forEach(f => fs.cpSync(path.join(raiz, f), path.join(dir, f), { recursive: true }));
  const ve = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8').match(/class="foot">\s*v([\d.]+)/)[1], n = ve.split('.').slice(0, 3).map(Number); n[2]++; ['index.html', 'sw.js'].forEach(f => fs.writeFileSync(path.join(dir, f), fs.readFileSync(path.join(dir, f), 'utf8').split(ve).join(n.join('.')))); return dir;
}

/* ---------------- dentro da página ---------------- */
function naPagina(o) {
  window.NOX_SEM_PORTAO = true; window.NOX_RESP_TESTE = 'Tobias Silva'; window.NOX_EQUIPE_TESTE = o.equipe; window.__contaGoogle = o.conta || ''; window.__desvio = o.desvio;
  // relógio: esperas de 3 s ou mais andam RITMO vezes mais rápido; a hora do PC pode estar adiantada, atrasada ou em outro dia
  const st = window.setTimeout.bind(window), si = window.setInterval.bind(window), r = ms => ms >= 3000 ? Math.max(60, ms / o.ritmo) : ms; window.setTimeout = (f, ms, ...a) => st(f, r(ms), ...a); window.setInterval = (f, ms, ...a) => si(f, r(ms), ...a);
  const D = Date; function H(...a) { if (!new.target) return new D(D.now() + window.__desvio).toString(); return Reflect.construct(D, a.length ? a : [D.now() + window.__desvio], new.target); }
  H.prototype = D.prototype; H.now = () => D.now() + window.__desvio; H.parse = D.parse; H.UTC = D.UTC; D.prototype.constructor = H; window.Date = H;
  const F = window.fetch.bind(window); window.fetch = async (u, x) => { if (x && x.body instanceof Blob) x = Object.assign({}, x, { body: await x.body.arrayBuffer() }); return F(u, x); };   // o robô não enxerga corpo do tipo Blob
  window.__avisos = []; document.addEventListener('DOMContentLoaded', () => { const t = document.getElementById('toast'); if (t) new MutationObserver(() => { if (!t.hidden && t.textContent.trim() !== window.__avisos[window.__avisos.length - 1]) window.__avisos.push(t.textContent.trim().slice(0, 400)); }).observe(t, { attributes: true, childList: true, characterData: true, subtree: true }); });
  const vz = v => v === undefined || v === null || v === '' ? null : typeof v === 'object' ? JSON.stringify(v) : String(v);
  const naLista = (s, t, b, c) => t === 'peso' ? ((s.peso || {})[b] || {})[c] : t === 'colab' ? (s.colab || {})[b] : (((s.desceuMais || {})[b] || []).find(x => x.id === c) || {}).n;   // o que mora dentro do turno
  const Q = window.__eq = {
    /* lê um lançamento num conjunto de dados { S, M, T: turnos guardados, U: pessoas } */
    ler: (d, chave) => { const [t, a, b, c, e] = chave.split('|'), S = d.S || {}, M = d.M || {}, dias = ((M.exp || {}).dias || {});
      const noTurno = f => { if (S.turno === a) return vz(f(S)); const L = (d.T || []).filter(x => x.turno === a).map(x => vz(f(x.S || {}))).filter(x => x !== null); return L.length ? L[L.length - 1] : null; };
      if (t === 'exp') return vz((((dias[a] || {}).L || {})[b] || {})[c]); if (t === 'peso') return noTurno(s => ((s.peso || {})[b] || {})[c]); if (t === 'colab') return noTurno(s => (s.colab || {})[b]);
      if (t === 'cont') return vz(((((M.contagem || {})[a] || {}).lojas || {})[b] || {}).pal); if (t === 'div') return vz(((M.div || []).find(x => x.id === a) || {}).prod); if (t === 'tara') return vz((((M.banco || {})[a] || []).find(x => x.forn === b) || {}).cx);
      // listas em que duas pessoas acrescentam linha ao mesmo tempo (F-500 a F-503): frigorífico, caminhão, ressuprimento, Rendimento e Inventário
      if (t === 'fech') return vz((((M.contagem || {})[a] || {}).fech || []).filter(x => x.id === b).map(x => x.reb)[0]); if (t === 'desce') return noTurno(s => naLista(s, 'desce', b, c)); if (t === 'rendh') return vz((((M.rend || {}).hist || []).find(x => String(x.id) === a) || {}).peso); if (t === 'inv') return vz((((((M.inv || {}).atual) || {}).linhas || []).find(x => x.id === a) || {}).cx);
      if (t === 'cam') return vz((((M.contagem || {})[a] || {}).viagens || []).flat().filter(x => x && x.cam === b).map(x => x.lojas)[0]);
      if (t === 'pts') return vz((M.pontosCfg || {})[a]); if (t === 'ptn') return vz(((M.ptsItem || {}).cfg || {})[a]); if (t === 'pessoa') return vz(((d.U || []).find(x => x.nome === a) || {}).cargo); if (t === 'turno') { const x = (d.T || []).filter(x => x.turno === a); return x.length ? String(Math.max(...x.map(y => (((y.S || {}).recs) || []).length))) : null; } return null; },
    aqui: async () => ({ S, M, T: typeof turnosLer === 'function' ? await turnosLer() : [], U: SEG.meta ? SEG.meta.usuarios : [] }),
    lerTudo: async L => { const d = await Q.aqui(), o = {}; L.forEach(k => { o[k] = Q.ler(d, k); }); return o; },
    /* a pessoa vai à tela daquele lançamento. Quem só pode ver não lança: o app desfaz, e isso não é perda. Devolve { antes, ficou } */
    por: async (chave, valor) => { const [t, a, b, c] = chave.split('|'), tela = { exp: 'expedicao', peso: 'peso', colab: 'separacao', cont: 'contagem', div: 'divergencias', tara: 'cadastros', pts: 'pontuacao', ptn: 'pontuacao', fech: 'contagem', cam: 'contagem', desce: 'empilhador', rendh: 'rendimento', inv: 'inventario' }[t];
      if (tela && location.hash !== '#' + tela) { location.hash = '#' + tela; await new Promise(r => setTimeout(r, 120)); } const antes = Q.ler(await Q.aqui(), chave), poe = (o, k, v) => { if (v === null) delete o[k]; else o[k] = v; };
      if (t === 'exp') { const D = expDia(a, true); D.L[b] = D.L[b] || {}; poe(D.L[b], c, valor); } else if (t === 'peso') { S.peso[b] = S.peso[b] || {}; poe(S.peso[b], c, valor); } else if (t === 'colab') { S.colab = S.colab || {}; poe(S.colab, b, valor); }
      else if (t === 'cont') { const C = contDia(a, true); C.lojas[b] = C.lojas[b] || {}; poe(C.lojas[b], 'pal', valor); } else if (t === 'div') { const L = divM(), k = L.findIndex(x => x.id === a); if (valor === null) { if (k >= 0) L.splice(k, 1); } else if (k >= 0) L[k].prod = valor; else L.push({ id: a, dRec: isoHoje(), nf: '1', loja: '1', prod: valor, tipo: 'Falta', status: 'Aberta' }); }
      else if (t === 'tara') { const L = M.banco[a] = M.banco[a] || [], x = L.find(y => y.forn === b); if (valor === null) M.banco[a] = L.filter(y => y.forn !== b); else if (x) x.cx = valor; else L.push({ prod: 'PRODUTO ' + a, forn: b, cx: valor, pcs: '', te: '', data: isoHoje(), lay: '', alt: '', kgcx: '' }); }
      else if (t === 'pts') { M.pontosCfg = M.pontosCfg || {}; poe(M.pontosCfg, a, valor); }
      else if (t === 'ptn') { M.ptsItem = M.ptsItem || {}; M.ptsItem.cfg = M.ptsItem.cfg || {}; poe(M.ptsItem.cfg, a, valor); }   // regra por item (31/12)
      else if (/^(fech|desce|rendh|inv)$/.test(t)) { const C = t === 'fech' ? contDia(a, true) : 0, D = t === 'desce' ? S.desceuMais = S.desceuMais || {} : 0, L = C ? C.fech = C.fech || [] : D ? D[b] = D[b] || [] : t === 'inv' ? invM().atual.linhas : rendM().hist, id = C ? b : D ? c : t === 'rendh' ? Number(a) : a, k = L.findIndex(x => x.id === id), campo = C ? 'reb' : D ? 'n' : t === 'inv' ? 'cx' : 'peso';
        if (valor === null) { if (k >= 0) L.splice(k, 1); } else if (k >= 0) L[k][campo] = valor; else L.push(Object.assign(C ? { id, nome: 'CARNES ' + id, cont: '', pux: '' } : D ? { id, emp: 'KLEBER' } : t === 'inv' ? { id, cod: '7702', prod: 'PATINHO', bruto: '500' } : { id, tipo: 'dianteiro', data: isoHoje(), cortes: [] }, { [campo]: valor })); }
      else if (t === 'cam') { const V = contDia(a, true).viagens, x = V.flat().find(y => y.cam === b); if (x) { if (valor === null) x.cam = x.lojas = ''; else x.lojas = valor; } else if (valor !== null) { const w = V[0].find(y => !y.cam && !y.lojas) || V[1].find(y => !y.cam && !y.lojas); if (w) { w.cam = b; w.lojas = valor; } } }
      else throw new Error('tipo de lançamento desconhecido: ' + t);
      _cache = null; salvarJa(); const ficou = Q.ler({ S, M, T: [], U: [] }, chave); await _gravando; return { antes, ficou, criado: S.criado || 0 }; },
    /* procura um valor nas cópias que o app guarda neste PC (cópias do navegador) */
    copias: async L => { const o = {};
      // turno inteiro guardado no Histórico (Novo dia ou outro pedido carregado por cima): continua lá, com o mesmo valor
      try { const T = await turnosLer(); L.forEach(x => { const [t, a, b, c] = x.chave.split('|'); if (/^(peso|colab|desce)$/.test(t) && T.some(y => (y.turno === a || (x.criado && y.S.criado === x.criado)) && vz(naLista(y.S, t, b, c)) === x.valor)) o[x.n] = 'Histórico (turno guardado por inteiro)'; }); } catch (e) { /* app antigo */ }
      // a data do turno foi corrigida em outro PC: o lançamento foi junto para o dia certo (D-024)
      L.forEach(x => { const [t, a, b, c] = x.chave.split('|'); if (/^(peso|colab|desce)$/.test(t) && x.criado && S.criado === x.criado && S.turno !== a && vz(naLista(S, t, b, c)) === x.valor) o[x.n] = 'Histórico: o mesmo turno, agora com a data ' + S.turno; });
      L.forEach(x => { const d = typeof M !== 'undefined' && M && (M.disputas || []).find(d => d.saiu === String(x.valor) || (/^tara\|/.test(x.chave) && x.valor && String(d.saiu).indexOf('caixa ' + Number(x.valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 })) === 0) || (x.valor !== null && x.valor !== '' && isFinite(x.valor) && d.saiu === Number(x.valor).toLocaleString('pt-BR', { maximumFractionDigits: 3 }))); if (d) o[x.n] = 'lista Conferir (' + d.onde + ')'; const [t, a, b] = x.chave.split('|'); if (x.valor === null && !d && typeof jtValor === 'function' && M) { const v = Q.ler({ S, M, T: [], U: [] }, x.chave), q = v === null || v === undefined ? '' : jtValor(isFinite(v) && v !== '' ? Number(v) : v); if (q && (M.disputas || []).some(y => y.antigo === 3 && (y.so || y.ficou === q || y.ficou === String(v)))) o[x.n] = 'voltou com aviso em Conferir'; } if (t === 'tara' && typeof M !== 'undefined' && ((M.banco || {})[a] || []).some(y => y.forn === b && String(y.cx) === x.valor)) o[x.n] = 'segunda tara do mesmo fornecedor (cópia aberta na tela)'; }); let lista = []; try { lista = await bkListar(); } catch (e) { return o; } for (const c of lista) { let d; try { const j = await segAbrirBackup((await bkPegar(c.id)).txt); d = { S: j.dia, M: j.cad, T: j.turnos || [], U: [] }; } catch (e) { continue; } L.forEach(x => { if (o[x.n]) return; if (Q.ler(d, x.chave) === x.valor) o[x.n] = c.motivo || c.id; }); } return o; },
    /* este valor já esteve na nuvem? devolve os números dos lançamentos que chegaram lá */
    passou: async (L, B) => { const o = {}; for (const b of B) { let v; try { v = await segAbrir(JSON.parse(b.txt)); } catch (e) { continue; }
      if (b.mud) { const o = {}; v.forEach(x => { const c = x[0], ult = c[c.length - 1], bloco = x.length === 4; if (!c.length || c.some(k => typeof k === 'number')) return;   // mudança dentro de um item de lista: vem só com a posição, sem dizer de quem é
        let q = o; c.slice(0, -1).forEach(k => { q = q[k] = q[k] && typeof q[k] === 'object' ? q[k] : {}; }); q[ult] = bloco ? (Array.isArray(q[ult]) ? q[ult] : []).concat(x[3]) : x[1]; }); v = o; } const d = b.k === 'dia' ? { S: v } : { M: v }; L.forEach(x => { if (!o[x.n] && Q.ler(d, x.chave) === x.valor) o[x.n] = b.pc; }); } return o; },
    /* o que a pessoa enxerga agora, sem o menu */
    texto: () => [...document.querySelectorAll('header.topbar, main > section, #modal, #toast, #segTela')].filter(e => !e.hidden && e.getClientRects().length).map(e => e.innerText).join('\n'),
    resumo: async () => { const o = {}, ord = v => Array.isArray(v) ? v.map(ord) : v && typeof v === 'object' ? Object.keys(v).sort().reduce((a, k) => (a[k] = ord(v[k]), a), {}) : v, h = v => { const s = JSON.stringify(ord(v)) || ''; let n = 0; for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + n; }; const d = await Q.aqui();
      Object.keys(d.S || {}).forEach(k => { o['turno.' + k] = h(d.S[k]); }); Object.keys(d.M || {}).filter(k => k !== 'drive' && k !== 'bkIgnorar').forEach(k => { o['cadastros.' + k] = h(k === 'rend' && d.M[k] ? Object.assign({}, d.M[k], { atual: undefined }) : d.M[k]); }); o.turnosGuardados = d.T.map(x => x.id).sort().join(' '); o.pessoas = d.U.map(x => x.nome + ':' + x.cargo).sort().join(' '); return o; }
  };
}

/* ---------------- a simulação ---------------- */
class Equipe {
  constructor(op) { this.op = op; this.repo = op.repo || op.raiz; this.raiz = op.raiz; this.pcs = {}; this.barrados = 0; this.livro = []; this.folhas = {}; this.problemas = []; this.avisosNota = []; this.N = criar({ regras: op.regras }); this.n = 0; this.inicio = new Date(op.inicio || '2026-12-14T20:00:00-03:00').getTime(); this.desvio = this.inicio - Date.now(); this.pessoas = {}; this.cod = ''; }
  async comecar(pcs) { this.b = await this.op.chromium.launch({ args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost'] }); for (const nome of Object.keys(pcs)) await this.novoPc(nome, pcs[nome]); }
  async novoPc(nome, o) {
    const pc = { nome, raiz: !o.versao || o.versao === 'atual' ? this.raiz : versao(this.repo, o.versao === 'velha' ? this.op.velha || 'publicada' : o.versao), torto: (o.relogio || 0) * 60000, conta: o.conta || 'dono', net: { on: o.internet !== false }, erros: [], quem: '', leu: 0, page: null }; pc.velho = pc.raiz !== this.raiz;
    pc.ctx = await this.b.newContext({ ...(o.celular ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } }), locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block', acceptDownloads: true });
    await pc.ctx.route('**/*', async r => { try { const u = new URL(r.request().url()); if (u.protocol === 'data:' || u.protocol === 'blob:') return r.continue(); if (await this.N.atender(r, pc)) return;
      if (u.hostname === OFICIAL && u.pathname.startsWith(PASTA)) { const p = decodeURIComponent(u.pathname.slice(PASTA.length)) || 'index.html', f = path.join(pc.raiz, path.normalize(p)); if (p.split('/').some(s => s.startsWith('.')) || !f.startsWith(pc.raiz) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ status: 200, contentType: TIPOS[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); }
      if (u.hostname === 'cdnjs.cloudflare.com') { const l = LIB.find(x => x[0].test(u.pathname)), f = l && path.join(this.repo, 'lib', l[1]); if (f && fs.existsSync(f)) return r.fulfill({ status: 200, contentType: TIPOS['.js'], headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(f) }); }
      return r.abort(); } catch (e) { try { await r.abort(); } catch (x) { /* página fechada */ } } });
    await pc.ctx.addInitScript(naPagina, { equipe: this.op.equipe || ['TOBIAS', 'ROGERIO', 'KLEBER', 'ANSELMO', 'JONAS', 'CAMILO'], conta: pc.conta, desvio: this.desvio + pc.torto, ritmo: this.op.ritmo || RITMO }); this.pcs[nome] = pc; return pc;
  }
  async abrirPagina(pc, tela) {
    if (pc.page) return; const p = pc.page = await pc.ctx.newPage(); p.on('pageerror', e => pc.erros.push(String(e.message).slice(0, 200))); p.on('dialog', d => dorme(d.type() === 'beforeunload' ? 400 : 0).then(() => d.accept()).catch(() => {})); if (!pc.net.on) await this.sinal(pc);
    await p.goto('https://' + OFICIAL + PASTA + 'index.html' + (tela || '#painel')); await this.pronto(pc);
  }
  pronto(pc) { return pc.page.waitForFunction(() => !!document.querySelector('#segTela:not([hidden])') || (typeof M !== 'undefined' && !!M && !document.documentElement.classList.contains('ab')), null, { timeout: 15000 }).catch(async e => { const v = await pc.page.evaluate(() => JSON.stringify({ aberto: typeof M !== 'undefined' && !!M, turno: typeof S !== 'undefined' && !!S, classe: document.documentElement.className, estado: document.readyState, tela: document.body.innerText.trim().slice(0, 200) })).catch(x => String(x.message).slice(0, 120)); throw new Error('o app não terminou de abrir: ' + v + ' erros: ' + pc.erros.slice(-3).join(' | ')); }); }
  sinal(pc) { return pc.ctx.setOffline(false).then(() => pc.page.addInitScript(v => { try { Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => window.__on !== undefined ? window.__on : v }); } catch (e) { /* navegador antigo */ } }, pc.net.on)).then(() => pc.page.evaluate(v => { window.__on = v; Object.defineProperty(Navigator.prototype, 'onLine', { configurable: true, get: () => window.__on }); window.dispatchEvent(new Event(v ? 'online' : 'offline')); }, pc.net.on).catch(() => {})); }
  naTelaDeSenha(pc) { return pc.page.evaluate(() => !!document.querySelector('#segTela:not([hidden])')); }
  ativo(pc) { return !!pc.page && !!pc.quem && pc.net.on && !pc.net.status && pc.net.falhaDepois === undefined && !pc.net.perdeResposta; }

  /* anota no livro: `antes` é o que aquele PC mostrava; quem trocou um valor que viu não perdeu nada */
  anotar(pc, chave, valor, antes) { const e = { n: ++this.n, pc: pc.nome, quem: pc.quem || '(sem login)', chave, valor: valor === null ? null : String(valor), antes: antes === undefined ? null : antes, velho: pc.raiz !== this.raiz }; this.livro.push(e); const F = (this.folhas[chave] || []).filter(x => x.valor !== e.antes); this.folhas[chave] = F.concat(e); return e; }

  /** Espera todos os PCs ligados mandarem o que têm e olharem a nuvem depois da última gravação. */
  async assentar(ms) {
    const fim = Date.now() + (ms || 40000), devolver = Date.now() + 12000;   // devolver o que um app antigo desfez espera até 5 min (7,5 s aqui); com ele aberto isso não acaba nunca, e quem julga é o livro
    let parado = [];
    for (let calmo = 0; Date.now() < fim;) { parado = []; for (const pc of Object.values(this.pcs)) { if (!this.ativo(pc) || pc.net.status || pc.net.perdeResposta || pc.net.falhaDepois !== undefined) continue; const s = await pc.page.evaluate(() => typeof nuvemAtiva === 'function' && nuvemAtiva() ? { f: Object.keys(NUV.envio).length, d: Object.values(NUV.devolve || {}).some(v => v.deve), o: !!(NUV.enviando || NUV.puxando || (typeof _tSalvar !== 'undefined' && _tSalvar)), e: NUV.erro, s: !!NUV.sess } : null).catch(() => ({ o: true })); if (s && (s.f || s.o || !s.s || pc.leu < this.N.nGrava || (s.d && Date.now() < devolver))) parado.push(pc.nome + (s.e ? ' (' + s.e + ')' : '') + (s.s ? '' : ' [sem acesso à nuvem]') + (s.f ? ' [falta mandar ' + s.f + ']' : '') + (s.o ? ' [trocando]' : '')); }
      if (!parado.length) { if (++calmo >= 4) return []; } else calmo = 0; await dorme(300); }
    return parado;
  }

  /** O juízo do livro. Devolve a lista de problemas novos. */
  async nadaSumiu(alvos) {
    const vivos = (alvos ? alvos.map(n => this.pcs[n]) : Object.values(this.pcs).filter(pc => this.ativo(pc))).filter(pc => pc.page && pc.quem), ks = Object.keys(this.folhas), P = [], ve = {}; if (!vivos.length) return ['nenhum PC aberto para conferir'];
    for (const pc of vivos) ve[pc.nome] = await pc.page.evaluate(L => window.__eq.lerTudo(L), ks); const abertos = Object.values(this.pcs).filter(pc => pc.page && pc.quem), avisos = {}; for (const pc of abertos) avisos[pc.nome] = await pc.page.evaluate(() => window.__avisos.join('\n'));   // só o que o app avisou: a palavra "cópia" em qualquer canto da tela fazia perda de verdade passar por avisada (02/01)
    const perdidos = [], conta = { certos: 0, copia: 0, sumiu: 0 };
    // separador da loja: dois PCs que só acrescentaram nomes ao mesmo tempo ficam com os dois (F-532). Quem trocou ou tirou alguém continua tendo de aparecer como lançou
    const nomes = v => String(v || '').split(/[,+]/).map(x => x.trim()).filter(Boolean), cabe = (a, b) => a.every(n => b.indexOf(n) >= 0), tem = (f, v) => v === f.valor || (/^colab\|/.test(f.chave) && !!f.valor && cabe(nomes(f.antes), nomes(f.valor)) && cabe(nomes(f.valor), nomes(v)));
    ks.forEach(k => { const F = this.folhas[k], vistos = [...new Set(vivos.map(pc => ve[pc.nome][k]))], fica = F.filter(f => vistos.some(v => tem(f, v)));
      F.forEach(f => { const onde = vivos.filter(pc => tem(f, ve[pc.nome][k])).map(pc => pc.nome); if (onde.length === vivos.length) { conta.certos++; return; } if (onde.length) { P.push({ g: 'alta', t: 'FALTA NO OUTRO PC', f, x: 'só em ' + onde.join(', ') + '; ' + vivos.filter(pc => onde.indexOf(pc.nome) < 0).map(pc => pc.nome + ' mostra ' + JSON.stringify(ve[pc.nome][k])).join(', ') }); return; } perdidos.push({ f, ganhou: fica.filter(x => x !== f).map(x => x.valor + ' (' + x.quem + ')').join(', '), v: vistos }); });
      this.folhas[k] = fica.length ? fica : F.slice(-1); });
    if (perdidos.length) { const ach = {}; for (const pc of abertos) Object.entries(await pc.page.evaluate(L => window.__eq.copias(L), perdidos.map(p => ({ n: p.f.n, chave: p.f.chave, valor: p.f.valor, criado: p.f.criado || 0 })))).forEach(([n, m]) => { ach[n] = ach[n] || pc.nome + ': ' + m; });
      // PC no app antigo: o que nunca saiu dele não é perda da versão nova (o app antigo recebe por cima do que ainda não mandou)
      const foi = Object.values(this.pcs).some(pc => pc.velho) ? await abertos[0].page.evaluate(([L, B]) => window.__eq.passou(L, B), [perdidos.map(p => ({ n: p.f.n, chave: p.f.chave, valor: p.f.valor })), this.N.passou.filter(b => !(b.velho && !b.lido && b.sub === b.pc))]) : null;   // mandou e ele mesmo gravou por cima antes de alguém ler: também foi dentro dele (F-573)
      perdidos.forEach(p => { const f = p.f, copia = ach[f.n], avisou = /segunda tara|Histórico|lista Conferir|aviso em Conferir/.test(copia || '') || Object.keys(avisos).some(n => f.valor !== null && avisos[n].indexOf(f.valor) >= 0) || Object.values(avisos).some(t => /c[óo]pia|guard(ei|ada|ado) .*antes|dois PCs|outro PC .*(diferente|mudou)/i.test(t));
        if (f.valor === null && copia) { conta.voltou = (conta.voltou || 0) + 1; return; }   // estava apagado, voltou do app antigo e Conferir avisa: na dúvida o valor fica (F-572)
        if (f.valor === null) { P.push({ g: 'alta', t: 'APAGADO VOLTOU', f, x: 'os PCs mostram ' + JSON.stringify(p.v) }); return; }
        if (copia) { conta.copia++; (conta.guardados = conta.guardados || []).push('nº ' + f.n + ' ' + f.chave + ' = ' + f.valor + ', ficou ' + (p.ganhou || JSON.stringify(p.v)) + ', em ' + copia); if (!avisou) P.push({ g: 'media', t: 'SÓ NA CÓPIA, SEM AVISO', f, x: 'está na cópia de ' + copia + (p.ganhou ? '; ficou ' + p.ganhou : '') }); return; }
        if (foi && !foi[f.n] && f.velho && f.valor !== null) { conta.antigo = (conta.antigo || 0) + 1; (conta.quais = conta.quais || []).push('nº ' + f.n + ' ' + f.chave + ' = ' + f.valor); return; }
        conta.sumiu++; P.push({ g: 'critica', t: p.ganhou ? 'SUMIU NA DISPUTA' : 'SUMIU', f, x: 'não está em nenhum PC nem em cópia' + (p.ganhou ? '; ficou ' + p.ganhou + (avisou ? ' (com aviso)' : ' e ninguém foi avisado') : '') }); }); }
    this.conta = conta; return P;
  }
  async iguais() {
    const v = Object.values(this.pcs).filter(pc => this.ativo(pc)), R = {}; for (const pc of v) R[pc.nome] = await pc.page.evaluate(() => window.__eq.resumo()); if (v.length < 2) return [];
    const ks = [...new Set(Object.values(R).flatMap(Object.keys))], dif = ks.filter(k => new Set(v.map(pc => R[pc.nome][k])).size > 1); return dif.length ? ['PCs diferentes em: ' + dif.join(', ')] : [];
  }
  async fim() { try { await this.b.close(); } catch (e) { /* já fechado */ } }
}
const frase = p => typeof p === 'string' ? p : '[' + p.g + '] ' + p.t + ': nº ' + p.f.n + ' ' + p.f.chave + ' = ' + JSON.stringify(p.f.valor) + ', lançado por ' + p.f.quem + ' no PC ' + p.f.pc + ' — ' + p.x;

/* ---------------- os passos ---------------- */
const FAZ = {
  async criarLogin(E, pc, p) { const n = p.quem || 'CHEFE'; await pc.page.evaluate(async ([n, s]) => { await segAtivar(n, s); SEG.user.trein = { _ok: 1, _pulou: 1, _vistas: trNiveis() }; salvarJa(); await _gravando; segMenu(); desenhar(); }, [n, senhaDe(n)]); pc.quem = n; E.pessoas[n] = 'admin'; },
  async criarPessoa(E, pc, p) { const n = p.nome.toUpperCase(), c = p.cargo || 'conferente'; await pc.page.evaluate(() => { location.hash = '#seguranca'; segAba = 'pessoas'; desenhar(); }); await pc.page.waitForFunction(() => !!document.getElementById('snNome'));
    await pc.page.evaluate(([n, c, s]) => { $('snNome').value = n; $('snCargo').value = c; $('snS').value = s; $('snAdd').click(); }, [n, c, senhaDe(n)]); await pc.page.waitForFunction(n => SEG.meta.usuarios.some(u => u.nome === n), n);
    await pc.page.evaluate(async n => { if (!$('modal').hidden) fecharJanela(); SEG.meta.usuarios.find(u => u.nome === n).trein = { _ok: 1, _pulou: 1, _vistas: trNiveis() }; if (nuvemAtiva() && NUV.sess) for (let i = 0; i < 60 && !((SEG.meta.nuvem.uids || {})[SEG.meta.usuarios.find(u => u.nome === n).id]); i++) await new Promise(r => setTimeout(r, 100)); salvarJa(); await _gravando; location.hash = '#painel'; }, n); E.pessoas[n] = c; E.anotar(pc, 'pessoa|' + n, c, null); },
  async ligarNuvem(E, pc) { await pc.page.evaluate(s => nuvemAtivar(s), senhaDe(pc.quem)); E.cod = await pc.page.evaluate(() => nuvemCod()); },
  async entrarPelaNuvem(E, pc, p) { const n = p.quem.toUpperCase(); await pc.page.evaluate(([n, s, c]) => nuvemPrimeiroAcesso(n, s, () => {}, c), [n, senhaDe(n), E.cod]); await pc.page.waitForSelector('#segS', { timeout: 20000 }); await FAZ.entrar(E, pc, p); },
  async abrir(E, pc, p) { await E.abrirPagina(pc, p.tela); if (await E.naTelaDeSenha(pc)) { pc.quem = ''; if (p.quem) await FAZ.entrar(E, pc, p); } },
  async fechar(E, pc) { if (pc.page) await pc.page.close({ runBeforeUnload: false }); pc.page = null; pc.quem = ''; },
  async entrar(E, pc, p) { const n = p.quem.toUpperCase(), g = pc.page; await g.waitForSelector('#segS'); await g.selectOption('#segU', { label: n }); await g.focus('#segS'); await g.keyboard.type(p.senha || senhaDe(n)); await g.keyboard.press('Enter'); await g.waitForFunction(() => { const t = document.querySelector('#segTela'); return !t || t.hidden || /errada|Espere/.test(t.innerText); }, null, { timeout: 15000 }).catch(async e => { throw new Error(n + ' digitou a senha e a tela não saiu: ' + await g.evaluate(() => JSON.stringify({ msg: ($('segMsg') || {}).textContent, foco: document.activeElement && document.activeElement.id, valor: ($('segS') || {}).value ? 'com senha' : 'vazio', user: SEG.user && SEG.user.nome, tela: document.body.innerText.trim().slice(0, 250) })).catch(x => String(x.message).slice(0, 150)) + ' erros: ' + pc.erros.slice(-3).join(' | ')); });
    if (await E.naTelaDeSenha(pc)) throw new Error(n + ' não entrou: ' + await g.evaluate(() => $('segMsg').textContent)); await E.pronto(pc); await g.waitForFunction(() => typeof S !== 'undefined' && !!S); pc.quem = pc.ult = n; await dorme(250); },
  async travar(E, pc) { await pc.page.evaluate(() => { if (typeof segTravar === 'function') segTravar(); }).catch(() => {}); await dorme(200);   // a tela pode já estar travando sozinha
    await pc.page.waitForSelector('#segS', { timeout: 20000 }); pc.quem = ''; },
  async recarregar(E, pc, p) { const q = pc.quem; if (p.tecla) { const foi = pc.page.waitForNavigation({ timeout: 15000 }); await pc.page.keyboard.press(p.tecla); await foi; } else await pc.page.reload(); await E.pronto(pc);   // sem tecla: como recarregar com o mouse
    if (await E.naTelaDeSenha(pc)) { pc.quem = ''; if (q && p.entrar !== false) await FAZ.entrar(E, pc, { quem: p.quem || q }); } },
  async internet(E, pc, p) { pc.net.on = p.ligada !== false; if (pc.page) await E.sinal(pc); },
  async rede(E, pc, p) { ['atraso', 'perdeResposta', 'falhaDepois', 'status', 'onde'].forEach(k => { if (p.normal) delete pc.net[k]; if (p[k] !== undefined) pc.net[k] = p[k]; }); },
  async atualizarApp(E, pc, p) { pc.raiz = !p.versao || p.versao === 'atual' ? E.raiz : versao(E.repo, p.versao === 'velha' ? E.op.velha || 'publicada' : p.versao); if (pc.page) await FAZ.recarregar(E, pc, p); },
  /** Sai uma versão nova no site, com os PCs abertos: ninguém recarrega nada. `pcs`: só estes enxergam (os outros ainda estão com a cópia antiga do site). */
  async publicar(E, pc, p) { const dir = E.seguinte = E.seguinte || versao(E.raiz, p.versao || 'proxima'); for (const x of Object.values(E.pcs)) if (!p.pcs || p.pcs.indexOf(x.nome) >= 0) x.raiz = dir; E.prazo = p.prazo; if (p.prazo) for (const x of Object.values(E.pcs)) if (x.page) await x.page.evaluate(n => { VERS.prazo = n; }, p.prazo).catch(() => {}); },
  /** No fim da noite todo PC tem de estar na versão nova, sem ninguém ter recarregado. */
  async emDia(E, pc) { const v = fs.readFileSync(path.join(E.seguinte, 'index.html'), 'utf8').match(/class="foot">\s*v([\d.]+)/)[1]; if (E.prazo) await pc.page.evaluate(n => { VERS.prazo = n; }, E.prazo).catch(() => {});
    await pc.page.waitForFunction(v => typeof VERS !== 'undefined' && nuvemVersao() === v && (!!document.querySelector('#segTela:not([hidden])') || !!S), v, { timeout: 90000 }); await E.pronto(pc); if (await E.naTelaDeSenha(pc)) { const q = pc.quem || pc.ult; pc.quem = ''; await FAZ.entrar(E, pc, { quem: q }); } },
  /** Espera o app sair do ar, recarregar e voltar; quem estava dentro digita a senha de novo. */
  async voltarAtualizado(E, pc, p) { const q = pc.quem; await pc.page.waitForFunction(() => typeof VERS !== 'undefined' && !!VERS.veio && (!!document.querySelector('#segTela:not([hidden])') || !!S), null, { timeout: p.espera || 90000 }); await E.pronto(pc); if (await E.naTelaDeSenha(pc)) { pc.quem = ''; if (q && p.entrar !== false) await FAZ.entrar(E, pc, { quem: p.quem || q }); } },
  async relogio(E, pc, p) { const q = pc.quem, salto = p.minutos - pc.torto / 60000; pc.torto = p.minutos * 60000; await E.acertarHora(pc);   // relógio adiantado parece tempo parado: a tela trava e a pessoa digita a senha
    if (salto >= 10 && pc.page && q && await pc.page.waitForSelector('#segS', { timeout: 3000 }).catch(() => null)) { pc.quem = ''; await dorme(150); await FAZ.entrar(E, pc, { quem: q }); } },
  async passar(E, pc, p) { E.desvio += (p.horas || 0) * 3600e3 + (p.minutos || 0) * 60000; for (const x of Object.values(E.pcs)) await E.acertarHora(x);
    // PC parado trava sozinho (10 min sem uso): a pessoa volta e digita a senha, como no turno
    for (const x of Object.values(E.pcs)) { if (!x.page || !x.quem || p.entrar === false) continue; const q = x.quem, min = await x.page.evaluate(() => SEG.on ? SEG.meta.min || SEG_MIN : 1e9).catch(() => 0); if ((p.horas || 0) * 60 + (p.minutos || 0) <= min) continue;
      if (!await x.page.waitForSelector('#segS', { timeout: 5000 }).catch(() => null)) continue;   // relógio que foi para trás: este PC não conta o tempo parado
      x.quem = ''; await dorme(150); await FAZ.entrar(E, x, { quem: q }); } },
  async lancar(E, pc, p) { const c = E.chave(await FAZ.turno(E, pc), p), v = p.valor === undefined ? E.valorNovo(p) : p.valor, x = await pc.page.evaluate(([c, v]) => window.__eq.por(c, v), [c, v]); if (x.ficou !== String(v)) { E.barrados++; return 'recusado: ' + pc.quem + ' só pode ver esta tela'; } E.anotar(pc, c, v, x.antes).criado = x.criado; return c + ' = ' + v; },
  async apagar(E, pc, p) { const c = E.chave(await FAZ.turno(E, pc), p), x = await pc.page.evaluate(c => window.__eq.por(c, null), c); if (x.ficou !== null) { E.barrados++; return 'recusado: ' + pc.quem + ' só pode ver esta tela'; } if (x.antes === null) return 'já estava vazio neste PC: nada a apagar'; E.anotar(pc, c, null, x.antes); return c; },
  turno: (E, pc) => pc.page.evaluate(() => S.turno),
  async pedido(E, pc, p) { return pc.page.evaluate(async d => { const b = $('exemplo'), h = b.hidden; b.hidden = false; b.click(); b.hidden = h; await new Promise(r => setTimeout(r, 400)); if (!$('modal').hidden) { const x = $('mbox').querySelector('.mbtn [data-mb="0"]'); if (x) x.click(); await new Promise(r => setTimeout(r, 300)); } if (d) { S.turno = d; S.turnoFixo = true; } mudou(); salvarJa(); await _gravando; return 'turno ' + S.turno + ' com ' + S.recs.length + ' linhas'; }, p.dia ? E.dia(p.dia) : null); },
  async novoDia(E, pc) { const r = await pc.page.evaluate(async () => { const t = S.turno, n = S.recs.length; if (!n) return null; novoDia(); await _gravando; await _gravando; desenhar(); return { t, n }; }); if (r) E.anotar(pc, 'turno|' + r.t, String(r.n), null); return r ? 'fechou ' + r.t + ' (' + r.n + ' linhas)' : 'sem pedido: nada a fechar'; },
  async drive(E, pc) { await pc.page.evaluate(async () => { if (typeof precisaBibliotecas === 'function') await precisaBibliotecas(); await conectarEEnviar(); }); const e = await pc.page.evaluate(() => drv.erro); return e ? 'erro: ' + e : E.N.arquivos(pc.conta).length + ' arquivo(s) no Drive de ' + pc.conta; },
  /* quantas gravações a nuvem recebeu desde a última vez (o plano grátis tem limite por dia) */
  async gravacoes(E, pc, p) { const n = E.N.nGrava - (E.gravou || 0); E.gravou = E.N.nGrava; if (p.max !== undefined && n > p.max) throw new Error(n + ' gravações na nuvem; o máximo aqui é ' + p.max); return n + ' gravação(ões)'; },
  /* AO VIVO: lança em `de` e conta quantos segundos até aparecer em cada PC de `em` (use "ritmo": 1 no roteiro: tempo de verdade). `max` = segundos; `kb` = quanto pode trafegar */
  async aoVivo(E, pc, p) { const alvos = (p.em || Object.keys(E.pcs).filter(n => n !== p.pc && E.pcs[n].quem)).map(n => E.pcs[n]), b0 = E.N.bytes, c = E.chave(await FAZ.turno(E, pc), p), v = E.valorNovo(p), x = await pc.page.evaluate(([c, v]) => window.__eq.por(c, v), [c, v]); if (x.ficou !== String(v)) throw new Error('o PC não deixou lançar'); E.anotar(pc, c, v, x.antes); const t0 = Date.now(), R = [], lim = (p.max || 10) * 1000;
    await Promise.all(alvos.map(async a => { while (Date.now() - t0 < lim + 5000) { const o = await a.page.evaluate(L => window.__eq.lerTudo(L), [c]); if (o[c] === String(v)) { R.push([a.nome, Date.now() - t0]); return; } await dorme(150); } R.push([a.nome, 1e9]); }));
    const ruim = R.filter(r => r[1] > lim), kb = Math.round((E.N.bytes - b0) / 1024), txt = R.map(r => r[0] + ' ' + (r[1] > 1e8 ? 'NÃO CHEGOU' : (r[1] / 1000).toFixed(1).replace('.', ',') + ' s')).join(', ') + ' · ' + kb + ' KB'; if (ruim.length) throw new Error('demorou mais de ' + p.max + ' s: ' + txt); if (p.kb !== undefined && kb > p.kb) throw new Error('trafegou mais de ' + p.kb + ' KB: ' + txt); return txt; },
  /* leituras, gravações e KB desde a última vez (o plano grátis: 50 mil leituras e 20 mil gravações por dia) */
  async trafego(E, pc, p) { const a = E.traf || { l: 0, g: 0, b: 0 }, n = { l: E.N.nLe, g: E.N.nGrava, b: E.N.bytes }, de = E.N.leu || {}; E.N.leu = {}; E.traf = n; const l = n.l - a.l, g = n.g - a.g, kb = Math.round((n.b - a.b) / 1024), t = l + ' leituras, ' + g + ' gravações, ' + kb + ' KB (' + Object.entries(de).sort((x, y) => y[1].leituras - x[1].leituras).slice(0, 6).map(([k, v]) => k + ': ' + v.leituras + ' em ' + v.vezes + 'x').join(', ') + ')'; if ((p.leituras !== undefined && l > p.leituras) || (p.gravacoes !== undefined && g > p.gravacoes) || (p.kb !== undefined && kb > p.kb)) throw new Error('gastou demais: ' + t); return t; },
  /* o que há no Drive falso: nome (expressão), pasta e quantos arquivos têm de existir; 'dias' = quantos dias de Expedição a planilha ou o backup diz ter */
  async noDrive(E, pc, p) { const T = E.N.arquivos(p.conta || pc.conta), L = T.filter(f => new RegExp(p.nome, 'i').test(f.name) && (!p.pasta || (T.find(x => x.id === (f.parents || [])[0]) || {}).name === p.pasta)); if (p.quantos !== undefined && L.length !== p.quantos) throw new Error('esperava ' + p.quantos + ' arquivo(s) "' + p.nome + '", há ' + L.length + ': ' + L.map(f => f.name).join(', '));
    if (p.versoes !== undefined && L.some(f => f.versoes !== p.versoes)) throw new Error('arquivo trocado: ' + L.map(f => f.name + ' ×' + f.versoes).join(', ')); if (p.dias !== undefined && L.some(f => Number((f.appProperties || {}).dias) !== p.dias)) throw new Error('dias: ' + L.map(f => f.name + ' = ' + (f.appProperties || {}).dias).join(', ')); return L.map(f => f.name).join(', '); },
  /* restaurar um backup do Drive pela tela, como a pessoa faz (Cadastros → Backup → Restaurar) */
  /* o arquivo do botão "Baixar backup" (com todos os meses) fica guardado como num pendrive; `restaurar` com "baixado": "<pc>" usa ele, mesmo em outro PC */
  async baixarBackup(E, pc) { (E.pendrive = E.pendrive || {})[pc.nome] = await pc.page.evaluate(async () => segEnvelope(S, M, await turnosLer())); return Math.round(E.pendrive[pc.nome].length / 1024) + ' KB'; },
  async restaurar(E, pc, p) { const L = p.baixado ? [{ name: 'backup baixado em ' + p.baixado, conteudo: (E.pendrive || {})[p.baixado] }] : E.N.arquivos(p.conta || pc.conta).filter(f => f.conteudo && new RegExp(p.arquivo || 'backup', 'i').test(f.name)).sort((a, b) => a.em < b.em ? 1 : -1), f = L[0]; if (!f || !f.conteudo) throw new Error('não há backup ' + (p.baixado ? 'baixado em ' + p.baixado : 'no Drive')); const t = path.join(os.tmpdir(), 'eq-' + process.pid + '-' + (++E.n) + '.json'); fs.writeFileSync(t, f.conteudo);
    await pc.page.evaluate(() => { location.hash = '#cadastros'; cadAba = 'backup'; desenhar(); }); await pc.page.waitForSelector('#bkArq', { state: 'attached' }); await pc.page.setInputFiles('#bkArq', t); await pc.page.waitForFunction(() => !$('modal').hidden, null, { timeout: 15000 });
    if (await pc.page.evaluate(() => !!$('sbS'))) { await pc.page.waitForFunction(() => document.activeElement === $('sbS')); await pc.page.fill('#sbS', senhaDe(p.quem || 'CHEFE')); await pc.page.keyboard.press('Enter'); await pc.page.waitForFunction(() => !$('modal').hidden && !$('sbS'), null, { timeout: 20000 }); }
    await pc.page.evaluate(() => { const b = [...$('mbox').querySelectorAll('.mbtn button')].find(x => /restaurar|substituir|trocar|juntar/i.test(x.textContent)); b.click(); }); await dorme(900); await pc.page.evaluate(() => _gravando); fs.unlinkSync(t); return f.name; },
  /* as cópias que o app guarda sozinho no navegador (uma por dia) e a restauração por ali, pelo botão da tela */
  async copias(E, pc) { await abaBackup(pc); return pc.page.evaluate(() => [...document.querySelectorAll('#bkLista tbody tr')].map(r => r.innerText.replace(/\s+/g, ' ').replace(/ Restaurar.*/, '')).join(' | ')); },
  async restaurarCopia(E, pc, p) { await abaBackup(pc); const r = await pc.page.evaluate(q => { const l = [...document.querySelectorAll('#bkLista tbody tr')].filter(x => new RegExp(q, 'i').test(x.innerText)), b = l[0] && l[0].querySelector('[data-bkr]'); if (!b) return ''; b.click(); return l[0].innerText.replace(/\s+/g, ' ').slice(0, 80); }, p.quando || '.'); if (!r) throw new Error('não há cópia com "' + p.quando + '"');
    await pc.page.waitForFunction(() => !$('modal').hidden); await pc.page.evaluate(() => [...$('mbox').querySelectorAll('.mbtn button')].find(x => /restaurar/i.test(x.textContent)).click()); await dorme(900); await pc.page.evaluate(() => _gravando); return r; },
  async principal(E, pc) { await pc.page.evaluate(s => nuvemTornarPrincipal(s), senhaDe(pc.quem)); },
  async baixarTudo(E, pc) { const q = pc.quem; await pc.page.evaluate(([n, s]) => nuvemBaixarTudo(n, s), [q, senhaDe(q)]); await dorme(900); await pc.page.waitForSelector('#segS', { timeout: 20000 }); pc.quem = ''; await FAZ.entrar(E, pc, { quem: q }); },
  async tela(E, pc, p) { await pc.page.evaluate(t => { location.hash = '#' + t; }, p.tela.replace('#', '')); await dorme(300); },
  async tecla(E, pc, p) { for (let i = 0; i < (p.vezes || 1); i++) await pc.page.keyboard.press(p.tecla); await dorme(80); return 'cursor em ' + await pc.page.evaluate(() => { const e = document.activeElement; return e ? (e.id || JSON.stringify(e.dataset) || e.tagName) + ' ' + String(e.value || e.textContent || '').slice(0, 60) : '-'; }); },
  async digitar(E, pc, p) { await pc.page.keyboard.type(String(p.texto)); },
  async focar(E, pc, p) { await pc.page.focus(p.em); },
  async ver(E, pc, p) { return (await pc.page.evaluate(s => s ? [...document.querySelectorAll(s)].map(e => e.innerText).join(' | ') : window.__eq.texto(), p.em || '')).slice(0, p.letras || 600); },
  async foto(E, pc, p) { const f = path.join(E.saida || os.tmpdir(), (p.nome || 'foto-' + pc.nome + '-' + (++E.n)) + '.png'); await pc.page.screenshot({ path: f }); return f; },
  async conferir(E, pc, p) { let v; const fim = Date.now() + (p.espera || 0); do { v = await pc.page.evaluate(p.js); if (v && typeof v !== 'string') break; await dorme(200); } while (Date.now() < fim); if (typeof v === 'string' && v) throw new Error('VEIO ' + v); if (!v) throw new Error('conferência falhou: ' + p.js); },   // texto não é "certo": é o que veio no lugar
  /* a pessoa é avisada? procura na tela de agora e nos avisos que já apareceram */
  async avisou(E, pc, p) { const re = p.texto || 'nuvem', t = await pc.page.evaluate(() => window.__avisos.join('\n') + '\n' + window.__eq.texto()), ok = new RegExp(re, 'i').test(t); if (ok === (p.nao === true)) throw new Error(p.nao ? 'avisou sem precisar (' + re + ')' : 'ninguém foi avisado no PC ' + pc.nome + ' (procurei "' + re + '" na tela)'); },
  async esperar(E, pc, p) { await dorme(p.ms || 1000); },
  async assentar(E, pc, p) { if (E.seguinte) for (const x of Object.values(E.pcs)) if (x.page && x.net.on && (x.quem || x.ult)) await FAZ.emDia(E, x);   // saiu versão nova: cada PC sai do ar, volta, e a pessoa digita a senha
    for (const x of Object.values(E.pcs)) if (x.page && x.quem && await E.naTelaDeSenha(x).catch(() => false)) { const q = x.quem; x.quem = ''; await FAZ.entrar(E, x, { quem: q }); }   // quem está com a tela travada volta e digita a senha
    const r = await E.assentar(p.ms); if (r.length) throw new Error('não assentou: ' + r.join(', ') + ' continua com envio ou recebimento parado'); },
  async nadaSumiu(E, pc, p) { const P = await E.nadaSumiu(p.pcs); if (P.length) { E.problemas.push(...P); throw new Error(P.length + ' problema(s) no livro'); } return E.conta.certos + ' lançamento(s) em todos os PCs' + (E.conta.copia ? ', ' + E.conta.copia + ' na cópia com aviso (' + E.conta.guardados.join('; ') + ')' : '') + (E.conta.voltou ? ', ' + E.conta.voltou + ' apagado(s) que voltaram do app antigo com aviso em Conferir' : '') + (E.conta.antigo ? ', ' + E.conta.antigo + ' perdido(s) dentro do PC com o app antigo, antes de chegar à nuvem (' + E.conta.quais.join('; ') + ')' : ''); },
  async iguais(E) { const P = await E.iguais(); if (P.length) throw new Error(P[0]); }
};
FAZ.turno = (E, pc) => pc.page.evaluate(() => S.turno);
const abaBackup = async pc => { await pc.page.evaluate(() => { location.hash = '#cadastros'; cadAba = 'backup'; desenhar(); }); await pc.page.waitForSelector('#bkLista tbody tr', { timeout: 15000 }); };
const SEM_LOGIN = ['abrir', 'fechar', 'entrar', 'entrarPelaNuvem', 'criarLogin', 'travar', 'recarregar', 'atualizarApp', 'internet', 'rede', 'relogio', 'publicar', 'voltarAtualizado', 'emDia', 'tela', 'tecla', 'digitar', 'focar', 'ver', 'foto', 'conferir', 'avisou'];
const SEM_PC = ['publicar', 'gravacoes', 'trafego', 'passar', 'assentar', 'nadaSumiu', 'iguais', 'esperar'];
/** Fora do ar o teclado não chega ao app: a pessoa espera ele voltar. */
Equipe.prototype.esperarVez = async function (pc) { let foi = false; for (let i = 0; i < 600; i++) { const f = await pc.page.evaluate(() => typeof VERS !== 'undefined' && VERS.fora).catch(() => true); if (!f) break; foi = true; await dorme(100); } if (foi) await this.pronto(pc); };
Equipe.prototype.acertarHora = async function (pc) { const v = this.desvio + pc.torto; await pc.ctx.addInitScript(v => { window.__desvio = v; }, v); if (pc.page) await pc.page.evaluate(v => { window.__desvio = v; }, v); };
Equipe.prototype.dia = function (d) { return typeof d === 'string' ? d : iso(new Date(this.inicio - 3 * 3600e3)).slice(0, 8) + String(d).padStart(2, '0'); };
Equipe.prototype.chave = function (turno, p) { const t = p.tipo || 'exp', L = String(p.loja || 1); return t === 'exp' ? 'exp|' + this.dia(p.dia || 1) + '|' + L + '|' + (p.campo || 'sep') : t === 'peso' ? 'peso|' + turno + '|' + (p.lote || 'L' + L) + '|' + (p.campo || 'H') : t === 'colab' ? 'colab|' + turno + '|' + L : t === 'cont' ? 'cont|' + this.dia(p.dia || 1) + '|' + L : t === 'div' ? 'div|' + (p.id || 'dteste' + L) : t === 'tara' ? 'tara|' + (p.cod || '9001') + '|' + (p.forn || 'FRIGO A') : t === 'fech' || t === 'cam' ? t + '|' + this.dia(p.dia || 1) + '|' + p.id : t === 'desce' ? 'desce|' + turno + '|' + (p.cod || '7702') + '|' + p.id : t === 'rendh' || t === 'inv' ? t + '|' + p.id : (t === 'ptn' ? 'ptn|' : 'pts|') + (p.regra || 'palSep'); };
Equipe.prototype.valorNovo = function (p) { const n = this.n + 1, t = p.tipo || 'exp'; return t === 'exp' ? (/^(kg|lotes)$/.test(p.campo || '') ? 1000 + n : 'KLEBER ' + (100 + n)) : t === 'colab' ? 'KLEBER ' + String(n).replace(/\d/g, d => 'ABCDEFGHIJ'[d]).padStart(3, 'X') : t === 'div' ? 'PRODUTO ' + n : t === 'tara' ? 1 + n / 1000 : t === 'pts' ? 1 + n / 100 : t === 'ptn' ? n / 100 : 100 + n; };
async function passo(E, p) {
  if (p.juntos) { const r = await Promise.allSettled(p.juntos.map(x => passo(E, x))), ruim = r.find(x => x.status === 'rejected'); if (ruim) throw ruim.reason; return r.map(x => x.value).filter(Boolean).join(' · '); }
  const f = FAZ[p.faz]; if (!f) throw new Error('passo desconhecido: ' + p.faz); const pc = E.pcs[p.pc]; if (!pc && SEM_PC.indexOf(p.faz) < 0) throw new Error('PC desconhecido: ' + p.pc);
  if (pc && !pc.page && ['abrir', 'fechar', 'internet', 'rede', 'atualizarApp', 'relogio', 'publicar'].indexOf(p.faz) < 0) await E.abrirPagina(pc);
  if (E.seguinte && pc && pc.page && ['fechar', 'publicar', 'voltarAtualizado', 'emDia', 'internet', 'rede'].indexOf(p.faz) < 0) await E.esperarVez(pc);
  // tela travada (parou sozinha ou a página recarregou): a pessoa digita a senha e segue, como no turno
  if (pc && pc.page && SEM_LOGIN.indexOf(p.faz) < 0 && (pc.ult = pc.ult || pc.quem) && await E.naTelaDeSenha(pc).catch(() => false)) { pc.quem = ''; await FAZ.entrar(E, pc, { quem: pc.ult }); }
  try { return await f(E, pc, p); }
  catch (e) {   // a tela travou bem na hora (a página abre de novo): espera, digita a senha e repete; nada tinha sido lançado
    if (!pc || !pc.page || SEM_LOGIN.indexOf(p.faz) >= 0 || !/Execution context was destroyed|is not defined|reading 'turno'/.test(e.message)) throw e;
    await dorme(600); await E.pronto(pc); if (pc.ult && await E.naTelaDeSenha(pc)) { pc.quem = ''; await FAZ.entrar(E, pc, { quem: pc.ult }); } return f(E, pc, p); }
}
const nome = p => p.juntos ? 'AO MESMO TEMPO: ' + p.juntos.map(nome).join(' + ') : (p.pc ? p.pc + ': ' : '') + p.faz + Object.keys(p).filter(k => ['pc', 'faz', 'nota', 'conhecido'].indexOf(k) < 0).map(k => ' ' + k + '=' + JSON.stringify(p[k])).join('');

/** Roda um roteiro. Continua depois de um passo de conferência que falha; para se um passo de ação falhar. */
async function rodar(R, op) {
  const E = new Equipe(Object.assign({}, op, { regras: (R.nuvem || {}).regras, inicio: R.inicio, equipe: R.equipe, ritmo: R.ritmo })), linhas = [], falhas = []; E.saida = op.saida; let erroRobo = '';
  try { await E.comecar(R.pcs); for (const p of R.passos) { const t0 = Date.now(); try { const r = await passo(E, p); linhas.push({ p: nome(p), ok: true, r: r || '', ms: Date.now() - t0 }); }
      catch (e) { const conf = /^(conferir|avisou|assentar|nadaSumiu|iguais|noDrive|gravacoes|trafego|aoVivo)$/.test(p.faz); linhas.push({ p: nome(p), ok: false, r: String(e.message).split('\n')[0], ms: Date.now() - t0 }); falhas.push(linhas.length + '. ' + nome(p).slice(0, 90) + ' → ' + String(e.message).split('\n')[0]); if (!conf) { erroRobo = String(e.message).split('\n')[0]; break; } } } }
  catch (e) { erroRobo = String(e.stack || e).slice(0, 600); }
  const erros = Object.values(E.pcs).flatMap(pc => pc.erros.map(e => pc.nome + ': ' + e)); await E.fim(); if (erros.length) falhas.push('erro do app: ' + [...new Set(erros)].slice(0, 3).join(' | '));
  return { nome: R.nome, resultado: erroRobo ? 'ERRO' : falhas.length ? 'FALHOU' : 'PASSOU', erroRobo, falhas, problemas: E.problemas.map(frase), brutos: E.problemas, linhas, lancamentos: E.livro.length, livro: E.livro, recusas: E.N.recusas, diario: E.N.diario };
}
function rastro(R, X) { return '# ' + R.nome + '\n\n' + (R.objetivo || '') + '\n\n**' + X.resultado + '** · ' + X.lancamentos + ' lançamentos no livro\n\n' + (X.problemas.length ? '## O que se perdeu\n' + X.problemas.map(x => '- ' + x).join('\n') + '\n\n' : '') + '| # | Passo | Resultado |\n|---|---|---|\n' + X.linhas.map((l, i) => '| ' + (i + 1) + ' | ' + l.p.replace(/\|/g, '/') + ' | ' + (l.ok ? 'ok ' : '**FALHOU** ') + l.r.replace(/\|/g, '/').replace(/\n/g, ' ') + ' |').join('\n') + '\n\n## Livro\n' + X.livro.map(e => e.n + '. ' + e.quem + ' (' + e.pc + ') ' + e.chave + ' = ' + e.valor + (e.antes !== null ? ' (via ' + e.antes + ')' : '')).join('\n') + '\n\n## Gravações na nuvem\n' + X.diario.map(d => d.pc + ':' + d.k).join(' · ') + (X.recusas.length ? '\n\n## Recusas das regras\n' + X.recusas.slice(0, 20).join('\n') : '') + '\n'; }

/* ---------------- sorteio: roteiros ao acaso ---------------- */
function sorteador(s) { let x = (s * 2654435761) >>> 0 || 1; return n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; }; }
function inventar(semente, i, velha, publica) {
  const r = sorteador(semente * 1000 + i + 1), um = L => L[r(L.length)], PCS = ['trabalho', 'casa', 'tablet'], gente = ['CHEFE', 'MARTA', 'JONAS'], quem = { trabalho: 'CHEFE', casa: um(gente), tablet: um(gente) }, lig = { trabalho: 1, casa: 1, tablet: 1 }, dentro = { trabalho: 1, casa: 1, tablet: 1 }, P = [];
  const base = [{ pc: 'trabalho', faz: 'criarLogin', quem: 'CHEFE' }, { pc: 'trabalho', faz: 'criarPessoa', nome: 'MARTA', cargo: 'encarregado' }, { pc: 'trabalho', faz: 'criarPessoa', nome: 'JONAS', cargo: 'conferente' }, { pc: 'trabalho', faz: 'pedido', dia: 14 }, { pc: 'trabalho', faz: 'lancar', dia: 1 }, { pc: 'trabalho', faz: 'ligarNuvem' }, { pc: 'casa', faz: 'entrarPelaNuvem', quem: quem.casa }, { pc: 'tablet', faz: 'entrarPelaNuvem', quem: quem.tablet }, { faz: 'assentar' }];
  const lanca = pc => { const t = um(quem[pc] === 'JONAS' ? ['peso', 'peso', 'cont', 'cont', 'div', 'fech', 'cam'] : quem[pc] === 'MARTA' ? ['exp', 'exp', 'exp', 'peso', 'colab', 'cont', 'div', 'tara', 'fech', 'cam', 'desce'] : ['exp', 'exp', 'exp', 'peso', 'colab', 'cont', 'div', 'tara', 'pts', 'ptn', 'fech', 'cam', 'desce', 'rendh', 'inv']); return { pc, faz: 'lancar', tipo: t, dia: 1 + r(6), loja: 1 + r(3), campo: t === 'exp' ? um(['sep', 'kg', 'cTot']) : t === 'peso' ? um(['H', 'I']) : undefined, id: t === 'div' ? 'dt' + r(6) : t === 'fech' || t === 'inv' || t === 'desce' ? t[0] + 'q' + r(5) : t === 'rendh' ? 1000 + r(5) : t === 'cam' ? pc.slice(0, 2).toUpperCase() + '-' + r(3) : undefined, forn: t === 'tara' ? um(['FRIGO A', 'FRIGO B']) : undefined }; }, limpo = o => { Object.keys(o).forEach(k => o[k] === undefined && delete o[k]); return o; };
  for (let k = 0; k < 14 + r(8); k++) { const pc = um(PCS), a = r(100);
    if (!dentro[pc]) { P.push({ pc, faz: 'abrir', quem: quem[pc] }); dentro[pc] = 1; continue; }
    if (r(16) === 0 && quem[pc] !== 'JONAS') { P.push(r(2) ? { pc, faz: 'pedido', dia: 14 + r(2) } : { pc, faz: 'novoDia' }); continue; }
    if (a < 46) P.push(limpo(lanca(pc))); else if (a < 54) P.push({ juntos: [limpo(lanca('trabalho')), limpo(lanca('casa'))].filter(x => dentro[x.pc]) }); else if (a < 66) { lig[pc] = !lig[pc]; P.push({ pc, faz: 'internet', ligada: !!lig[pc] }); }
    else if (a < 74) { P.push({ pc, faz: 'fechar' }); dentro[pc] = 0; } else if (a < 80) P.push({ pc, faz: 'recarregar' }); else if (a < 85) P.push({ faz: 'assentar' }); else if (a < 89) P.push(um([{ pc, faz: 'rede', atraso: 300 }, { pc, faz: 'rede', perdeResposta: true }, { pc, faz: 'rede', falhaDepois: r(4) }, { pc, faz: 'rede', status: 503 }])); else if (a < 93) P.push({ pc, faz: 'rede', normal: true }); else if (a < 96) P.push({ pc, faz: 'relogio', minutos: um([-30, 20, 0]) }); else if (a < 98) P.push({ faz: 'passar', minutos: 20 + r(90) }); else P.push(limpo({ pc, faz: 'apagar', tipo: 'exp', dia: 1 + r(6), loja: 1 + r(3), campo: 'sep' })); }
  const velho = !!velha && !publica && !!r(2); if (publica) P.splice(3 + r(P.length - 3), 0, { faz: 'publicar', prazo: 1000 + r(5000) });   // sai versão nova com a equipe trabalhando
  const fim = PCS.flatMap(pc => [{ pc, faz: 'rede', normal: true }, { pc, faz: 'internet', ligada: true }]).concat(PCS.filter(pc => !dentro[pc]).map(pc => ({ pc, faz: 'abrir', quem: quem[pc] })), publica ? PCS.map(pc => ({ pc, faz: 'emDia' })) : [], velho ? [{ faz: 'esperar', ms: 6000 }, { pc: 'casa', faz: 'atualizarApp' }] : [], [{ faz: 'assentar', ms: 40000 }, { faz: 'nadaSumiu' }, { faz: 'iguais' }]);   // o PC velho é atualizado no fim: tem que juntar tudo sem perder nada
  return { nome: 'sorteio ' + semente + '/' + i, nuvem: { regras: i % 3 === 2 ? 'antigas' : 'novas' }, pcs: { trabalho: {}, casa: velho ? { versao: 'velha' } : {}, tablet: {} }, base, meio: P, fim };
}
const montar = T => Object.assign({}, T, { passos: T.base.concat(T.meio, T.fim) });
/** Tira passos enquanto a mesma falha continuar aparecendo: sobra o caminho curto que mostra o defeito. */
async function encurtar(T, X, op, ate) { const tipo = x => x.resultado === 'ERRO' ? 'ERRO' : (x.brutos[0] || {}).t || x.falhas[0].replace(/^\d+\. /, '').slice(0, 24), alvo = tipo(X); let M = T.meio.slice(), melhor = X;
  for (let tam = Math.ceil(M.length / 2); tam >= 1 && Date.now() < ate; tam = tam === 1 ? 0 : Math.ceil(tam / 2)) for (let i = 0; i < M.length && Date.now() < ate;) { const m = M.slice(0, i).concat(M.slice(i + tam)), x = await rodar(montar(Object.assign({}, T, { meio: m })), op); if (x.resultado !== 'PASSOU' && x.resultado === X.resultado && tipo(x) === alvo) { M = m; melhor = x; } else i += tam; }
  return { T: Object.assign({}, T, { meio: M }), X: melhor }; }

module.exports = { passo, rodar, rastro, inventar, montar, encurtar, versao, frase, Equipe, FAZ };
