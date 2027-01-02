#!/usr/bin/env node
/* Memória do Tribunal e do Diabo (NOX P2): o que já foi testado, achado, corrigido e decidido.
   Fonte única: .tribunal/memoria.json. Mexa só por este script, para o JSON não quebrar e não haver
   números repetidos. O .tribunal/MEMORIA.md é refeito sozinho a cada mudança.

   Comandos (rode na pasta do app). Os que recebem dados leem JSON da entrada padrão: <<'JSON' ... JSON
     iniciar                          cria .tribunal/ (não apaga nada que já exista)
     recuperar                        traz e junta a memória gravada em outras branches do GitHub
     resumo [--completo]              o que a próxima rodada precisa saber
     rodada abrir [--tipo tribunal|diabo|redteam|relatorio] [--foco "..."] [--telas peso,memoria] [--novo-ciclo]
     rodada fechar [ID]  <<JSON       {resumo, testes, validos, refeitos, inconclusivos, achados[], teclado{tela:{nota,obs}}, proximos[]}
     achado  <<JSON                   novo achado → imprime o ID (recusa repetido; "forcar": true passa)
     status <ID> <status> [--por quem] [--nota "..."] [--decisao D-001] [--gravidade g] [--tipo t] [--tela x]
                                      (o Juiz reclassifica gravidade, tipo ou tela no mesmo comando; fica no histórico)
     nota <ID> "texto" [--por quem]   acrescenta observação ao achado sem mudar o status
     decisao <<JSON                   {texto, por, motivo, ref[]} → imprime o ID
     teste <<JSON                     {id?, nome, tela, cenario, resultado, juiz, obs} → registra/atualiza
     aposentar <T-ID> --decisao D-040 [--troca T-740] [--nota "..."]
                                      teste de função que o dono tirou: sai da regressão, fica no registro
     teclado <tela> <nota 0-5> [--obs "..."]
     diabo nota <<JSON                {nota, falhas[], corrigido}
     diabo barrada <<JSON             {ideia, motivo, fonte}
     plano [ajustar <<JSON {n, foco, telas[]}]
     buscar "texto"                   procura em achados, decisões, testes e ideias barradas
     ver <ID>                         mostra um item inteiro
     render                           refaz o MEMORIA.md

   Segurança: o repositório é PÚBLICO. Achado do tipo "seguranca" guarda no JSON só o mínimo (ID,
   gravidade, área, status); detalhe, reprodução e correção vão para .tribunal/privado/, fora do git. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

/* ---------------- argumentos e pastas ---------------- */
const ARGV = process.argv.slice(2), POS = [], OPT = {};
for (let i = 0; i < ARGV.length; i++) { const a = ARGV[i]; if (a.startsWith('--')) { const k = a.slice(2), v = ARGV[i + 1] !== undefined && !ARGV[i + 1].startsWith('--') ? ARGV[++i] : true; OPT[k] = v; } else POS.push(a); }
function raizRepo() {
  try { return execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch (e) { /* fora do git */ }
  let d = process.cwd(); for (let i = 0; i < 10; i++) { if (fs.existsSync(path.join(d, 'index.html'))) return d; const p = path.dirname(d); if (p === d) break; d = p; }
  return process.cwd();
}
const RAIZ = OPT.raiz ? path.resolve(OPT.raiz) : raizRepo(), DIR = path.join(RAIZ, '.tribunal'), ARQ = path.join(DIR, 'memoria.json'), PRIV = path.join(DIR, 'privado'), ARQ_PRIV = path.join(PRIV, 'seguranca.json');

/* ---------------- utilidades ---------------- */
const agora = () => new Date().toISOString();
const dataBR = iso => { try { return new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return iso || ''; } };
const diaBR = iso => dataBR(iso).slice(0, 10);
const semAcento = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function erro(msg, cod) { console.error('Memória: ' + msg); process.exit(cod || 1); }
function lerEntrada(obrigatoria) {
  if (process.stdin.isTTY) { if (obrigatoria) erro('mande os dados em JSON pela entrada padrão, ex.:  node memoria.cjs achado <<\'JSON\'\n{"tipo":"falha","tela":"peso","titulo":"...","severidade":"alta"}\nJSON'); return {}; }
  let t = ''; try { t = fs.readFileSync(0, 'utf8').trim(); } catch (e) { /* sem entrada */ }
  if (!t) { if (obrigatoria) erro('entrada vazia: mande os dados em JSON'); return {}; }
  try { return JSON.parse(t); } catch (e) { erro('JSON inválido na entrada (' + e.message + ')'); }
}
function gravarAtomico(f, txt) { fs.mkdirSync(path.dirname(f), { recursive: true }); const tmp = f + '.tmp'; fs.writeFileSync(tmp, txt); fs.renameSync(tmp, f); }
const fmtN = (pref, n) => pref + '-' + String(n).padStart(3, '0');
function proximoId(mem, pref) {
  const todos = [].concat(mem.achados, mem.decisoes, mem.testes, (mem.diabo && mem.diabo.barradas) || []).map(x => x.id || '');
  const n = todos.filter(id => id.startsWith(pref + '-')).map(id => parseInt(id.split('-')[1], 10) || 0);
  return fmtN(pref, (n.length ? Math.max.apply(null, n) : 0) + 1);
}

/* ---------------- vocabulário ---------------- */
const TIPOS = { falha: 'não funciona como deveria', teclado: 'navegação por teclado', layout: 'layout / visual', organizacao: 'organização da tela', util: 'utilidade duvidosa', melhoria: 'acréscimo para ficar mais eficiente', 'ideia-teste': 'ideia de teste', seguranca: 'segurança' };
const GRAV = ['critica', 'alta', 'media', 'baixa'];
const GRAV_TXT = { critica: 'crítica', alta: 'alta', media: 'média', baixa: 'baixa' };
const STATUS = {
  'a-validar': 'registrado, o Juiz ainda não confirmou', aberto: 'confirmado e não corrigido', contestado: 'o Diabo contestou: precisa de novo julgamento',
  rejeitado: 'o Juiz rejeitou (não é problema ou teste mal feito)', corrigido: 'correção feita, falta re-testar', verificado: 'correção confirmada por re-teste',
  decidido: 'o usuário decidiu manter como está (ver decisão)'
};
const ORIGENS = ['testador', 'juiz', 'auditor', 'inovador', 'diabo', 'redteam', 'usuario', 'preparacao', 'claude'];
const PRIVADOS = ['detalhe', 'esperado', 'obtido', 'evidencia', 'sugestao', 'reproducao', 'correcao', 'risco', 'cenarioAtaque'];
const TELAS = { painel: 'Painel do dia', triagem: 'Triagem', atacado: 'Pedidos de atacado', empilhador: 'Empilhador', separacao: 'Separação das lojas', peso: 'Pesagem', memoria: 'Memória de cálculo', pallets: 'Pallets 3D', folhas: 'Folhas e PDFs', expedicao: 'Expedição', exppainel: 'Painel da expedição', cpedidos: 'Controle de pedidos', divergencias: 'Divergências', colaboradores: 'Colaboradores', relatorios: 'Relatórios', contagem: 'Contagem de paletes', rendimento: 'Rendimento carne', inventario: 'Inventário', cadastros: 'Banco de tara e paletização', medias: 'Médias de caixa', seguranca: 'Segurança e login', pontuacao: 'Sistema de pontuação', historico: 'Histórico de dias', geral: 'App inteiro (menu, barra de cima, busca, login, tema)', tv: 'Modo TV' };

/* Plano padrão do ciclo: 10 rodadas + Red Team + relatório. O orquestrador pode ajustar (plano ajustar). */
const PLANO_PADRAO = () => [
  { n: 1, foco: 'Abertura e navegação geral + Painel do dia + Triagem', telas: ['geral', 'painel', 'triagem'] },
  { n: 2, foco: 'Pedidos de atacado + Empilhador + Separação das lojas', telas: ['atacado', 'empilhador', 'separacao'] },
  { n: 3, foco: 'Pesagem + Memória de cálculo', telas: ['peso', 'memoria'] },
  { n: 4, foco: 'Pallets 3D + Folhas e PDFs', telas: ['pallets', 'folhas'] },
  { n: 5, foco: 'Expedição (grade) + Painel da expedição + Modo TV', telas: ['expedicao', 'exppainel', 'tv'] },
  { n: 6, foco: 'Divergências + Controle de pedidos', telas: ['divergencias', 'cpedidos'] },
  { n: 7, foco: 'Contagem de paletes + Inventário + Rendimento carne', telas: ['contagem', 'inventario', 'rendimento'] },
  { n: 8, foco: 'Cadastros + Médias + Sistema de pontuação + Colaboradores + Relatórios', telas: ['cadastros', 'medias', 'pontuacao', 'colaboradores', 'relatorios'] },
  { n: 9, foco: 'Segurança e login + Histórico de dias + Backup + Novo dia', telas: ['seguranca', 'historico', 'geral'] },
  { n: 10, foco: 'Turno inteiro de ponta a ponta só com teclado + re-teste do que foi corrigido ou contestado', telas: ['geral'] }
];

function versaoApp() { try { const m = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8').match(/class="foot">\s*(v[\d.]+)/); return m ? m[1] : null; } catch (e) { return null; } }
function vazia() {
  return {
    versao: 1, criado: agora(), atualizado: agora(),
    app: { nome: 'NOX P2', versao: versaoApp(), rodaEm: 'Navegador (Chrome no PC do trabalho), PWA estático no GitHub Pages; dados no IndexedDB do navegador; nuvem no Firebase e cópia no Google Drive', endereco: 'https://thiagow766-cmd.github.io/nox-p2', repo: 'thiagow766-cmd/nox-p2 (público)' },
    ciclo: 1, plano: PLANO_PADRAO(), rodadas: [], achados: [], decisoes: [], testes: [], teclado: {}, diabo: { notas: [], barradas: [] }
  };
}
function ler() {
  if (!fs.existsSync(ARQ)) erro('ainda não há memória em ' + path.relative(process.cwd(), ARQ) + '. Rode: node memoria.cjs iniciar  (ou "recuperar", se ela existe em outra branch)');
  try { const m = JSON.parse(fs.readFileSync(ARQ, 'utf8')); m.diabo = m.diabo || { notas: [], barradas: [] }; m.teclado = m.teclado || {}; ['rodadas', 'achados', 'decisoes', 'testes'].forEach(k => { m[k] = m[k] || []; }); return m; }
  catch (e) { erro('memoria.json está quebrado (' + e.message + '). Veja o histórico do git: git log -p .tribunal/memoria.json'); }
}
function salvar(mem) { mem.atualizado = agora(); gravarAtomico(ARQ, JSON.stringify(mem, null, 1) + '\n'); fs.writeFileSync(path.join(DIR, 'MEMORIA.md'), render(mem)); }
function lerPriv() { try { return JSON.parse(fs.readFileSync(ARQ_PRIV, 'utf8')); } catch (e) { return {}; } }
function salvarPriv(p) { gravarAtomico(ARQ_PRIV, JSON.stringify(p, null, 1) + '\n'); }
const rodadaAberta = mem => [...mem.rodadas].reverse().find(r => !r.fim) || null;
const ultimaFechada = mem => [...mem.rodadas].reverse().find(r => r.fim) || null;
const acharItem = (mem, id) => [].concat(mem.achados, mem.decisoes, mem.testes, mem.rodadas, mem.diabo.barradas).find(x => x.id === id);

/* ---------------- parecidos (para não repetir achado) ---------------- */
const STOP = new Set('a o as os de da do das dos e em no na nos nas um uma uns umas para por com sem que se ao aos é nao mais muito pela pelo pelas pelos quando como tela campo'.split(' '));
const tokens = s => new Set(semAcento(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(w)));
function parecido(a, b) { const A = tokens(a), B = tokens(b); if (!A.size || !B.size) return 0; let i = 0; A.forEach(w => { if (B.has(w)) i++; }); return i / (A.size + B.size - i); }

/* ---------------- comandos ---------------- */
function iniciar() {
  fs.mkdirSync(DIR, { recursive: true });
  ['rodadas', 'cenarios', 'relatorios'].forEach(d => fs.mkdirSync(path.join(DIR, d), { recursive: true }));
  const gi = path.join(DIR, '.gitignore');
  if (!fs.existsSync(gi)) fs.writeFileSync(gi, '# repositório público: segurança em detalhe e evidências brutas ficam fora do git\nprivado/\nevidencias/\n.trava/\n*.tmp\n');
  const leia = path.join(DIR, 'LEIA-ME.md');
  if (!fs.existsSync(leia)) fs.writeFileSync(leia, [
    '# .tribunal: memória das skills Tribunal e Diabo', '',
    'Esta pasta guarda, entre uma rodada e outra, o que já foi testado, achado, corrigido e decidido no NOX P2.', '',
    '- `MEMORIA.md`: resumo legível, refeito sozinho a cada mudança. Comece por ele.',
    '- `memoria.json`: a fonte da memória. Só se mexe pelo script `.claude/skills/pandora/scripts/memoria.cjs`.',
    '- `rodadas/`: o relatório de cada rodada (o que cada agente disse e o que o Juiz decidiu).',
    '- `cenarios/`: os testes de teclado que dá para rodar de novo com o robô (regressão).',
    '- `relatorios/`: relatório final de cada ciclo, versão pública (segurança só em resumo).',
    '- `privado/` e `evidencias/`: **fora do git** (o repositório é público). Detalhes de segurança, fotos e rastros brutos.', '',
    'Nada aqui é usado pelo app: o GitHub Pages ignora pastas que começam com ponto e o service worker não as guarda.', ''
  ].join('\n'));
  if (fs.existsSync(ARQ)) { console.log('A memória já existe (' + path.relative(process.cwd(), ARQ) + '): nada foi apagado.'); const m = ler(); salvar(m); return; }
  salvar(vazia()); console.log('Memória criada em ' + path.relative(process.cwd(), DIR) + '/ (app ' + (versaoApp() || '?') + ').');
}

function abrirRodada() {
  const mem = ler(), tipo = OPT.tipo || 'tribunal'; if (['tribunal', 'diabo', 'redteam', 'relatorio'].indexOf(tipo) < 0) erro('tipo de rodada desconhecido: ' + tipo);
  if (OPT['novo-ciclo']) { mem.ciclo = (mem.ciclo || 1) + 1; mem.plano = PLANO_PADRAO(); }
  const doCiclo = mem.rodadas.filter(r => r.ciclo === mem.ciclo && r.tipo === tipo), n = doCiclo.length + 1;
  const pref = { tribunal: 'R', diabo: 'D', redteam: 'RT', relatorio: 'REL' }[tipo], id = 'C' + mem.ciclo + '-' + pref + String(n).padStart(tipo === 'tribunal' || tipo === 'diabo' ? 2 : 1, '0');
  if (tipo === 'tribunal' && n > 10) console.log('Atenção: o ciclo ' + mem.ciclo + ' já tem 10 rodadas. O fluxo pede Red Team e relatório agora (ou abra novo ciclo com --novo-ciclo).');
  const aberta = rodadaAberta(mem); if (aberta) console.log('Atenção: a rodada ' + aberta.id + ' ainda está aberta (feche com: rodada fechar ' + aberta.id + ').');
  const pl = tipo === 'tribunal' ? (mem.plano || []).find(p => p.n === n) : null;
  const app = versaoApp(), ult = ultimaFechada(mem);
  const focoProprio = OPT.foco && OPT.foco !== true ? OPT.foco : null, telasProprias = OPT.telas && OPT.telas !== true ? String(OPT.telas).split(',').map(t => t.trim()).filter(Boolean) : null;
  mem.rodadas.push({ id, ciclo: mem.ciclo, n, tipo, foco: focoProprio || (pl ? pl.foco : ''), telas: telasProprias || (focoProprio ? [] : pl ? pl.telas : []), inicio: agora(), fim: null, appVersao: app });
  if (app && mem.app) mem.app.versao = app;
  salvar(mem);
  console.log(id + (focoProprio ? ' · foco: ' + focoProprio + (pl ? ' (o plano previa: ' + pl.foco + ' — ajuste com "plano ajustar")' : '') : pl ? ' · foco do plano: ' + pl.foco : '') + (ult && ult.appVersao && app && ult.appVersao !== app ? '\nO app mudou de ' + ult.appVersao + ' para ' + app + ' desde ' + ult.id + ': re-teste o que mudou (git log).' : ''));
}

function fecharRodada() {
  const mem = ler(), id = POS[2], r = id ? mem.rodadas.find(x => x.id === id) : rodadaAberta(mem);
  if (!r) erro(id ? 'rodada ' + id + ' não existe' : 'não há rodada aberta');
  if (r.fim) console.log('A rodada ' + r.id + ' já estava fechada; atualizando o resumo.');
  const d = lerEntrada(true);
  ['resumo', 'testes', 'validos', 'refeitos', 'inconclusivos', 'proximos', 'arquivo'].forEach(k => { if (d[k] !== undefined) r[k] = d[k]; });
  r.achados = Array.from(new Set([].concat(r.achados || [], d.achados || [], mem.achados.filter(a => a.rodada === r.id).map(a => a.id))));
  if (d.teclado) Object.keys(d.teclado).forEach(t => registrarTeclado(mem, t, d.teclado[t].nota !== undefined ? d.teclado[t].nota : d.teclado[t], d.teclado[t].obs, r.id));
  if (!r.arquivo) { const f = path.join(DIR, 'rodadas', r.id + '.md'); if (fs.existsSync(f)) r.arquivo = 'rodadas/' + r.id + '.md'; }
  r.fim = agora(); salvar(mem);
  const prox = (mem.plano || []).find(p => p.n === r.n + 1);
  console.log('Rodada ' + r.id + ' fechada.' + (r.tipo === 'tribunal' && prox ? ' Próxima no plano: ' + prox.foco : r.tipo === 'tribunal' && r.n >= 10 ? ' Fim das 10 rodadas: agora o Red Team (rodada abrir --tipo redteam).' : ''));
  if (!r.arquivo) console.log('Falta o relatório da rodada: grave .tribunal/rodadas/' + r.id + '.md');
}

function registrarTeclado(mem, tela, nota, obs, rodada) {
  const n = Number(nota); if (!(n >= 0 && n <= 5)) erro('nota de teclado vai de 0 a 5 (veio ' + nota + ')');
  const t = mem.teclado[tela] = mem.teclado[tela] || { historico: [] };
  t.nota = n; if (obs) t.obs = obs; t.rodada = rodada || (rodadaAberta(mem) || {}).id || null; t.atualizado = agora(); t.historico.push({ rodada: t.rodada, nota: n });
}

function novoAchado() {
  const mem = ler(), d = lerEntrada(true);
  if (!d.titulo) erro('achado sem "titulo"');
  const tipo = d.tipo || 'falha'; if (!TIPOS[tipo]) erro('tipo "' + tipo + '" desconhecido. Use: ' + Object.keys(TIPOS).join(', '));
  const sev = semAcento(d.severidade || 'media'); if (GRAV.indexOf(sev) < 0) erro('severidade "' + d.severidade + '" desconhecida. Use: ' + GRAV.join(', '));
  const origem = d.origem || 'testador'; if (ORIGENS.indexOf(origem) < 0) erro('origem "' + origem + '" desconhecida. Use: ' + ORIGENS.join(', '));
  const st = d.status || 'a-validar'; if (!STATUS[st]) erro('status "' + st + '" desconhecido. Use: ' + Object.keys(STATUS).join(', '));
  const seg = tipo === 'seguranca';
  if (!d.forcar && !seg) {
    const vivos = mem.achados.filter(a => a.status !== 'rejeitado' && a.tipo !== 'seguranca' && (!d.tela || !a.tela || a.tela === d.tela));
    const p = vivos.map(a => ({ a, s: parecido(a.titulo + ' ' + (a.detalhe || ''), d.titulo + ' ' + (d.detalhe || '')) })).sort((x, y) => y.s - x.s)[0];
    if (p && p.s >= 0.5) { console.log('PARECIDO com ' + p.a.id + ' [' + p.a.status + ']: "' + p.a.titulo + '". Atualize esse (status/nota) ou mande de novo com "forcar": true.'); process.exit(3); }
  }
  const id = proximoId(mem, seg ? 'S' : 'F'), rod = d.rodada || (rodadaAberta(mem) || {}).id || null, quando = agora();
  const a = { id, tipo, tela: d.tela || null, titulo: d.titulo, severidade: sev, status: st, origem, rodada: rod, criado: quando, atualizado: quando, historico: [{ quando, status: st, por: origem, nota: 'registrado' }] };
  if (d.ref) a.ref = d.ref;
  if (seg) {
    a.titulo = d.tituloPublico || 'Achado de segurança (detalhes no relatório privado)';
    const priv = lerPriv(); priv[id] = { titulo: d.titulo, area: d.tela || null }; PRIVADOS.forEach(k => { if (d[k] !== undefined) priv[id][k] = d[k]; }); salvarPriv(priv);
  } else PRIVADOS.forEach(k => { if (d[k] !== undefined) a[k] = d[k]; });
  mem.achados.push(a); salvar(mem); console.log(id + (seg ? ' (detalhes em .tribunal/privado/, fora do git)' : ''));
}

function mudarStatus() {
  const mem = ler(), id = POS[1], st = POS[2]; if (!id || !st) erro('uso: status <ID> <status> [--por quem] [--nota "..."]');
  if (!STATUS[st]) erro('status "' + st + '" desconhecido. Use: ' + Object.keys(STATUS).join(', '));
  const a = mem.achados.find(x => x.id === id); if (!a) erro(id + ' não é um achado registrado');
  const quando = agora(), seg = a.tipo === 'seguranca', nota = OPT.nota && OPT.nota !== true ? String(OPT.nota) : '';
  if (st === 'decidido' && !OPT.decisao) console.log('Dica: ligue a uma decisão com --decisao D-00N (registre antes com "decisao").');
  const h = { quando, de: a.status, status: st, por: OPT.por && OPT.por !== true ? OPT.por : 'claude', rodada: (rodadaAberta(mem) || {}).id || null };
  if (OPT.decisao) h.decisao = OPT.decisao;
  // reclassificar (Juiz): gravidade, tipo e tela mudam junto com o status, e o antes/depois fica no histórico
  const muda = {};
  if (OPT.gravidade && OPT.gravidade !== true) { const g = semAcento(OPT.gravidade); if (GRAV.indexOf(g) < 0) erro('gravidade "' + OPT.gravidade + '" desconhecida. Use: ' + GRAV.join(', ')); if (g !== a.severidade) muda.severidade = [a.severidade, g]; }
  if (OPT.tipo && OPT.tipo !== true) { const t = OPT.tipo; if (!TIPOS[t]) erro('tipo "' + t + '" desconhecido. Use: ' + Object.keys(TIPOS).join(', '));
    if ((t === 'seguranca') !== seg) erro('não dá para mudar de/para "seguranca" aqui: o detalhe precisa ir (ou voltar) do relatório privado. Registre um achado novo e rejeite este como duplicado.');
    if (t !== a.tipo) muda.tipo = [a.tipo, t]; }
  if (OPT.tela && OPT.tela !== true && OPT.tela !== a.tela) muda.tela = [a.tela, OPT.tela];
  if (Object.keys(muda).length) { h.mudou = muda; Object.keys(muda).forEach(k => { a[k] = muda[k][1]; }); }
  if (nota) { if (seg) { const p = lerPriv(); p[id] = p[id] || {}; (p[id].notas = p[id].notas || []).push({ quando, status: st, nota }); salvarPriv(p); h.nota = '(nota no relatório privado)'; } else h.nota = nota; }
  a.historico.push(h); a.status = st; a.atualizado = quando; salvar(mem);
  console.log(id + ': ' + h.de + ' → ' + st + (h.mudou ? ' · ' + Object.keys(h.mudou).map(k => k + ' ' + h.mudou[k][0] + ' → ' + h.mudou[k][1]).join(' · ') : ''));
}

function novaDecisao() {
  const mem = ler(), d = lerEntrada(true); if (!d.texto) erro('decisão sem "texto"');
  const id = proximoId(mem, 'D'), quando = agora();
  mem.decisoes.push({ id, data: quando, criado: quando, atualizado: quando, texto: d.texto, por: d.por || 'usuario', motivo: d.motivo || '', ref: d.ref || [], rodada: d.rodada || (rodadaAberta(mem) || {}).id || null });
  salvar(mem); console.log(id);
}

function registrarTeste() {
  const mem = ler(), d = lerEntrada(true), quando = agora(), rod = d.rodada || (rodadaAberta(mem) || {}).id || null;
  const res = d.resultado || 'passou'; if (['passou', 'falhou', 'invalido', 'inconclusivo'].indexOf(res) < 0) erro('resultado: passou, falhou, invalido ou inconclusivo');
  let t = d.id ? mem.testes.find(x => x.id === d.id) : (d.cenario ? mem.testes.find(x => x.cenario === d.cenario) : null);
  if (!t) { if (!d.nome) erro('teste novo precisa de "nome"'); t = { id: proximoId(mem, 'T'), nome: d.nome, tela: d.tela || null, cenario: d.cenario || null, criado: quando, historico: [] }; mem.testes.push(t); }
  ['nome', 'tela', 'cenario', 'achados'].forEach(k => { if (d[k] !== undefined) t[k] = d[k]; });
  t.ultimo = { rodada: rod, resultado: res, juiz: d.juiz || null, obs: d.obs || '' }; t.historico.push(Object.assign({ quando }, t.ultimo)); t.atualizado = quando;
  salvar(mem); console.log(t.id + ' · ' + res + (d.juiz ? ' · juiz: ' + d.juiz : ''));
}

/** Teste de uma função que o dono mandou tirar: não falhou nem ficou inválido, só não existe mais o que testar. */
function aposentar() {
  const mem = ler(), ids = POS.slice(1), dec = OPT.decisao, quando = agora(); if (!ids.length || !dec || dec === true) erro('uso: aposentar <T-ID> [<T-ID>…] --decisao D-040 [--troca T-740] [--nota "…"]');
  if (!mem.decisoes.some(d => d.id === dec)) erro('decisão ' + dec + ' não existe: só o dono tira função'); const troca = typeof OPT.troca === 'string' ? OPT.troca : null; if (troca && !mem.testes.some(t => t.id === troca)) erro('teste ' + troca + ' não existe');
  ids.forEach(id => { const t = mem.testes.find(x => x.id === id); if (!t) erro(id + ' não é um teste registrado');
    t.ultimo = { rodada: (rodadaAberta(mem) || {}).id || null, resultado: 'aposentado', juiz: null, obs: 'Função tirada pelo dono (' + dec + ')' + (troca ? '; substituído por ' + troca : '') + (typeof OPT.nota === 'string' ? '. ' + OPT.nota : '') };
    t.historico.push(Object.assign({ quando }, t.ultimo)); t.atualizado = quando; });
  salvar(mem); console.log(ids.join(', ') + ' · aposentado (' + dec + ')');
}

function diabo() {
  const mem = ler(), sub = POS[1], d = lerEntrada(true), quando = agora(), rod = (rodadaAberta(mem) || {}).id || null;
  if (sub === 'nota') {
    const n = Number(d.nota); if (!(n >= 0 && n <= 10)) erro('nota de sinceridade vai de 0 a 10');
    mem.diabo.notas.push({ data: quando, rodada: rod, nota: n, falhas: d.falhas || [], corrigido: d.corrigido || '', resposta: d.resposta || '' }); salvar(mem);
    const L = mem.diabo.notas.slice(-10), media = L.reduce((t, x) => t + x.nota, 0) / L.length;
    console.log('nota ' + n + ' registrada · média das últimas ' + L.length + ': ' + media.toFixed(1));
  } else if (sub === 'barrada') {
    if (!d.ideia || !d.motivo) erro('ideia barrada precisa de "ideia" e "motivo"');
    const id = proximoId(mem, 'B'); mem.diabo.barradas.push({ id, data: quando, criado: quando, rodada: rod, ideia: d.ideia, motivo: d.motivo, fonte: d.fonte || '', alternativa: d.alternativa || '' }); salvar(mem); console.log(id);
  } else erro('uso: diabo nota | diabo barrada (com JSON na entrada)');
}

function plano() {
  const mem = ler();
  if (POS[1] === 'ajustar') { const d = lerEntrada(true); const p = mem.plano.find(x => x.n === d.n); if (!p) mem.plano.push({ n: d.n, foco: d.foco || '', telas: d.telas || [] }); else { if (d.foco) p.foco = d.foco; if (d.telas) p.telas = d.telas; } mem.plano.sort((a, b) => a.n - b.n); salvar(mem); }
  const feitas = mem.rodadas.filter(r => r.ciclo === mem.ciclo && r.tipo === 'tribunal');
  console.log('Plano do ciclo ' + mem.ciclo + ':'); mem.plano.forEach(p => { const r = feitas.find(x => x.n === p.n); console.log((r ? (r.fim ? '✓ ' : '… ') : '  ') + 'R' + String(p.n).padStart(2, '0') + ' ' + p.foco + ' [' + p.telas.join(', ') + ']'); });
  console.log('  Depois: Red Team (rodada abrir --tipo redteam) e relatório final (rodada abrir --tipo relatorio).');
}

function teclado() {
  const mem = ler(), tela = POS[1], nota = POS[2]; if (!tela || nota === undefined) erro('uso: teclado <tela> <nota 0-5> [--obs "..."]');
  registrarTeclado(mem, tela, nota, OPT.obs && OPT.obs !== true ? OPT.obs : '', null); salvar(mem); console.log('teclado ' + tela + ': ' + nota + '/5');
}

function buscar() {
  const mem = ler(), q = semAcento(POS.slice(1).join(' ')); if (!q) erro('uso: buscar "texto"');
  const tem = (...xs) => xs.some(x => semAcento(typeof x === 'string' ? x : JSON.stringify(x || '')).includes(q));
  const out = [];
  mem.achados.forEach(a => { if (tem(a.titulo, a.detalhe, a.tela, a.sugestao, a.rodada)) out.push(a.id + ' [' + a.status + '] ' + (a.tela || '') + ': ' + a.titulo + (a.rodada ? ' (' + a.rodada + ')' : '')); });
  mem.decisoes.forEach(d => { if (tem(d.texto, d.motivo)) out.push(d.id + ' ' + diaBR(d.data) + ': ' + d.texto); });
  mem.testes.forEach(t => { if (tem(t.nome, t.tela, t.cenario, (t.ultimo || {}).rodada)) out.push(t.id + ' [' + ((t.ultimo || {}).resultado || '-') + '] ' + t.nome + ((t.ultimo || {}).rodada ? ' (' + t.ultimo.rodada + ')' : '')); });
  mem.diabo.barradas.forEach(b => { if (tem(b.ideia, b.motivo)) out.push(b.id + ' (barrada) ' + b.ideia + ' — ' + b.motivo); });
  console.log(out.length ? out.join('\n') : 'Nada sobre "' + POS.slice(1).join(' ') + '" na memória.');
}

function ver() {
  const mem = ler(), id = POS[1], it = id && acharItem(mem, id); if (!it) erro('não achei ' + id);
  const o = JSON.parse(JSON.stringify(it)); if (it.tipo === 'seguranca') { const p = lerPriv()[id]; o.privado = p || '(sem detalhes nesta máquina: o relatório privado não vai para o git)'; }
  console.log(JSON.stringify(o, null, 1));
}

/* ---------------- resumo para começar a rodada ---------------- */
function resumo() {
  const mem = ler(), A = mem.achados, ab = rodadaAberta(mem), ul = ultimaFechada(mem), completo = !!OPT.completo, L = [];
  const trib = mem.rodadas.filter(r => r.ciclo === mem.ciclo && r.tipo === 'tribunal'), proxN = trib.filter(r => r.fim).length + 1, prox = mem.plano.find(p => p.n === proxN);
  L.push('NOX P2 · memória da Pandora/Diabo · ciclo ' + mem.ciclo + ' · app ' + (versaoApp() || mem.app.versao || '?') + ' · atualizada ' + dataBR(mem.atualizado));
  if (ab) L.push('RODADA ABERTA: ' + ab.id + ' (' + ab.tipo + ') — ' + (ab.foco || 'sem foco') + ' — começou ' + dataBR(ab.inicio));
  if (ul) L.push('Última fechada: ' + ul.id + ' — ' + (ul.resumo || ul.foco || '').slice(0, 220));
  if (proxN <= 10 && prox) L.push('Próxima do plano: R' + String(proxN).padStart(2, '0') + ' — ' + prox.foco); else if (proxN > 10) {
    const rt = mem.rodadas.find(r => r.ciclo === mem.ciclo && r.tipo === 'redteam' && r.fim), rel = mem.rodadas.find(r => r.ciclo === mem.ciclo && r.tipo === 'relatorio' && r.fim);
    L.push(!rt ? 'As 10 rodadas acabaram: falta o RED TEAM.' : !rel ? 'Red Team feito: falta o RELATÓRIO FINAL.' : 'Ciclo ' + mem.ciclo + ' completo. Novo ciclo: rodada abrir --novo-ciclo');
  }
  const conta = s => A.filter(a => a.status === s).length;
  L.push('Achados: ' + Object.keys(STATUS).map(s => conta(s) + ' ' + s).filter(t => !/^0 /.test(t)).join(' · ') + (A.length ? '' : 'nenhum ainda'));
  const ord = (a, b) => GRAV.indexOf(a.severidade) - GRAV.indexOf(b.severidade);
  const lista = (titulo, filtro, max) => { const xs = A.filter(filtro).sort(ord); if (!xs.length) return; L.push('', titulo + ' (' + xs.length + '):'); xs.slice(0, completo ? 999 : max).forEach(a => L.push('- [' + GRAV_TXT[a.severidade] + '] ' + a.id + ' ' + (a.tela || '') + ': ' + a.titulo + (a.status === 'contestado' || a.status === 'corrigido' ? '' : ' (' + a.status + ')'))); if (!completo && xs.length > max) L.push('  … mais ' + (xs.length - max) + ' (use --completo)'); };
  lista('Contestados pelo Diabo: julgar de novo', a => a.status === 'contestado', 10);
  lista('Corrigidos: re-testar e marcar verificado', a => a.status === 'corrigido', 10);
  lista('A validar: o Juiz ainda não viu', a => a.status === 'a-validar', 10);
  lista('Abertos', a => a.status === 'aberto', 15);
  const dec = mem.decisoes.slice(completo ? 0 : -8); if (dec.length) { L.push('', 'Decisões (não re-discutir sem fato novo):'); dec.forEach(d => L.push('- ' + d.id + ' ' + diaBR(d.data) + ': ' + d.texto + (d.motivo ? ' — ' + d.motivo : ''))); }
  const fal = mem.testes.filter(t => t.ultimo && ['passou', 'aposentado'].indexOf(t.ultimo.resultado) < 0); if (fal.length) { L.push('', 'Testes que não passaram na última vez (rodar de novo):'); fal.slice(0, completo ? 999 : 10).forEach(t => L.push('- ' + t.id + ' [' + t.ultimo.resultado + '] ' + t.nome + (t.cenario ? ' → ' + t.cenario : ''))); }
  const tk = Object.keys(mem.teclado); if (tk.length) L.push('', 'Teclado (nota 0–5): ' + tk.map(t => t + ' ' + mem.teclado[t].nota).join(' · '));
  const nd = mem.diabo.notas; if (nd.length) { const u = nd.slice(-10); L.push('', 'Diabo: média de sinceridade ' + (u.reduce((t, x) => t + x.nota, 0) / u.length).toFixed(1) + ' (últimas ' + u.length + ')' + (u[u.length - 1].falhas.length ? ' · última falha: ' + u[u.length - 1].falhas.join('; ') : '')); }
  if (mem.diabo.barradas.length) { L.push('Ideias barradas (não propor de novo sem fato novo): ' + mem.diabo.barradas.slice(-6).map(b => b.id + ' ' + b.ideia).join(' · ')); }
  if (fs.existsSync(path.join(RAIZ, 'claude', 'app_p2_decisoes.md'))) L.push('', 'Decisões do projeto (anteriores ao Tribunal): claude/app_p2_decisoes.md. Inclui "Ideias recusadas por agora".');
  console.log(L.join('\n'));
}

/* ---------------- MEMORIA.md ---------------- */
function render(mem) {
  const A = mem.achados, L = [], cel = s => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const ord = (a, b) => GRAV.indexOf(a.severidade) - GRAV.indexOf(b.severidade) || a.id.localeCompare(b.id);
  L.push('# Memória do Tribunal e do Diabo · NOX P2', '');
  L.push('> Refeito sozinho por `.claude/skills/pandora/scripts/memoria.cjs`. **Não edite à mão**: a fonte é `memoria.json`.', '');
  L.push('Atualizada em ' + dataBR(mem.atualizado) + ' · app ' + (mem.app.versao || '?') + ' · ciclo ' + mem.ciclo + ' · ' + A.length + ' achado(s), ' + mem.decisoes.length + ' decisão(ões), ' + mem.testes.length + ' teste(s) salvos', '');
  const ab = rodadaAberta(mem), ul = ultimaFechada(mem), trib = mem.rodadas.filter(r => r.ciclo === mem.ciclo && r.tipo === 'tribunal' && r.fim);
  L.push('## Onde paramos', '');
  if (ab) L.push('- **Rodada aberta:** ' + ab.id + ' · ' + (ab.foco || '') + ' (começou ' + dataBR(ab.inicio) + ')');
  if (ul) L.push('- **Última fechada:** ' + ul.id + ' · ' + cel(ul.resumo || ul.foco || ''));
  const prox = mem.plano.find(p => p.n === trib.length + 1);
  L.push('- **Rodadas do Tribunal no ciclo:** ' + trib.length + ' de 10' + (prox ? ' · próxima: R' + String(prox.n).padStart(2, '0') + ' (' + prox.foco + ')' : ' · próximas etapas: Red Team e relatório final'));
  L.push('');
  const tabela = (titulo, xs) => { if (!xs.length) return; L.push('## ' + titulo + ' (' + xs.length + ')', '', '| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |', '|---|---|---|---|---|---|---|'); xs.sort(ord).forEach(a => L.push('| ' + a.id + ' | ' + GRAV_TXT[a.severidade] + ' | ' + cel(TELAS[a.tela] || a.tela || '-') + ' | ' + cel(TIPOS[a.tipo] || a.tipo) + ' | ' + cel(a.titulo) + ' | ' + a.status + ' | ' + (a.rodada || '-') + ' |')); L.push(''); };
  const naoSeg = A.filter(a => a.tipo !== 'seguranca');
  tabela('Contestados (julgar de novo)', naoSeg.filter(a => a.status === 'contestado'));
  tabela('Corrigidos aguardando re-teste', naoSeg.filter(a => a.status === 'corrigido'));
  tabela('A validar pelo Juiz', naoSeg.filter(a => a.status === 'a-validar'));
  tabela('Abertos', naoSeg.filter(a => a.status === 'aberto'));
  tabela('Verificados (corrigidos e re-testados)', naoSeg.filter(a => a.status === 'verificado'));
  tabela('Decididos (o usuário escolheu manter)', naoSeg.filter(a => a.status === 'decidido'));
  tabela('Rejeitados pelo Juiz', naoSeg.filter(a => a.status === 'rejeitado'));
  const seg = A.filter(a => a.tipo === 'seguranca');
  if (seg.length) { L.push('## Segurança (' + seg.length + ')', '', 'Só o mínimo aqui, porque o repositório é público. Detalhes, reprodução e correção ficam em `.tribunal/privado/` (fora do git) e no relatório entregue ao dono do app.', '', '| ID | Gravidade | Área | Status | Rodada |', '|---|---|---|---|---|'); seg.sort(ord).forEach(a => L.push('| ' + a.id + ' | ' + GRAV_TXT[a.severidade] + ' | ' + cel(a.tela || '-') + ' | ' + a.status + ' | ' + (a.rodada || '-') + ' |')); L.push(''); }
  if (mem.decisoes.length) { L.push('## Decisões', '', '| ID | Data | Decisão | Por | Motivo | Ref. |', '|---|---|---|---|---|---|'); mem.decisoes.forEach(d => L.push('| ' + d.id + ' | ' + diaBR(d.data) + ' | ' + cel(d.texto) + ' | ' + cel(d.por) + ' | ' + cel(d.motivo) + ' | ' + cel((d.ref || []).join(', ')) + ' |')); L.push(''); }
  if (mem.testes.length) { L.push('## Testes salvos (último resultado)', '', '| ID | Tela | Teste | Resultado | Juiz | Rodada | Cenário |', '|---|---|---|---|---|---|---|'); mem.testes.forEach(t => { const u = t.ultimo || {}; L.push('| ' + t.id + ' | ' + cel(TELAS[t.tela] || t.tela || '-') + ' | ' + cel(t.nome) + ' | ' + (u.resultado || '-') + ' | ' + (u.juiz || '-') + ' | ' + (u.rodada || '-') + ' | ' + cel(t.cenario || '-') + ' |'); }); L.push(''); }
  const tk = Object.keys(mem.teclado); if (tk.length) { L.push('## Teclado por tela (nota 0 a 5)', '', '| Tela | Nota | Observação | Rodada |', '|---|---|---|---|'); tk.sort().forEach(t => L.push('| ' + cel(TELAS[t] || t) + ' | ' + mem.teclado[t].nota + ' | ' + cel(mem.teclado[t].obs || '') + ' | ' + (mem.teclado[t].rodada || '-') + ' |')); L.push(''); }
  const nd = mem.diabo.notas, bb = mem.diabo.barradas;
  if (nd.length || bb.length) {
    L.push('## Diabo', '');
    if (nd.length) { const u = nd.slice(-10); L.push('- Média de sinceridade (últimas ' + u.length + '): **' + (u.reduce((t, x) => t + x.nota, 0) / u.length).toFixed(1) + '/10**'); nd.slice(-5).forEach(n => L.push('  - ' + dataBR(n.data) + ': ' + n.nota + '/10' + (n.falhas.length ? ' · ' + cel(n.falhas.join('; ')) : '') + (n.corrigido ? ' · corrigido: ' + cel(n.corrigido) : ''))); }
    if (bb.length) { L.push('', '| ID | Data | Ideia barrada | Motivo | Fonte |', '|---|---|---|---|---|'); bb.forEach(b => L.push('| ' + b.id + ' | ' + diaBR(b.data) + ' | ' + cel(b.ideia) + ' | ' + cel(b.motivo) + ' | ' + cel(b.fonte) + ' |')); }
    L.push('');
  }
  if (mem.rodadas.length) { L.push('## Rodadas', '', '| Rodada | Tipo | Foco | Testes (válidos / refeitos) | Achados | Fechada | Relatório |', '|---|---|---|---|---|---|---|'); mem.rodadas.forEach(r => L.push('| ' + r.id + ' | ' + r.tipo + ' | ' + cel(r.foco) + ' | ' + (r.testes !== undefined ? r.testes + ' (' + (r.validos || 0) + ' / ' + (r.refeitos || 0) + ')' : '-') + ' | ' + cel((r.achados || []).join(', ')) + ' | ' + (r.fim ? dataBR(r.fim) : 'aberta') + ' | ' + (r.arquivo ? '[' + r.id + '](' + r.arquivo + ')' : '-') + ' |')); L.push(''); }
  L.push('## Plano do ciclo ' + mem.ciclo, ''); mem.plano.forEach(p => { const r = mem.rodadas.find(x => x.ciclo === mem.ciclo && x.tipo === 'tribunal' && x.n === p.n); L.push('- ' + (r && r.fim ? '✅' : r ? '⏳' : '⬜') + ' R' + String(p.n).padStart(2, '0') + ': ' + p.foco); });
  L.push('- ⬜ Red Team (segurança) · ⬜ Relatório final revisado', '');
  return L.join('\n');
}

/* ---------------- juntar memória de outras branches ---------------- */
function git(args, bin) { return execFileSync('git', args, { cwd: RAIZ, encoding: bin ? undefined : 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }); }
function juntar(base, outra, origem) {
  const rel = { novos: 0, atualizados: 0, renumerados: 0 };
  for (const chave of ['achados', 'decisoes', 'testes', 'rodadas']) {
    const idx = new Map(base[chave].map(x => [x.id, x]));
    for (const it of outra[chave] || []) {
      const ja = idx.get(it.id);
      if (!ja) { base[chave].push(it); idx.set(it.id, it); rel.novos++; continue; }
      const mesmo = chave === 'rodadas' ? ja.inicio === it.inicio : ja.criado === it.criado;
      if (mesmo) { if ((it.atualizado || it.fim || '') > (ja.atualizado || ja.fim || '')) { Object.assign(ja, it); rel.atualizados++; } continue; }
      const novoId = chave === 'rodadas' ? it.id + 'b' : proximoId(base, it.id.split('-')[0]);
      const n = Object.assign({}, it, { id: novoId, renumeradoDe: it.id + ' (' + origem + ')' }); base[chave].push(n); idx.set(novoId, n); rel.renumerados++;
    }
  }
  const chaveNota = n => n.data + '|' + n.nota, notas = new Set(base.diabo.notas.map(chaveNota));
  (outra.diabo && outra.diabo.notas || []).forEach(n => { if (!notas.has(chaveNota(n))) { base.diabo.notas.push(n); rel.novos++; } });
  const barr = new Map(base.diabo.barradas.map(b => [b.id, b]));
  (outra.diabo && outra.diabo.barradas || []).forEach(b => { const j = barr.get(b.id); if (!j) { base.diabo.barradas.push(b); rel.novos++; } else if (j.data !== b.data) { base.diabo.barradas.push(Object.assign({}, b, { id: proximoId(base, 'B'), renumeradoDe: b.id })); rel.renumerados++; } });
  Object.keys(outra.teclado || {}).forEach(t => { const o = outra.teclado[t], b = base.teclado[t]; if (!b || (o.atualizado || '') > (b.atualizado || '')) { base.teclado[t] = o; rel.atualizados++; } });
  base.diabo.notas.sort((a, b) => a.data.localeCompare(b.data)); base.rodadas.sort((a, b) => (a.inicio || '').localeCompare(b.inicio || ''));
  if ((outra.ciclo || 1) > (base.ciclo || 1)) { base.ciclo = outra.ciclo; base.plano = outra.plano; }
  return rel;
}
function recuperar() {
  try { git(['fetch', 'origin', '--prune', '--quiet']); } catch (e) { console.log('Sem acesso ao GitHub agora (git fetch falhou): fico só com a memória desta pasta.'); }
  let refs = []; try { refs = git(['for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin']).split('\n').map(s => s.trim()).filter(r => r && !/\/HEAD$/.test(r) && r !== 'origin'); } catch (e) { /* sem remoto */ }
  const fontes = [];
  for (const r of refs) { try { fontes.push({ ref: r, mem: JSON.parse(git(['show', r + ':.tribunal/memoria.json'])) }); } catch (e) { /* branch sem memória */ } }
  const temLocal = fs.existsSync(ARQ);
  if (!fontes.length) { console.log(temLocal ? 'Nenhuma outra branch tem memória: fica a desta pasta.' : 'Nenhuma branch tem memória ainda. Rode: node memoria.cjs iniciar'); return; }
  fontes.sort((a, b) => (b.mem.atualizado || '').localeCompare(a.mem.atualizado || ''));
  let base; if (temLocal) base = ler(); else { base = fontes[0].mem; base.diabo = base.diabo || { notas: [], barradas: [] }; base.teclado = base.teclado || {}; console.log('Memória trazida de ' + fontes[0].ref + ' (a mais nova).'); }
  let mudou = !temLocal;
  for (const f of fontes) { if (!temLocal && f === fontes[0]) continue; const r = juntar(base, f.mem, f.ref); if (r.novos || r.atualizados || r.renumerados) { mudou = true; console.log(f.ref + ': ' + r.novos + ' novo(s), ' + r.atualizados + ' atualizado(s), ' + r.renumerados + ' renumerado(s)'); } }
  if (!fs.existsSync(DIR)) iniciarPastas();
  let arquivos = 0;
  for (const f of fontes) {
    let lista = []; try { lista = git(['ls-tree', '-r', '--name-only', f.ref, '--', '.tribunal/rodadas', '.tribunal/cenarios', '.tribunal/relatorios', '.tribunal/LEIA-ME.md', '.tribunal/.gitignore']).split('\n').filter(Boolean); } catch (e) { /* nada */ }
    for (const p of lista) { const dest = path.join(RAIZ, p); if (fs.existsSync(dest)) continue; fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.writeFileSync(dest, git(['show', f.ref + ':' + p], true)); arquivos++; }
  }
  if (mudou) salvar(base);   // sem novidade não regrava (evita mudança só de data no git)
  console.log((mudou ? 'Memória junta' : 'Memória já estava em dia') + ' (' + base.achados.length + ' achados, ' + base.rodadas.length + ' rodadas).' + (arquivos ? ' ' + arquivos + ' arquivo(s) de rodadas/cenários/relatórios trazidos.' : ''));
}
function iniciarPastas() { ['rodadas', 'cenarios', 'relatorios'].forEach(d => fs.mkdirSync(path.join(DIR, d), { recursive: true })); }

/** Acrescenta uma observação ao histórico de um achado, sem mudar o status (ex.: "o Diabo também viu isso"). */
function nota() {
  const mem = ler(), id = POS[1], txt = POS.slice(2).join(' ') || (OPT.nota !== true && OPT.nota) || ''; if (!id || !txt) erro('uso: nota <ID> "texto" [--por quem]');
  const a = mem.achados.find(x => x.id === id); if (!a) erro(id + ' não é um achado registrado');
  const quando = agora(), por = OPT.por && OPT.por !== true ? OPT.por : 'claude';
  if (a.tipo === 'seguranca') { const p = lerPriv(); p[id] = p[id] || {}; (p[id].notas = p[id].notas || []).push({ quando, por, nota: txt }); salvarPriv(p); a.historico.push({ quando, status: a.status, por, nota: '(nota no relatório privado)' }); }
  else a.historico.push({ quando, status: a.status, por, nota: txt });
  a.atualizado = quando; salvar(mem); console.log(id + ': nota acrescentada');
}

/* ---------------- trava: vários agentes gravam ao mesmo tempo ---------------- */
const TRAVA = path.join(DIR, '.trava');
function travar() {
  if (!fs.existsSync(DIR)) return () => {};
  const fim = Date.now() + 20000;
  for (;;) {
    try { fs.mkdirSync(TRAVA); break; } catch (e) {
      try { if (Date.now() - fs.statSync(TRAVA).mtimeMs > 30000) { fs.rmdirSync(TRAVA); continue; } } catch (e2) { continue; }   // trava esquecida por um processo que morreu
      if (Date.now() > fim) erro('a memória está travada por outro processo há muito tempo (apague .tribunal/.trava se ninguém estiver gravando)');
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120);
    }
  }
  let solta = false; const soltar = () => { if (!solta) { solta = true; try { fs.rmdirSync(TRAVA); } catch (e) { /* já solta */ } } };
  process.on('exit', soltar); return soltar;
}

/* ---------------- principal ---------------- */
const CMD = POS[0];
const MAPA = {
  iniciar, recuperar, resumo, render: () => { const m = ler(); salvar(m); console.log('MEMORIA.md refeito.'); },
  rodada: () => (POS[1] === 'abrir' ? abrirRodada() : POS[1] === 'fechar' ? fecharRodada() : erro('uso: rodada abrir | rodada fechar')),
  achado: novoAchado, status: mudarStatus, nota, decisao: novaDecisao, teste: registrarTeste, aposentar, teclado, diabo, plano, buscar, ver
};
if (!MAPA[CMD]) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 28).join('\n').replace(/^ {0,3}/gm, '')); process.exit(CMD ? 1 : 0); }
const SO_LEITURA = { resumo: 1, buscar: 1, ver: 1 };
if (!SO_LEITURA[CMD] && !(CMD === 'plano' && POS[1] !== 'ajustar')) travar();
MAPA[CMD]();
