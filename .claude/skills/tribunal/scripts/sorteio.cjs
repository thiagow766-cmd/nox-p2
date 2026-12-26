/* Sorteios do Tribunal (26/12): sequências de ações ao acaso, com regra que vale sempre.
   Cenário (JSON) repete UM caminho; o sorteio procura o caminho que ninguém pensou em escrever. Foi assim que o Juiz achou o
   Ctrl+Z que levava o que a pessoa mandou deixar (F-448). Uso: node robo.cjs sorteio [datas|peso|separacao|contagem] (sem nome = todos).
   Cada sequência tem número e semente: a mesma semente repete exatamente a mesma coisa (--semente 7 --so 12 roda só a 12ª, com o passo a passo).

   peso, separacao e contagem usam TECLADO DE VERDADE (Tab, setas, Enter, números, Ctrl+K, Ctrl+Z, F5). Por código só: o estado
   de partida, o cursor inicial e tirar o cursor do campo quando não há botão perto (o Ctrl+Z do app não vale dentro do campo).
   datas chama as funções do app direto (prova a conta, não a navegação). */
'use strict';

/** Números ao acaso que se repetem com a mesma semente. */
function sorteador(semente) { let x = (semente * 2654435761) >>> 0 || 1; return n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; }; }

/* ---------------- dentro da página: o que cada tela guarda e qual campo está com o cursor ---------------- */
function instalar(tela) {
  const plano = (o, p, out) => { Object.keys(o || {}).forEach(k => { const v = o[k]; if (v && typeof v === 'object' && !Array.isArray(v)) plano(v, p + '|' + k, out); else if (v !== '' && v !== undefined && v !== null) out[p + '|' + k] = Array.isArray(v) ? JSON.stringify(v) : v; }); return out; };
  const T = {
    peso: { chaves: ['peso'], guardado: () => plano(S.peso, 'peso', {}), campo: e => e.tagName === 'INPUT' && e.dataset.pk ? { id: 'peso|' + e.dataset.pk + '|' + e.dataset.col, tipo: e.dataset.col } : null, botao: () => null },
    contagem: { chaves: [], guardado: () => { const c = (M.contagem || {})[contData] || {}, o = plano(c.lojas, 'loja', {}); (c.viagens || []).forEach((v, k) => v.forEach((x, j) => { ['cam', 'lojas'].forEach(f => { if (x[f]) o['via|' + k + '.' + j + '|' + f] = x[f]; }); })); (c.fech || []).forEach((f, k) => plano(f, 'fech|' + k, o)); return o; },
      campo: e => { const d = e.dataset; if (e.tagName !== 'INPUT') return null; return d.ctp !== undefined ? { id: 'loja|' + d.ctp + '|pal', tipo: 'pal' } : d.ctq !== undefined ? { id: 'loja|' + d.ctq + '|quem', tipo: 'nome' } : d.ctk !== undefined ? { id: 'loja|' + d.ctk + '|conf', tipo: 'nome' } : d.ctc !== undefined ? { id: 'via|' + d.ctc + '|cam', tipo: 'cam' } : d.ctl !== undefined ? { id: 'via|' + d.ctl + '|lojas', tipo: 'lojas' } : d.cff !== undefined ? { id: 'fech|' + d.cff.replace('.', '|'), tipo: /nome$/.test(d.cff) ? 'nome' : 'pal' } : null; }, botao: () => null },
    separacao: { chaves: ['colab', 'colabP', 'confU', 'confT', 'sepq', 'obs', 'nf', 'dec'],
      guardado: () => { const o = {}; ['colab', 'colabP', 'confU', 'confT', 'sepq', 'obs'].forEach(k => plano(S[k], k, o)); Object.keys(S.nf || {}).forEach(l => { plano({ nf: S.nf[l].nf, qs: S.nf[l].qs }, 'nf|' + l, o); }); Object.keys(S.dec).forEach(c => (S.dec[c].ns || []).forEach(l => { o['ns|' + c + '|' + l] = 1; })); return o; },
      campo: e => { const d = e.dataset; return e.tagName === 'INPUT' && d.nfq !== undefined ? { id: 'nf|' + d.l + '|qs|' + d.nfq, tipo: 'nfq' } : e.tagName === 'INPUT' && d.obq !== undefined ? { id: 'obs|' + d.obq.split('|')[0] + '|q|' + d.obq.split('|')[1], tipo: 'obq' } : e.tagName === 'TEXTAREA' && d.obs !== undefined ? { id: 'obs|' + d.obs + '|txt', tipo: 'txt' } : null; },
      // botão que marca e desmarca: o que ele pode mudar (começo do caminho)
      botao: e => { const d = e.dataset || {}; if (e.tagName !== 'BUTTON') return null;
        if (d.seq) return ['colab' + (d.seq === 'p' ? 'P' : '') + '|' + d.l, 'sepq|' + d.l + '|' + d.seq + ':']; if (d.sconf) return ['conf' + d.sconf + '|' + d.l]; if (d.sqi) return ['sepq|' + d.l + '|' + d.sqi + ':' + d.c]; if (d.nsep) return ['ns|' + d.nsep + '|' + d.l]; if (d.obe) return ['obs|' + d.l]; return null; } }
  }[tela];
  const resto = () => { const s = {}; Object.keys(S).forEach(k => { if (T.chaves.indexOf(k) < 0 && !/^(diaAntes|em$|ult|quando|mudou|marcas?$|por$)/.test(k)) s[k] = S[k]; }); // cadastros inteiros e todos os dias: o que a tela grava nela mesma já é conferido no "guardado"
    Object.keys(M).forEach(k => { if (tela === 'contagem' && k === 'contagem') Object.keys(M.contagem || {}).forEach(d => { if (d !== contData) s['M.contagem.' + d] = M.contagem[d]; }); else if (k === 'exp' || k === 'memHist') { const o = Object.assign({}, k === 'exp' ? M.exp.dias : M.memHist); delete o[S.turno]; if (k === 'exp') { s['M.exp'] = Object.assign({}, M.exp, { dias: 0 }); } Object.keys(o).forEach(d => { s['M.' + k + '.' + d] = o[d]; }); }   // o dia do turno se atualiza sozinho com o que é digitado aqui
      else if (!/^(em$|ult|quando|mudou|por$|drive$)/.test(k)) s['M.' + k] = M[k]; }); Object.keys(s).forEach(k => { s[k] = JSON.stringify(s[k]); }); return s; };
  window.__st = { guardado: T.guardado, resto, foto: () => ({ g: T.guardado(), r: resto() }), base: null,
    foco: () => { const e = document.activeElement, c = e && T.campo(e), t = e && 'value' in e ? String(e.value) : ''; let s0 = null, s1 = null; try { s0 = e.selectionStart; s1 = e.selectionEnd; } catch (x) { /* sem texto */ }
      return { campo: c, botao: e ? T.botao(e) : null, pessoa: e && e.dataset && e.tagName === 'BUTTON' && (e.dataset.seq || e.dataset.sconf || e.dataset.sqi) ? e.dataset.n : '', item: e && e.dataset && e.dataset.sqi ? { l: e.dataset.l, c: e.dataset.c, t: e.dataset.sqi, lista: quemItem(e.dataset.l, e.dataset.c, e.dataset.sqi).slice() } : null, tag: e ? e.tagName : 'BODY', val: t, todo: !t || (s0 === 0 && s1 === t.length), texto: !!e && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && !/^(checkbox|radio|button)$/.test(e.type), nome: e && e !== document.body ? (e.innerText || e.id || e.placeholder || '').replace(/\s+/g, ' ').slice(0, 40) : '(página)', janela: $('modal').hidden ? '' : $('mbox').innerText.replace(/\s+/g, ' ').slice(0, 90), aviso: $('toast').hidden ? '' : $('toast').textContent.slice(0, 120) }; },
    /* para onde a seta tem de levar: a mesma coluna da linha de cima ou de baixo, na mesma tabela ('' = não há) */
    vizinhos: (dir, n) => { let e = document.activeElement; const out = [], c = e && T.campo(e); if (!c) return out; const col = x => { const i = T.campo(x); return i && i.id.split('|').pop() + (tela === 'contagem' ? '|' + i.id.split('|')[0] : ''); }, meu = col(e), tb = e.closest('table'); if (!tb) return out;
      const L = [...tb.querySelectorAll('tr')].map(tr => [...tr.querySelectorAll('input')].filter(x => x.getClientRects().length && !x.disabled && T.campo(x) && col(x) === meu)).filter(x => x.length === 1).map(x => x[0]); let i = L.indexOf(e); if (i < 0) return out; for (let k = 0; k < n; k++) { i += dir; if (!L[i]) break; out.push(T.campo(L[i]).id); } return out; },
    limpaAviso: () => { $('toast').hidden = true; $('toast').textContent = ''; },
    /* o líquido que a linha mostra × a conta refeita aqui: bruto − caixas × (tara da caixa + sacos × tara do saco) − outra embalagem − tara do palete */
    liquido: () => { if (tela !== 'peso') return ''; const n = v => Number(v) || 0; let ruim = ''; linhasPeso().forEach(g => g.linhas.forEach(x => { if (x.sem || vaz(x.H)) return; const ext = (x.ext || []).reduce((a, e) => a + n(e.cx) * (n(e.pcx) + n(e.pcs) * n(e.emb)), 0), certo = n(x.H) - n(x.I) * (n(x.J) + n(x.K) * n(x.L)) - ext - n(x.M); if (Math.abs(certo - n(x.N)) > 0.0005) ruim = ruim || x.k + ' mostra ' + x.N + ' e a conta dá ' + certo; })); return ruim; },
    comecar: k => { const L = [...document.querySelectorAll('#v-' + tela + ' input,#v-' + tela + ' textarea')].filter(e => T.campo(e) && !e.disabled && e.getClientRects().length); if (!L.length) return false; const e = L[k % L.length]; e.focus(); if (e.select) e.select(); return true; },
    voltar: () => { if (!$('modal').hidden) fecharJanela(); const o = JSON.parse(window.__st.base); S = o.S; Object.keys(M).forEach(k => { if (!(k in o.M)) delete M[k]; }); Object.assign(M, o.M); _cache = null; if (typeof undoZerar === 'function') undoZerar(); else { try { UNDO.pilha = []; UNDO.base = null; } catch (e) { /* versão antiga */ } } if (document.activeElement) document.activeElement.blur(); desenhar(); salvarJa(); },
    guardarBase: () => { window.__st.base = JSON.stringify({ S, M }); return window.__st.base; } };
}

/* ---------------- o que se digita em cada tipo de campo: [texto, valor que tem de ficar] ou [texto, RECUSA] ---------------- */
const RECUSA = { recusa: true };
const VALORES = {
  H: r => [['98,5', 98.5], ['250', 250], ['100+20,5', 120.5], [String(60 + r(900)), 0], ['', null], ['abc', RECUSA], ['0', RECUSA]],
  I: r => [[String(1 + r(60)), 0], ['12', 12], ['', null], ['2,5', RECUSA], ['x', RECUSA]],
  J: () => [['1,2', 1.2], ['0,9', 0.9], ['', null], ['x', RECUSA]], K: r => [[String(1 + r(20)), 0], ['', null], ['-3', RECUSA]], L: () => [['0,05', 0.05], ['0,012', 0.012], ['', null], ['x', RECUSA]],
  pal: r => [[String(1 + r(30)), 0], ['7', 7], ['', null], ['1,5', RECUSA], ['abc', RECUSA]],
  nome: () => [['tobias', 'TOBIAS'], ['ROGERIO', 'ROGERIO'], ['kleber', 'KLEBER'], ['', null]], cam: r => [['ABC' + (1000 + r(9000)), 0], ['', null]], lojas: () => [['1 7', '1 7'], ['12', '12'], ['', null]],
  nfq: r => [[String(1 + r(2000)), 0], ['7,5', 7.5], ['', null], ['abc', RECUSA]], obq: r => [[String(1 + r(30)), 0], ['', null], ['2,5', RECUSA], ['x', RECUSA]], txt: r => [['cuidado ' + r(99), 0], ['', null]]
};
const NUMERO = /^(H|I|J|K|L|pal|nfq|obq)$/;

const TELAS = {
  peso: { nome: 'pesagem', prep: ['amostra', { nome: 'só 2 lojas na tela', js: "S.turnoFixo=true;pesoLoja='*';linhasPeso().forEach(g=>g.linhas.slice(0,2).forEach((x,i)=>{S.peso[x.k]={H:200+i,I:5,M:18+i}}));mudou();desenhar()" }], teclas: ['Tab', 'Shift+Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Enter'], extra: id => [id.replace(/\|[A-Z]$/, '|ok'), id.replace(/\|[A-Z]$/, '|parcial')] },
  contagem: { nome: 'contagem de paletes', prep: ['amostra', { nome: 'contagem começada e 2 colaboradores', js: "S.turnoFixo=true;{const c=contDia(S.turno,true);c.lojas['1']={pal:4,quem:'TOBIAS'};c.viagens[0][0]={cam:'ABC1D23',lojas:'1'};c.fech=[{nome:'KLEBER',reb:2,cont:'',pux:''},{nome:'',reb:'',cont:'',pux:''}]}salvar();desenhar()" }], teclas: ['Tab', 'Shift+Tab', 'ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Enter', 'PageDown', 'PageUp'], extra: () => [],
    pula: (id, t) => t === 'PageDown' && /^loja/.test(id) ? 'via|0.0|cam' : t === 'PageUp' && /^via/.test(id) ? 'loja|1|pal' : '' },
  separacao: { nome: 'separacao das lojas', prep: ['amostra', { nome: 'NF com problema, Frigorífico marcado e listas abertas', js: "S.turnoFixo=true;{const L=dadosSeparacao().map(g=>g.loja);S.nf={[L[0]]:{nf:'123',qs:{}},[L[1]]:{nf:'124',qs:{}}};S.obs={[L[0]]:{frig:'pal,cx'},[L[1]]:{transf:'cx'}};S.colab={[L[0]]:'TOBIAS, KLEBER'};sepAberto[L[0]+'|u']=true;sepAberto[L[1]+'|cU']=true}mudou();desenhar()" }], teclas: ['Tab', 'Shift+Tab', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp'], extra: () => [] }
};

async function abrirTela(api, ses, tela) {
  await ses.page.evaluate(h => { location.hash = '#' + h; }, tela); await ses.page.waitForTimeout(350); await ses.page.evaluate(instalar, tela);
}
const difs = (a, b) => [...new Set(Object.keys(a).concat(Object.keys(b)))].filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
const outra = (a, d, pode) => difs(a.r, d.r).filter(k => !(pode && pode.indexOf(k) >= 0)).map(k => k + ' ' + String(a.r[k]).slice(0, 80) + ' → ' + String(d.r[k]).slice(0, 80)).join(' · ');
const mostra = (a, b, L) => L.slice(0, 5).map(k => k + ': ' + (a[k] === undefined ? 'vazio' : a[k]) + ' → ' + (b[k] === undefined ? 'vazio' : b[k])).join(' · ');

async function teclado(api, tela, o) {
  let feitas = 0; const C = TELAS[tela], ses = await api.abrir(), { page, reg } = ses, falhas = [], conta = { teclas: 0, digitou: 0, recusou: 0, marcou: 0, desfez: 0, f5: 0, trocouTela: 0, rapido: 0 };
  const tecla = async (k, ms) => { conta.teclas++; await page.keyboard.press(k); await page.waitForTimeout(ms === undefined ? 35 : ms); };
  /* ritmo calmo: espera o app marcar o passo do Ctrl+Z e gravar. Quem digita depressa ou recarrega na hora é testado à parte, para uma falha não esconder a outra */
  const calmo = () => page.waitForFunction(() => !UNDO.t && !_tSalvar, null, { timeout: 2500, polling: 40 }).catch(() => {});
  const foco = () => page.evaluate(() => window.__st.foco()), foto = () => page.evaluate(() => window.__st.foto());
  try {
    await page.goto(ses.base + 'index.html', { waitUntil: 'domcontentloaded' }); await api.esperarApp(ses, false); await api.pararMouse(ses);
    await api.preparar(ses, 'amostra'); await abrirTela(api, ses, tela); await api.preparar(ses, C.prep.slice(1)); let base = await page.evaluate(() => window.__st.guardarBase());
    for (let q = 0; q < o.n; q++) {
      if (o.so !== null ? q !== o.so : q % (o.partes || 1) !== (o.parte || 0)) continue; feitas++; const rnd = sorteador(o.semente * 1000 + q), log = []; let pilha = [], ok = true; const nErros = reg.erros.length;
      const ruim = m => { if (ok) falhas.push({ sequencia: q, m, log: log.slice() }); ok = false; };
      // defeito que não estraga o resto da sequência: anota uma vez e continua (parar aqui esconderia o que vem depois)
      const jaDisse = {}, anota = (k, m) => { if (!jaDisse[k]) falhas.push({ sequencia: q, m, log: log.slice() }); jaDisse[k] = 1; };
      await page.evaluate(b => { window.__st.base = b; window.__st.voltar(); }, base); await page.waitForTimeout(60); await page.evaluate(k => window.__st.comecar(k), rnd(500));
      const passos = 6 + rnd(9);
      for (let k = 0; k < passos && ok; k++) { const a = rnd(100); let f = await foco();
        if (f.janela) { log.push('janela "' + f.janela + '" → Esc'); await tecla('Escape', 80); f = await foco(); }
        const antes = await foto();
        if (a < 12) {   // só andar: não pode mudar nada
          const n = 1 + rnd(4), ks = [], onde = log.push('anda') - 1; for (let i = 0; i < n; i++) { const g = await foco(), P = C.teclas.filter(t => g.texto || t !== 'Enter'), t = P[rnd(P.length)]; if (g.janela) break; ks.push(t); log[onde] = 'anda ' + ks.join(' '); const viz = /^Arrow(Up|Down)$/.test(t) ? await page.evaluate(d => window.__st.vizinhos(d, 1), t === 'ArrowDown' ? 1 : -1) : []; await tecla(t); const h = await foco();
            if (viz.length && (!h.campo || h.campo.id !== viz[0])) { conta.setas = (conta.setas || 0) + 1; ruim(t + ' em ' + g.campo.id + ' devia levar para ' + viz[0] + ' e o cursor ficou em ' + (h.campo ? h.campo.id : h.nome)); }
            if (h.campo && NUMERO.test(h.campo.tipo) && (!g.campo || g.campo.id !== h.campo.id) && !h.todo) { ruim('o cursor chegou em ' + h.campo.id + ' sem marcar o "' + h.val + '": o próximo número gruda nele'); } }
          const d = await foto(), L = difs(antes.g, d.g); if (L.length) ruim('só andar mudou dado: ' + mostra(antes.g, d.g, L)); { const O = outra(antes, d); if (O) ruim('só andar mexeu em outra parte do app: ' + O); } continue; }
        if (a < 27) {   // Ctrl+Z: volta exatamente um passo
          for (let i = 0; i < 3 && (await foco()).texto; i++) await tecla('Tab'); if ((await foco()).texto) await page.evaluate(() => document.activeElement.blur());
          await tecla('Control+z', 60); conta.desfez++; const d = await foto(), alvo = pilha.length ? pilha.pop() : antes.g, L = difs(alvo, d.g); log.push('Ctrl+Z [' + (await foco()).aviso + ']');
          if (L.length) ruim('Ctrl+Z não voltou um passo: ' + mostra(alvo, d.g, L)); continue; }
        if (a < 34) {   // F5 na hora, sem esperar gravar
          const jeito = rnd(4), certo = Object.assign({}, antes.g); conta.f5++;
          if (jeito > 1) await calmo(); else if (jeito === 1 && f.campo && NUMERO.test(f.campo.tipo)) { if (!f.todo) await tecla('Control+a', 5); await page.keyboard.type('13'); conta.teclas += 2; certo[f.campo.id] = 13; C.extra(f.campo.id).forEach(x => delete certo[x]); }
          const noCampo = await page.evaluate(() => document.activeElement.matches('input, textarea')), naHora = jeito < 2; log.push(certo[(f.campo || {}).id] === 13 && jeito === 1 ? 'digita 13 em ' + f.campo.id + ' e F5 sem sair do campo' : naHora ? 'F5 na hora' : 'F5');
          // com o cursor num campo quem recarrega é o app (tecla F5 de verdade); fora dele é o navegador, e o Chromium do robô não recarrega pela tecla
          if (noCampo) { const nav = page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 5000 }).catch(() => null); await page.keyboard.press('F5'); if (!await nav) { ruim('F5 com o cursor no campo não recarregou'); continue; } } else await page.reload({ waitUntil: 'domcontentloaded' });
          await api.esperarApp(ses, false); await page.waitForTimeout(250); await page.evaluate(instalar, tela); const d = await foto(), L = difs(certo, d.g).filter(x => jeito !== 1 || !f.campo || C.extra(f.campo.id).indexOf(x) < 0); pilha = [];
          if ((await foco()).janela) ruim('F5 abriu a janela: ' + (await foco()).janela); if (await page.evaluate(() => location.hash) !== '#' + tela) ruim('F5 saiu da tela'); if (L.length && naHora && !noCampo) anota('f5', 'F5 na hora, com o cursor fora de campo, perdeu a última ação: ' + mostra(certo, d.g, L)); else if (L.length) ruim('F5 perdeu ou trocou: ' + mostra(certo, d.g, L)); await page.evaluate(i => window.__st.comecar(i), rnd(500)); continue; }
        if (a < 40) {   // outra tela pela busca e volta
          log.push('Ctrl+K painel e volta'); conta.trocouTela++; for (const nome of ['painel do dia', C.nome]) { await tecla('Control+k', 120); await page.keyboard.type(nome); await page.waitForTimeout(60); await tecla('Enter', 250); }
          if (await page.evaluate(() => location.hash) !== '#' + tela) { ruim('a busca não voltou para a tela'); continue; } const d = await foto(), L = difs(antes.g, d.g); if (L.length) ruim('trocar de tela mudou dado: ' + mostra(antes.g, d.g, L)); await page.evaluate(i => window.__st.comecar(i), rnd(500)); continue; }
        // chegar num campo ou num botão de marcar
        for (let i = 0; i < 12 && !f.campo && !f.botao; i++) { await tecla('Tab'); f = await foco(); } if (!f.campo && !f.botao) { await page.evaluate(i => window.__st.comecar(i), rnd(500)); f = await foco(); } if (!f.campo && !f.botao) { ruim('não há campo na tela'); continue; }
        if (f.botao) { await tecla('Enter', 60); conta.marcou++; const d = await foto(), L = difs(antes.g, d.g), h = await foco(), fora = L.filter(x => !f.botao.some(p => x.indexOf(p) === 0)); log.push('Enter em "' + f.nome + '" (' + f.botao[0] + ')');
          if (h.janela) { log.push('abriu janela'); continue; }
          if (f.pessoa && L.length) { const nomes = o => { const s0 = new Set(); L.forEach(x => String(o[x] === undefined ? '' : o[x]).replace(/^\[|\]$|"/g, '').split(',').forEach(n => { if (n.trim() && n.trim() !== '—') s0.add(n.trim()); })); return s0; }, a0 = nomes(antes.g), d0 = nomes(d.g), mudou = [...new Set([...a0, ...d0])].filter(n => a0.has(n) !== d0.has(n)); if (/^(colab|conf)/.test(L[0]) && mudou.join() !== f.pessoa) ruim('o botão de ' + f.pessoa + ' mudou ' + (mudou.join(' e ') || 'ninguém')); }
          if (f.item) { const dep = await page.evaluate(x => quemItem(x.l, x.c, x.t).slice(), f.item), ant = f.item.lista, mud = [...new Set(ant.concat(dep))].filter(n => ant.includes(n) !== dep.includes(n)); conta.item = (conta.item || 0) + 1; if (mud.length && mud.join() !== f.pessoa) ruim('o botão de ' + f.pessoa + ' no item ' + f.item.c + ' mudou ' + mud.join(' e ')); }
          if (fora.length) ruim('o botão "' + f.nome + '" mudou o que não era dele: ' + mostra(antes.g, d.g, fora)); if (!L.length) ruim('o botão "' + f.nome + '" (' + f.botao[0] + ') não fez nada'); if (h.tag === 'BODY') ruim('o cursor sumiu depois de "' + f.nome + '"'); { const O = outra(antes, d, /^ns/.test(f.botao[0]) ? ['quem'] : null); if (O) ruim('"' + f.nome + '" mexeu em outra parte do app: ' + O); } if (L.length) { pilha.push(antes.g); await calmo(); } await tecla('Tab'); continue; }
        if (!f.todo) await tecla('Control+a', 5);
        if (NUMERO.test(f.campo.tipo) && a > 86 && f.campo.tipo !== 'obq') {   // três números seguidos para baixo, sem pausa: quem digita depressa
          const v = [11 + rnd(9), 21 + rnd(9), 31 + rnd(9)]; log.push('rápido em ' + f.campo.id + ': ' + v.join(' ↓ ')); conta.rapido++; const baixo = [f.campo.id].concat(await page.evaluate(() => window.__st.vizinhos(1, 2))); for (const x of v) { await page.keyboard.type(String(x)); await page.keyboard.press('ArrowDown'); conta.teclas += 3; } await page.waitForTimeout(150);
          const d = await foto(), L = difs(antes.g, d.g).filter(x => C.extra(x).indexOf(x) < 0 && !/\|(ok|parcial)$/.test(x)), col = f.campo.id.split('|').pop(), errado = L.filter(x => v.indexOf(d.g[x]) < 0 || (tela !== 'separacao' && x.split('|').pop() !== col));
          if (errado.length) ruim('números digitados depressa foram parar errado: ' + mostra(antes.g, d.g, errado)); if (L.length > 3) ruim('3 números mudaram ' + L.length + ' campos'); { const falta = baixo.map((id, i) => baixo.length < 3 && i === baixo.length - 1 ? '' : d.g[id] === v[i] ? '' : id + ' devia ter ' + v[i] + ' e tem ' + (d.g[id] === undefined ? 'nada' : d.g[id])).filter(Boolean); if (falta.length) ruim('número digitado depressa se perdeu: ' + falta.join(' · ')); }
          let voltou = false, juntou = false; for (let i = 0; i < 3 && ok && !voltou; i++) { for (let j = 0; j < 3 && (await foco()).texto; j++) await tecla('Tab'); if ((await foco()).texto) await page.evaluate(() => document.activeElement.blur()); await tecla('Control+z', 60); voltou = !difs(antes.g, (await foto()).g).length; if (i === 0 && voltou && L.length > 1) juntou = true; } log.push('Ctrl+Z até voltar'); if (ok && L.length && !voltou) ruim('3 Ctrl+Z não desfizeram 3 números: ' + mostra(antes.g, (await foto()).g, difs(antes.g, (await foto()).g))); if (ok && juntou) anota('juntou', 'um Ctrl+Z só apagou ' + L.length + ' números digitados depressa (devia voltar um por vez)'); continue; }
        const V = VALORES[f.campo.tipo](rnd), par = V[rnd(V.length)], txt = par[0], esp = par[1] === 0 ? (NUMERO.test(f.campo.tipo) ? Number(txt) : txt) : par[1], K = f.tag === 'TEXTAREA' ? ['Tab', 'Shift+Tab'] : ['Enter', 'ArrowDown', 'ArrowUp', 'Tab', 'Shift+Tab', 'Enter'].concat(C.pula && !/^fech/.test(f.campo.id) ? ['PageDown', 'PageUp'] : []), sai = K[rnd(K.length)];
        await page.evaluate(() => window.__st.limpaAviso()); const viz = /^Arrow(Up|Down)$/.test(sai) && esp !== RECUSA ? await page.evaluate(d => window.__st.vizinhos(d, 1), sai === 'ArrowDown' ? 1 : -1) : [];
        if (txt) await page.keyboard.type(txt); else await page.keyboard.press('Delete'); conta.teclas += txt.length || 1; await tecla(sai, rnd(2) ? 0 : 60); { const p = await foco(); if (esp !== RECUSA && !p.janela && p.campo && p.campo.id === f.campo.id) await tecla('Tab', 60); }   // última linha: a seta não sai do campo, e o valor só vale ao sair
        const pulo = C.pula && C.pula(f.campo.id, sai), ondeFoi = (await foco()).campo;
        const d = await foto(), h = await foco(), L = difs(antes.g, d.g); log.push('"' + txt + '" ' + sai + ' em ' + f.campo.id + (esp === RECUSA ? ' (tem de recusar)' : '') + (h.aviso ? ' [' + h.aviso + ']' : ''));
        if (h.janela) { await tecla('Escape', 60); }
        if (esp === RECUSA) { conta.recusou++; if (L.length) ruim('valor recusado mudou dado: ' + mostra(antes.g, d.g, L)); if (!h.aviso && !h.janela) ruim('recusou "' + txt + '" em ' + f.campo.id + ' sem avisar'); await tecla('Escape', 60); const e = await foto(); if (difs(antes.g, e.g).length) ruim('Esc depois da recusa mudou dado'); const g = await foco(); if (g.campo && g.campo.id === f.campo.id && g.val !== f.val) ruim('Esc não devolveu o valor: "' + f.val + '" virou "' + g.val + '"'); continue; }
        conta.digitou++; const certo = Object.assign({}, antes.g); if (txt !== f.val) { if (esp === null) delete certo[f.campo.id]; else certo[f.campo.id] = esp; }   // igual ao que o campo já mostrava (ex.: a tara cadastrada): nada muda
        const X = C.extra(f.campo.id), E = difs(certo, d.g).filter(x => X.indexOf(x) < 0);
        if (E.length) ruim('digitei "' + txt + '" em ' + f.campo.id + ' e ficou: ' + mostra(certo, d.g, E) + ' (esperado → ficou)'); { const O = outra(antes, d); if (O) ruim('digitar em ' + f.campo.id + ' mexeu em outra parte do app: ' + O); } if (pulo && (ondeFoi || {}).id !== pulo) ruim(sai + ' depois de digitar em ' + f.campo.id + ' devia levar o cursor para ' + pulo + ' e ele ficou em ' + (ondeFoi || {}).id + ': o próximo número troca o que já estava lá');
        if (viz.length && !h.janela && (!ondeFoi || ondeFoi.id !== viz[0])) ruim(sai + ' depois de digitar em ' + f.campo.id + ' devia levar para ' + viz[0] + ' e o cursor ficou em ' + (ondeFoi ? ondeFoi.id : h.nome)); { const q0 = await page.evaluate(() => window.__st.liquido()); if (q0) ruim('peso líquido errado: ' + q0); }
        if (h.tag === 'BODY') ruim('o cursor sumiu depois de "' + txt + '" ' + sai + ' em ' + f.campo.id);
        if (h.campo && h.campo.id !== f.campo.id && NUMERO.test(h.campo.tipo) && !h.todo) ruim('o cursor chegou em ' + h.campo.id + ' sem marcar o "' + h.val + '": o próximo número gruda nele'); if (L.length) { pilha.push(antes.g); await calmo(); } }
      if (reg.erros.length > nErros) ruim('erro de JavaScript: ' + reg.erros.slice(nErros).join(' | ')); if (o.so !== null) { console.log(log.map((l, i) => '  ' + (i + 1) + '. ' + l).join('\n')); if (o.saida) await page.screenshot({ path: o.saida + '.png' }).catch(() => {}); }
    }
    return { nome: tela, sequencias: feitas, conta, falhas };
  } finally { await api.fechar(ses); }
}

/* ---------------- datas do Turno: escrito pelo Juiz (C2-R01) ---------------- */
const datasNaPagina = async ([N, seed, modo]) => {
      const w = ms => new Promise(r => setTimeout(r, ms)); let x = seed; const rnd = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 65536) % n; };
      const FECH = /f/.test(modo), REC = /r/.test(modo), EDI = /e/.test(modo), DIAS = ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
      window.autorizarDiaFechado = autorizarDiaFechado = () => Promise.resolve(true); let uid = 0;
      /* o turno em 17/12, o 18 e o 19 com lançamento de outra gente */
      const prep = () => { const E = expM(); E.equipe = ['ANA']; E.lojas = ['1', '2', '3']; E.confAuto = ''; S.recs = []; S.dec = {}; S.peso = {}; S.colab = {}; S.turno = '2026-12-17'; S.turnoFixo = true; S.reaberto = ''; ['diaTinha', 'diaSobra', 'diaAntes', 'diaLiberado', 'cpEnviado', 'cpAntes'].forEach(k => delete S[k]); M.exp.dias = {}; M.contagem = {}; M.rend = undefined; M.memHist = {}; M.cp = []; M.hist = [];
        if (REC) { importarRecs([{ pre: '500', orig: '5', dest: '1', cod: '333', gtin: '', prod: 'CARNE KG', qPed: 80 }, { pre: '501', orig: '5', dest: '2', cod: '333', gtin: '', prod: 'CARNE KG', qPed: 60 }]); Object.assign(dec('333'), { tipo: 'peso', kgcx: 20 }); _cache = null; linhasPeso().flatMap(g => g.linhas).forEach((l, i) => { S.peso[l.k] = { H: 90 + i, I: 4, M: 10 }; }); }
        const Rm = rendM(); const a = Rm.atual = rendNovo('traseiro'); a.loja = '1'; a.quem = 'ANA'; rendLancar(a); rendGuardar(a);
        const c = contDia('2026-12-17', true); c.lojas['1'] = { pal: 5, quem: 'ANA' }; c.lojas['2'] = { pal: 3 }; c.viagens[0][0] = { cam: 'TURNO1', lojas: '1, 2' }; expDia('2026-12-17', true).L['2'] = Object.assign({ fifo: 'ANA 3' }, REC ? {} : { kg: 500 }); expDia('2026-12-17').L['3'] = { fifo: 'ANA 11' };
        const c8 = contDia('2026-12-18', true); c8.lojas['1'] = { pal: 9, quem: 'ANA' }; const d8 = expDia('2026-12-18', true); d8.L['2'] = { fifo: 'ANA 7', kg: 444, lotes: 2, pesos: 'BIA 2', cPeso: 'BIA' }; d8.auto = { '2': { kg: 444, pesos: 'BIA 2' } }; d8.L['1'] = { kg: 111 }; M.memHist['2026-12-18'] = { em: 'x', resp: 'OUTRO', lojas: [] };
        if (FECH) M.hist.push({ data: '19/12/2026 05:00', turno: '18/12/2026', linhas: 1, produtos: 1, lojas: 1 });
        const c9 = contDia('2026-12-19', true); c9.lojas['2'] = { pal: 8 }; expDia('2026-12-19', true).L['3'] = { fifo: 'ANA 12' };
        _cache = null; syncExpTurno(); mudou(); undoZerar(); };
      const itensDe = d => { const e = expDia(d) || { L: {} }, au = e.auto || {}, c = (M.contagem || {})[d] || {}, o = {}; Object.keys(e.L).sort().forEach(l => { const r = e.L[l]; ['fifo', 'sep'].forEach(k => { if (r[k]) o['L' + l + k] = r[k]; }); if (r.kg && !(REC && d === S.turno)) o['L' + l + 'kg'] = r.kg; }); Object.keys(c.lojas || {}).sort().forEach(l => { if (c.lojas[l].pal) o['C' + l] = c.lojas[l].pal; }); (c.viagens || []).flat().forEach(v => { if (v.cam) o.V = v.cam; }); Object.keys(e.rend || {}).forEach(id => { o['R' + id] = 1; }); return o; };
      const cru = d => { const e = expDia(d) || { L: {} }, L = {}; Object.keys(e.L).sort().forEach(l => { const r = {}; Object.keys(e.L[l]).sort().forEach(k => { const v = e.L[l][k]; if (v !== '' && v != null) r[k] = v; }); if (Object.keys(r).length) L[l] = r; }); return JSON.stringify({ L, cont: Object.fromEntries(Object.entries(((M.contagem || {})[d] || {}).lojas || {}).filter(([l, o]) => o.pal)), mem: ((M.memHist || {})[d] || {}).resp || '', rend: Object.keys(e.rend || {}).length }); };
      const falhas = [], ord = o => JSON.stringify(DIAS.map(d => Object.keys(o[d]).sort().map(k => k + '=' + o[d][k])));
      for (let i = 0; i < N; i++) { prep(); const log = [], dono = {}; let ok = true; // dono: 'dia|slot|valor' do turno
        const meu = {}, cima = {}; /* cima: dia|lugar → valor do outro turno que este trocou */ DIAS.forEach(d => meu[d] = {}); Object.assign(meu['2026-12-17'], itensDe('2026-12-17')); const cru18 = cru('2026-12-18'); let pil = [];
        const ruim = m => { ok = false; falhas.push({ i, m, log: log.slice(), turno: S.turno, itens: Object.fromEntries(DIAS.map(d => [d.slice(8), itensDe(d)])), meu: JSON.parse(JSON.stringify(meu)) }); };
        const vai = async (d, r) => { const era = S.turno, a0 = Object.fromEntries(DIAS.map(q => [q, itensDe(q)])), m0 = JSON.parse(JSON.stringify(meu)); $('toast').hidden = true; $('toast').textContent = ''; $('turno').value = d; turnoAplicar(); await w(0); let q = ''; if (!$('modal').hidden) { q = r; const b = [...document.querySelectorAll('#mbox .mbtn button')]; b[r === 'L' ? 0 : r === 'D' ? 1 : 2].click(); if (!$('modal').hidden) fecharJanela(); } syncExpTurno(); undoMarcar(); const av = $('toast').textContent; log.push(era.slice(8) + '>' + d.slice(8) + (q || 'direto') + ' [' + av.slice(0, 210) + ']');
          if (q === 'C') { if (S.turno !== era) ruim('cancelar mudou a data'); return; }
          const n = Object.fromEntries(DIAS.map(z => [z, itensDe(z)])); let ficou = 0;
          if (q !== 'D') Object.keys(m0[era]).forEach(k => { const v = m0[era][k]; if (a0[era][k] !== v) return; const oc = a0[d][k]; const volta = cima[era + '|' + k]; if (oc === undefined || oc === v || cima[d + '|' + k] === oc) { if (volta !== undefined && n[era][k] !== volta) ruim('o valor do outro turno não voltou: ' + k + '=' + volta); if (n[d][k] !== v) ruim('não foi: ' + k + '=' + v); if (n[era][k] === v && oc === undefined) ruim('duplicou ' + k); delete meu[era][k]; meu[d][k] = v; } else { ficou++; if (n[d][k] !== oc) ruim('trocou o valor do dia novo: ' + k + ' ' + oc + '→' + n[d][k]); if (n[era][k] !== v) ruim('sumiu no conflito: ' + k + '=' + v); } });
          else Object.keys(m0[era]).forEach(k => { if (n[era][k] !== m0[era][k]) ruim('Deixar mexeu em ' + k); });
          const nAv = Number((av.match(/ficou o dele: (\d+)/) || [])[1] || 0); if (q !== 'D' && ficou && !nAv) ruim('ficou ' + ficou + ' sem aviso');
          // o que era dos outros dias (não meu) tem de estar no lugar
          DIAS.forEach(z => Object.keys(a0[z]).forEach(k => { const v = a0[z][k]; if (m0[z][k] === v || (z === d && q !== 'D' && cima[z + '|' + k] === v && n[z][k] === m0[era][k]) || (REC && /kg$/.test(k) && (z === era || z === d))) return; if (n[z][k] !== v) ruim('de outro turno, dia ' + z.slice(8) + ': ' + k + ' ' + v + '→' + n[z][k]); }));
          if (era === '2026-12-18' && FECH && q !== 'D' && !Object.keys(meu['2026-12-18']).length && !dono.ed18 && cru('2026-12-18') !== cru18) ruim('dia fechado 18 não voltou ao que era: ' + cru('2026-12-18') + ' × ' + cru18);
          pil.push({ antes: a0, m0, era }); };
        const n = 2 + rnd(5);
        for (let k = 0; k < n && ok; k++) { const t = rnd(12);
          if (t < 7) { const d = DIAS[rnd(4)]; if (d !== S.turno) await vai(d, 'LLDC'[rnd(4)]); }
          else if (t < 9) { const u = pil.pop(); desfazer(); await w(0); syncExpTurno(); undoMarcar(); log.push('Z→' + S.turno.slice(8) + ' [' + $('toast').textContent.slice(0, 60) + ']'); if (u) { const lim = o => REC ? JSON.parse(JSON.stringify(o), (k, v) => /kg$/.test(k) ? undefined : v) : o, g = lim(Object.fromEntries(DIAS.map(z => [z, itensDe(z)]))); u.antes = lim(u.antes); if (S.turno !== u.era) ruim('Ctrl+Z não voltou a data'); else if (ord(g) !== ord(u.antes)) ruim('Ctrl+Z não voltou igual: ' + JSON.stringify(g) + ' × ' + JSON.stringify(u.antes)); else Object.assign(meu, u.m0); } }
          else if (t < 10) { const a = JSON.parse(JSON.stringify([S, M])); S = a[0]; M = a[1]; _cache = null; undoZerar(); pil = []; log.push('F5'); }
          else if (EDI) { const d = rnd(2) ? S.turno : DIAS[rnd(4)], l = String(1 + rnd(3)), v = 20 + (++uid), c = contDia(d, true), era0 = (c.lojas[l] || {}).pal; if (d === S.turno && !vaz(era0) && meu[d]['C' + l] !== era0) cima[d + '|C' + l] = era0; else if (d !== S.turno) delete cima[d + '|C' + l]; c.lojas[l] = Object.assign({}, c.lojas[l], { pal: v }); if (d === S.turno) meu[d]['C' + l] = v; else delete meu[d]['C' + l]; if (d === '2026-12-18') dono.ed18 = 1; mudou(); undoZerar(); pil = []; log.push('edita ' + d.slice(8) + ' C' + l + '=' + v + (d === S.turno ? ' (turno)' : ' (outro dia)')); } }
        if (i % 20 === 0) await w(0); }
      return { modo, n: N, falhas: falhas.length, por: falhas.reduce((a, f) => { const k = f.m.replace(/=\S+/g, '').replace(/[:×].*/, '').slice(0, 80); a[k] = (a[k] || 0) + 1; return a; }, {}), ex: Object.values(falhas.sort((a, b) => a.log.length - b.log.length).reduce((a, f) => { const k = f.m.slice(0, 14); a[k] = a[k] || f; return a; }, {})).slice(0, 5).map(f => ({ m: f.m.slice(0, 500), log: f.log })) };
};
/* o segundo do Juiz: vários Ctrl+Z seguidos, valor digitado à mão no meio (também por cima do de outro turno) e o aviso "Continua em" */
const datasComEdicao = async ([N, seed, modo]) => {
    const w = ms => new Promise(r => setTimeout(r, ms)); let x = seed; const rnd = n => { x = (x * 1103515245 + 12345) & 0x7fffffff; return Math.floor(x / 65536) % n; };
    const FECH = /f/.test(modo), REC = /r/.test(modo), ED = /e/.test(modo), ZC = /c/.test(modo), DIAS = ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
    autorizarDiaFechado = () => Promise.resolve(true); let uid = 0; const st = { z: 0, zs: 0, resto: 0, passos: 0, edits: 0, zc: 0 };
    const na = (t, f) => { const a = telaAtual; telaAtual = t; try { return f(); } finally { telaAtual = a; } };
    const prep = () => { telaAtual = 'triagem'; const E = expM(); E.equipe = ['ANA']; E.lojas = ['1', '2', '3']; E.confAuto = ''; S.recs = []; S.dec = {}; S.peso = {}; S.colab = {}; S.turno = '2026-12-17'; S.turnoFixo = true; S.reaberto = ''; ['diaTinha', 'diaSobra', 'diaAntes', 'diaLiberado', 'diaDeixado', 'cpEnviado', 'cpAntes'].forEach(k => delete S[k]); M.exp.dias = {}; M.contagem = {}; M.rend = undefined; M.memHist = {}; M.cp = []; M.hist = [];
      if (REC) { importarRecs([{ pre: '500', orig: '5', dest: '1', cod: '333', gtin: '', prod: 'CARNE KG', qPed: 80 }]); Object.assign(dec('333'), { tipo: 'peso', kgcx: 20 }); _cache = null; linhasPeso().flatMap(g => g.linhas).forEach((l, i) => { S.peso[l.k] = { H: 90 + i, I: 4, M: 10 }; }); }
      const Rm = rendM(); const a = Rm.atual = rendNovo('traseiro'); a.loja = '1'; a.quem = 'ANA'; rendLancar(a); rendGuardar(a);
      const c = contDia('2026-12-17', true); c.lojas['1'] = { pal: 5, quem: 'ANA' }; c.lojas['2'] = { pal: 3 }; c.viagens[0][0] = { cam: 'TURNO1', lojas: '1, 2' }; expDia('2026-12-17', true).L['2'] = Object.assign({ fifo: 'ANA 3' }, REC ? {} : { kg: 500 }); expDia('2026-12-17').L['3'] = { fifo: 'ANA 11' };
      const c8 = contDia('2026-12-18', true); c8.lojas['1'] = { pal: 9, quem: 'ANA' }; const d8 = expDia('2026-12-18', true); d8.L['2'] = { fifo: 'ANA 7', kg: 444, lotes: 2, pesos: 'BIA 2', cPeso: 'BIA' }; d8.auto = { '2': { kg: 444, pesos: 'BIA 2' } }; d8.L['3'] = { kg: 111 }; M.memHist['2026-12-18'] = { em: 'x', resp: 'OUTRO', lojas: [] };
      if (FECH) M.hist.push({ data: '19/12/2026 05:00', turno: '18/12/2026', linhas: 1, produtos: 1, lojas: 1 });
      const c9 = contDia('2026-12-19', true); c9.lojas['2'] = { pal: 8 }; c9.viagens[0][0] = { cam: 'OUTRO19', lojas: '3' }; expDia('2026-12-19', true).L['3'] = { fifo: 'ANA 12' };
      _cache = null; syncExpTurno(); mudou(); undoZerar(); };
    const it = () => { const o = []; DIAS.forEach(d => { const D = d.slice(8), e = expDia(d) || { L: {} }, c = (M.contagem || {})[d] || {}; Object.keys(e.L).sort().forEach(l => { const r = e.L[l]; if (r.fifo) o.push(D + '|L' + l + 'fifo|' + r.fifo); if (r.kg && !REC) o.push(D + '|L' + l + 'kg|' + r.kg); }); Object.keys(c.lojas || {}).sort().forEach(l => { if (c.lojas[l].pal) o.push(D + '|C' + l + '|' + c.lojas[l].pal); }); (c.viagens || []).flat().forEach((v, i) => { if (v.cam) o.push(D + '|V' + i + '|' + v.cam); }); Object.keys(e.rend || {}).forEach(id => o.push(D + '|R|' + id)); }); return o; };
    const val = q => q.split('|').slice(1).join('|'), dia = q => q.split('|')[0], falhas = [];
    for (let i = 0; i < N; i++) { prep(); const orig = new Set(it().filter(q => dia(q) !== '17')), log = [], meu = new Set(it().filter(q => dia(q) === '17').map(val)); let ok = true, pil = [], sobre = false; const porCima = new Set(); /* dia|lugar onde este turno escreveu por cima do de outro */ const slotAntes = (d, slot, L) => { const o = L.find(z => z.startsWith(d.slice(8) + '|' + slot + '|')); return o && !meu.has(val(o)); };
      const ruim = m => { if (!ok) return; ok = false; falhas.push({ i, sobre, m, log: log.slice(), agora: it(), turno: S.turno }); };
      const conserva = (a, b, q) => { b = b.filter(z => a.includes(z) || !orig.has(z)); const lugar = z => z.split('|').slice(0, 2).join('|').replace(/V\d+$/, 'V'); a = a.filter(z => b.includes(z) || !(orig.has(z) && porCima.has(lugar(z)) && b.some(y => lugar(y) === lugar(z) && meu.has(val(y))))); const A = a.map(val).sort().join(), B = b.map(val).sort().join(); if (A !== B) { const fa = a.map(val).filter(v => !b.map(val).includes(v)), so = b.map(val).filter((v, k, L) => !a.map(val).includes(v) || L.indexOf(v) !== k); ruim(q + ': sumiu ' + fa.join(' ') + ' · dobrou/apareceu ' + so.join(' ')); return; } a.filter(q => !meu.has(val(q))).forEach(z => { if (!b.includes(z)) ruim(q + ': de outro turno mudou de dia ' + z + ' → ' + b.find(y => val(y) === val(z))); }); };
      const olhaAviso = (v, era, q) => { const av = $('toast').textContent, ini = av.indexOf('Continua em '), txt = ini < 0 ? '' : av.slice(ini), dv = v.slice(8), de = era.slice(8); const dias = [...new Set(it().filter(z => meu.has(val(z)) && dia(z) !== dv && dia(z) !== de).map(dia))]; dias.forEach(d => { if (txt.indexOf(d + '/12/2026') < 0) ruim(q + ': ficou em ' + d + ' e o aviso não diz: ' + av.slice(0, 200)); }); if (dias.length) st.resto++; DIAS.map(d => d.slice(8)).filter(d => !dias.includes(d)).forEach(d => { if (txt.indexOf(d + '/12/2026') >= 0) ruim(q + ': aviso diz que ficou em ' + d + ' e não ficou: ' + av.slice(0, 260)); }); };
      const n = 4 + rnd(9);
      for (let k = 0; k < n && ok; k++) { const t = rnd(20), a = it(), era = S.turno; st.passos++; $('toast').hidden = true; $('toast').textContent = '';
        if (t < 9) { const d = DIAS[rnd(4)]; if (d === era) continue; const r = 'LLDC'[rnd(4)]; $('turno').value = d; turnoAplicar(); await w(0); let q = ''; if (!$('modal').hidden) { q = r; const b = [...document.querySelectorAll('#mbox .mbtn button')]; b[r === 'L' ? 0 : r === 'D' ? 1 : 2].click(); if (!$('modal').hidden) fecharJanela(); } syncExpTurno(); undoMarcar(); const nome = era.slice(8) + '>' + d.slice(8) + (q || 'direto'); log.push(nome + ' [' + $('toast').textContent.slice(0, 230) + ']'); const b = it(); conserva(a, b, nome); if (q !== 'C') { olhaAviso(d, era, nome); pil.push({ a, era, suja: false }); if (q === 'D') a.filter(z => dia(z) === era.slice(8)).forEach(z => { if (!b.includes(z)) ruim(nome + ': Deixar tirou ' + z); }); else a.filter(z => dia(z) === era.slice(8) && meu.has(val(z))).forEach(z => { const slot = z.split('|')[1], oc = slot[0] === 'V' ? a.some(y => dia(y) === d.slice(8) && y.split('|')[1][0] === 'V') : a.some(y => dia(y) === d.slice(8) && y.split('|')[1] === slot) || (slot === 'L2kg' && false); if (!oc && !b.includes(d.slice(8) + '|' + val(z))) ruim(nome + ': não foi ' + z); }); } else if (S.turno !== era) ruim('Cancelar mudou'); }
        else if (t < 15) { telaAtual = 'triagem'; const u = pil.pop(); desfazer(); await w(0); syncExpTurno(); undoMarcar(); st.z++; log.push('Z→' + S.turno.slice(8) + ' [' + $('toast').textContent.slice(0, 90) + ']'); const b = it(); conserva(a, b, 'Z'); if (u) { if (S.turno !== u.era) ruim('Z não voltou a data: ' + S.turno + ' × ' + u.era); else if (!u.suja && b.slice().sort().join() !== u.a.slice().sort().join()) ruim('Z não voltou igual: ' + b.filter(z => !u.a.includes(z)).join(' ') + ' × ' + u.a.filter(z => !b.includes(z)).join(' ')); if (u.suja) st.zs++; } else if (S.turno !== era) ruim('Z sem passo mudou a data'); }
        else if (t < 16) { const c = JSON.parse(JSON.stringify([S, M])); S = c[0]; M = c[1]; _cache = null; undoZerar(); pil = []; log.push('F5'); }
        else if (ED) { const d = rnd(3) ? DIAS[rnd(4)] : S.turno, l = String(1 + rnd(3)), v = 20 + (++uid), tipo = rnd(REC ? 3 : 5), D = d.slice(8); let slot, nv; const sl0 = it(); st.edits++;
          if (tipo < 2) { na('contagem', () => { const c = contDia(d, true); c.lojas[l] = Object.assign({}, c.lojas[l], { pal: v }); mudou(); undoMarcar(); }); slot = 'C' + l; nv = 'C' + l + '|' + v; } else if (tipo === 2) { na('expedicao', () => { const e = expDia(d, true); e.L[l] = Object.assign({}, e.L[l], { fifo: 'EDI ' + v }); mudou(); undoMarcar(); }); slot = 'L' + l + 'fifo'; nv = slot + '|EDI ' + v; }
          else if (tipo === 3) { na('expedicao', () => { const e = expDia(d, true); e.L[l] = Object.assign({}, e.L[l], { kg: 1000 + v }); delete e.L[l].lotes; mudou(); undoMarcar(); }); slot = 'L' + l + 'kg'; nv = slot + '|' + (1000 + v); }
          else { na('contagem', () => { const c = contDia(d, true); c.viagens[0][0] = { cam: 'VIA' + v, lojas: l }; mudou(); undoMarcar(); }); slot = 'V0'; nv = 'V0|VIA' + v; }
          if (d === S.turno) { it().length; meu.add(nv); if (slotAntes(d, slot, sl0)) { sobre = true; porCima.add(D + '|' + slot.replace(/^V\d+$/, 'V')); } } else { orig.add(D + '|' + nv); porCima.delete(D + '|' + slot.replace(/^V\d+$/, 'V')); } pil.forEach(u => { u.suja = true; }); log.push('edita ' + D + ' ' + nv + (d === S.turno ? ' (turno)' : '')); }
        else if (ZC && t === 19) { const te = rnd(2) ? 'contagem' : 'expedicao'; const b0 = it(); na(te, () => desfazer()); undoMarcar(); st.zc++; const b = it(); log.push('Z ' + te + ' [' + $('toast').textContent.slice(0, 70) + ']'); pil.forEach(u => { u.suja = true; }); const some = b0.filter(z => !b.includes(z)); if (some.length > 1) ruim('Z ' + te + ' mexeu em mais de um: ' + some.join(' ')); b.filter(z => !b0.includes(z)).forEach(z => { if (dia(z) === S.turno.slice(8) && some.some(y => meu.has(val(y)))) meu.add(val(z)); }); } }
      if (i % 20 === 0) await w(0); }
    return { modo, n: N, st, falhas: falhas.length, semSobrescrever: falhas.filter(f => !f.sobre).length, por: falhas.reduce((a, f) => { const k = f.m.replace(/\d+[>|/]\S*/g, '#').replace(/[:×].*/, '').slice(0, 70); a[k] = (a[k] || 0) + 1; return a; }, {}), ex: Object.values(falhas.sort((a, b) => a.log.length - b.log.length).reduce((a, f) => { const k = f.m.replace(/^\S+: /, '').slice(0, 12); (a[k] = a[k] || []).length < 2 && a[k].push(f); return a; }, {})).flat().slice(0, 8) };
  };
/* Terceiro sorteio das datas: modelo de referência. Para cada dia e cada lugar guarda DUAS camadas, a do outro turno e a deste turno, e calcula por
   fora o que o app tem de mostrar. Os valores saem de um conjunto pequeno, para os dois turnos terem muitas vezes o MESMO número no mesmo lugar
   (F-454), e entram caminhões e linhas do Frigorífico dos dois turnos no mesmo dia (F-455). Quem muda um dia fechado para este turno é sempre "outro". */
const datasModelo = async ([N, semente, modo]) => {
  const w = ms => new Promise(r => setTimeout(r, ms)); let x = (semente * 2654435761) >>> 0 || 1; const rnd = n => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x % n; };
  const FECH = /f/.test(modo), DIAS = ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'], LUG = ['P|1', 'P|2', 'L|1|fifo', 'L|2|fifo', 'K|1', 'K|2', 'V|0|0', 'V|0|1', 'F|0', 'F|1'], falhas = [], st = { iguais: 0, conflitos: 0, z: 0, passos: 0 };
  autorizarDiaFechado = () => Promise.resolve(true); const ini = q => q[0], val = (q, n) => ini(q) === 'V' ? 'CAM' + n : ini(q) === 'F' ? (q === 'F|0' ? 'ANA ' : 'BIA ') + n : ini(q) === 'L' ? 'ANA ' + n : ini(q) === 'K' ? 500 + n : n;
  const poe = (d, q, v) => { const [t, a, b] = q.split('|'), c = contDia(d, true), e = expDia(d, true); if (t === 'P') { if (v === null) delete c.lojas[a]; else c.lojas[a] = { pal: v, quem: 'ANA' }; } else if (t === 'V') c.viagens[a][b] = v === null ? { cam: '', lojas: '' } : { cam: v, lojas: '1' };
    else if (t === 'F') { c.fech = c.fech || []; while (c.fech.length <= Number(a)) c.fech.push({ nome: '', reb: '', cont: '', pux: '' }); c.fech[a] = v === null ? { nome: '', reb: '', cont: '', pux: '' } : { nome: v.split(' ')[0], reb: Number(v.split(' ')[1]), cont: '', pux: '' }; }
    else { const r = e.L[a] = e.L[a] || {}, k = t === 'K' ? 'kg' : b; if (v === null) delete r[k]; else r[k] = v; if (!Object.keys(r).length) delete e.L[a]; } };
  const app = d => { const o = {}, c = (M.contagem || {})[d] || {}, e = expDia(d) || { L: {} }; Object.keys(c.lojas || {}).forEach(l => { if (!vaz(c.lojas[l].pal)) o['P|' + l] = c.lojas[l].pal; }); (c.viagens || []).forEach((v, k) => v.forEach((z, j) => { if (z.cam) o['V|' + k + '|' + j] = z.cam; }));
    (c.fech || []).forEach((f, k) => { if (f.nome) o['F|' + k] = f.nome + ' ' + f.reb; }); Object.keys(e.L).forEach(l => { const r = e.L[l]; if (r.fifo) o['L|' + l + '|fifo'] = r.fifo; if (!vaz(r.kg)) o['K|' + l] = r.kg; }); return o; };
  for (let i = 0; i < N; i++) {
    const E = expM(); telaAtual = 'triagem'; E.equipe = ['ANA', 'BIA']; E.lojas = ['1', '2']; E.confAuto = ''; S.recs = []; S.dec = {}; S.peso = {}; S.colab = {}; S.turno = DIAS[0]; S.turnoFixo = true; S.reaberto = ''; ['diaTinha', 'diaSobra', 'diaAntes', 'diaLiberado', 'diaDeixado', 'cpEnviado', 'cpAntes'].forEach(k => delete S[k]);
    M.exp.dias = {}; M.contagem = {}; M.rend = undefined; M.memHist = {}; M.cp = []; M.hist = FECH ? [{ data: '19/12/2026 05:00', turno: '18/12/2026', linhas: 1, produtos: 1, lojas: 1 }] : []; if (FECH) M.memHist[DIAS[1]] = { em: 'x', resp: 'OUTRO', lojas: [] };
    const O = {}, T = {}, dono = {}; let uid = 0; DIAS.forEach((d, k) => { O[d] = {}; T[d] = {}; dono[d] = {}; LUG.forEach(q => { if (rnd(10) < (k ? 4 : 6)) { const v = val(q, 1 + rnd(3)); (k ? O : T)[d][q] = v; poe(d, q, v); } }); });
    _cache = null; mudou(); undoZerar(); let hoje = DIAS[0], deixado = {}, ok = true; const pilha = [], log = [], mostra = d => Object.assign({}, O[d], T[d]);
    const txt = o => Object.keys(o).sort().map(q => q + '=' + o[q]).join(' '), ruim = m => { if (ok) falhas.push({ i, m, log: log.slice() }); ok = false; };
    const confere = q => DIAS.forEach(d => { const a = app(d), m = mostra(d), L = [...new Set(Object.keys(a).concat(Object.keys(m)))].filter(k => a[k] !== m[k]); if (L.length) ruim(q + ': em ' + d.slice(8) + ' devia ter ' + L.map(k => k + '=' + (m[k] === undefined ? 'nada' : m[k])).join(' ') + ' e o app mostra ' + L.map(k => k + '=' + (a[k] === undefined ? 'nada' : a[k])).join(' ')); });
    /* o turno sai de "de" e entra em "v". fica = lugares que não vão (Deixar, ou o que já estava deixado antes, no Ctrl+Z) */
    const muda = (de, v, fica) => { let n = 0; const d0 = {}; Object.keys(T[de]).forEach(q => { if (O[de][q] !== undefined) d0[q] = O[de][q]; }); const chega = Object.assign({}, T[v]);
      Object.keys(T[de]).forEach(q => { if (fica(q)) return; const y = T[de][q], meu = T[v][q], outro = O[v][q]; const cabe = meu !== undefined ? meu === y : outro === undefined || outro === y || dono[v][q] === outro; if (!cabe) { n++; st.conflitos++; return; } if (outro === y) st.iguais++; T[v][q] = y; delete T[de][q]; });
      dono[de] = d0; dono[v] = {}; hoje = v; return { n, chega }; };
    const olha = (q, n, v) => { const a = $('toast').textContent, c = (a.match(/ficou o dele: (\d+)/) || [])[1] || 0; if (Number(c) !== n) ruim(q + ': ficaram ' + n + ' e o aviso diz ' + c + ': ' + a.slice(0, 200)); if (v) DIAS.forEach(d => { const diz = (a.split('Continua em ')[1] || '').indexOf(br(d)) >= 0, tem = d !== v.de && d !== v.para && Object.keys(T[d]).length > 0; if (diz !== tem) ruim(q + ': o aviso ' + (diz ? 'diz' : 'não diz') + ' que ficou algo em ' + d.slice(8) + ': ' + a.slice(0, 260)); }); };
    confere('começo'); const n = 4 + rnd(9);
    for (let k = 0; k < n && ok; k++) { const t = rnd(20); st.passos++; $('toast').textContent = '';
      if (t < 9) { const v = DIAS[rnd(4)]; if (v === hoje) continue; const era = hoje, r = rnd(3) ? 'L' : 'D'; telaAtual = 'triagem'; $('turno').value = v; turnoAplicar(); await w(0); let q = 'direto'; if (!$('modal').hidden) { q = r; document.querySelectorAll('#mbox .mbtn button')[r === 'L' ? 0 : 1].click(); } syncExpTurno(); undoMarcar(); const nome = era.slice(8) + '>' + v.slice(8) + q; log.push(nome);
        pilha.push({ era, v, deixado }); const m = muda(era, v, () => q === 'D'); deixado = { d: v, L: m.chega }; confere(nome); olha(nome, m.n, { de: era, para: v }); }
      else if (t < 13) { const u = pilha.pop(); telaAtual = 'triagem'; desfazer(); await w(0); syncExpTurno(); undoMarcar(); st.z++; log.push('Ctrl+Z'); if (!u) { confere('Ctrl+Z sem passo'); continue; } const f = deixado.d === u.v ? deixado.L : {}, m = muda(u.v, u.era, q => f[q] !== undefined); deixado = u.deixado; if (S.turno !== u.era) ruim('Ctrl+Z não voltou a data'); confere('Ctrl+Z'); olha('Ctrl+Z', m.n, null); }
      else if (t < 14) { const c = JSON.parse(JSON.stringify([S, M])); S = c[0]; M = c[1]; _cache = null; undoZerar(); pilha.length = 0; log.push('F5'); confere('F5'); }
      else { const d = rnd(2) ? hoje : DIAS[rnd(4)], q = LUG[rnd(LUG.length)], meu = d === hoje, v = meu ? val(q, 1 + rnd(4)) : val(q, 100 + (++uid)); if (meu && (O[d][q] === v || mostra(d)[q] === v)) continue;
        if (meu && rnd(5) === 0 && T[d][q] !== undefined && O[d][q] === undefined) { delete T[d][q]; poe(d, q, null); log.push('apaga ' + d.slice(8) + ' ' + q); } else { if (meu) T[d][q] = v; else { O[d][q] = v; delete T[d][q]; } poe(d, q, v); log.push((meu ? 'digita ' : 'OUTRO põe ') + d.slice(8) + ' ' + q + '=' + v); }
        telaAtual = /^[PVF]/.test(q) ? 'contagem' : 'expedicao'; _cache = null; mudou(); undoMarcar(); telaAtual = 'triagem'; confere('digitar'); } }
    if (i % 25 === 0) await w(0); }
  falhas.sort((a, b) => a.log.length - b.log.length); return { n: N, st, falhas: falhas.length, ex: falhas.slice(0, 6) };
};
async function datas(api, o) {
  const ses = await api.abrir(), { page, reg } = ses, falhas = []; let n = 0;
  try {
    await page.goto(ses.base + 'index.html#triagem', { waitUntil: 'domcontentloaded' }); await api.esperarApp(ses, false); await api.preparar(ses, 'amostra');
    // e = valor mudado à mão no meio · f = 18/12 é dia fechado de outro turno · r = turno com pedido e pesagem
    for (const modo of ['e', 'fe', 'rfe']) { const R = await page.evaluate(datasNaPagina, [o.n, o.semente, modo]); n += R.n; R.ex.forEach(f => falhas.push({ sequencia: modo, m: f.m, log: f.log, vezes: R.falhas })); }
    for (const modo of ['e', 'fec', 'rfe']) { const R = await page.evaluate(datasComEdicao, [o.n, o.semente, modo]); n += R.n; R.ex.forEach(f => falhas.push({ sequencia: 'edição ' + modo + ' ' + f.i, m: f.m, log: f.log, vezes: R.falhas })); }
    for (const modo of ['m', 'mf']) { const R = await page.evaluate(datasModelo, [o.n * 2, o.semente, modo]); n += R.n; R.ex.forEach(f => falhas.push({ sequencia: 'modelo ' + modo + ' ' + f.i, m: f.m, log: f.log, vezes: R.falhas })); }
    if (reg.erros.length) falhas.push({ sequencia: '-', m: 'erro de JavaScript: ' + reg.erros.slice(0, 3).join(' | '), log: [] });
    return { nome: 'datas', sequencias: n, conta: {}, falhas };
  } finally { await api.fechar(ses); }
}

/* O que o sorteio já achou. Enquanto o achado está aberto na memória, aparece como "já registrado" e não derruba o sorteio
   (senão ele daria FALHOU sempre e ninguém veria o achado novo). Marcado como corrigido, volta a derrubar: se aparecer, é regressão. */
const CONHECIDOS = [
  { id: 'F-450', re: /^um Ctrl\+Z só apagou \d+ números digitados depressa/ },
  { id: 'F-451', re: /^F5 na hora, com o cursor fora de campo, perdeu a última ação/ }
];
const NOMES = ['datas', 'peso', 'separacao', 'contagem'];
module.exports = { NOMES, CONHECIDOS, padrao: { datas: 150, peso: 22, separacao: 28, contagem: 24 }, rodar: (api, nome, o) => nome === 'datas' ? datas(api, o) : teclado(api, nome, o) };
