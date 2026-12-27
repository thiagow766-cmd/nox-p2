/* NOX P2 — service worker: o app abre e funciona sem internet.
   - Arquivos do app (mesmo endereço): busca na rede com limite de tempo; se a
     internet cair ou demorar, usa a cópia guardada. Com internet, sempre pega a
     versão mais nova do GitHub, sem precisar mexer neste arquivo.
   - Bibliotecas do cdnjs (endereço com versão, nunca mudam): usa a cópia guardada.
   - Fonte Inter (Google Fonts): usa a cópia guardada e atualiza por trás.
   Os dados do turno e dos cadastros NÃO passam por aqui: ficam no IndexedDB do navegador. */
'use strict';
const VERSAO = 'noxp2-0.29.45.2';
const APP = VERSAO + '-app', LIBS = 'noxp2-libs', FONTES = 'noxp2-fontes';
const TEMPO_REDE = 3500; // ms antes de desistir da rede e usar a cópia

const ARQUIVOS = [
  './', 'index.html', 'app.css', 'manifest.webmanifest',
  'seeds.js', 'parser.js', 'core.js', 'ui.js', 'seguranca.js', 'acesso.js', 'treino.js', 'turnos.js', 'triagem.js', 'atacado.js', 'operacao.js',
  'memoria.js', 'cadastros.js', 'folhas.js', 'amarracao.js', 'pallet3d.js', 'cpedidos.js', 'expedicao.js',
  'divergencias.js', 'inventario.js', 'contagem.js', 'rendimento.js', 'relatorios.js', 'pontos.js', 'registros.js', 'colab.js', 'tv.js', 'backup.js', 'nuvem.js', 'busca.js', 'inicio.js', 'drive.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png'
];
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/';
const BIBLIOTECAS = [
  'pdf.js/3.11.174/pdf.min.js', 'pdf.js/3.11.174/pdf.worker.min.js', 'three.js/r128/three.min.js',
  'jspdf/2.5.1/jspdf.umd.min.js', 'jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js',
  'jszip/3.10.1/jszip.min.js', 'xlsx/0.18.5/xlsx.full.min.js'
].map(u => CDN + u);
const FONTE_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';

self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    const app = await caches.open(APP);
    await app.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' })));
    const libs = await caches.open(LIBS);
    await Promise.all(BIBLIOTECAS.map(async u => { if (!(await libs.match(u))) await libs.add(new Request(u, { mode: 'cors' })); }));
    try { await guardarFonte(FONTE_CSS); } catch (e) { /* sem internet para a fonte: o app usa a fonte do sistema */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter(n => n.startsWith('noxp2-') && n.endsWith('-app') && n !== APP).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) { ev.respondWith(redePrimeiro(req)); return; }
  if (req.url.startsWith(CDN)) { ev.respondWith(guardadoPrimeiro(req, LIBS)); return; }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') { ev.respondWith(guardadoEAtualiza(req, FONTES)); return; }
});

async function redePrimeiro(req) {
  const cache = await caches.open(APP);
  const chave = req.mode === 'navigate' ? 'index.html' : req;
  try {
    // no-cache: sempre confere com o GitHub (sem isso o navegador usa a cópia de até 10 min e mistura arquivo novo com antigo)
    const resp = await comLimite(fetch(req, { cache: 'no-cache' }), TEMPO_REDE);
    if (resp && resp.ok) cache.put(chave, resp.clone());
    return resp;
  } catch (e) {
    const guardado = await cache.match(chave, { ignoreSearch: true });
    if (guardado) return guardado;
    if (req.mode === 'navigate') { const ini = await cache.match('index.html'); if (ini) return ini; }
    return new Response('Sem internet e sem cópia guardada deste arquivo.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

async function guardadoPrimeiro(req, nome) {
  const cache = await caches.open(nome);
  const guardado = await cache.match(req.url);
  if (guardado) return guardado;
  const resp = await fetch(req);
  if (resp && (resp.ok || resp.type === 'opaque')) cache.put(req.url, resp.clone());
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
