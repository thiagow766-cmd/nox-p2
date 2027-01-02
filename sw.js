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
const VERSAO = 'noxp2-0.29.47';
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
// Marca (sha-256) de cada arquivo desta versão, gravada por teste/carimbo.cjs. O index.html fica de fora porque antivírus costuma mexer em página; dele vale o número da versão.
const MARCAS = /*marcas*/{
  'app.css': '4d7c2413f0b4eb009a78347a042b39cc5ce1f890b572533207ad863dcd55381f',
  'manifest.webmanifest': 'b339feea3c9a2cbc6fee1e9e5b4f9eb6a1feedcac2983642b65378568471e4bc',
  'seeds.js': '5afed8ce7c9a0d267000e7b6775a880a10a6724f36ca8652ff3622d0448e158c',
  'parser.js': '724fc7cc27fc7e87bae52fed51342aa01a1e083932a66d422518c533e7feef0a',
  'core.js': '661f724706a0bd6a75036f0fa3da7e36dd4600fa6a96b1daa99862b029da97b4',
  'ui.js': '52123e85f71a148552e3756a15017ce442d7ee63a34a1b30e1fb109b039c1fba',
  'doca.js': '129efd46f838c1c394759d36065a1191f299c394499a94b1ff8f6d9daadffbb9',
  'seguranca.js': '0940d3670f8173226126f4c779473c3d49e1ce1dcf43f790a9f08df8f8f5d3d3',
  'acesso.js': 'caca47fa6cd91afde0c514b8e914500877c2a779ee9d1d92e419cbfd98608760',
  'treino.js': 'fcd8055a01ac68ab4e0af1c7bcab5ceb0c9820ed4dd39ee2a37f3d454e3c115e',
  'turnos.js': '9468cea9ffc5c73d20160748040fc3f71c3d48cc6b72abcbcc411f79926fb17e',
  'triagem.js': '909ac685be809ad0cb748f1c2487efe87263d5ba89cb259fdc87923b13cf9929',
  'atacado.js': 'cc6018160cb55b6a011363e59e465236d33ee39fd27e829c7f97bb071c1fb90c',
  'operacao.js': 'dff91dec62edcfb3f6d8d35b5e7572e1d10586205d80d5bdea5574fd7618e9ad',
  'memoria.js': '1bce9969e18b248f031e56376e796ed55af5947b5164d80adc5e4ac40636d27d',
  'cadastros.js': '6d48ea22b693f1d27915bdb02728d20b0f9280c69b089742f9f2beb772921c9e',
  'folhas.js': 'e0e7e15fdcb03506234b52e25d1aa83bc0b0fd41b56600e254e25c7123612280',
  'amarracao.js': 'ef8e10e97f1bca1e4e96aae6208ed913b02e300e297ae99c33cf407bea193f09',
  'pallet3d.js': '25c2063a64e421d71c53e6699685a8047d77f4f6bdbba35de930e505c961cfbc',
  'cpedidos.js': 'aa699cb86072d73dd8b009fcfb2e3a5a534bc277b2d6794d8cff0f33a8404c42',
  'expedicao.js': '69a0d1754e03b84704fe7fada4984a9b0f826ce8e8fe30f8566ad558c909397c',
  'divergencias.js': '02f8da37ddbfbd90c4aa4fcf841e3364de70fb866048ffae7a76a79f6007f508',
  'inventario.js': 'a521008efbc7f6fd6ba7a1c884f1dfaa2fe3281c43226fff146cf2bac7c53824',
  'contagem.js': 'd5d18a90d5fa704fe31759b49c3b2f858247c059f9b63fd89e2837999f88a1ae',
  'rendimento.js': '0acb9915405af2b75633ceb6050fbda7f41eb8d185cdb1ed369700a2ea360689',
  'relatorios.js': 'a4a376dc728318127af6878456d2c7de17e97bb022eee48d8665cec3ab8335b4',
  'pontos.js': 'fdf4722d2fb1d33e825b2a200d871d93fa71f2407ca17ac515d1f3cf4ffd6874',
  'registros.js': 'a9b86d5531d8e9502b1ce2644160b825eb68a1d1cd59ffa5e625394373001058',
  'colab.js': '21aa91f852df14255357c63cccdd926b8c2fe511f3776e47401ec5012c1dad8b',
  'tv.js': '3f5c30ead5d3cf36bf21b31cd4fb8914d82b09607b5332b4042b0dfaf95cee46',
  'backup.js': '7b4737ae27665080c0851f84d6a1e93c00b7157b6e05d3d779364d13885ab610',
  'juntar.js': '50129351372dc63f93408240999a41aa8393ed49d273fe719fa13ac9d68924d3',
  'dois.js': '23c473b91cd242c85ce8391244335696af9875da51c71adb319794d5000967ee',
  'nuvem.js': '95d51bcc602f96394f64d39dc5dd9a99003f20ddfb8e88c9ac0c291863633d8f',
  'versao.js': 'a1299787a846ec0d54208eed63177b3c6347ab1c9266d9826fd1b452a09170f2',
  'busca.js': 'fdd8491366717ebce0a168abce3f21af7aba5a288998e402a5f145682e466cab',
  'inicio.js': '089691553e8132d1f71dd05612a42ec9c032c3797fbb1c507213f86499fbd573',
  'drive.js': 'd1641d6862bf42738eb06b5810a2eb070121cf90a8df48ede6ee1dee17a56c95',
  'icons/icon-192.png': '1cbe6ae890a942faf0bf007dd43d32820e2789ef4c2d80983c24785c27765724',
  'icons/icon-512.png': '9fae9ad02382f3441fcb0fb6230a4ad1cf4e5d457480c27973e15c5df31bf95e',
  'icons/icon-maskable-512.png': 'f8876ba503b946928e7b548690e1ed8264d9b9c25501424e9649e22b37d64ca4',
  'icons/apple-touch-icon.png': '3ebf932680e5de7cf559effe5c1cba5b981582877d148ee7e438ede0e9dde85f',
  'icons/favicon-32.png': '57a74ad2ddb70da36dd567b5a436eb22251368f0ffc0c0b5f4f8d8502f5a7731'
}/*fim*/;
const ESPERA_MARCA = 1800000;   // 30 min: o site guarda arquivo velho por uns 10. Passou disso e continua diferente, aceita, para nenhum PC ficar preso na versão velha
const DO_APP = new Map(ARQUIVOS.map(u => [new URL(u, self.location).pathname, u === './' ? 'index.html' : u]));
const PASTA_LIB = new URL('lib/', self.location).href;
const FONTE_CSS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';

self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    // o número da versão no endereço faz o site mandar o arquivo de agora, e não o que ficou guardado no caminho. Só guarda quando chegou tudo
    const veio = await Promise.all(ARQUIVOS.map(async u => { const r = await fetch(new Request(u + '?v=' + VERSAO, { cache: 'reload' })); if (!r.ok) throw new Error(u + ': ' + r.status);
      if ((u === 'index.html' || u === './') && ((await r.clone().text()).match(/class="foot">\s*v([\d.]+)/) || [])[1] !== VERSAO.slice(6)) throw new Error('o index.html do site é de outra versão'); return r; }));
    const outro = (await Promise.all(veio.map(async (r, i) => MARCAS[ARQUIVOS[i]] && await marca(r.clone()) !== MARCAS[ARQUIVOS[i]] ? ARQUIVOS[i] : ''))).filter(Boolean);
    if (outro.length && !await jaEsperou()) throw new Error('o site ainda entrega arquivo de outra versão: ' + outro.join(', '));   // F-613: não entra misturada; a trava tenta de novo sozinha
    const app = await caches.open(APP);
    await Promise.all(veio.map((r, i) => app.put(ARQUIVOS[i], r)));
    const libs = await caches.open(LIBS);
    await Promise.all(BIBLIOTECAS.map(async u => { if (!(await libs.match(u))) await libs.add(new Request(u, { cache: 'reload' })); }));
    try { await comLimite(guardarFonte(FONTE_CSS), 5000); } catch (e) { /* fonte bloqueada ou lenta: o app usa a do sistema, e a versão nova não espera por ela */ }
    await caches.delete('noxp2-espera');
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

const marca = async r => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer())), b => b.toString(16).padStart(2, '0')).join('');
/** Já faz 30 minutos que esta versão não entra porque um arquivo não bate? */
async function jaEsperou() {
  const c = await caches.open('noxp2-espera'), g = await c.match('marca'), j = g ? await g.json() : null;
  if (j && j.v === VERSAO) return Math.abs(Date.now() - j.desde) > ESPERA_MARCA;   // o relógio do PC pode ter voltado (F-618)
  await c.put('marca', new Response(JSON.stringify({ v: VERSAO, desde: Date.now() }))); return false;
}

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
