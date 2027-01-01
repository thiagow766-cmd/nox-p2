#!/usr/bin/env node
/* Simula N noites com dois ou três PCs no app novo e um no app publicado, que manda o turno inteiro a cada lançamento e só enxerga o retrato da nuvem.
   Cada loja tem uma história curta (lança, e depois alguém apaga, troca, ou apaga e troca ao mesmo tempo). No fim: nada some calado, o corrigido não volta ao velho e o apagado que volta aparece em Conferir.
   Usa as funções de verdade de juntar.js e a memória "antes" de nuvem.js; só a fila da nuvem é de mentira, copiada de nuvemReceber e nuvemMandar: se elas mudarem, mude aqui.
   Uso: node .claude/skills/pandora/scripts/simvelho.cjs <pasta do app> [noites] [semente só dela, ou 0] [a partir da semente]
   As sementes vão de 1 a N: rodar duas vezes repete as mesmas noites. Para conferir um conserto, comece de uma semente que não foi usada para consertar. */
const vm = require('vm'), fs = require('fs'), R = process.argv[2] + '/', N = +process.argv[3] || 3000, SO = +process.argv[4] || 0, DE = +process.argv[5] || 1;
const ctx = vm.createContext({ console, NUV: { antes: {} }, idbLer: async () => ({}), segAbrir: async v => v, segFechar: async v => v });
for (const l of fs.readFileSync(R + 'core.js', 'utf8').split('\n')) if (/^const (br|s_|vaz|normForn|cod_) ?=/.test(l)) vm.runInContext(l, ctx);
vm.runInContext('var codTela=String,undoDesc=L=>L[0].p.join(" ")', ctx); vm.runInContext(fs.readFileSync(R + 'juntar.js', 'utf8'), ctx);
const nv = fs.readFileSync(R + 'nuvem.js', 'utf8'), corte = (a, b) => nv.slice(nv.indexOf(a), nv.indexOf(b, nv.indexOf(a)));
vm.runInContext(corte('async function nuvemAntes()', '/** Restaurou um backup'), ctx);
const { jtPartida, jtTinha, jtTurno, jtCadastros, jtDescende, jtVersao, jtIgual, jtOnde, jtValor, jtOrdem, nuvemAnota, nuvemAntes } = vm.runInContext('({jtPartida,jtTinha,jtTurno,jtCadastros,jtDescende,jtVersao,jtIgual,jtOnde,jtValor,jtOrdem,nuvemAnota,nuvemAntes})', ctx);
const cop = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v)), DIA = '2026-12-14';
(async () => {
  const tipos = {}, mostra = {}; let ruim = 0, voltas = 0, apagados = 0, avisos = 0, cegos = 0, doVelho = 0;
  for (let s = SO || DE; s <= (SO || DE + N - 1); s++) {
    let x = s * 7919 + 13, ut = 10, idn = 0; const r = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return (x >> 8) % n; }, log = [];
    const S0 = { criado: 9, turno: DIA, recs: [], peso: {} }, M0 = { exp: { dias: { [DIA]: { L: {} } } }, contagem: { [DIA]: { lojas: {}, viagens: [[{ cam: '', lojas: '' }]], fech: [] } }, cp: [], banco: {}, disputas: [], turnoDe: '9|' + DIA }, KS = ['dia', 'cad'];
    const nuv = {}; KS.forEach(k => { const v = k === 'dia' ? S0 : M0; nuv[k] = { v: cop(v), ret: cop(v), em: 1, vv: { A: 1 }, ut, sid: 's0' }; });
    const novos = (r(3) ? ['A', 'B'] : ['A', 'B', 'C']).map(id => ({ id, v: { dia: cop(S0), cad: cop(M0) }, b: { dia: { v: cop(S0), vv: { A: 1 }, cv: { A: 1 }, ut, sid: 's0' }, cad: { v: cop(M0), vv: { A: 1 }, cv: { A: 1 }, ut, sid: 's0' } }, env: {}, antes: {}, dev: { dia: 0, cad: 0 }, deve: {} }));
    const VS = (r(4) ? ['V'] : ['V', 'W']).map(id => ({ id, v: { dia: cop(S0), cad: cop(M0) }, vi: { dia: 1, cad: 1 }, env: {} })), viu = new Set();   // W: um segundo PC no app publicado
    const vvDe = f => f.vv || { velho: f.ut };
    const recebe = async (p, fim) => {
      const vai = KS.filter(k => p.b[k].ut !== nuv[k].ut && (fim || r(6))).map(k => ({ k, t: cop(nuv[k].v), vv: vvDe(nuv[k]), ut: nuv[k].ut, sid: nuv[k].sid, B: p.b[k] })); if (!vai.length) return;
      ctx.NUV.antes = p.antes; await nuvemAnota(vai.map(f => [f.k, cop(f.B.aqui || f.B.v), cop(p.v[f.k]), cop(p.v[f.k])])); const antes = await nuvemAntes(), de = f => jtPartida(f.B, f.vv, f.sid && f.ut, p.v[f.k], f.k === 'dia' ? 'S' : 'M'), xx = f => ({ b: cop(de(f).b), t: cop(f.t), antes, confia: de(f).confia, comVelho: de(f).comVelho, veioVelho: de(f).veioVelho, aberto: [DIA], hist: [] });
      const Q = vai.map(f => f.k === 'dia' ? jtTurno(Object.assign(xx(f), { m: cop(p.v.dia) })) : jtCadastros(Object.assign(xx(f), { m: cop(p.v.cad), data: [] }))), D = [], ch = d => d.p + '|' + jtValor(d.ficou) + '|' + jtValor(d.saiu);
      vai.forEach((f, i) => { p.v[f.k] = cop(Q[i].v); if (f.k === 'dia') Object.keys(f.t.peso).forEach(l => viu.add('P' + l.slice(1))); });
      vai.forEach((f, i) => Q[i].disputas.forEach(d => { let id = d.antigo > 1 ? 'v' + ch(d) : p.id + (++idn); if (d.antigo > 1 && (p.v.cad.disputas || []).concat(D).some(y => y.id === id)) return; const o = jtOnde(d.p); if (o) D.push({ id, em: String(100000 + ++idn), onde: o, ficou: jtValor(d.ficou), saiu: jtValor(d.saiu), antigo: d.antigo, lugar: d.p }); }));
      if (D.length) { p.v.cad.disputas = jtOrdem({ disputas: (p.v.cad.disputas || []).concat(D) }).disputas; p.env.cad = 1; }
      if (SO) vai.forEach((f, i) => { const g = o => o ? Object.keys(f.k === 'dia' ? o.peso : ((o.exp.dias[DIA] || {}).L || {})).map(l => l.replace('L', '') + ':' + Object.values((f.k === 'dia' ? o.peso : o.exp.dias[DIA].L)[l])[0]).filter(t => !/^1\d\d:/.test(t)).join(' ') : '-'; log.push('      ' + f.k + ' base[' + g(f.B.v) + '] da nuvem[' + g(f.t) + '] ficou[' + g(Q[i].v) + '] confia ' + jtDescende(f.B.cv || f.B.vv, f.vv)); });
      log.push(p.id + ' recebe ' + vai.map(f => f.k + (f.sid ? '' : ' do velho')).join('+') + (D.length ? ' {' + D.map(d => d.onde + ': ficou ' + d.ficou + ' saiu ' + d.saiu + ' #' + (d.antigo || 0)).join('; ') + '}' : ''));
      await nuvemAnota(vai.map(f => [f.k, f.B.v, f.t, cop(p.v[f.k]), !f.sid]));
      vai.forEach((f, i) => { p.b[f.k] = { v: f.t, aqui: cop(p.v[f.k]), vv: jtVersao(f.B.vv, f.vv), cv: f.vv, ut: f.ut, sid: f.sid, tinha: cop(jtTinha(f.B, f.vv, f.sid, p.v[f.k], f.k === 'dia' ? 'S' : 'M')) }; if (!jtIgual(Q[i].v, f.t) && (f.sid || fim || !p.dev[f.k] || r(3) === 0)) { p.env[f.k] = 1; if (!f.sid) p.dev[f.k]++; } else if (!jtIgual(Q[i].v, f.t)) p.deve[f.k] = 1;   /* nuvemDevolve: devolve de minuto em minuto */ });
    };
    const manda = async (p, fim) => { for (const k of KS) { if (!p.env[k]) continue; for (let i = 0; i < 4; i++) { if (nuv[k].ut !== p.b[k].ut) { await recebe(p, true); continue; } const B = p.b[k], v = p.v[k]; delete p.env[k]; if (jtIgual(v, B.v)) break;
      const vv = jtVersao(B.vv, null, p.id), miudo = B.sid && r(8); nuv[k] = { v: cop(v), ret: miudo ? nuv[k].ret : cop(v), em: miudo ? nuv[k].em : ++ut, vv, ut: ++ut, sid: miudo ? B.sid : 's' + ut }; ctx.NUV.antes = p.antes; await nuvemAnota([[k, B.v, cop(v), cop(v)], [k, B.aqui, cop(v), cop(v)]]); p.b[k] = { v: cop(v), aqui: cop(v), vv, cv: undefined, ut: nuv[k].ut, sid: nuv[k].sid, tinha: cop(jtTinha(B, null, '', v, k === 'dia' ? 'S' : 'M', true)) }; log.push(p.id + ' manda ' + k + (miudo ? '' : ' inteiro')); break; } } };
    const vRecebe = V => KS.forEach(k => { if (V.env[k] || nuv[k].em <= V.vi[k]) return; V.v[k] = cop(nuv[k].ret); V.vi[k] = nuv[k].em; log.push(V.id + ' recebe ' + k); });
    const vManda = V => KS.forEach(k => { if (!V.env[k]) return; nuv[k] = { v: cop(V.env[k]), ret: cop(V.env[k]), em: ++ut, vv: null, ut: ++ut, sid: '' }; V.vi[k] = nuv[k].em; delete V.env[k]; log.push(V.id + ' manda ' + k); });
    const H = {}, cel = (p, c, cria) => { const l = c.slice(1); if (c[0] === 'P') { const o = p.v.dia.peso; if (cria) return o['L' + l] = o['L' + l] || {}; return o['L' + l] || {}; } const e = p.v.cad.exp.dias, d = e[DIA] = e[DIA] || { L: {} }; if (cria) return d.L[l] = d.L[l] || {}; return d.L[l] || {}; }, cp = c => c[0] === 'P' ? 'H' : 'kg', CT = p => p.v.cad.contagem[DIA] = p.v.cad.contagem[DIA] || { lojas: {}, viagens: [[]], fech: [] }, cam = (p, c) => ((CT(p).viagens || [])[0] || []).find(x => x.cam === c), fe = (p, c) => (CT(p).fech || []).find(x => x.id === c),
      le = (p, c) => c[0] === 'F' ? (fe(p, c) || {}).reb : c[0] === 'T' ? (cam(p, c) || {}).lojas : cel(p, c)[cp(c)];   // F: linha do frigorífico; T: caminhão da viagem
    const poeL = (p, c, v) => { const o = CT(p); if (c[0] === 'F') { if (v === undefined) o.fech = o.fech.filter(x => x.id !== c); else if (fe(p, c)) fe(p, c).reb = v; else (o.fech = o.fech || []).push({ id: c, reb: v }); return; }
      const L = (o.viagens = o.viagens || [[]])[0]; if (v === undefined) Object.assign(cam(p, c), { cam: '', lojas: '' }); else if (cam(p, c)) cam(p, c).lojas = v; else { const i = L.findIndex(x => !x.cam); if (i < 0) L.push({ cam: c, lojas: v }); else L[i] = { cam: c, lojas: v }; } };
    const poe = (p, c, v) => { const lista = /[FT]/.test(c[0]), o = lista ? {} : cel(p, c, true), era = le(p, c); if (lista) poeL(p, c, v); else if (v === undefined) { delete o[cp(c)]; if (c[0] === 'K' && !Object.keys(o).length) delete p.v.cad.exp.dias[DIA].L[c.slice(1)]; } else o[cp(c)] = v; const k = c[0] === 'P' ? 'dia' : 'cad'; if (VS.includes(p)) KS.forEach(q => { p.env[q] = cop(p.v[q]); }); else p.env[k] = 1; H[c] = H[c] || []; H[c].push({ p: p.id, v, era }); log.push(p.id + ' ' + (v === undefined ? 'APAGA ' : 'LANÇA ') + c + ' ' + (v === undefined ? '(era ' + era + ')' : v)); };
    const passo = async n => { for (let i = 0; i < n; i++) { const q = r(novos.length + 1); if (q === novos.length) { const V = VS[r(VS.length)]; if (r(2)) vRecebe(V); else vManda(V); } else if (r(2)) await recebe(novos[q]); else await manda(novos[q]); } };
    let n = 10;
    for (let i = 0; i < 9; i++) { const c = 'PKPKFT'[r(6)] + (n++), a = novos[r(novos.length)], b = novos[r(novos.length)], t = r(5); poe(a, c, n + 300.5); await passo(1 + r(7)); if (r(2)) { const V = VS[r(VS.length)]; poe(V, 'P' + (100 + n), n + 100.5); await passo(1 + r(4)); }
      if (t === 0) { if (le(a, c) !== undefined) poe(a, c, undefined); } else if (t === 1) { if (le(b, c) !== undefined) poe(b, c, n + 400.5); } else if (t === 2) { if (le(a, c) !== undefined) poe(a, c, undefined); if (a !== b) { poe(b, c, n + 400.5); } } else if (t === 3) { if (le(a, c) !== undefined) poe(a, c, undefined); await passo(1 + r(5)); if (r(2) && le(a, c) === undefined) poe(a, c, n + 300.5); }
      await passo(1 + r(6)); }
    VS.forEach(V => { vRecebe(V); vManda(V); }); for (let i = 0; i < 8; i++) { for (const p of novos) { await recebe(p, true); Object.assign(p.env, p.deve); p.deve = {}; await manda(p, true); } VS.forEach(vRecebe); }
    const E = [], A = novos[0], L = (A.v.cad.disputas || []), visto = (c, v) => /[FT]/.test(c[0]) ? L.some(d => JSON.stringify([d.lugar, d.ficou, d.saiu]).includes(c) || d.ficou === jtValor(v) || d.saiu === jtValor(v)) : L.some(d => d.lugar && d.lugar.endsWith((c[0] === 'P' ? '/L' : '/') + c.slice(1) + '/' + cp(c)) && (d.ficou === jtValor(v) || d.saiu === jtValor(v)));
    novos.slice(1).forEach(p => { if (!jtIgual(p.v.dia, A.v.dia) || !jtIgual(p.v.cad, A.v.cad)) E.push('PCs diferentes'); });
    avisos += L.length;
    { const T = CT(A).viagens[0].map(x => x.cam).filter(Boolean); if (new Set(T).size < T.length) E.push('caminhão repetido'); }
    for (const c in H) { const h = H[c], u = h[h.length - 1], f = le(A, c), vel = h.slice(0, -1).map(y => y.v).filter(y => y !== undefined); if (u.v === undefined) apagados++; if (jtIgual(f, u.v)) continue;
      if (VS.some(V => V.id === u.p) && !viu.has(c)) { doVelho++; continue; }   // um PC velho gravou por cima do outro antes de alguém ler: perda do app publicado
      const cego = u.v !== undefined && u.era === undefined && h.length > 1 && h[h.length - 2].p !== u.p; let e;   // lançou sem ter visto o que o outro já tinha lançado: dois valores ao mesmo tempo, os dois vão para Conferir (F-552)
      if (cego && visto(c, u.v)) { cegos++; continue; }
      if (u.v === undefined) { voltas++; e = visto(c, f) ? '' : 'apagado voltou calado'; } else if (f === undefined) e = 'LANÇAMENTO SUMIU' + (visto(c, u.v) ? '' : ' CALADO') ; else e = 'corrigido voltou ao velho' + (visto(c, u.v) ? '' : ' CALADO') ;
      if (e) E.push(e + ' ' + c); }
    const u = [...new Set(E.map(e => e.replace(/ ([PKFT])\d+$/, (q, t) => ({ F: ' (frigorífico)', T: ' (caminhão)' })[t] || '')))]; if (u.length) ruim++; u.forEach(t => { tipos[t] = (tipos[t] || 0) + 1; if (!mostra[t] || SO) { mostra[t] = 1; console.log('semente', s, '[' + E.join(' + ') + ']' + (SO ? '\n   ' + log.join('\n   ') : '')); } });
  }
  console.log('noites', SO ? 1 : N, '| erradas', ruim, JSON.stringify(tipos), '| apagados', apagados, 'dos quais voltaram', voltas, '| dois ao mesmo tempo, com aviso', cegos, '| perdidos entre dois PCs velhos', doVelho, '| avisos por noite', (avisos / (SO ? 1 : N)).toFixed(1)); process.exit(ruim ? 1 : 0);
})();
