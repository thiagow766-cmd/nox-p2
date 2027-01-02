/* NOX P2 — a doca viva da tela de entrada (pedido do dono, 31/12).
   O desenho segue o relógio do PC:
     07:00          as cinco portas sobem, uma depois da outra;
     07:00 às 19:00 docas abertas: caminhão de fornecedor e de transferência se alternam, e o conferente vai até o que encostou;
     19:00 às 20:00 as portas descem uma por uma e só encosta caminhão de transferência;
     20:00 às 07:00 docas fechadas: só a luz de quem passa lá dentro aparece nas janelas das portas.
   Nada fica guardado: cada desenho é calculado da hora, então abrir a tela no meio de um movimento mostra o movimento no meio.
   Quem anda é o CSS (transform), para a tela travada a noite inteira não ocupar o processador. */
'use strict';
const DOCA = { abre: 7, fecha: 19, fim: 20,
  sobe: [0, 40, 80, 120, 160],        // segundos depois das 07:00 em que cada porta começa a subir
  desce: [39, 12, 24, 51, 0],         // minutos depois das 19:00 em que cada porta começa a descer
  forn: ['#a83a2c', '#2f7a4d', '#c9821a'] };
const docaHora = d => d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
/** 'noite' · 'abre' (portas subindo) · 'dia' · 'fecha' */
function docaFase(d) { const h = docaHora(d); return h < DOCA.abre || h >= DOCA.fim ? 'noite' : h < DOCA.abre + 4 / 60 ? 'abre' : h < DOCA.fecha ? 'dia' : 'fecha'; }
/** Quanto a porta i (0 a 4) está aberta: 0 fechada, 1 aberta. */
function docaPorta(i, d) {
  const f = docaFase(d), s = docaHora(d) * 3600, ate1 = v => Math.max(0, Math.min(1, v));
  return f === 'noite' ? 0 : f === 'dia' ? 1 : f === 'abre' ? ate1((s - DOCA.abre * 3600 - DOCA.sobe[i]) / 30) : 1 - ate1((s - DOCA.fecha * 3600 - DOCA.desce[i] * 60) / 60);
}
const docaFrase = d => ({ noite: 'Docas fechadas até 07:00', abre: 'Docas abrindo', dia: 'Docas abertas até 19:00', fecha: 'Docas fechando' })[docaFase(d)];
const docaMix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
const DOCA_CEU = [[0, '#0a1430', '#22345f'], [4, '#0f1c40', '#31467a'], [5.5, '#33477f', '#e2a184'], [7, '#3f73b0', '#ffe0b5'], [8.5, '#3473b8', '#cfe6f5'], [12, '#2b6fb3', '#b9dcf2'], [16.5, '#38699f', '#f3dcb4'], [18.5, '#3d3f7c', '#ee9468'], [20, '#142148', '#3b4a80'], [24, '#0a1430', '#22345f']];
/** O quanto já é noite (0 dia claro, 1 noite), para escurecer parede, chão, portas e caminhões. */
const docaNoite = h => h < 5.5 || h >= 19.5 ? 1 : h < 7 ? (7 - h) / 1.5 : h < 18 ? 0 : (h - 18) / 1.5;
function docaCeu(d) {
  const h = docaHora(d); let i = 0; while (DOCA_CEU[i + 1][0] <= h) i++;
  const a = DOCA_CEU[i], b = DOCA_CEU[i + 1], t = (h - a[0]) / (b[0] - a[0]), c1 = docaMix(a[1], b[1], t), c2 = docaMix(a[2], b[2], t), n = (h + 5.5) % 24, lua = h >= 18.5 || h < 5.7;
  let e = ''; if (lua) for (let k = 0; k < 92; k++) e += '<circle cx="' + (k * 197 % 1960 - 490) + '" cy="' + k * 83 % 300 + '" r="' + (k % 7 ? 1.3 : 2.3) + '" fill="#fff" opacity="' + (0.35 + k % 5 * 0.13).toFixed(2) + '"/>';
  const x = lua ? 880 - n * 24 : 900 - (h - 5.7) / 12.8 * 420, y = lua ? 276 - Math.sin(n / 11.2 * Math.PI) * 76 : 330 - Math.sin((h - 5.7) / 12.8 * Math.PI) * 150;
  return '<svg viewBox="0 0 980 400"><defs><linearGradient id="dcCeu" x2="0" y2="1"><stop stop-color="' + c1 + '"/><stop offset=".55" stop-color="' + docaMix(c1, c2, 0.3) + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect x="-980" width="2940" height="400" fill="url(#dcCeu)"/>' + e +
    '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="64" fill="#fff" opacity="' + (lua ? 0.08 : 0.16) + '"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="42" fill="' + (lua ? '#fbf0cd' : '#fff4d2') + '"/>' +
    (lua ? '<circle cx="' + (x + 12).toFixed(1) + '" cy="' + (y + 10).toFixed(1) + '" r="9" fill="#e6d6a4"/><circle cx="' + (x - 14).toFixed(1) + '" cy="' + (y - 6).toFixed(1) + '" r="6" fill="#e6d6a4"/>' : '') +
    '<path d="M0 372h70v-40h54v26h66v-52h44v66h120v-34h70v34h140v-58h50v30h84v28h90v-44h60v44h132v60H0z" fill="' + docaMix(c2, '#0c1733', 0.45) + '"/></svg>';
}
/** Caminhão de ré na doca, visto de frente. tipo: 't' transferência (azul, o da casa) · 'f' fornecedor. */
function docaCaminhao(tipo, cor) {
  const c = tipo === 't' ? '#2b62a8' : cor, e = docaMix(c, '#0c1733', 0.3);
  return '<svg viewBox="-40 470 236 304"><path d="M-14 742h176l26 26H-34z" fill="#0008"/><rect x="4" y="478" width="140" height="196" fill="#eef2f7"/><path d="M4 478h20v196H4z" fill="#cfd8e4"/><rect x="24" y="492" width="120" height="34" fill="' + c + '"/>' +
    '<text x="84" y="516" text-anchor="middle" font-size="18" fill="#fff">' + (tipo === 't' ? 'TRANSFERÊNCIA' : 'FORNECEDOR') + '</text>' +
    '<path d="M12 610q0-22 22-22h80q22 0 22 22v96H12z" fill="' + c + '"/><path d="M12 610q0-22 22-22h8v118H12z" fill="' + e + '"/><path d="M26 606h96l6 42H20z" fill="#0f2038"/><path d="M58 606h26l-22 42H40z" fill="#2c4a6e"/><rect x="38" y="660" width="72" height="26" rx="3" fill="' + e + '"/><rect x="10" y="694" width="128" height="22" rx="4" fill="#c9d1dc"/>' +
    '<rect x="18" y="664" width="16" height="16" rx="4" fill="#fff3c4"/><rect x="114" y="664" width="16" height="16" rx="4" fill="#fff3c4"/><rect x="16" y="714" width="24" height="34" rx="4" fill="#0d1220"/><rect x="108" y="714" width="24" height="34" rx="4" fill="#0d1220"/></svg>';
}
/** Conferente com colete e prancheta (olhando para a direita). As pernas de andar são camadas à parte (a placa de vídeo move, sem redesenhar) e trocam com as paradas pelo CSS. */
const docaConferente = () => '<svg viewBox="0 0 70 150"><ellipse cx="34" cy="145" rx="26" ry="5" fill="#0006"/></svg>' +
  '<svg class="dcParado" viewBox="0 0 70 150"><path d="M28 88v52M40 88v52" stroke="#24304a" stroke-width="11" stroke-linecap="round"/><path d="M25 142h12M37 142h12" stroke="#0d1220" stroke-width="7" stroke-linecap="round"/></svg>' +
  '<div class="dcAnda"><svg class="dcP1" viewBox="0 0 70 150"><path d="M34 88v50" stroke="#1b2540" stroke-width="11" stroke-linecap="round"/><path d="M32 141h11" stroke="#0d1220" stroke-width="7" stroke-linecap="round"/></svg><svg class="dcP2" viewBox="0 0 70 150"><path d="M34 88v50" stroke="#24304a" stroke-width="11" stroke-linecap="round"/><path d="M32 141h11" stroke="#0d1220" stroke-width="7" stroke-linecap="round"/></svg></div>' +
  '<svg viewBox="0 0 70 150"><path d="M20 50q0-14 14-14t14 14v42H20z" fill="#f08a24"/><path d="M20 62h28v7H20zM20 77h28v6H20z" fill="#fff6cf"/><circle cx="35" cy="22" r="11" fill="#8a5a3c"/><path d="M22 20q0-14 13-14t13 13h6v4H22z" fill="#f4f7fb"/>' +
  '<g transform="translate(56 66) rotate(12)"><rect x="-9" y="-13" width="17" height="24" rx="2" fill="#6b4a2b"/><rect x="-7" y="-9" width="13" height="18" fill="#fff"/></g><path class="dcBraco" d="M30 50l8 20 16-2" fill="none" stroke="#1d4e8f" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** Empilhadeira com pallet, andando para a direita. */
const docaEmpilhadeira = () => '<svg viewBox="0 0 190 130"><g class="dcCarga"><path d="M116 36h60v72h-60z" fill="#c58f4c"/><path d="M116 60h60M116 84h60M146 36v72" stroke="#8f6330" stroke-width="3"/></g><path d="M106 4h6v110h-6z" fill="#2a3447"/><path d="M110 112h72" stroke="#2a3447" stroke-width="6"/><rect x="30" y="56" width="70" height="48" rx="7" fill="#e07a1f"/><path d="M42 56V8h44l12 48" fill="none" stroke="#2a3447" stroke-width="7"/><circle cx="64" cy="28" r="11" fill="#8a5a3c"/><path d="M51 26q0-13 13-13t13 12h5v4H51z" fill="#f4f7fb"/><path d="M50 58q0-20 14-20t14 20z" fill="#1d4e8f"/><circle cx="46" cy="108" r="14" fill="#161d2b"/><circle cx="88" cy="108" r="14" fill="#161d2b"/><circle cx="46" cy="108" r="5" fill="#8c97aa"/><circle cx="88" cy="108" r="5" fill="#8c97aa"/></svg>';
/* Em tela muito larga a parede, o céu e o pátio passam dos lados do desenho (980 de largura). */
/** Prédio: parede com o vão das cinco portas, números, sinal de cada doca e o pátio. */
function docaPredio(k) {
  let v = 'M-980 384h2940v302H-980z', p = '', g = ''; const parede = docaMix('#7b8ba6', '#3d4a64', k);
  for (let i = 0; i < 5; i++) { const X = 40 + i * 188; v += 'M' + X + ' 480v204h148V480z';
    p += '<path d="M' + (X - 10) + ' 470h168v214h-10V480h-148v204h-10z" fill="#39465c"/><rect x="' + (X - 10) + '" y="434" width="168" height="36" fill="#2a3549"/><text x="' + (X + 74) + '" y="426" text-anchor="middle" font-size="34" fill="#fff">' + (i + 1) + '</text><circle class="dcSinal" data-i="' + i + '" cx="' + (X + 146) + '" cy="452" r="6"/>';
    g += '<path class="dcChao" data-i="' + i + '" d="M' + X + ' 684h148l46 180H' + (X - 46) + 'z" fill="#ffd98c" opacity="0"/>'; }
  return '<svg viewBox="0 372 980 492"><path fill-rule="evenodd" d="' + v + '" fill="' + parede + '"/><rect x="-980" y="372" width="2940" height="22" fill="#1d4e8f"/><rect x="-980" y="684" width="2940" height="180" fill="' + docaMix('#5b6780', '#1b2438', k) + '"/>' + g + '<path d="M212 864l14-150M400 864l-4-150M590 864l-6-150M786 864l-16-150" stroke="#fff" stroke-width="5" opacity=".5"/>' + p + '</svg>';
}
const docaPrateleira = () => { let h = ''; for (let x = 0; x < 980; x += 98) h += '<path d="M' + x + ' 30v174M' + (x + 98) + ' 30v174M' + x + ' 92h98M' + x + ' 154h98" stroke="#8a5b1e" stroke-width="4"/>' + [[8, 50, 34, 40], [50, 58, 38, 32], [12, 112, 38, 40], [58, 106, 30, 46], [10, 170, 36, 34], [54, 164, 34, 40]].filter((b, j) => (j + x / 98) % 4).map(b => '<rect x="' + (x + b[0]) + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" fill="#b07a34"/>').join(''); return '<svg viewBox="0 0 980 204">' + h + '</svg>'; };
/** Porta seccionada: as janelas são furos de verdade, por onde aparece a luz de dentro. */
const docaFolha = k => { const c = docaMix('#e3e9f1', '#69768e', k), f = docaMix('#b4c0d0', '#4f5b72', k); let v = 'M0 0h148v199H0z'; for (let j = 0; j < 3; j++) v += 'M' + (9 + j * 44.5) + ' 62v46h41V62z';
  return '<svg viewBox="0 0 148 204" preserveAspectRatio="none"><path fill-rule="evenodd" d="' + v + '" fill="' + c + '"/><path d="M0 27h148M0 55h148M0 115h148M0 143h148M0 171h148" stroke="' + f + '" stroke-width="3"/><path d="M0 198h148" stroke="#232d40" stroke-width="3"/></svg>'; };
/** O que muda de desenho (e não só de posição): quando este texto muda, a cena é refeita. As viradas caem no minuto cheio, com a doca 1 vazia. */
const docaChave = d => { const f = docaFase(d); return f + '|' + d.getHours() + (f === 'fecha' ? '|' + (d.getMinutes() < DOCA.desce[0]) + '|' + Math.floor(d.getMinutes() / 10) : '|' + Math.floor(d.getMinutes() / 20)); };
function docaCena(d) {
  const f = docaFase(d), h = docaHora(d), k = docaNoite(h), s = h * 3600 + d.getMilliseconds() / 1000, at = (ini, ciclo) => '--at:-' + ((s - ini + ciclo * 2) % ciclo).toFixed(2) + 's';
  const cam = (doca, cls, tipo, cor, est) => '<div class="dcCam ' + cls + '" style="--x:' + (doca * 188) + ';' + (est || '') + '">' + docaCaminhao(tipo, cor) + '</div>';
  const f1 = DOCA.forn[d.getHours() % 3], f2 = DOCA.forn[(d.getHours() + 1) % 3]; let c = '';
  if (f === 'dia') c = cam(0, 'vai fica', 'f', f1, at(0, 120)) + cam(0, 'vai', 't', '', at(60, 120)) + cam(3, 'vai', 'f', f2, at(30, 120)) + cam(3, 'vai fica', 't', '', at(90, 120));
  else { if (f === 'fecha' && d.getMinutes() < DOCA.desce[0]) c = cam(0, 'vai fica c60', 't', '', at(0, 60)); c += cam(3, 'fica', 't', ''); }
  let portas = '', luz = ''; for (let i = 0; i < 5; i++) { portas += '<div class="dcPorta" style="--x:' + (40 + i * 188) + '"><div class="dcFolha" data-i="' + i + '">' + docaFolha(k) + '</div></div>';
    if (f === 'noite') luz += '<i class="dcRaio" style="--x:' + (i * 188 - 6) + ';' + at((354 + i * 188) / 120.8 - 1.8, 36) + '"></i><i class="dcRaio" style="--x:' + (i * 188 - 6) + ';' + at(16 + (1106 - i * 188) * 18 / 1450 - 1.8, 36) + '"></i>'; }
  return '<div class="dcCeu">' + docaCeu(d) + '</div><div class="dcDentro">' + docaPrateleira() +
    '<div class="dcPassa a" style="' + at(0, 36) + '"><i class="dcLuz"></i><div class="dcEmp">' + docaEmpilhadeira() + '</div></div>' + (f === 'noite' ? '<div class="dcPassa b" style="' + at(0, 36) + '"><i class="dcLuz"></i><div class="dcVulto">' + docaConferente() + '</div></div>' : '') + '</div>' +
    portas + '<div class="dcPredio">' + docaPredio(k) + '</div>' + luz + c + (f === 'noite' ? '' : '<div class="dcConf' + (f === 'abre' || f === 'fecha' && d.getMinutes() >= DOCA.desce[0] ? ' para' : '') + '" style="' + at(0, 60) + '"><div class="dcVira">' + docaConferente() + '</div></div>');
}
/** O quadro inteiro, para pôr dentro da tela de entrada. docaLigar(el) põe o relógio para andar. */
const docaHtml = () => '<div class="doca" aria-hidden="true"><div class="dcPalco"></div><div class="dcHora"><b></b><span class="dcData"></span><span class="dcFrase"></span></div></div>';
function docaPasso(el, d) {
  const p = el.querySelector('.dcPalco'), ch = docaChave(d), f = docaFase(d), txt = (s, v) => { const x = el.querySelector(s); if (x.textContent !== v) x.textContent = v; };
  if (el.dataset.chave !== ch) { el.dataset.chave = ch; el.dataset.fase = f; const k = docaNoite(docaHora(d)); el.style.setProperty('--k', k.toFixed(2)); p.innerHTML = docaCena(d);
    el.dataset.portas = ''; }
  if (!el.dataset.portas) { const k = docaNoite(docaHora(d));   // com as portas paradas não há o que refazer a cada segundo
    for (let i = 0; i < 5; i++) { const a = docaPorta(i, d); p.querySelector('.dcFolha[data-i="' + i + '"]').style.transform = 'translateY(' + (-100 * a).toFixed(1) + '%)'; p.querySelector('.dcSinal[data-i="' + i + '"]').setAttribute('fill', a > 0.5 ? '#46d17f' : '#e2574c'); p.querySelector('.dcChao[data-i="' + i + '"]').setAttribute('opacity', (a * k * 0.3).toFixed(2)); }
    el.dataset.portas = f === 'dia' || f === 'noite' ? 'paradas' : ''; }
  txt('.dcHora b', String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')); txt('.dcData', d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })); txt('.dcFrase', docaFrase(d));
}
function docaLigar(raiz) { const el = raiz.querySelector('.doca'); if (!el) return; docaPasso(el, new Date()); const t = setInterval(() => { if (!el.isConnected) { clearInterval(t); return; } if (!document.hidden) docaPasso(el, new Date()); }, 1000); }
/** Senha certa: a tela sobe como uma porta de doca e mostra o app. O app já está liberado por baixo; isto é só desenho. */
function docaSair(raiz) {
  const el = raiz.querySelector('.doca'); if (!el || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const s = document.createElement('div'); s.id = 'segSai'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<div class="segbox"></div>'; s.appendChild(el); document.body.appendChild(s);
  const fim = () => s.remove(); s.addEventListener('animationend', e => { if (e.target === s) fim(); }); setTimeout(fim, 900);
}
