/* NOX P2 — service worker: o app abre e funciona sem internet.
   - Arquivos do app (lista abaixo): usa sempre a cópia guardada, que entra inteira
     de uma vez, uma por versão. Assim nunca roda arquivo de uma versão com arquivo
     de outra, nem com internet ruim nem logo depois de publicar (F-606).
     Mudou qualquer arquivo? Só chega aos PCs se o número da versão mudar aqui e no
     rodapé do index.html. Quem avisa e troca é a trava de versão (versao.js).
   - Outros arquivos do mesmo endereço: busca na rede; sem internet, a cópia guardada.
   - Bibliotecas (pasta lib/, com a versão no nome, nunca mudam): usa a cópia guardada.
   - Fonte Inter (Google Fonts): usa a cópia guardada e atualiza por trás.
   Os dados do turno e dos cadastros NÃO passam por aqui: ficam no IndexedDB do navegador. */
'use strict';
const VERSAO = 'noxp2-0.29.46';
const APP = VERSAO + '-app', LIBS = 'noxp2-libs', FONTES = 'noxp2-fontes';
const TEMPO_REDE = 3500; // ms antes de desistir da rede e usar a cópia

const ARQUIVOS = [
  './', 'index.html', 'app.css', 'manifest.webmanifest',
  'seeds.js', 'parser.js', 'core.js', 'ui.js', 'doca.js', 'seguranca.js', 'acesso.js', 'treino.js', 'turnos.js', 'triagem.js', 'atacado.js', 'operacao.js',
  'memoria.js', 'cadastros.js', 'folhas.js', 'amarracao.js', 'pallet3d.js', 'cpedidos.js', 'expedicao.js',
  'divergencias.js', 'inventario.js', 'contagem.js', 'rendimento.js', 'relatorios.js', 'pontos.js', 'registros.js', 'colab.js', 'tv.js', 'backup.js', 'juntar.js', 'dois.js', 'nuvem.js', 'versao.js', 'busca.js', 'inicio.js', 'drive.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png'
];
// Bibliotecas guardadas no próprio app (pasta lib/), com a versão no nome: nunca mudam, então a cópia guardada sempre vale.
const BIBLIOTECAS = [
  'lib/pdf-3.11.174.min.js',
  'lib/pdf.worker-3.11.174.min.js',
  'lib/three-r128.min.js',
  'lib/jspdf-2.5.1.umd.min.js',
  'lib/jspdf-autotable-3.8.2.min.js',
  'lib/jszip-3.10.1.min.js',
  'lib/xlsx-0.18.5.full.min.js',
  'lib/barlow-condensed-700-doca.woff2'
];
const DO_APP = new Map(ARQUIVOS.map(u => [new URL(u, self.location).pathname, u === './' ? 'index.html' : u]));
const PASTA_LIB = new URL('lib/', self.location).href;
const FONTE_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';

self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    // o número da versão no endereço faz o site mandar o arquivo de agora, e não o que ficou guardado no caminho. Só guarda quando chegou tudo
    const veio = await Promise.all(ARQUIVOS.map(async u => { const r = await fetch(new Request(u + '?v=' + VERSAO, { cache: 'reload' })); if (!r.ok) throw new Error(u + ': ' + r.status);
      if (u === 'index.html' && ((await r.clone().text()).match(/class="foot">\s*v([\d.]+)/) || [])[1] !== VERSAO.slice(6)) throw new Error('o index.html do site é de outra versão'); return r; }));
    const app = await caches.open(APP);
    await Promise.all(veio.map((r, i) => app.put(ARQUIVOS[i], r)));
    const libs = await caches.open(LIBS);
    await Promise.all(BIBLIOTECAS.map(async u => { if (!(await libs.match(u))) await libs.add(new Request(u, { cache: 'reload' })); }));
    try { await comLimite(guardarFonte(FONTE_CSS), 5000); } catch (e) { /* fonte bloqueada ou lenta: o app usa a do sistema, e a versão nova não espera por ela */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n.startsWith('noxp2-') && n.endsWith('-app') && n !== APP).map(n => caches.delete(n)));
    const libs = await caches.open(LIBS), boas = new Set(BIBLIOTECAS.map(u => new URL(u, self.location).href));   // sai o que veio do cdnjs em versões antigas
    await Promise.all((await libs.keys()).filter(r => !boas.has(r.url)).map(r => libs.delete(r)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.url.startsWith(PASTA_LIB)) { ev.respondWith(guardadoPrimeiro(req, LIBS)); return; }
  if (url.search === '?ver') return;   // "qual é a versão no ar?" (versao.js): só vale a resposta do site, nunca a cópia guardada
  if (url.origin === self.location.origin) { ev.respondWith(DO_APP.has(url.pathname) ? doApp(DO_APP.get(url.pathname)) : redePrimeiro(req)); return; }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { ev.respondWith(guardadoEAtualiza(req, FONTES)); return; }
});

async function doApp(nome) {
  const guardado = await caches.match(nome, { cacheName: APP });
  return guardado || fetch(nome, { cache: 'no-cache' });   // o navegador apagou a cópia: vale a do site
}

async function redePrimeiro(req) {
  const cache = await caches.open(APP);
  const chave = req;
  try {
    // no-cache: sempre confere com o GitHub (sem isso o navegador usa a cópia de até 10 min e mistura arquivo novo com antigo)
    const resp = await comLimite(fetch(req, { cache: 'no-cache' }), TEMPO_REDE);
    if (resp && resp.ok) cache.put(chave, resp.clone());
    return resp;
  } catch (e) {
    const guardado = await cache.match(chave, { ignoreSearch: true });
    if (guardado) return guardado;
    return new Response('Sem internet e sem cópia guardada deste arquivo.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

async function guardadoPrimeiro(req, nome) {
  const cache = await caches.open(nome);
  const guardado = await cache.match(req.url);
  if (guardado) return guardado;
  const resp = await fetch(req);
  if (resp && resp.ok) cache.put(req.url, resp.clone());
  return resp;
}

async function guardadoEAtualiza(req, nome) {
  const cache = await caches.open(nome);
  const guardado = await cache.match(req.url);
  const rede = fetch(req).then(resp => { if (resp && (resp.ok || resp.type === 'opaque')) cache.put(req.url, resp.clone()); return resp; }).catch(() => null);
  if (guardado) return guardado; // a rede continua e atualiza a cópia para a próxima vez
  const resp = await rede;
  return resp || new Response('', { status: 503 });
}

// Guarda o CSS da fonte e os arquivos .woff2 que ele aponta.
async function guardarFonte(cssUrl) {
  const cache = await caches.open(FONTES);
  const resp = await fetch(cssUrl);
  if (!resp.ok) return;
  await cache.put(cssUrl, resp.clone());
  const css = await resp.text();
  const urls = Array.from(css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)).map(m => m[1]);
  await Promise.all(urls.map(async u => { if (!(await cache.match(u))) { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await cache.put(u, r); } }));
}

function comLimite(promessa, ms) {
  return new Promise((ok, falha) => {
    const t = setTimeout(() => falha(new Error('tempo')), ms);
    promessa.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); falha(e); });
  });
}
