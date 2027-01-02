// Grava no sw.js a marca (sha-256) de cada arquivo do app. Rode depois de mudar qualquer arquivo: node teste/carimbo.cjs
// Sem isso o teste "cada arquivo bate com a marca" acusa, e os PCs demorariam 30 minutos para aceitar a versão.
const fs = require('fs'), path = require('path'), cr = require('crypto');
function carimbar(dir) {
  const a = path.join(dir, 'sw.js'), t = fs.readFileSync(a, 'utf8'), L = t.match(/const ARQUIVOS = \[([^\]]*)\]/)[1].match(/'[^']+'/g).map(x => x.slice(1, -1)).filter(u => u !== './' && u !== 'index.html');
  const m = '/*marcas*/{\n' + L.map(u => "  '" + u + "': '" + cr.createHash('sha256').update(fs.readFileSync(path.join(dir, u))).digest('hex') + "'").join(',\n') + '\n}/*fim*/', n = t.replace(/\/\*marcas\*\/[\s\S]*?\/\*fim\*\//, () => m);
  if (n.indexOf('/*marcas*/') < 0) throw new Error('o sw.js não tem o lugar das marcas'); if (n !== t) fs.writeFileSync(a, n); return n !== t;
}
module.exports = carimbar;
if (require.main === module) { const d = path.resolve(process.argv[2] || path.join(__dirname, '..')); console.log(carimbar(d) ? 'Marcas gravadas no sw.js.' : 'As marcas já estavam certas.'); }
