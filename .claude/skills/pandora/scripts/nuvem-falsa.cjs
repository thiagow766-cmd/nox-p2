/* Nuvem (Firebase) e Google Drive DE MENTIRA, na memória desta máquina (27/12). Servem ao modo "equipe" do robô.
   Existem porque o robô bloqueia a nuvem de verdade: sem isto, nada que envolve dois computadores era testado, e foi assim que
   F-487 (PC atrasado apaga os dias novos do outro) e F-488 (nuvem para e ninguém é avisado) passaram batido por 40 rodadas.
   Imita o que o app usa: contas (identitytoolkit, securetoken), Firestore REST (GET, lista, PATCH, commit, precondições,
   updateTime) com as regras de acesso, e o Drive v3 (pasta, busca por nome, criar, trocar, baixar) por conta do Google.
   Defeitos de propósito, por PC (pc.net): on, atraso (ms), perdeResposta (grava e não responde), falhaDepois (n gravações), status (403/429/503) com onde: 'nuvem' (padrão) ou 'drive'. */
'use strict';
const J = (s, b) => ({ status: s, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, body: JSON.stringify(b === undefined ? {} : b) });
const espera = ms => new Promise(r => setTimeout(r, ms));
const valor = x => x === undefined ? undefined : x.stringValue !== undefined ? x.stringValue : x.integerValue !== undefined ? Number(x.integerValue) : x.timestampValue !== undefined ? x.timestampValue : x.arrayValue ? (x.arrayValue.values || []).map(valor) : null;
const plano = f => { const o = {}; Object.keys(f || {}).forEach(k => { o[k] = valor(f[k]); }); return o; };

/** regras: 'novas' (a equipe não grava o login), 'antigas' (qualquer um da equipe grava tudo) ou 'nenhuma'. */
exports.criar = (op) => {
  op = Object.assign({ regras: 'novas' }, op); let relogio = Date.now();
  const N = { regras: op.regras, contas: {}, docs: {}, drive: {}, seq: 0, nGrava: 0, nLe: 0, bytes: 0, diario: [], recusas: [], passou: [] };
  const le = (pc, t, n) => { N.nLe += n; const o = N.leu = N.leu || {}, k = t.replace(/[0-9a-f]{12,}/gi, '#'); o[k] = o[k] || { vezes: 0, leituras: 0 }; o[k].vezes++; o[k].leituras += n; };   // de onde vem o gasto
  const agora = () => { relogio = Math.max(relogio + 1, Date.now()); return new Date(relogio).toISOString(); };

  /* ---------- regras do Firestore (as mesmas do arquivo de regras) ---------- */
  const area = a => N.docs['areas/' + a] ? plano(N.docs['areas/' + a].fields) : null;
  const membro = (a, uid) => { const x = area(a); return !!x && (x.membros || []).indexOf(uid) >= 0; };
  function pode(op_, p, uid, novo) {
    if (N.regras === 'nenhuma') return true; if (!uid) return false; const s = p.split('/'), velho = N.docs[p] && plano(N.docs[p].fields), dep = novo && plano(novo);
    if (s[0] === 'usuarios') { if (op_ === 'ler') return s[1] === uid; if (Object.keys(dep).some(k => k !== 'area')) return false; const nova = area(dep.area), ant = velho && area(velho.area);
      if (s[1] === uid) return true; if (!velho || N.regras === 'antigas') return !!nova && nova.admin === uid; return !!nova && !!ant && nova.admin === uid && ant.admin === uid; }
    if (s[0] !== 'areas') return false;
    if (s.length === 2) { if (op_ === 'ler') return membro(s[1], uid); if (!velho) return dep.admin === uid && JSON.stringify(dep.membros) === JSON.stringify([uid]); return velho.admin === uid && dep.admin === velho.admin; }
    if (!membro(s[1], uid)) return false; if (op_ === 'ler' || N.regras === 'antigas') return true;
    return (s[2] === 'blobs' || s[2] === 'partes') && (area(s[1]).admin === uid || !/^seg(~|$)/.test(s[3] || ''));
  }
  const precond = (c, d) => { if (!c) return true; if (c.exists !== undefined && String(c.exists) !== String(!!d)) return false; if (c.updateTime !== undefined && (!d || d.updateTime !== c.updateTime)) return false; return true; };
  const doc = p => ({ name: 'projects/x/databases/(default)/documents/' + p, fields: N.docs[p].fields, createTime: N.docs[p].createTime, updateTime: N.docs[p].updateTime });
  function gravar(p, campos, mascara, pc, t) { const v = N.docs[p]; N.docs[p] = { fields: mascara ? Object.assign({}, v && v.fields, campos) : campos, createTime: v ? v.createTime : t, updateTime: t };
    if (/\/(blobs|partes)\//.test(p)) { N.nGrava++; if (/\/partes\/ap~/.test(p)) return; if (/\/blobs\//.test(p)) { const k = p.split('/').pop(), f = plano(campos), base = p.replace('/blobs/', '/partes/'); N.diario.push({ n: N.nGrava, pc: pc.nome, k, em: f.em }); const ult = N.ult = N.ult || {}; if (ult[k]) { ult[k].sub = pc.nome; ult[k] = null; }
      // tudo o que já esteve na nuvem (cifrado): serve para provar se um lançamento chegou lá ou sumiu antes, dentro do PC
      const L = Array.from({ length: Number(f.n) || 0 }, (_, i) => N.docs[base + '~' + i] ? plano(N.docs[base + '~' + i].fields).d || '' : ''), txt = L.join(''); if (/^(dia|cad)$/.test(k) && mascara && f.ps) { const m = JSON.parse(f.ps).pop(); if (m && N.passou.length < 900) N.passou.push({ pc: pc.nome, k, mud: 1, txt: JSON.stringify(m.c) }); }
      else if (/^(dia|cad)$/.test(k) && txt.length === Number(f.tam) && N.passou.length < 400) N.passou.push(ult[k] = { pc: pc.nome, velho: !!pc.velho, k, txt }); } } }

  async function firestore(q, u, pc) {
    const uid = ((q.headers().authorization || '').match(/^Bearer T(.+)$/) || [])[1], err = (s, m) => J(s, { error: { code: s, message: m, status: m } });
    const recusa = p => { N.recusas.push(pc.nome + ': ' + q.method() + ' ' + p); return err(403, 'PERMISSION_DENIED'); };
    if (/:commit$/.test(u.pathname)) {   // tudo ou nada
      const W = (q.postDataJSON() || {}).writes || [], cam = w => (w.update ? w.update.name : w.delete).split('/documents/')[1], feitos = [];
      for (const w of W) { const p = cam(w), f = w.update ? (w.updateMask ? Object.assign({}, (N.docs[p] || {}).fields, w.update.fields) : w.update.fields) : null; if (!w.update || !pode('gravar', p, uid, f)) return recusa(p); if (!precond(w.currentDocument, N.docs[p])) return err(w.currentDocument.exists === false ? 409 : 400, 'FAILED_PRECONDITION'); }
      const t = agora(); W.forEach(w => { const c = Object.assign({}, w.update.fields); (w.updateTransforms || []).forEach(x => { if (x.setToServerValue === 'REQUEST_TIME') c[x.fieldPath] = { timestampValue: t }; }); gravar(cam(w), c, !!w.updateMask, pc, t); feitos.push({ updateTime: t }); }); return J(200, { writeResults: feitos, commitTime: t }); }
    const so = (d, L) => L && L.length ? Object.assign({}, d, { fields: Object.fromEntries(Object.entries(d.fields).filter(([k]) => L.indexOf(k) >= 0)) }) : d;
    if (/:runQuery$/.test(u.pathname)) {   // pergunta com um filtro (igual ou maior que) e a ordem do mesmo campo
      const pai = decodeURIComponent(u.pathname.split('/documents/')[1] || '').replace(/:runQuery$/, ''), Q = (q.postDataJSON() || {}).structuredQuery || {}, col = pai + '/' + Q.from[0].collectionId, w = Q.where && Q.where.fieldFilter; if (!pode('ler', col + '/x', uid)) return recusa(col);
      const alvo = w && valor(w.value), n9 = x => String(x).replace(/(?:\.(\d+))?Z$/, (m, f) => '.' + (f || '').padEnd(9, '0') + 'Z'), L = Object.keys(N.docs).filter(k => k.startsWith(col + '/')).filter(k => { const f = N.docs[k].fields; if (!w) return true; if (f[w.field.fieldPath] === undefined) return false; const v = valor(f[w.field.fieldPath]); return w.op === 'EQUAL' ? v === alvo : w.op === 'GREATER_THAN' ? n9(v) > n9(alvo) : false; });
      if (Q.orderBy) { const c = Q.orderBy[0].field.fieldPath; L.sort((a, b) => n9(valor(N.docs[a].fields[c])) < n9(valor(N.docs[b].fields[c])) ? -1 : 1); }
      const R = L.slice(0, Q.limit || 1e9).map(k => ({ document: so(doc(k), Q.select && Q.select.fields.map(f => f.fieldPath)), readTime: agora() })); le(pc, w && w.field.fieldPath === 'mt' ? 'mudou?' : 'aparelhos', 1 + Math.max(1, R.length)); if (/\/blobs$/.test(col) && !Object.keys(N.docs).some(k => k.startsWith(col + '/') && /\/(dia|cad)$/.test(k) && !N.docs[k].fields.mt)) pc.leu = N.nGrava;   // o que o app antigo gravou não aparece nesta pergunta: só a lista inteira mostra
      return J(200, R.length ? R : [{ readTime: agora() }]); }
    const p = decodeURIComponent(u.pathname.split('/documents/')[1] || ''), ehDoc = p.split('/').length % 2 === 0, B = u.searchParams;
    if (q.method() === 'PATCH') { const m = B.getAll('updateMask.fieldPaths').length > 0, f = q.postDataJSON().fields || {}, dep = m ? Object.assign({}, (N.docs[p] || {}).fields, f) : f; if (!pode('gravar', p, uid, dep)) return recusa(p);
      const c = {}; if (B.has('currentDocument.exists')) c.exists = B.get('currentDocument.exists'); if (B.has('currentDocument.updateTime')) c.updateTime = B.get('currentDocument.updateTime');
      if (!precond(c, N.docs[p])) return err(c.exists === 'false' ? 409 : 400, c.exists === 'false' ? 'ALREADY_EXISTS' : 'FAILED_PRECONDITION'); gravar(p, f, m, pc, agora()); return J(200, doc(p)); }
    if (q.method() === 'DELETE') return recusa(p);
    if (ehDoc) { if (!pode('ler', p, uid)) return recusa(p); le(pc, 'arquivo ' + p.split('/').slice(2).join('/').replace(/~.*/, '~'), 2); { const m = /\/partes\/(dia|cad)~\d+$/.exec(p), x = m && (N.ult || {})[m[1]]; if (x && x.pc !== pc.nome) x.lido = true; } return N.docs[p] ? J(200, doc(p)) : err(404, 'NOT_FOUND'); }
    if (!pode('ler', p + '/x', uid)) return recusa(p); pc.leu = N.nGrava; { const L = Object.keys(N.docs).filter(k => k.startsWith(p + '/')).map(k => so(doc(k), B.getAll('mask.fieldPaths'))); le(pc, 'lista ' + p.split('/').pop(), 1 + L.length); return J(200, { documents: L }); }
  }
  function contas(q, u) {
    const c = q.postDataJSON() || {}, ac = u.pathname.split(':').pop(), err = m => J(400, { error: { code: 400, message: m } }), S = id => J(200, { localId: id, idToken: 'T' + id, refreshToken: 'R' + id, expiresIn: '3600' });
    if (ac === 'signUp') { if (N.contas[c.email]) return err('EMAIL_EXISTS'); N.contas[c.email] = { id: 'u' + (++N.seq), senha: c.password }; return S(N.contas[c.email].id); }
    if (ac === 'signInWithPassword') { const x = N.contas[c.email]; return x && x.senha === c.password ? S(x.id) : err('INVALID_LOGIN_CREDENTIALS'); }
    if (ac === 'update') { const x = Object.values(N.contas).find(z => 'T' + z.id === c.idToken); if (!x) return err('INVALID_ID_TOKEN'); x.senha = c.password; return S(x.id); }
    return err('OPERATION_NOT_ALLOWED');
  }

  /* ---------- Google Drive: cada conta tem os seus arquivos (escopo drive.file) ---------- */
  function driveFalso(q, u) {
    const conta = ((q.headers().authorization || '').match(/^Bearer G(.+)$/) || [])[1]; if (!conta) return J(401, { error: { message: 'Invalid Credentials' } });
    const D = N.drive[conta] = N.drive[conta] || {}, id = (u.pathname.match(/\/files\/([^/:]+)/) || [])[1], ver = f => ({ id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents, trashed: !!f.trashed, modifiedTime: f.em, appProperties: f.appProperties, size: String((f.conteudo || '').length) });
    let meta = {}, conteudo; const b = q.postDataBuffer(), tipo = q.headers()['content-type'] || '';
    if (b && /multipart/.test(tipo)) { const lim = '--' + tipo.split('boundary=')[1], pt = b.toString('latin1').split(lim).slice(1, 3).map(x => { const k = x.indexOf('\r\n\r\n'); return x.slice(k + 4).replace(/\r\n$/, ''); }); meta = JSON.parse(Buffer.from(pt[0], 'latin1').toString('utf8')); conteudo = Buffer.from(pt[1], 'latin1').toString('utf8'); }
    else if (b && b.length) { try { meta = JSON.parse(b.toString('utf8')); } catch (e) { conteudo = b.toString('utf8'); } }
    if (q.method() === 'POST') { const f = { id: 'f' + (++N.seq), name: meta.name, mimeType: meta.mimeType, parents: meta.parents || ['raiz'], conteudo, em: agora(), versoes: 1, appProperties: meta.appProperties }; D[f.id] = f; return J(200, ver(f)); }
    if (id) { const f = D[id]; if (!f) return J(404, { error: { message: 'File not found' } }); if (q.method() === 'GET') return u.searchParams.get('alt') === 'media' ? { status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: f.conteudo || '' } : J(200, ver(f));
      if (q.method() === 'DELETE') { delete D[id]; return J(204); } if (meta.name) f.name = meta.name; if (meta.appProperties) f.appProperties = Object.assign({}, f.appProperties, meta.appProperties); if (meta.trashed !== undefined) f.trashed = meta.trashed; if (conteudo !== undefined) { f.conteudo = conteudo; f.versoes++; } f.em = agora(); return J(200, ver(f)); }
    const c = u.searchParams.get('q') || '', nm = (c.match(/name='((?:[^'\\]|\\.)*)'/) || [])[1], pai = (c.match(/'([^']+)' in parents/) || [])[1], mt = (c.match(/mimeType='([^']+)'/) || [])[1];
    return J(200, { files: Object.values(D).filter(f => !f.trashed && (nm === undefined || f.name === nm.replace(/\\(.)/g, '$1')) && (!pai || f.parents.indexOf(pai) >= 0) && (!mt || f.mimeType === mt)).sort((a, b) => a.em < b.em ? 1 : -1).map(ver) });
  }
  const GIS = "window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken:()=>setTimeout(()=>window.__contaGoogle?c.callback({access_token:'G'+window.__contaGoogle,expires_in:3600}):c.error_callback({type:'popup_closed'}),30)}),revoke:(t,f)=>f&&f()}}};";

  /** Atende um pedido de um PC. Devolve true se era da nuvem ou do Drive. */
  N.atender = async (rota, pc) => {
    const q = rota.request(), u = new URL(q.url()), gis = u.hostname === 'accounts.google.com' && /gsi\/client/.test(u.pathname), api = /(^|\.)googleapis\.com$/.test(u.hostname) && !/^fonts\./.test(u.hostname); if (!gis && !api) return false;
    const R = pc.net; if (!R.on) { await rota.abort('internetdisconnected'); return true; } if (q.method() === 'OPTIONS') { await rota.fulfill(J(200)); return true; }
    if (gis) { await rota.fulfill({ status: 200, contentType: 'text/javascript', body: GIS }); return true; }
    if (R.atraso) await espera(R.atraso); const grava = q.method() !== 'GET' && /firestore|upload/.test(u.href);
    if (R.status && (R.onde === 'drive' ? /drive/.test(u.pathname) : u.hostname === 'firestore.googleapis.com')) { await rota.fulfill(J(R.status, { error: { code: R.status, message: R.status === 403 ? 'PERMISSION_DENIED' : 'UNAVAILABLE' } })); return true; }
    if (grava && R.falhaDepois !== undefined) { if (R.falhaDepois <= 0) { await rota.abort('connectionreset'); return true; } R.falhaDepois--; }
    let r; if (u.hostname === 'identitytoolkit.googleapis.com') r = contas(q, u); else if (u.hostname === 'securetoken.googleapis.com') { const id = (/refresh_token=R([^&]+)/.exec(q.postData() || '') || [])[1]; r = id ? J(200, { id_token: 'T' + id, refresh_token: 'R' + id, expires_in: '3600' }) : J(400, { error: { message: 'INVALID_REFRESH_TOKEN' } }); }
    else if (u.hostname === 'firestore.googleapis.com') r = await firestore(q, u, pc); else r = driveFalso(q, u);
    if (R.atraso) await espera(R.atraso / 2); if (grava && R.perdeResposta) { await rota.abort('connectionreset'); return true; }
    if (u.hostname === 'firestore.googleapis.com') N.bytes += (q.postData() || '').length + String(r.body || '').length;
    try { await rota.fulfill(r); } catch (e) { /* a página fechou no meio do pedido */ } return true;
  };
  /** O que a nuvem tem agora para uma chave (texto cifrado inteiro) e quem gravou. */
  N.blob = k => { const c = Object.keys(N.docs).find(p => p.endsWith('/blobs/' + k)); return c ? plano(N.docs[c].fields) : null; };
  N.arquivos = conta => Object.values(N.drive[conta] || {});
  return N;
};
