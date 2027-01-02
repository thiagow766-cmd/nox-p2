# A rodada · o Tribunal, para o dia a dia

O Tribunal usa o app como a equipe usa no turno da noite (só teclado, dados de verdade, com pressa) e **julga o próprio teste
antes de acreditar nele**. Quem escreveu o teste não julga o próprio teste, e quem julgou é contestado por outro: por isso cada
papel é um agente separado. Antes daqui, a etapa 0 e as regras da [SKILL.md](../SKILL.md).

Índice: a rodada (abrir, base, reconhecimento, Testador, Juiz, Auditor/Diabo/Inovador, teclado, fechar, contar) · Red Team ·
o turno com a equipe · relatório final.

## A rodada (R01 a R10)

O plano padrão está na memória (`memoria.cjs plano`): R01 abertura e navegação geral, Painel e Triagem
… R09 segurança e login, histórico, backup e novo dia; R10 o turno inteiro de ponta a ponta mais o
re-teste do que foi corrigido ou contestado. Se o usuário pedir outra coisa, a rodada segue o pedido
(`--foco`, `--telas`) e o plano é ajustado (`plano ajustar`) para nenhuma tela ficar sem rodada.

### 1. Abrir
`rodada abrir` imprime o ID (ex.: `C1-R03`) e o foco. Se o `resumo` mostrar **RODADA ABERTA** de uma
sessão que caiu no meio, continue essa: veja o que já foi gravado com o ID dela (`buscar <ID>` acha achados e testes da rodada, `resumo
--completo`) e o rascunho em `.tribunal/rodadas/<ID>.md`, se existir.

### 2. Linha de base (você)
`robo.cjs testes`, `robo.cjs sorteio` e `robo.cjs regressao --gravar`. No sorteio, use uma semente nova
por rodada (`--semente <número da rodada>`): a mesma semente repete as mesmas sequências. O que **piorou** (passava e agora falha) é regressão:
registre achado `alta` (ou `critica`, se mexe em dado), `origem: claude`, e mande para o Juiz.

### 3. Reconhecimento (você)
Para cada tela da rodada: `robo.cjs mapa '#tela'` e `robo.cjs tabelas '#tela'` (com `--prep amostra`
quando a tela precisa de pedido carregado). Junte as saídas num arquivo
(`.tribunal/evidencias/<ID>-reconhecimento.txt`) para entregar aos agentes.

### 4. Testador
Um Testador por tela, até 3 ao mesmo tempo. Mande: ID da rodada, tela (endereço e nome), arquivo do
reconhecimento, achados e testes já existentes daquela tela, e o que a regressão mostrou. Ele grava os
cenários em `.tribunal/cenarios/<ID>/`, roda, registra achados e devolve o relatório: positivos,
negativos (cada um com rastro), cenários e resultados.

### 5. Juiz
Mande os relatórios dos Testadores e as pendências do `resumo` (contestados, a validar, corrigidos,
testes que pioraram). Para cada teste o Juiz dá **VÁLIDO**, **VÁLIDO COM RESSALVA** ou **REFAZER**
(dizendo exatamente o que refazer) e grava o teste; para cada pendência decide `aberto`, `rejeitado`
ou `verificado`, com o motivo. A régua dele está em `.claude/agents/tribunal-juiz.md`.

Teste com REFAZER volta ao Testador com o motivo do Juiz, no máximo 2 vezes. Na terceira, o Juiz grava
`inconclusivo` e o que faltou vira `ideia-teste` para a próxima rodada. Isso evita rodada infinita sem
esconder que o teste não ficou bom.

### 6. Auditor, Diabo e Inovador (em paralelo)
- **Auditor**: telas da rodada, reconhecimento, relatórios do Testador e veredictos do Juiz. Procura o
  que ninguém testou e o que funciona diferente do que `claude/app_p2_decisoes.md` diz.
- **Diabo**: veredictos do Juiz, testes que passaram (com os cenários) e achados rejeitados. Contesta
  com evidência, tenta furar o que passou e força o pior cenário de cada função da rodada.
- **Inovador**: resumo da rodada, decisões e ideias recusadas/barradas. Propõe testes que faltam e
  melhorias de layout, organização e segurança, com fonte quando vier de fora.

O que o Diabo contestar e o que o Auditor e o Inovador registrarem (`a-validar`) o Juiz julga no
passo 5 da rodada seguinte; na R10, julgue antes do Red Team (chame o Juiz de novo só para isso).

### 7. Teclado: avaliar e implementar
Dê a nota 0–5 de cada tela da rodada pela régua de [references/teclado.md](teclado.md)
(`memoria.cjs teclado <tela> <nota> --obs "o que falta para a próxima nota"`).

Implementar faz parte do pedido do dono ("avalie e implemente"). A cada rodada, corrija os achados de
**teclado** confirmados pelo Juiz nas telas da rodada, do mais grave para o menos, seguindo o "Como
implementar" da referência: na branch de trabalho, com cenário que passa a passar, `robo.cjs testes`
sem falha, `robo.cjs sorteio` sem falha nova, versão nova (`index.html` e `sw.js`), linha em `claude/app_p2_decisoes.md`, e
`status F-… corrigido`. Quem marca `verificado` é o Juiz. Mudança grande de comportamento (ex.: trocar
o que o Enter faz em todas as tabelas) passa antes pelo dono, com as opções e a recomendação.
Correção que não é de teclado (falha de cálculo, layout) só quando o dono pedir.

### 8. Fechar e salvar
1. Escreva `.tribunal/rodadas/<ID>.md` pelo modelo de [references/relatorio.md](relatorio.md)
   (curto, sem detalhe de segurança).
2. Feche: `rodada fechar <<JSON` com `resumo` (2 a 3 frases), `testes`, `validos`, `refeitos`,
   `inconclusivos`, `achados` (IDs da rodada), `teclado` (`{"peso": {"nota": 3, "obs": "…"}}`) e
   `proximos` (o que a próxima rodada precisa fazer primeiro).
3. Confira `git status`: nada de `.tribunal/privado/` ou `.tribunal/evidencias/` pode aparecer. Faça o
   commit de `.tribunal/`, `.claude/` e do que mudou no app, com mensagem
   `Tribunal <ID>: <resumo sem detalhe de segurança>`, e `git push -u origin <branch de trabalho>`
   (se falhar por rede, tente de novo com espera crescente, até 4 vezes).

### 9. Contar ao usuário
Curto e em ordem de importância: o que foi testado, o que está grave (com a consequência no turno), o
que foi corrigido na branch e espera a aprovação dele, e o que só ele pode decidir. Pergunte só o que
muda o próximo passo. Não diga "tudo certo" sem teste válido que mostre.

## Depois da R10: Red Team

`rodada abrir --tipo redteam`. Mande ao `tribunal-redteam` as regras e o roteiro de
[references/seguranca.md](seguranca.md), a lista de telas e o que as 10 rodadas acharam em
importação, login, permissões e backup. Tudo na cópia local; nada de Firebase, Drive, login do Google
ou endereço publicado. Os achados vão como `tipo: seguranca` (o detalhe vai sozinho para o privado).
Depois o Juiz confere cada achado (a prova é reproduzível na cópia local?) e o Diabo procura o que
ficou de fora. Feche a rodada e faça o commit (só a parte pública).

## O turno com a equipe

Um turno inteiro com gente trabalhando junto em PCs diferentes, críticas à pontuação e revisão do CEO. Rode quando o
dono pedir, antes de publicar mudança em nuvem, Drive, login, pontos ou Expedição, e uma vez por ciclo.
Ordem, papéis e lista do que pode acontecer: [references/equipe.md](equipe.md).

1. `rodada abrir --foco "turno com a equipe"`. Rode primeiro `equipe sorteio` e os roteiros de `.tribunal/cenarios/equipe/`:
   o que falhar aí já é achado e entra no pedido dos agentes.
2. Gestor; depois a Equipe em paralelo (até 3 por vez, funções diferentes, uma delas pessoa nova); depois o Gestor de novo
   (SendMessage) para juntar as críticas.
3. Juiz valida cada falha rodando o roteiro; Diabo tenta perder dado nos roteiros que passaram; Red Team tenta apagar ou
   levar dados usando PC desatualizado, pessoa tirada da equipe e outra conta do Google (detalhe só no privado).
4. CEO revê tudo, item por item. Mudança de pontuação ou permissão é sempre decisão do dono: leve no máximo 3 perguntas.
5. Feche como as outras rodadas, e conte ao dono primeiro o que perde dado, depois o que a equipe tem razão.

## Relatório final

`rodada abrir --tipo relatorio`. Monte o relatório único pelo modelo de
[references/relatorio.md](relatorio.md), a partir da memória e dos relatórios de rodada.
Passe o rascunho ao Juiz (toda afirmação tem ID ou evidência?) e ao Diabo (suavização, omissão, pior
cenário esquecido), corrija, e gere as duas versões: completa em `.tribunal/privado/` (entregue ao dono
como arquivo; não publique) e pública em `.tribunal/relatorios/` (vai para o git). Feche a rodada e faça
o commit. Um ciclo novo começa com `rodada abrir --novo-ciclo`.

