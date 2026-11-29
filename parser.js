/* Leitura dos PDFs do Bluesoft — a mesma da planilha de Triagem (conferência de totais e registros). */
function extrairRegistros(paginas) {
  var recs = [], regsEsperados = null, rodape = [], rodapeJunto = [];
  var num = function (s) { var t = String(s).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'); var n = Number(t); return isNaN(n) ? null : n; };
  paginas.forEach(function (pg, pi) {
    pg = pg.filter(function (i) { return String(i.s).trim() !== ''; });
    pg.forEach(function (i) { var m = /Total de registros:\s*(\d+)/.exec(i.s); if (m) regsEsperados = Number(m[1]); });
    var cod = pg.filter(function (i) { return /^Cod\.?(\s*Interno)?$/i.test(i.s.trim()); })[0];
    var gtin = pg.filter(function (i) { return /^GTIN$/i.test(i.s.trim()); })[0];
    if (!cod || !gtin) return;
    var rot = Math.abs(gtin.y - cod.y) > Math.abs(gtin.x - cod.x);      // colunas correm no eixo y?
    var C = function (i) { return rot ? i.y : i.x; }, R = function (i) { return rot ? i.x : i.y; };
    var sc = Math.sign(C(gtin) - C(cod)) || 1;
    var col = function (i) { return sc * C(i); };
    var cand = pg.filter(function (i) { return Math.abs(col(i) - col(cod)) <= 3 && /^\d{3,8}$/.test(i.s.trim()) && Math.abs(R(i) - R(cod)) > 5; })[0];
    var sr = cand ? (Math.sign(R(cand) - R(cod)) || 1) : (rot ? 1 : -1);
    var row = function (i) { return sr * R(i); };
    var h0 = row(cod);
    var dc = pg.filter(function (i) { return Math.abs(col(i) - col(cod)) <= 3 && /^\d{3,8}$/.test(i.s.trim()) && row(i) > h0 + 3; }).map(row).sort(function (a, b) { return a - b; })[0];
    var hEnd = dc === undefined ? h0 + 18 : Math.min(h0 + 18, dc - 4);      // cabeçalho de 1 ou 2 linhas
    var emCab = function (i) { var r = row(i); return r >= h0 - 3 && r <= hEnd; };
    var combinado = false;
    var A = [], add = function (nome, i) { A.push({ nome: nome, c: col(i) }); };
    pg.filter(emCab).forEach(function (i) {
      var t = i.s.trim();
      if (/multilo/i.test(t)) add('multi', i);
      else if (/^transfer/i.test(t) || /^n\S*\s*pr[eé]\S*transfer/i.test(t)) add('pre', i);
      else if (/criada/i.test(t)) add('criada', i);
      else if (/^orige/i.test(t) || /^loja\s*orige/i.test(t)) add('orig', i);
      else if (/^destin/i.test(t) || /^loja\s*destin/i.test(t)) add('dest', i);
      else if (/^emiss/i.test(t)) add('emiss', i);
      else if (/^status$/i.test(t)) add('status', i);
      else if (/^cod\.?(\s*interno)?$/i.test(t)) add('cod', i);
      else if (/^gtin$/i.test(t)) add('gtin', i);
      else if (/^produto$/i.test(t)) add('prod', i);
      else if (/^original$/i.test(t)) add('qorig', i);
      else if (/pedida/i.test(t)) { add('qped', i); if (/final/i.test(t)) combinado = true; }
      else if (/^qtde final$/i.test(t)) add('qfinal', i);
      else if (/^faturada$/i.test(t)) add('qfat', i);
      else if (/^data$/i.test(t)) add('datafat', i);
      else if (/^nota fiscal$/i.test(t)) add('nf', i);
      else if (/^ocorr/i.test(t)) add('ocor', i);
    });
    ['pre', 'orig', 'dest', 'cod', 'prod', 'qped'].forEach(function (n) {
      if (!A.some(function (a) { return a.nome === n; })) throw new Error('Layout não reconhecido: coluna "' + n + '" não encontrada no cabeçalho (página ' + (pi + 1) + ').');
    });
    A.sort(function (a, b) { return a.c - b.c; });
    if (combinado && !A.some(function (a) { return a.nome === 'qfinal'; })) {   // "Qtde Pedida Qtde Final" num único texto
      var ip = A.map(function (a) { return a.nome; }).indexOf('qped'), prox = A[ip + 1];
      A.splice(ip + 1, 0, { nome: 'qfinal', c: prox ? (A[ip].c + prox.c) / 2 : A[ip].c + 40 });
    }
    var colDe = function (i) { var c = col(i) + 3, r = null; A.forEach(function (a) { if (a.c <= c) r = a.nome; }); return r || 'pre'; };
    var dados = pg.filter(function (i) { return row(i) > hEnd + 1; });
    var mains = dados.filter(function (i) { return colDe(i) === 'pre' && /^\d{5,9}$/.test(i.s.trim()); })
      .map(function (i) { return { r: row(i), cel: {} }; });
    dados.forEach(function (i) {
      var n = colDe(i), best = null, d = 1e9;
      mains.forEach(function (m) { var dd = Math.abs(m.r - row(i)); if (dd < d) { d = dd; best = m; } });
      if (best && d <= 10) { (best.cel[n] = best.cel[n] || []).push(i); }
      else if (n === 'qped' && /^[\d.,]+$/.test(i.s.trim())) rodape.push({ p: pi, r: row(i), s: i.s.trim() });
      else if ((n === 'qorig' || n === 'qped') && /^[\d.,]+\s+[\d.,]+$/.test(i.s.trim())) rodapeJunto.push(i.s.trim().split(/\s+/).pop());
    });
    var junta = function (lst, sep) { return (lst || []).slice().sort(function (a, b) { return row(a) - row(b) || col(a) - col(b); }).map(function (i) { return i.s.trim(); }).join(sep); };
    mains.sort(function (a, b) { return a.r - b.r; }).forEach(function (m) {
      var c = m.cel;
      recs.push({
        pre: junta(c.pre, ''), criada: junta(c.criada, ' '), orig: junta(c.orig, ''), dest: junta(c.dest, ''),
        emissao: junta(c.emiss, ''), cod: junta(c.cod, ''), gtin: junta(c.gtin, ''), prod: junta(c.prod, ' ').replace(/\s+/g, ' '),
        qOrig: num(junta(c.qorig, '')), qPed: num(junta(c.qped, ''))
      });
    });
  });
  rodape.sort(function (a, b) { return a.p - b.p || a.r - b.r; });
  var totalRodape = !rodape.length && rodapeJunto.length ? num(rodapeJunto[rodapeJunto.length - 1]) : rodape.length ? num(rodape.map(function (x) { return x.s; }).join('')) : null;
  var soma = recs.reduce(function (s, r) { return s + (r.qPed || 0); }, 0);
  var problemas = [];
  recs.forEach(function (r, k) {
    if (!r.cod || !r.prod || r.qPed === null || !/^\d+$/.test(r.cod)) problemas.push('linha ' + (k + 1) + ' (pré ' + r.pre + ') incompleta');
    if (!r.dest) problemas.push('linha ' + (k + 1) + ' (pré ' + r.pre + ') sem loja de destino');
  });
  return {
    recs: recs, regsEsperados: regsEsperados, totalRodape: totalRodape, soma: soma, problemas: problemas,
    ok: regsEsperados !== null && recs.length === regsEsperados && totalRodape !== null && Math.abs(soma - totalRodape) < 0.0005 && problemas.length === 0
  };
}
