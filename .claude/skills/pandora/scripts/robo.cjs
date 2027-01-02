#!/usr/bin/env node
/* Robô de teclado do Tribunal (NOX P2).
   Abre o app num Chromium de teste, sempre com dados vazios e separados, sem encostar nos dados
   do PC do trabalho, executa cenários SÓ COM TECLADO e grava o rastro de cada passo: onde o foco
   estava antes e depois da tecla, a coluna e a linha da tabela, os avisos, as janelas, os erros e as fotos.
   O Juiz usa esse rastro para conferir se o teste foi bem feito.

   Uso (rode a partir da pasta do app ou passe --raiz):
     node robo.cjs cenario <arquivo.json> [--saida DIR]   executa um cenário (ver references/cenarios.md)
     node robo.cjs mapa <#tela> [--prep amostra] [--max 80]  ordem do Tab na tela + o que só funciona com mouse
     node robo.cjs tabelas <#tela> [--prep amostra]          teste rápido das setas/Enter/Tab/Esc em cada tabela
     node robo.cjs testes                                     roda teste/testes.html (bateria automática do app)
     node robo.cjs regressao [T-001|tela] [--gravar]          roda de novo os testes salvos na memória e compara
     node robo.cjs sorteio [datas|peso|separacao|contagem] [--n 30] [--semente 7] [--so 12]  sequências ao acaso com regra fixa
     node robo.cjs equipe <roteiro.json> [--passos] [--velha publicada]   vários PCs e pessoas ao mesmo tempo (references/equipe.md); --app publicada testa a que está no ar
     node robo.cjs equipe sorteio [--n 12] [--semente 7] [--so 3] [--velha publicada]   o mesmo, ao acaso (--publica: sai versão nova no meio da noite)
     node robo.cjs vendor                                     baixa as bibliotecas do app para uso sem cdnjs
   Opções: --raiz DIR · --largura 1536 · --altura 864 · --tema escuro · --relogio 2026-12-18T22:30:00 · --json

   Segurança: o robô BLOQUEIA Firebase, Google Drive e login do Google (produção). Nada sai daqui
   para a nuvem do usuário (o modo equipe usa uma nuvem de mentira, na memória). As bibliotecas do cdnjs, quando a rede barra o cdnjs, vêm do npm (mesma versão). */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { execFile } = require('child_process'), { promisify } = require('util'), execFileP = promisify(execFile);

/* ---------------- Playwright ---------------- */
function carregarPlaywright() {
  try { return require('playwright'); } catch (e) { /* tenta a pasta global do npm */ }
  try { const g = require('child_process').execSync('npm root -g', { encoding: 'utf8' }).trim(); return require(path.join(g, 'playwright')); } catch (e) { /* sem playwright */ }
  console.error('Playwright não encontrado. Instale com:\n  npm i -g playwright && npx playwright install chromium');
  process.exit(2);
}

/* ---------------- argumentos ---------------- */
const ARGV = process.argv.slice(2), MODO = ARGV[0], ALVO = ARGV[1] && !ARGV[1].startsWith('--') ? ARGV[1] : null;
const OPT = {}; for (let i = 1; i < ARGV.length; i++) { if (ARGV[i].startsWith('--')) { const k = ARGV[i].slice(2), v = ARGV[i + 1] && !ARGV[i + 1].startsWith('--') ? ARGV[++i] : true; OPT[k] = v; } }

function acharRaiz(inicio) {
  let d = path.resolve(inicio);
  for (let i = 0; i < 10; i++) { if (fs.existsSync(path.join(d, 'index.html')) && fs.existsSync(path.join(d, 'core.js'))) return d; const p = path.dirname(d); if (p === d) break; d = p; }
  return null;
}
const RAIZ = OPT.raiz ? path.resolve(OPT.raiz) : (acharRaiz(process.cwd()) || acharRaiz(__dirname));

/* ---------------- servidor local (só nesta máquina) ---------------- */
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.cjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.pdf': 'application/pdf' };
function servidor(raiz) {
  return new Promise((ok, falha) => {
    const srv = http.createServer((req, res) => {
      let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
      if (p.endsWith('/')) p += 'index.html';
      if (p.split('/').some(seg => seg.startsWith('.'))) { res.writeHead(404); return res.end(); }   // igual ao GitHub Pages: pastas com ponto (.git, .tribunal) não são servidas
      const f = path.resolve(raiz, '.' + path.posix.normalize(p));
      if (f !== raiz && !f.startsWith(raiz + path.sep)) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (err, buf) => {
        if (err) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); return res.end('não achei ' + p); }
        res.writeHead(200, { 'content-type': TIPOS[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(buf);
      });
    });
    srv.on('error', falha);
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
}

/* ---------------- bibliotecas do cdnjs (cópia do npm quando o cdnjs está bloqueado) ---------------- */
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
// caminho no cdnjs → [pacote@versão no npm, arquivo dentro do pacote]. Se o app ganhar biblioteca nova, acrescente aqui.
const VENDOR = {
  'pdf.js/3.11.174/pdf.min.js': ['pdfjs-dist@3.11.174', 'build/pdf.min.js'],
  'pdf.js/3.11.174/pdf.worker.min.js': ['pdfjs-dist@3.11.174', 'build/pdf.worker.min.js'],
  'three.js/r128/three.min.js': ['three@0.128.0', 'build/three.min.js'],
  'jspdf/2.5.1/jspdf.umd.min.js': ['jspdf@2.5.1', 'dist/jspdf.umd.min.js'],
  'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js': ['jspdf-autotable@3.8.2', 'dist/jspdf.plugin.autotable.min.js'],
  'jszip/3.10.1/jszip.min.js': ['jszip@3.10.1', 'dist/jszip.min.js'],
  'xlsx/0.18.5/xlsx.full.min.js': ['xlsx@0.18.5', 'dist/xlsx.full.min.js']
};
const CACHE = path.join(os.homedir(), '.cache', 'nox-tribunal', 'vendor');
const MARCA_CDN = path.join(CACHE, 'cdn-bloqueado.txt');   // lembrado por 12 h: não tenta o cdnjs de novo à toa
const _pac = {};
function pacote(spec) {
  if (_pac[spec]) return _pac[spec];
  return (_pac[spec] = (async () => {
    const dir = path.join(CACHE, '_pkg', spec.replace(/[^\w.@-]/g, '_'));
    if (fs.existsSync(path.join(dir, 'package', 'package.json'))) return path.join(dir, 'package');
    fs.mkdirSync(dir, { recursive: true });
    const win = process.platform === 'win32';
    const { stdout } = await execFileP(win ? 'npm.cmd' : 'npm', ['pack', spec, '--silent', '--pack-destination', dir], { shell: win, maxBuffer: 1 << 24 });
    const tgz = stdout.trim().split(/\r?\n/).pop();
    await execFileP('tar', ['-xzf', path.join(dir, tgz), '-C', dir]);
    return path.join(dir, 'package');
  })());
}
async function arquivoVendor(url) {
  const rel = url.slice(CDN.length).split('?')[0], destino = path.join(CACHE, rel);
  if (fs.existsSync(destino)) return destino;
  const m = VENDOR[rel]; if (!m) return null;
  const pkg = await pacote(m[0]), src = path.join(pkg, m[1]); if (!fs.existsSync(src)) return null;
  fs.mkdirSync(path.dirname(destino), { recursive: true }); fs.copyFileSync(src, destino); return destino;
}
function cdnBloqueado() { try { return Date.now() - fs.statSync(MARCA_CDN).mtimeMs < 12 * 3600e3; } catch (e) { return false; } }
function marcarCdnBloqueado() { try { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(MARCA_CDN, new Date().toISOString()); } catch (e) { /* tanto faz */ } }

/* ---------------- produção bloqueada ---------------- */
// Firebase (nuvem), Google Drive e login do Google: o robô nunca fala com a nuvem do usuário.
const PRODUCAO = /(^|\.)((identitytoolkit|securetoken|firestore|firebase[a-z0-9-]*|oauth2|www|content)\.googleapis\.com|accounts\.google\.com|apis\.google\.com|firebaseio\.com|firebaseapp\.com|web\.app)$/i;

/* ---------------- navegador ---------------- */
// Segunda trava, no próprio Chromium: ele só alcança esta máquina. O bloqueio por rota morre junto com o robô (um `timeout` no meio do cenário), e o navegador que sobrava
// ainda tentava a nuvem de verdade. Com proxy na máquina, só o --host-resolver-rules não basta: quem resolve o nome é o proxy. As bibliotecas do CDN são baixadas pelo Node, não por aqui.
const SEM_REDE = ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1 , EXCLUDE localhost'];
async function abrir(opts) {
  const { chromium } = carregarPlaywright();
  if (!RAIZ) throw new Error('Não achei a pasta do app (index.html + core.js). Rode dentro do repositório ou passe --raiz.');
  const srv = await servidor(RAIZ), base = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await chromium.launch({ args: SEM_REDE });
  const ctx = await browser.newContext({
    viewport: { width: Number(opts.largura) || 1536, height: Number(opts.altura) || 864 },
    locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block', acceptDownloads: true
  });
  try { await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base.slice(0, -1) }); } catch (e) { /* sem área de transferência */ }
  const reg = { erros: [], console: [], bloqueados: [], falhasRede: [], dialogos: [], downloads: [], arquivos: [], avisosRobo: [] };
  let cdnOff = cdnBloqueado();
  await ctx.route('**/*', async route => {
    const req = route.request(); let u; try { u = new URL(req.url()); } catch (e) { return route.continue(); }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return route.continue();
    if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') return route.continue();
    if (PRODUCAO.test(u.hostname)) { reg.bloqueados.push(u.hostname + u.pathname.slice(0, 50)); return route.abort('blockedbyclient'); }
    if (req.url().startsWith(CDN)) {
      if (!cdnOff) { try { const r = await route.fetch({ timeout: 6000 }); if (r.ok()) return route.fulfill({ response: r }); cdnOff = true; marcarCdnBloqueado(); } catch (e) { cdnOff = true; marcarCdnBloqueado(); } }
      const f = await arquivoVendor(req.url()).catch(e => { reg.avisosRobo.push('npm: ' + e.message.split('\n')[0]); return null; });
      if (f) return route.fulfill({ path: f, contentType: 'text/javascript; charset=utf-8', headers: { 'access-control-allow-origin': '*' } });
      reg.falhasRede.push('biblioteca sem cópia local: ' + req.url()); return route.abort();
    }
    return route.continue();
  });
  if (opts.tema === 'escuro' || opts.tema === 'dark') await ctx.addInitScript(() => { try { localStorage.setItem('noxp2-tema', 'dark'); } catch (e) { /* sem localStorage */ } });
  // o app não traz nomes: o robô põe a equipe dos cenários e pula a tela de boas-vindas
  await ctx.addInitScript(() => { window.NOX_RESP_TESTE = 'Tobias Silva';
    window.NOX_EQUIPE_TESTE = ['TOBIAS', 'ROGERIO', 'WASHINGTON', 'KLEBER', 'ANSELMO', 'JONAS', 'CAMILO', 'GILBERTO', 'PAULO', 'RAMIRO', 'GERALDO', 'EDVALDO', 'CRISTOVAO', 'ENOS', 'LEOPOLDO', 'MARCELO LIMA']; });
  if (!opts.portao) await ctx.addInitScript(() => { window.NOX_SEM_PORTAO = true; });   // "portao": true no cenário testa a primeira tela
  // guarda todos os avisos (toast) que aparecerem, para o rastro não perder nenhum
  await ctx.addInitScript(() => {
    window.__avisos = [];
    document.addEventListener('DOMContentLoaded', () => {
      const t = document.getElementById('toast'); if (!t) return;
      new MutationObserver(() => { if (t.hidden) return; const a = { texto: t.textContent.trim().slice(0, 300), erro: t.classList.contains('bad') }, u = window.__avisos[window.__avisos.length - 1]; if (!u || u.texto !== a.texto) window.__avisos.push(a); })
        .observe(t, { attributes: true, childList: true, characterData: true, subtree: true });
    });
  });
  const page = await ctx.newPage();
  if (opts.relogio) { try { await page.clock.install({ time: new Date(opts.relogio) }); } catch (e) { reg.avisosRobo.push('relógio: ' + e.message); } }
  page.on('pageerror', e => reg.erros.push(String(e.message || e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') reg.console.push(m.text().slice(0, 300)); });
  page.on('requestfailed', r => { const h = (() => { try { return new URL(r.url()).hostname; } catch (e) { return ''; } })(); if (!PRODUCAO.test(h) && !r.url().startsWith(CDN)) reg.falhasRede.push(r.url().slice(0, 120) + ' — ' + ((r.failure() || {}).errorText || '')); });
  page.on('dialog', d => { reg.dialogos.push(d.type() + ': ' + d.message().slice(0, 200)); if (d.type() === 'beforeunload') { setTimeout(() => d.accept().catch(() => {}), 400); return; } d.dismiss().catch(() => {}); });
  let arquivosPendentes = null;
  page.on('filechooser', async fc => { reg.arquivos.push('abriu a escolha de arquivo' + (arquivosPendentes ? ' → ' + arquivosPendentes.map(f => path.basename(f)).join(', ') : ' (nenhum arquivo preparado)')); try { await fc.setFiles(arquivosPendentes || []); } catch (e) { /* janela já fechou */ } arquivosPendentes = null; });
  // o mouse de quem usa só o teclado fica parado de lado (ver pararMouse)
  await page.mouse.move((Number(opts.largura) || 1536) - 2, (Number(opts.altura) || 864) - 2).catch(() => {});
  const ses = { browser, ctx, page, srv, base, reg, saida: null, setArquivos: l => { arquivosPendentes = l; } };
  page.on('download', async d => { const n = d.suggestedFilename(); reg.downloads.push(n); if (ses.saida) { try { await d.saveAs(path.join(ses.saida, 'downloads', n)); } catch (e) { /* sem disco */ } } });
  return ses;
}
async function fechar(ses) { try { await ses.browser.close(); } catch (e) { /* já fechado */ } try { ses.srv.close(); } catch (e) { /* já fechado */ } }

async function esperarApp(ses, comLibs) {
  const { page, reg } = ses;
  await page.waitForFunction(() => !document.documentElement.classList.contains('ab') && !!window.NOX_PRONTO, null, { timeout: 45000 });
  await page.evaluate(() => window.NOX_PRONTO);
  if (comLibs !== false) await page.waitForFunction(() => window._libsOk === true, null, { timeout: 90000 }).catch(() => reg.avisosRobo.push('as bibliotecas (PDF, planilha, 3D) não terminaram de carregar'));
}

/** Prepara os dados (não é teste): vazio, amostra (o antigo "pedido de exemplo": 14 produtos, 12 lojas) ou estado salvo. */
async function preparar(ses, prep, raizCenario) {
  const { page } = ses; if (!prep || prep === 'vazio') return 'dados vazios';
  const lista = Array.isArray(prep) ? prep : [prep], feito = [];
  for (const p of lista) {
    if (p === 'amostra') {
      await page.evaluate(() => { const b = document.getElementById('exemplo'); if (!b) throw new Error('o botão do pedido de exemplo (#exemplo) não existe mais'); const h = b.hidden; b.hidden = false; b.click(); b.hidden = h; });
      await page.waitForTimeout(400); feito.push('pedido de exemplo carregado (14 produtos, 12 lojas)');
    } else if (typeof p === 'string' && p.startsWith('estado:')) {
      const f = path.resolve(raizCenario || process.cwd(), p.slice(7)), txt = fs.readFileSync(f, 'utf8');
      await page.evaluate(t => { const o = JSON.parse(t); S = o.S; Object.keys(o.M).forEach(k => { M[k] = o.M[k]; }); if (typeof _cache !== 'undefined') _cache = null; mudou(); salvarJa(); desenhar(); }, txt);
      await page.waitForTimeout(300); feito.push('estado salvo: ' + path.basename(f));
    } else if (p && typeof p === 'object' && p.js) {
      await page.evaluate(p.js); await page.waitForTimeout(250); feito.push('preparo por código: ' + (p.nome || p.js.slice(0, 60)));
    } else throw new Error('preparo desconhecido: ' + JSON.stringify(p));
  }
  return feito.join(' · ');
}

/* ---------------- onde está o foco (roda dentro da página) ---------------- */
function focoNaPagina() {
  const el = document.activeElement, limpa = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  if (!el || el === document.body || el === document.documentElement) return { tag: 'body' };
  const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  const td = el.closest('td,th'), tr = td && td.parentElement, tab = tr && tr.closest('table');
  let tabela = null;
  if (td && tab) {
    let col = 0, x = td; while ((x = x.previousElementSibling)) col += x.colSpan || 1;
    const corpo = [...tab.querySelectorAll('tbody tr')], linha = corpo.indexOf(tr) + 1 || null;
    const hr = [...tab.querySelectorAll('thead tr')].pop() || tab.querySelector('tr'); let cab = null;
    if (hr && hr !== tr) { let c = 0; for (const th of hr.children) { const w = th.colSpan || 1; if (col >= c && col < c + w) { cab = limpa(th.textContent).slice(0, 60); break; } c += w; } }
    tabela = { coluna: col + 1, cabecalho: cab, linha };
  }
  const rotulo = l => { const c = l.cloneNode(true); c.querySelectorAll('input,select,textarea,option,button').forEach(n => n.remove()); return limpa(c.textContent).slice(0, 60); };
  const rot = el.labels && el.labels[0] ? rotulo(el.labels[0]) : null;
  const ehBotao = /^(BUTTON|A|SUMMARY)$/.test(el.tagName) || el.getAttribute('role') === 'button';
  const nome = limpa(el.getAttribute('aria-label') || (ehBotao ? el.textContent : '') || el.title || el.placeholder || rot || '').slice(0, 70) || null;
  const dados = {}; Object.keys(el.dataset || {}).slice(0, 6).forEach(k => { dados[k] = String(el.dataset[k]).slice(0, 30); });
  const sec = el.closest('section[id^="v-"]');
  return {
    tag: el.tagName.toLowerCase(), tipo: el.type || null, id: el.id || null, dados, nome,
    valor: 'value' in el && el.tagName !== 'BUTTON' ? String(el.value).slice(0, 80) : null,
    tela: el.closest('#mbox') ? 'janela' : sec ? sec.id.slice(2) : (el.closest('.side') ? 'menu' : el.closest('.topbar') ? 'barra de cima' : null),
    tabela,
    naTela: r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth,
    marcaFoco: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || (cs.boxShadow && cs.boxShadow !== 'none')
  };
}
const focoAgora = page => page.evaluate(focoNaPagina).catch(() => ({ tag: '?' }));
function focoTexto(f) {
  if (!f || f.tag === 'body') return '(nenhum campo: página)';
  if (f.tag === '?') return '(página recarregando)';
  let s = f.tag + (f.tipo && f.tag === 'input' ? '[' + f.tipo + ']' : '') + (f.id ? '#' + f.id : '');
  if (f.nome) s += ' "' + f.nome + '"';
  if (f.tabela) s += ' · tabela col ' + f.tabela.coluna + (f.tabela.cabecalho ? ' "' + f.tabela.cabecalho + '"' : '') + (f.tabela.linha ? ', linha ' + f.tabela.linha : '');
  else if (f.tela) s += ' · ' + f.tela;
  if (f.valor) s += ' = "' + f.valor + '"';
  if (!f.naTela) s += ' ⚠fora da tela';
  if (!f.marcaFoco) s += ' ⚠sem marca de foco';
  return s;
}

/* ---------------- conferências ---------------- */
const semAcento = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
async function conferir(ses, c, avisosNovos) {
  const { page, reg } = ses, falhas = [], oks = [];
  const anota = (ok, txt) => (ok ? oks : falhas).push(txt);
  if (c.foco) {
    const f = await focoAgora(page), e = c.foco;
    if (e.seletor) anota(await page.evaluate(s => !!document.activeElement && document.activeElement.matches(s), e.seletor), 'foco em ' + e.seletor);
    if (e.coluna !== undefined) { const ok = !!(f.tabela && (typeof e.coluna === 'number' ? f.tabela.coluna === e.coluna : semAcento(f.tabela.cabecalho).includes(semAcento(e.coluna)))); anota(ok, 'foco na coluna ' + JSON.stringify(e.coluna) + ' (está: ' + (f.tabela ? (f.tabela.cabecalho || 'col ' + f.tabela.coluna) : 'fora de tabela') + ')'); }
    if (e.linha !== undefined) anota(!!(f.tabela && f.tabela.linha === e.linha), 'foco na linha ' + e.linha + ' (está: ' + (f.tabela ? f.tabela.linha : '-') + ')');
    if (e.nome) anota(semAcento(f.nome).includes(semAcento(e.nome)), 'foco em algo chamado "' + e.nome + '" (está: "' + (f.nome || '') + '")');
    if (e.tela) anota(f.tela === e.tela, 'foco na tela ' + e.tela + ' (está: ' + f.tela + ')');
    if (e.visivel) anota(!!f.naTela && !!f.marcaFoco, 'foco visível na tela e com marca de foco');
  }
  const pega = (sel, prop) => page.evaluate(([s, p]) => { const n = document.querySelector(s); return n ? (p === 'value' ? n.value : n.textContent.replace(/\s+/g, ' ').trim()) : null; }, [sel, prop]);
  if (c.valor) { const v = await pega(c.valor.seletor, 'value'); if (c.valor.igual !== undefined) anota(v === String(c.valor.igual), 'valor de ' + c.valor.seletor + ' = "' + c.valor.igual + '" (está: "' + v + '")'); if (c.valor.contem !== undefined) anota(v != null && semAcento(v).includes(semAcento(c.valor.contem)), 'valor de ' + c.valor.seletor + ' contém "' + c.valor.contem + '" (está: "' + v + '")'); }
  if (c.texto) {
    const v = await pega(c.texto.seletor, 'text');
    if (c.texto.contem !== undefined) anota(v != null && semAcento(v).includes(semAcento(c.texto.contem)), 'texto de ' + c.texto.seletor + ' contém "' + c.texto.contem + '"' + (v == null ? ' (elemento não existe)' : ''));
    if (c.texto.naoContem !== undefined) anota(v == null || !semAcento(v).includes(semAcento(c.texto.naoContem)), 'texto de ' + c.texto.seletor + ' NÃO contém "' + c.texto.naoContem + '"');
    if (c.texto.igual !== undefined) anota(v === String(c.texto.igual), 'texto de ' + c.texto.seletor + ' = "' + c.texto.igual + '" (está: "' + (v || '').slice(0, 80) + '")');
  }
  if (c.existe) anota(await page.$(c.existe).then(Boolean), 'existe ' + c.existe);
  if (c.naoExiste) anota(!(await page.$(c.naoExiste)), 'não existe ' + c.naoExiste);
  if (c.visivel) anota(await page.isVisible(c.visivel).catch(() => false), 'visível ' + c.visivel);
  // texto não é "certo": é o que veio no lugar (o mesmo no robô de equipe)
  if (c.js) { let r; try { r = await page.evaluate(c.js); } catch (e) { r = 'erro: ' + e.message; } anota(!!r && typeof r !== 'string', 'js: ' + c.js.slice(0, 90) + ' → ' + JSON.stringify(r).slice(0, 80)); }
  if (c.aviso) { const a = (avisosNovos || []).map(x => x.texto).join(' | '); anota(semAcento(a).includes(semAcento(c.aviso.contem)), 'aviso com "' + c.aviso.contem + '" (avisos: ' + (a || 'nenhum') + ')'); }
  if (c.janela) { const t = await page.evaluate(() => { const m = document.getElementById('modal'); return m && !m.hidden ? (document.querySelector('#mbox h3') || {}).textContent || '' : null; }); anota(t != null && semAcento(t).includes(semAcento(c.janela.contem || '')), 'janela "' + (c.janela.contem || '') + '" aberta (está: ' + (t == null ? 'nenhuma' : '"' + t + '"') + ')'); }
  if (c.semJanela) anota(await page.evaluate(() => { const m = document.getElementById('modal'); return !m || m.hidden; }), 'nenhuma janela aberta');
  if (c.semErros) anota(reg.erros.length === 0, 'sem erros na página (' + reg.erros.length + ')');
  return { ok: falhas.length === 0, det: falhas.length ? 'FALHOU: ' + falhas.join(' · ') : oks.join(' · ') };
}

/* ---------------- cenário ---------------- */
function lerJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error('cenário ilegível (' + f + '): ' + e.message); } }
const agoraId = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
const slug = s => semAcento(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'cenario';
function pastaEvid(nome) { const raizMem = path.join(RAIZ || process.cwd(), '.tribunal', 'evidencias'); return path.join(raizMem, agoraId() + '-' + slug(nome)); }

/** O mouse de quem usa só o teclado fica parado de lado: no canto de baixo à direita, fora do menu e dos avisos.
    Sem isso o Chromium deixa o mouse em (0,0), em cima do menu, e o :hover abre o menu "só ícones" como se fosse o teclado. */
async function pararMouse(ses) {
  const vp = ses.page.viewportSize() || { width: 1536, height: 864 };
  await ses.page.mouse.move(vp.width - 2, vp.height - 2, { steps: 2 }).catch(() => {});
}
async function rodarCenario(arquivo) {
  const C = lerJson(arquivo), saida = path.resolve(OPT.saida || pastaEvid(C.nome || path.basename(arquivo, '.json')));
  fs.mkdirSync(path.join(saida, 'fotos'), { recursive: true });
  const ses = await abrir({ largura: C.largura || OPT.largura, altura: C.altura || OPT.altura, tema: C.tema || OPT.tema, relogio: C.relogio || OPT.relogio, portao: C.portao });
  ses.saida = saida; const { page, reg } = ses, passos = [], t0 = Date.now();
  let preparo = '', erroRobo = null;
  try {
    await page.goto(ses.base + 'index.html', { waitUntil: 'domcontentloaded' });
    await esperarApp(ses, C.bibliotecas !== false);
    await pararMouse(ses);   // depois de abrir a página: na página nova o Chromium volta a pôr o mouse em (0,0)
    preparo = await preparar(ses, C.prep, path.dirname(path.resolve(arquivo)));
    if (C.tela) { await page.evaluate(h => { location.hash = h; }, C.tela); await page.waitForTimeout(500); }
    if (C.focoInicial === 'pagina' || C.focoInicial === undefined) await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    let nAv = await page.evaluate(() => window.__avisos.length).catch(() => 0);
    for (let i = 0; i < (C.passos || []).length; i++) {
      const p = C.passos[i], r = { n: i + 1, acao: '', antes: await focoAgora(page) };
      try {
        if (p.tecla && p.ate) {   // aperta até chegar (no máximo "max" vezes) e conta quantas foram
          const max = p.max || 80; let k = 0, chegou = null;
          while (k < max) { await page.keyboard.press(p.tecla); k++; await page.waitForTimeout(p.pausa === undefined ? 40 : p.pausa); chegou = await conferir(ses, p.ate, []); if (chegou.ok) break; }
          r.teclas = k; r.acao = 'tecla ' + p.tecla + ' até chegar: ' + k + (k === 1 ? ' vez' : ' vezes') + (chegou && chegou.ok ? '' : ' (NÃO chegou)');
          r.ok = !!(chegou && chegou.ok); r.conferencia = chegou ? (chegou.ok ? 'chegou em ' + k + ' tecla(s)' : chegou.det) : '';
        }
        else if (p.tecla) { const v = p.vezes || 1; r.acao = 'tecla ' + p.tecla + (v > 1 ? ' ×' + v : ''); r.teclas = v; for (let k = 0; k < v; k++) { await page.keyboard.press(p.tecla); await page.waitForTimeout(p.pausa === undefined ? 90 : p.pausa); } }
        else if (p.digitar !== undefined) { r.acao = 'digitar "' + p.digitar + '"'; r.teclas = String(p.digitar).length; await page.keyboard.type(String(p.digitar), { delay: p.atraso === undefined ? 25 : p.atraso }); await page.waitForTimeout(80); }
        else if (p.colar !== undefined) { r.acao = 'colar (Ctrl+V) "' + String(p.colar).slice(0, 40) + '"'; r.teclas = 1; await page.evaluate(t => navigator.clipboard.writeText(t), String(p.colar)).catch(() => {}); await page.keyboard.press('Control+V'); await page.waitForTimeout(150); }
        else if (p.esperar) { r.acao = 'esperar ' + p.esperar + ' ms'; await page.waitForTimeout(p.esperar); }
        else if (p.ir) { r.acao = 'abrir ' + p.ir + ' pelo endereço (preparo, não é teclado)'; r.preparo = true; await page.evaluate(h => { location.hash = h; }, p.ir); await page.waitForTimeout(500); }
        else if (p.focar) { r.acao = 'focar ' + p.focar + ' (ATALHO DO ROBÔ: não é tecla)'; r.atalhoRobo = true; await page.focus(p.focar); }
        else if (p.clicar) { r.acao = 'CLIQUE DE MOUSE em ' + p.clicar; r.mouse = true; await page.click(p.clicar); await page.waitForTimeout(150); }
        else if (p.arquivos) { r.acao = 'preparar arquivo(s) para a próxima escolha de arquivo: ' + p.arquivos.map(f => path.basename(f)).join(', '); r.preparo = true; ses.setArquivos(p.arquivos.map(f => path.resolve(path.dirname(path.resolve(arquivo)), f))); }
        else if (p.recarregar) { r.acao = 'recarregar a página (F5)';
          // Com o cursor num campo, quem recarrega é o app (grava e depois recarrega): aperta a tecla de verdade. Sem isso o teste vira "fechar a aba", que às vezes não dá tempo de gravar.
          const pelaTecla = await page.evaluate(() => { const a = document.activeElement; return typeof S !== 'undefined' && !!S && typeof M !== 'undefined' && !!M && !!a && a.matches('input, textarea'); }).catch(() => false);
          let foi = false; if (pelaTecla) { const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 5000 }).then(() => true, () => false); await page.keyboard.press('F5').catch(() => {}); foi = await nav; }
          if (!foi) await page.reload({ waitUntil: 'domcontentloaded' }); await esperarApp(ses, false); await pararMouse(ses); nAv = 0; }
        else if (p.offline !== undefined) { r.acao = p.offline ? 'internet CAIU' : 'internet VOLTOU'; await ses.ctx.setOffline(!!p.offline); await page.waitForTimeout(300); }
        else if (p.largura) { r.acao = 'janela com ' + p.largura + ' px de largura'; await page.setViewportSize({ width: Number(p.largura), height: Number(p.altura) || page.viewportSize().height }); await pararMouse(ses); await page.waitForTimeout(300); }
        else if (p.js) { r.acao = 'preparo por código: ' + (p.nome || p.js.slice(0, 60)); r.preparo = true; await page.evaluate(p.js); await page.waitForTimeout(200); }
        else if (p.salvarEstado) { r.acao = 'salvar o estado em ' + p.salvarEstado; const t = await page.evaluate(() => JSON.stringify({ S, M })); fs.writeFileSync(path.join(saida, p.salvarEstado.replace(/[^\w.-]/g, '_') + '.json'), t); }
        else if (p.mostrar) { r.acao = 'mostrar ' + p.mostrar.slice(0, 70); let v; try { v = await page.evaluate(p.mostrar); } catch (e) { v = 'erro: ' + e.message; } r.mostrado = (typeof v === 'string' ? v : JSON.stringify(v)).slice(0, 600); }
        else if (p.anotar) { r.acao = 'nota do testador: ' + p.anotar; }
        else if (p.conferir) { r.acao = 'conferir'; }
        else if (p.foto) { r.acao = 'foto ' + p.foto; }
        else r.acao = 'passo sem ação reconhecida: ' + JSON.stringify(p).slice(0, 80);
      } catch (e) { r.erroPasso = e.message.split('\n')[0]; }
      r.depois = await focoAgora(page);
      const av = await page.evaluate(n => window.__avisos.slice(n), nAv).catch(() => []); nAv += av.length; if (av.length) r.avisos = av;
      r.janela = await page.evaluate(() => { const m = document.getElementById('modal'); return m && !m.hidden ? ((document.querySelector('#mbox h3') || {}).textContent || 'janela aberta').trim() : null; }).catch(() => null);
      const conf = p.conferir || p.espera;
      if (conf) { const res = await conferir(ses, conf, av); r.conferencia = res.det; r.ok = res.ok; }
      if (p.foto || p.fotoDepois) { const nome = slug(p.foto || p.fotoDepois) + '.png'; await page.screenshot({ path: path.join(saida, 'fotos', String(i + 1).padStart(2, '0') + '-' + nome) }).catch(() => {}); r.foto = 'fotos/' + String(i + 1).padStart(2, '0') + '-' + nome; }
      if (r.erroPasso) r.ok = false;
      passos.push(r);
    }
    await page.screenshot({ path: path.join(saida, 'fotos', 'final.png') }).catch(() => {});
  } catch (e) { erroRobo = e.message.split('\n')[0]; await page.screenshot({ path: path.join(saida, 'fotos', 'erro.png') }).catch(() => {}); }
  await page.waitForTimeout(250); await fechar(ses);
  const resumo = resumir(C, arquivo, saida, preparo, passos, reg, erroRobo, Date.now() - t0);
  fs.writeFileSync(path.join(saida, 'rastro.json'), JSON.stringify({ cenario: C, arquivo: path.resolve(arquivo), resumo, passos, registro: reg }, null, 1));
  fs.writeFileSync(path.join(saida, 'rastro.md'), rastroMd(C, resumo, passos, reg));
  return resumo;
}

function resumir(C, arquivo, saida, preparo, passos, reg, erroRobo, ms) {
  const n = k => passos.filter(k).length;
  const conf = passos.filter(p => p.ok !== undefined), falhas = conf.filter(p => !p.ok);
  const mouse = n(p => p.mouse), atalhos = n(p => p.atalhoRobo), teclas = passos.reduce((t, p) => t + (p.teclas || 0), 0);
  const errosApp = passos.reduce((t, p) => t + (p.avisos || []).filter(a => a.erro).length, 0);
  const soTeclado = C.soTeclado !== false;
  const problemas = [];
  if (erroRobo) problemas.push('o robô parou: ' + erroRobo);
  if (soTeclado && mouse) problemas.push(mouse + ' clique(s) de mouse num teste que diz ser só teclado');
  if (falhas.length) problemas.push(falhas.length + ' conferência(s) falharam');
  if (reg.erros.length) problemas.push(reg.erros.length + ' erro(s) de JavaScript na página');
  if (!conf.length) problemas.push('nenhuma conferência: o teste não prova nada');
  return {
    nome: C.nome || path.basename(arquivo), tela: C.tela || null, objetivo: C.objetivo || null, preparo, tamanho: (C.largura || OPT.largura || 1536) + '×' + (C.altura || OPT.altura || 864),
    passos: passos.length, teclas, cliquesMouse: mouse, atalhosRobo: atalhos, conferencias: conf.length, conferenciasFalhas: falhas.length,
    errosPagina: reg.erros.length, errosConsole: reg.console.length, avisosDeErroDoApp: errosApp, bloqueadosProducao: reg.bloqueados.length,
    resultado: erroRobo ? 'ERRO DO ROBÔ' : problemas.length ? 'FALHOU' : 'PASSOU', problemas, segundos: Math.round(ms / 100) / 10, pasta: saida
  };
}

function rastroMd(C, R, passos, reg) {
  const L = [];
  L.push('# Rastro: ' + R.nome, '');
  L.push('- **Resultado do robô:** ' + R.resultado + (R.problemas.length ? ' — ' + R.problemas.join('; ') : ''));
  if (R.objetivo) L.push('- **Objetivo:** ' + R.objetivo);
  L.push('- **Tela:** ' + (R.tela || '-') + ' · **janela:** ' + R.tamanho + ' · **preparo:** ' + (R.preparo || '-'));
  L.push('- **Teclas:** ' + R.teclas + ' · **cliques de mouse:** ' + R.cliquesMouse + ' · **atalhos do robô:** ' + R.atalhosRobo + ' · **conferências:** ' + R.conferencias + ' (' + R.conferenciasFalhas + ' falharam)');
  L.push('- **Erros de JavaScript:** ' + R.errosPagina + ' · **erros no console:** ' + R.errosConsole + ' · **avisos de erro do app:** ' + R.avisosDeErroDoApp + ' · **chamadas à produção bloqueadas:** ' + R.bloqueadosProducao, '');
  L.push('| # | ação | foco antes | foco depois | aviso / janela | conferência |', '|---|---|---|---|---|---|');
  const cel = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  passos.forEach(p => {
    const av = (p.avisos || []).map(a => (a.erro ? '❗' : 'ⓘ') + a.texto.slice(0, 90)).join(' · ') + (p.janela ? ' 🗔 ' + p.janela : '');
    const cf = p.erroPasso ? '❌ erro no passo: ' + p.erroPasso : p.ok === undefined ? (p.mostrado !== undefined ? '🔎 ' + p.mostrado : '') : (p.ok ? '✅ ' : '❌ ') + p.conferencia;
    L.push('| ' + p.n + ' | ' + cel(p.acao) + (p.foto ? ' 📷' : '') + ' | ' + cel(focoTexto(p.antes)) + ' | ' + cel(focoTexto(p.depois)) + ' | ' + cel(av) + ' | ' + cel(cf) + ' |');
  });
  if (reg.erros.length) L.push('', '## Erros de JavaScript', ...reg.erros.map(e => '- ' + e));
  if (reg.console.length) L.push('', '## Erros no console', ...reg.console.slice(0, 30).map(e => '- ' + e));
  if (reg.dialogos.length) L.push('', '## Caixas do navegador (alert/confirm)', ...reg.dialogos.map(e => '- ' + e));
  if (reg.downloads.length) L.push('', '## Arquivos baixados', ...reg.downloads.map(e => '- ' + e));
  if (reg.arquivos.length) L.push('', '## Escolha de arquivo', ...reg.arquivos.map(e => '- ' + e));
  if (reg.falhasRede.length) L.push('', '## Falhas de rede', ...reg.falhasRede.slice(0, 20).map(e => '- ' + e));
  if (reg.bloqueados.length) L.push('', '## Chamadas à produção bloqueadas pelo robô (de propósito)', ...[...new Set(reg.bloqueados)].slice(0, 20).map(e => '- ' + e));
  if (reg.avisosRobo.length) L.push('', '## Avisos do robô', ...reg.avisosRobo.map(e => '- ' + e));
  return L.join('\n') + '\n';
}

/* ---------------- mapa do Tab ---------------- */
function clicaveisSemTeclado() {
  const sec = document.querySelector('section[id^="v-"]:not([hidden])') || document.body, out = [], vistos = new Set();
  const focavel = el => el.tabIndex >= 0 && !el.disabled && !el.closest('[inert]');
  for (const el of sec.querySelectorAll('*')) {
    if (!(el instanceof HTMLElement) || el.offsetParent === null) continue;
    if (getComputedStyle(el).cursor !== 'pointer') continue;
    if (/^(INPUT|SELECT|TEXTAREA|BUTTON|A|SUMMARY|LABEL|OPTION)$/.test(el.tagName) && focavel(el)) continue;
    if (el.closest('button,a[href],summary,label,[tabindex]:not([tabindex="-1"])')) continue;   // já dentro de algo focável
    if (el.tagName === 'LABEL' && el.querySelector('input,select')) continue;   // rótulo de um campo focável
    let pai = el.parentElement, herdado = false; while (pai && pai !== sec) { if (vistos.has(pai)) { herdado = true; break; } pai = pai.parentElement; }
    if (herdado) continue; vistos.add(el);
    const txt = (el.getAttribute('aria-label') || el.title || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    out.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + (txt ? ' "' + txt + '"' : ''));
    if (out.length >= 60) break;
  }
  return out;
}
async function mapa(tela) {
  const ses = await abrir(OPT), { page, reg } = ses, max = Number(OPT.max) || 80, ordem = [];
  try {
    await page.goto(ses.base + 'index.html', { waitUntil: 'domcontentloaded' }); await esperarApp(ses, false);
    const prep = await preparar(ses, OPT.prep);
    if (tela) { await page.evaluate(h => { location.hash = h; }, tela); await page.waitForTimeout(500); }
    await page.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    let repetido = 0, ant = null;
    for (let i = 0; i < max; i++) {
      await page.keyboard.press('Tab'); await page.waitForTimeout(60);
      const f = await focoAgora(page), t = focoTexto(f);
      if (ant === t) repetido++; else repetido = 0; ant = t;
      ordem.push({ n: i + 1, foco: t, tela: f.tela, semMarca: !f.marcaFoco && f.tag !== 'body', foraDaTela: !f.naTela && f.tag !== 'body' });
      if (repetido >= 3) { ordem.push({ n: i + 2, foco: '⚠ o foco ficou preso no mesmo lugar' }); break; }
    }
    const mouseSo = await page.evaluate(clicaveisSemTeclado);
    const R = { tela, preparo: prep, paradas: ordem.length, primeiraNaTela: (ordem.find(o => o.tela && o.tela !== 'menu' && o.tela !== 'barra de cima') || {}).n || null, semMarca: ordem.filter(o => o.semMarca).length, foraDaTela: ordem.filter(o => o.foraDaTela).length, soComMouse: mouseSo, ordem, erros: reg.erros };
    if (OPT.json) console.log(JSON.stringify(R, null, 1));
    else {
      console.log('Mapa do Tab em ' + tela + ' (' + prep + ')');
      console.log('- O primeiro Tab dentro da tela chega na parada ' + (R.primeiraNaTela || 'nenhuma') + ' (antes disso: menu e barra de cima).');
      console.log('- Paradas sem marca de foco: ' + R.semMarca + ' · fora da área visível: ' + R.foraDaTela);
      ordem.forEach(o => console.log(String(o.n).padStart(3) + '. ' + o.foco));
      console.log('\nClicáveis que o teclado NÃO alcança (' + mouseSo.length + '):'); mouseSo.forEach(s => console.log('  - ' + s));
      if (reg.erros.length) console.log('\nErros de JavaScript: ' + reg.erros.join(' | '));
    }
  } finally { await fechar(ses); }
}

/* ---------------- teste rápido do teclado em cada tabela ---------------- */
async function tabelas(tela) {
  const ses = await abrir(OPT), { page, reg } = ses, out = [];
  try {
    await page.goto(ses.base + 'index.html', { waitUntil: 'domcontentloaded' }); await esperarApp(ses, false);
    const prep = await preparar(ses, OPT.prep);
    if (tela) { await page.evaluate(h => { location.hash = h; }, tela); await page.waitForTimeout(500); }
    // lista as tabelas visíveis com campos de preencher (pela posição: a tela se redesenha a cada gravação)
    const T = await page.evaluate(() => {
      const sec = document.querySelector('section[id^="v-"]:not([hidden])') || document.body, ok = el => el.offsetParent !== null && !el.disabled && !el.readOnly;
      return [...sec.querySelectorAll('table')].map((tab, i) => {
        const cab = ([...tab.querySelectorAll('thead tr')].pop() || { children: [] }).children, campos = [...tab.querySelectorAll('tbody input:not([type=hidden]):not([type=file]), tbody select, tbody textarea')].filter(ok);
        let tit = ''; let x = tab; for (let k = 0; k < 6 && x && !tit; k++) { let s = x.previousElementSibling; while (s && !tit) { if (/^H[1-4]$/.test(s.tagName) || s.matches('.ttl,.sub,.h')) tit = s.textContent; s = s.previousElementSibling; } x = x.parentElement; }
        return { id: 'T' + i, idx: i, titulo: tit.replace(/\s+/g, ' ').trim().slice(0, 60), colunas: [...cab].map(th => th.textContent.replace(/\s+/g, ' ').trim().slice(0, 25)), linhas: tab.querySelectorAll('tbody tr').length, campos: campos.length, visivel: tab.offsetParent !== null };
      }).filter(t => t.visivel);
    });
    const vistas = {};
    for (const t of T) {
      const r = Object.assign({}, t, { checks: {} }); delete r.idx;
      if (!t.campos) { r.nota = 'só leitura'; out.push(r); continue; }
      const assinatura = t.colunas.join('|');
      if (vistas[assinatura] && !OPT.todas) { r.nota = 'mesma estrutura da ' + vistas[assinatura] + ' (não repetido; use --todas)'; out.push(r); continue; }
      // marca o primeiro campo de uma linha que também tem campo na linha de baixo, na mesma coluna
      const marcarAlvo = () => page.evaluate(idx => {
        document.querySelectorAll('[data-robo-alvo]').forEach(n => delete n.dataset.roboAlvo);
        const sec = document.querySelector('section[id^="v-"]:not([hidden])') || document.body, tab = [...sec.querySelectorAll('table')][idx]; if (!tab) return false;
        const ok = el => el.offsetParent !== null && !el.disabled && !el.readOnly && el.matches('input:not([type=hidden]):not([type=file]):not([type=date]), select');
        const linhas = [...tab.querySelectorAll('tbody tr')];
        for (let i = 0; i < linhas.length - 1; i++) for (const el of linhas[i].querySelectorAll('input,select')) {
          if (!ok(el)) continue; const td = el.closest('td'); if (!td) continue; let c = 0, x = td; while ((x = x.previousElementSibling)) c += x.colSpan || 1;
          for (let j = i + 1; j < linhas.length; j++) { let cc = 0; for (const td2 of linhas[j].children) { const w = td2.colSpan || 1; if (c >= cc && c < cc + w && [...td2.querySelectorAll('input,select')].some(ok)) { el.dataset.roboAlvo = '1'; return true; } cc += w; } }
        }
        const um = [...tab.querySelectorAll('tbody input, tbody select')].find(ok); if (um) { um.dataset.roboAlvo = '1'; return 'linha única'; } return false;
      }, t.idx);
      const alvo = await marcarAlvo();
      if (!alvo) { r.nota = 'sem campo para testar'; out.push(r); continue; }
      vistas[assinatura] = t.id;
      const foco = () => focoAgora(page), ir = async () => { await marcarAlvo(); await page.focus('[data-robo-alvo="1"]');
        await page.evaluate(() => document.querySelectorAll('[data-robo-alvo]').forEach(n => delete n.dataset.roboAlvo));   // o app reencontra o campo pelos data-*: a marca do robô fazia o cursor se perder no redesenho
        await page.waitForTimeout(60); return foco(); };
      const mesmo = (a, b) => JSON.stringify([a.id, a.dados, a.tabela]) === JSON.stringify([b.id, b.dados, b.tabela]);
      const f0 = await ir(); r.campoInicial = focoTexto(f0); r.checks.marcaDeFoco = !!f0.marcaFoco;
      if (alvo === true) {
        await page.keyboard.press('ArrowDown'); await page.waitForTimeout(90); let f = await foco();
        r.checks.setaBaixo = !!(f.tabela && f0.tabela && f.tabela.coluna === f0.tabela.coluna && f.tabela.linha > f0.tabela.linha);
        await page.keyboard.press('ArrowUp'); await page.waitForTimeout(90); f = await foco(); r.checks.setaCima = mesmo(f, f0);
      }
      await ir(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(90); let f = await foco(); r.checks.setaDireita = !mesmo(f, f0) && !!f.tabela;
      if (r.checks.setaDireita) { await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(90); f = await foco(); r.checks.setaEsquerda = mesmo(f, f0); }
      await ir(); await page.keyboard.press('Tab'); await page.waitForTimeout(90); f = await foco(); r.checks.tabAvanca = !mesmo(f, f0) && f.tag !== 'body';
      await ir(); await page.keyboard.press('Enter'); await page.waitForTimeout(250); f = await foco();
      r.checks.enterDesce = !!(f.tabela && f0.tabela && f.tabela.coluna === f0.tabela.coluna && f.tabela.linha > f0.tabela.linha);
      // Esc desfaz o que foi digitado? (só em campo de texto)
      if (f0.tag === 'input' && f0.tipo !== 'checkbox') {
        await ir(); const v0 = await page.evaluate(() => document.activeElement.value);
        await page.keyboard.press('End'); await page.keyboard.type('9'); await page.keyboard.press('Escape'); await page.waitForTimeout(120);
        await page.waitForFunction(() => document.activeElement && document.activeElement.matches('input'), null, { timeout: 1000 }).catch(() => {});   // o cursor volta depois do redesenho
        const v1 = await page.evaluate(() => document.activeElement && document.activeElement.matches('input') ? document.activeElement.value : null);   // vale o campo que ficou com o cursor
        r.checks.escDesfaz = v1 === v0;
        if (v1 !== v0) { await marcarAlvo(); await page.evaluate(v => { const n = document.querySelector('[data-robo-alvo="1"]'); if (n) { n.value = v; delete n.dataset.roboAlvo; } }, v0); }   // devolve sem disparar gravação
        // depois de digitar e sair do campo, o foco continua num campo (não volta para a página)?
        await ir(); await page.keyboard.press('End'); await page.keyboard.press('Backspace'); await page.keyboard.type(v0 && v0.length ? v0.slice(-1) : '1'); await page.keyboard.press('Tab'); await page.waitForTimeout(400);
        f = await foco(); r.checks.focoFicaDepoisDeGravar = f.tag !== 'body';
      }
      const pontos = Object.values(r.checks).filter(Boolean).length, total = Object.keys(r.checks).length;
      r.nota = pontos + '/' + total;
      await page.evaluate(() => { document.querySelectorAll('[data-robo-alvo]').forEach(n => delete n.dataset.roboAlvo); });
      out.push(r);
    }
    const R = { tela, preparo: prep, tabelas: out, erros: reg.erros };
    if (OPT.json) console.log(JSON.stringify(R, null, 1));
    else {
      console.log('Teclado nas tabelas de ' + tela + ' (' + prep + ')');
      if (!out.length) console.log('- nenhuma tabela visível nesta tela com esse preparo');
      const s = v => v === undefined ? '·' : v ? '✓' : '✗';
      out.forEach(t => {
        console.log('\n' + t.id + ' ' + (t.titulo ? '"' + t.titulo + '" ' : '') + '— ' + t.linhas + ' linha(s), ' + t.campos + ' campo(s) de preencher · nota ' + t.nota);
        console.log('  colunas: ' + t.colunas.join(' | '));
        if (t.campoInicial) console.log('  começou em: ' + t.campoInicial);
        const c = t.checks;
        if (Object.keys(c).length) console.log('  ↓ ' + s(c.setaBaixo) + '  ↑ ' + s(c.setaCima) + '  → ' + s(c.setaDireita) + '  ← ' + s(c.setaEsquerda) + '  Tab ' + s(c.tabAvanca) + '  Enter desce ' + s(c.enterDesce) + '  Esc desfaz ' + s(c.escDesfaz) + '  foco fica depois de gravar ' + s(c.focoFicaDepoisDeGravar) + '  marca de foco ' + s(c.marcaDeFoco));
      });
      if (reg.erros.length) console.log('\nErros de JavaScript: ' + reg.erros.join(' | '));
      console.log('\n(✓ funciona · ✗ não funciona · · não se aplica)');
    }
  } finally { await fechar(ses); }
}

/* ---------------- bateria automática do app (teste/testes.html) ---------------- */
async function testes() {
  const ses = await abrir(OPT), { page, reg } = ses;
  try {
    await page.goto(ses.base + 'teste/testes.html', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => { const r = document.getElementById('res'); return r && !/^Rodando/.test(r.textContent.trim()); }, null, { timeout: 240000 });
    const R = await page.evaluate(() => ({ resumo: document.getElementById('res').textContent.trim(), casos: [...document.querySelectorAll('#lista li')].map(li => ({ ok: !li.classList.contains('f'), nome: (li.querySelector('b') || {}).textContent, det: (li.querySelector('.d') || {}).textContent })) }));
    R.falhas = R.casos.filter(c => !c.ok); R.errosPagina = reg.erros;
    if (OPT.json) console.log(JSON.stringify(R, null, 1));
    else { console.log(R.resumo); R.falhas.forEach(c => console.log('❌ ' + c.nome + (c.det ? ' — ' + c.det : ''))); if (reg.erros.length) console.log('Erros de JavaScript: ' + reg.erros.join(' | ')); }
    process.exitCode = R.falhas.length || !R.casos.length ? 1 : 0;
  } finally { await fechar(ses); }
}

async function vendor() {
  for (const rel of Object.keys(VENDOR)) { const f = await arquivoVendor(CDN + rel); console.log((f ? '✓ ' : '✗ ') + rel + (f ? '' : ' (não baixou)')); }
  console.log('Cópias em ' + CACHE);
}

/* ---------------- regressão: roda de novo os testes guardados na memória ---------------- */
/** Roteiro com vários computadores (lista `pcs`): roda no modo equipe. Os PCs "velha" usam a v0.29.45.2, a última sem junção nem trava de versão: é para ela que esses roteiros foram escritos. --velha publicada troca. */
function rodarEquipe(f) {
  const r = require('child_process').spawnSync(process.execPath, [__filename, 'equipe', f, '--velha', OPT.velha || 'v0.29.45.2'], { cwd: RAIZ, encoding: 'utf8', timeout: 420000, maxBuffer: 1 << 26 }), txt = (r.stdout || '') + (r.stderr || '');
  const m = /^(PASSOU|FALHOU)/m.exec(txt), g = /^Rastro: (.+)$/m.exec(txt); if (!m) throw new Error((/erro: .*/.exec(txt) || ['o roteiro da equipe não terminou'])[0]);
  return { resultado: m[1], problemas: txt.split('\n').filter(x => x.includes('❌')).map(x => x.trim().slice(0, 300)), pasta: g ? path.dirname(g[1].trim()) : '' };
}
async function regressao() {
  const arqMem = path.join(RAIZ, '.tribunal', 'memoria.json');
  let mem; try { mem = JSON.parse(fs.readFileSync(arqMem, 'utf8')); } catch (e) { console.log('Sem memória em .tribunal/memoria.json: nada para re-testar.'); return; }
  const lista = (mem.testes || []).filter(t => t.cenario && (!t.ultimo || ['invalido', 'aposentado'].indexOf(t.ultimo.resultado) < 0) && (!ALVO || t.id === ALVO || t.tela === ALVO));
  // --um: só os roteiros de um computador (os de vários rodam na bateria de equipe)
  if (OPT.um) { const so = lista.filter(t => { try { return !JSON.parse(fs.readFileSync(path.resolve(RAIZ, t.cenario), 'utf8')).pcs; } catch (e) { return true; } }); lista.length = 0; lista.push(...so); }
  // --parte 2/4: só a 2ª de 4 fatias, para rodar várias ao mesmo tempo (não use com --gravar em paralelo)
  if (typeof OPT.parte === 'string') { const [k, n] = OPT.parte.split('/').map(Number); const fatia = lista.filter((t, i) => i % n === k - 1); lista.length = 0; lista.push(...fatia); }
  if (!lista.length) { console.log('Nenhum teste salvo com cenário' + (ALVO ? ' para ' + ALVO : '') + '.'); return; }
  delete OPT.saida;   // cada cenário grava na sua pasta de evidências
  const linhas = []; let piorou = 0, melhorou = 0;
  for (const t of lista) {
    const f = path.resolve(RAIZ, t.cenario), antes = (t.ultimo || {}).resultado || '-';
    if (!fs.existsSync(f)) { linhas.push([t.id, antes, 'SEM ARQUIVO', t.nome, t.cenario]); continue; }
    let R; try { R = JSON.parse(fs.readFileSync(f, 'utf8')).pcs ? rodarEquipe(f) : await rodarCenario(f); } catch (e) { R = { resultado: 'ERRO DO ROBÔ', problemas: [e.message], pasta: '' }; }
    const agora = R.resultado === 'PASSOU' ? 'passou' : R.resultado === 'FALHOU' ? 'falhou' : 'erro do robô';
    const marca = antes === agora ? 'igual' : antes === 'passou' ? 'PIOROU' : agora === 'passou' ? 'melhorou' : 'mudou';
    if (marca === 'PIOROU') piorou++; if (marca === 'melhorou') melhorou++;
    linhas.push([t.id, antes, agora + ' (' + marca + ')', t.nome, path.relative(RAIZ, path.join(R.pasta || '', 'rastro.md'))]);
    if (OPT.gravar && agora !== 'erro do robô') {
      try {
        require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'memoria.cjs'), 'teste'], { cwd: RAIZ, input: JSON.stringify({ id: t.id, resultado: agora, juiz: 'robô (regressão)', obs: (R.problemas || []).join('; ') }), stdio: ['pipe', 'ignore', 'inherit'] });
      } catch (e) { console.error('não gravei ' + t.id + ' na memória: ' + e.message.split('\n')[0]); }
    }
  }
  console.log('| Teste | Antes | Agora | Nome | Rastro |\n|---|---|---|---|---|\n' + linhas.map(l => '| ' + l.join(' | ') + ' |').join('\n'));
  console.log('\n' + lista.length + ' teste(s) · ' + piorou + ' piorou · ' + melhorou + ' melhorou' + (piorou ? '\nATENÇÃO: o que passava e agora falha é regressão — achado de gravidade alta até o Juiz ver.' : ''));
  process.exitCode = piorou ? 1 : 0;
}

/* ---------------- sorteio: sequências ao acaso com regra que vale sempre (sorteio.cjs) ---------------- */
async function sorteio() {
  const ST = require('./sorteio.cjs'), nomes = ALVO ? [ALVO] : ST.NOMES; if (nomes.some(n => ST.NOMES.indexOf(n) < 0)) { console.error('Sorteio desconhecido: ' + ALVO + '. Use: ' + ST.NOMES.join(', ')); process.exitCode = 2; return; }
  const semente = Number(OPT.semente) || 7, so = OPT.so === undefined ? null : Number(OPT.so), saida = path.resolve(OPT.saida || pastaEvid('sorteio-' + (ALVO || 'todos'))); fs.mkdirSync(saida, { recursive: true });
  const api = { abrir: () => abrir(OPT), fechar, esperarApp, preparar, pararMouse };
  // cada tela de teclado vai em 2 partes ao mesmo tempo (cada uma no seu navegador); a sequência é a mesma, com qualquer número de partes
  const partes = so !== null ? 1 : Math.max(1, Number(OPT.partes) || 2), trabalhos = nomes.flatMap(nome => Array.from({ length: nome === 'datas' ? 1 : partes }, (_, parte) => ({ nome, parte })));
  const P = await Promise.all(trabalhos.map(async t => { const t0 = Date.now(); try { const r = await ST.rodar(api, t.nome, { n: Number(OPT.n) || ST.padrao[t.nome], semente, so, parte: t.parte, partes: t.nome === 'datas' ? 1 : partes, saida: path.join(saida, t.nome) }); return Object.assign(r, { segundos: Math.round((Date.now() - t0) / 1000) }); } catch (e) { return { nome: t.nome, erroRobo: String(e && e.stack || e).slice(0, 700), falhas: [], sequencias: 0, conta: {}, segundos: 0 }; } }));
  const R = nomes.map(nome => P.filter(p => p.nome === nome).reduce((a, p) => { Object.keys(p.conta).forEach(k => { a.conta[k] = (a.conta[k] || 0) + p.conta[k]; }); return { nome, conta: a.conta, sequencias: nome === 'datas' ? p.sequencias : a.sequencias + p.sequencias, falhas: a.falhas.concat(p.falhas), segundos: Math.max(a.segundos, p.segundos), erroRobo: a.erroRobo || p.erroRobo }; }, { conta: {}, sequencias: 0, falhas: [], segundos: 0 }));
  // achado ainda aberto na memória: mostra, mas não derruba. Corrigido ou verificado que volta a aparecer: derruba (regressão)
  let achados = []; try { achados = lerJson(path.resolve(__dirname, '../../../../.tribunal/memoria.json')).achados || []; } catch (e) { /* sem memória: tudo derruba */ }
  const aberto = id => { const a = achados.find(x => x.id === id); return !!a && /^(a-validar|aberto|contestado|decidido)$/.test(a.status); };
  R.forEach(r => r.falhas.forEach(f => { const k = ST.CONHECIDOS.find(c => c.re.test(f.m)); if (k) { f.id = k.id; f.conhecido = aberto(k.id); } }));
  fs.writeFileSync(path.join(saida, 'sorteio.json'), JSON.stringify({ semente, raiz: RAIZ, R }, null, 1));
  if (OPT.json) console.log(JSON.stringify(R, null, 1));
  else R.forEach(r => { const novas = r.falhas.filter(f => !f.conhecido), velhas = r.falhas.length - novas.length;
    console.log((r.erroRobo ? 'ERRO DO ROBÔ' : novas.length ? 'FALHOU' : 'PASSOU') + ' — ' + r.nome + ': ' + r.sequencias + ' sequências, ' + novas.length + ' com falha' + (velhas ? ' e ' + velhas + ' com achado já registrado' : '') + (r.conta.teclas ? ' · ' + r.conta.teclas + ' teclas · ' + Object.keys(r.conta).filter(k => k !== 'teclas').map(k => k + ' ' + r.conta[k]).join(', ') : '') + ' · semente ' + semente + ' · ' + r.segundos + ' s'); if (r.erroRobo) console.log('  ' + r.erroRobo);
    const tipos = {}; r.falhas.slice().sort((a, b) => a.log.length - b.log.length).forEach(f => { const k = f.id || f.m.replace(/[0-9"|:.,-]+/g, '').slice(0, 28); (tipos[k] = tipos[k] || []).push(f); });
    Object.values(tipos).sort((a, b) => !!a[0].conhecido - !!b[0].conhecido).forEach(L => { const f = L[0]; if (f.conhecido) { console.log('  ⚠ ' + L.length + '× já registrado (' + f.id + '): ' + f.m.slice(0, 160)); return; }
      console.log('  ❌ ' + L.length + '×' + (f.id ? ' VOLTOU (' + f.id + ' estava corrigido)' : '') + ': ' + f.m.slice(0, 420) + '\n     sequência ' + f.sequencia + ': ' + f.log.slice(-6).join(' › ').slice(0, 700)); }); });
  console.log((nomes.some(n => n !== 'datas') ? 'Repetir uma sequência de teclado com o passo a passo: --semente ' + semente + ' --so <número>. ' : '') + 'Detalhe: ' + path.join(saida, 'sorteio.json')); process.exitCode = R.some(r => r.erroRobo) ? 2 : R.some(r => r.falhas.some(f => !f.conhecido)) ? 1 : 0;
}

/* ---------------- equipe: vários PCs e pessoas ao mesmo tempo, com nuvem e Drive de mentira (equipe.cjs) ---------------- */
async function equipe() {
  const EQ = require('./equipe.cjs'), { chromium } = carregarPlaywright(), repo = path.resolve(__dirname, '../../../..'), base = { raiz: OPT.app ? EQ.versao(repo, OPT.app) : RAIZ, repo, chromium, velha: OPT.velha };   // --app publicada: testa a versão que está no ar
  const guardar = (R, X, dir) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'rastro.md'), EQ.rastro(R, X)); fs.writeFileSync(path.join(dir, 'roteiro.json'), JSON.stringify(R, null, 1)); return path.join(dir, 'rastro.md'); };
  if (ALVO && ALVO !== 'sorteio') {
    const R = lerJson(ALVO), dir = path.resolve(OPT.saida || pastaEvid('equipe-' + R.nome)); fs.mkdirSync(dir, { recursive: true }); const X = await EQ.rodar(R, Object.assign({ saida: dir }, base)), f = guardar(R, X, dir);
    console.log(X.resultado + ' — ' + R.nome + ' · ' + X.lancamentos + ' lançamentos' + (X.erroRobo ? '\n  erro: ' + X.erroRobo : '')); X.falhas.forEach(x => console.log('  ❌ ' + x)); X.problemas.slice(0, 12).forEach(x => console.log('     ' + x)); if (X.problemas.length > 12) console.log('     … e mais ' + (X.problemas.length - 12));
    if (OPT.passos) X.linhas.forEach((l, i) => console.log('  ' + (i + 1) + '. ' + (l.ok ? 'ok' : 'FALHOU') + ' ' + l.p + (l.r ? ' → ' + l.r : '') + ' (' + l.ms + ' ms)')); console.log('Rastro: ' + f); process.exitCode = X.resultado === 'PASSOU' ? 0 : X.resultado === 'FALHOU' ? 1 : 2; return;
  }
  const semente = Number(OPT.semente) || 7, n = Number(OPT.n) || 12, fila = OPT.so !== undefined ? [Number(OPT.so)] : Array.from({ length: n }, (_, i) => i), dir = path.resolve(OPT.saida || pastaEvid('equipe-sorteio')), F = []; let feitos = 0, lanc = 0;
  await Promise.all(Array.from({ length: Math.min(Number(OPT.partes) || 3, fila.length) }, async () => { while (fila.length) { const i = fila.shift(), T = EQ.inventar(semente, i, OPT.velha, OPT.publica); let R = EQ.montar(T), X = await EQ.rodar(R, base); feitos++; lanc += X.lancamentos; if (X.resultado === 'PASSOU') continue;
    if (!OPT.inteiro) { const c = await EQ.encurtar(T, X, base, Date.now() + (Number(OPT.encurtar) || 90) * 1000); R = EQ.montar(c.T); X = c.X; } F.push({ i, R, X, f: guardar(R, X, path.join(dir, 's' + semente + '-' + i)) }); } }));
  console.log((F.length ? 'FALHOU' : 'PASSOU') + ' — equipe (sorteio): ' + feitos + ' roteiros, ' + lanc + ' lançamentos, ' + F.length + ' com falha'); const tipos = {}; F.forEach(x => { const k = (x.X.brutos[0] || {}).t || x.X.resultado + ' ' + (x.X.erroRobo || x.X.falhas[0] || '').slice(0, 60); (tipos[k] = tipos[k] || []).push(x); });
  Object.keys(tipos).forEach(k => { const x = tipos[k].sort((a, b) => a.R.passos.length - b.R.passos.length)[0]; console.log('  ❌ ' + tipos[k].length + '× ' + k + ' (nº ' + tipos[k].map(y => y.i).join(', ') + ')\n     ' + (x.X.problemas[0] || x.X.falhas[0] || x.X.erroRobo) + '\n     caminho curto: ' + x.R.meio.map(p => (p.juntos ? '[juntos]' : (p.pc || '') + ' ' + p.faz + (p.tipo ? ' ' + p.tipo : '') + (p.ligada !== undefined ? '=' + p.ligada : ''))).join(' › ') + '\n     ' + x.f); });
  console.log('Repetir um: equipe sorteio --semente ' + semente + ' --so <número> --inteiro'); process.exitCode = F.length ? 1 : 0;
}

/* ---------------- principal ---------------- */
(async () => {
  try {
    if (MODO === 'cenario' && ALVO) {
      const R = await rodarCenario(ALVO);
      if (OPT.json) console.log(JSON.stringify(R, null, 1));
      else { console.log(R.resultado + ' — ' + R.nome + (R.problemas.length ? ' (' + R.problemas.join('; ') + ')' : '')); console.log('Teclas: ' + R.teclas + ' · mouse: ' + R.cliquesMouse + ' · conferências: ' + R.conferencias + ' (' + R.conferenciasFalhas + ' falharam) · erros JS: ' + R.errosPagina + ' · ' + R.segundos + ' s'); console.log('Rastro: ' + path.join(R.pasta, 'rastro.md')); }
      process.exitCode = R.resultado === 'PASSOU' ? 0 : R.resultado === 'FALHOU' ? 1 : 2;
    } else if (MODO === 'mapa') await mapa(ALVO);
    else if (MODO === 'tabelas') await tabelas(ALVO);
    else if (MODO === 'testes') await testes();
    else if (MODO === 'regressao') await regressao();
    else if (MODO === 'sorteio') await sorteio();
    else if (MODO === 'equipe') await equipe();
    else if (MODO === 'vendor') await vendor();
    else { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 21).join('\n').replace(/^ {0,3}/gm, '')); process.exitCode = 2; }
  } catch (e) { console.error('Robô: ' + (e && e.stack || e)); process.exitCode = 2; }
})();
