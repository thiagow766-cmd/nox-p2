---
name: tribunal
description: Audita e testa o NOX P2 (app da expedição noturna deste repositório) em rodadas, com agentes de papéis fixos: Testador (só teclado), Juiz, Auditor, Inovador, Diabo, Red Team (segurança, só na cópia local) e o turno com a equipe (Gestor, conferentes e CEO em vários computadores ao mesmo tempo), com memória em .tribunal/ e relatório revisado. Use sempre que o usuário pedir para testar, auditar ou revisar o app ou uma tela, "rodar o tribunal", "fazer a próxima rodada", re-testar o que foi corrigido, melhorar a navegação por teclado, procurar falhas de segurança, testar nuvem, Google Drive, backup, recuperação ou app desatualizado, investigar lançamento que sumiu ou PC diferente do outro, simular um turno com a equipe, criticar a pontuação, saber o que já foi testado, achado ou decidido, ou gerar o relatório, mesmo que não diga "Tribunal". Para a bateria completa com quatro linhas, invasores, programadores e tribunais, ou quando ele disser Pandora, use a skill pandora.
---

# Tribunal · auditoria do NOX P2 em rodadas, só com teclado

O Tribunal usa o app como a equipe usa no turno da noite (só teclado, dados de verdade, com pressa)
e **julga o próprio teste antes de acreditar nele**. Cada papel é um agente separado porque
independência é o ponto: quem escreveu o teste não consegue julgá-lo com isenção, e quem julgou não
consegue duvidar de si mesmo. Tudo o que se testa, acha, corrige e decide vai para a memória em
`.tribunal/`, para a rodada seguinte (mesmo em outra sessão, em outra máquina) começar de onde a
anterior parou.

O dono do app é supervisor, não programador: fale com ele em português simples, com números e
consequências ("o app gravou 20012 caixas no lugar de 12"), nunca com jargão.

## Regras fixas (e por quê)

1. **Produção é intocável.** `main` é o que o GitHub Pages publica para o turno: nunca faça push, merge
   ou PR para `main` sem o dono pedir isso explicitamente. Trabalhe só na branch de trabalho da sessão.
   O robô bloqueia Firebase, Drive e login do Google; ninguém contorna o bloqueio.
2. **O repositório é público.** Detalhe de segurança fica só em `.tribunal/privado/` (fora do git) e no
   relatório entregue ao dono. Nem em commit, nem em `rodadas/*.md`, nem em comentário de código.
3. **Sem evidência, não existe.** Achado aponta para rastro, foto, linha de código ou conta refeita.
4. **Teclado de verdade.** Teste que usa mouse, `focar` ou `js` na parte testada não prova navegação:
   o Juiz manda refazer.
5. **A memória é a fonte.** Leia antes de começar, grave durante (pelo `memoria.cjs`, nunca à mão),
   salve no git ao fechar a rodada. Rodada que não foi gravada não aconteceu.
6. **Decisão do dono vale.** Não reabra decisão (D-… na memória, "Ideias recusadas por agora" em
   `claude/app_p2_decisoes.md`) nem ideia barrada (B-…) sem fato novo, e diga qual é o fato.

7. **O defeito mora também entre os computadores.** Mudou ou vai publicar algo em `nuvem.js`, `drive.js`,
   `backup.js`, `turnos.js`, gravação (`core.js`) ou login? O teste de um PC só não vale: rode os roteiros de
   `.tribunal/cenarios/equipe/` e o `equipe sorteio`, com e sem `--velha publicada`. O F-487 passou por 40
   rodadas porque ninguém ligava dois PCs.
8. **"Tem backup" não é prova.** Recuperação só conta depois de feita no teste, até o dado voltar nos dois PCs.

Regras comuns a todos os papéis (gravidade, tipos, como gravar, como escrever):
[references/comum.md](references/comum.md). Leia antes da primeira rodada da sessão.

## Ferramentas

Rode da raiz do repositório e escreva o caminho inteiro em cada comando (variável de shell não passa
de um comando para o outro).

**Memória** · `node .claude/skills/tribunal/scripts/memoria.cjs <comando>`

| Comando | Para quê |
|---|---|
| `recuperar` | traz e junta a memória gravada em outras branches do GitHub (sessões anteriores) |
| `resumo [--completo]` | onde paramos: rodada aberta, contestados, corrigidos, a validar, abertos, decisões |
| `rodada abrir [--tipo tribunal\|redteam\|relatorio] [--foco "…"] [--telas a,b]` · `rodada fechar <<JSON` | abre e fecha rodada |
| `achado <<JSON` · `nota <ID> "…"` · `status <ID> <status> --por <papel> --nota "…" [--gravidade --tipo --tela]` | achados (F-…, S-…); o Juiz reclassifica no `status` |
| `teste <<JSON` · `teclado <tela> <0-5> --obs "…"` · `decisao <<JSON` | testes (T-…), notas de teclado, decisões (D-…) |
| `plano [ajustar <<JSON]` · `buscar "texto"` · `ver <ID>` | plano das 10 rodadas, busca, item inteiro |

Status de achado: `a-validar` → `aberto` ou `rejeitado` (Juiz) → `corrigido` (quem corrigiu) →
`verificado` (Juiz, depois de re-testar). `contestado` (Diabo) volta para o Juiz. `decidido` = o dono
escolheu manter, ligado a uma decisão (`--decisao D-…`).

**Robô de teclado** · `node .claude/skills/tribunal/scripts/robo.cjs <modo>` (Playwright + Chromium)

| Modo | Para quê |
|---|---|
| `testes` | bateria automática do app (`teste/testes.html`): linha de base, tem que dar tudo certo |
| `regressao [--gravar]` | roda de novo os testes guardados (T-…) e mostra o que piorou ou melhorou |
| `mapa '#tela' [--prep amostra]` | ordem do Tab, quantas teclas até o 1º campo, o que só funciona com mouse |
| `tabelas '#tela' [--prep amostra]` | ↓ ↑ → ← Tab, Enter, Esc e foco depois de gravar em cada tabela (nota x/9) |
| `sorteio [datas\|peso\|separacao\|contagem]` | sequências de ações ao acaso com regra que vale sempre (nada se perde, Ctrl+Z volta um passo, F5 guarda); acha o caminho que ninguém pensou em escrever. Sem nome, roda os quatro (cerca de 1 min) |
| `cenario <arquivo.json>` | executa um cenário só com teclado; grava `rastro.md`, fotos e downloads |
| `equipe <roteiro.json>` · `equipe sorteio [--velha publicada]` | vários PCs, pessoas e versões ao mesmo tempo, com nuvem e Drive de mentira; um livro confere que nenhum lançamento sumiu. Como escrever: [references/equipe.md](references/equipe.md) |
| `vendor` | bibliotecas do app vindas do npm, quando a rede bloqueia o cdnjs (uma vez por máquina) |

O robô sobe o app numa cópia local com banco vazio e separado, e grava em `.tribunal/evidencias/`
(fora do git: só vale nesta sessão; se faltar disco, apague pastas antigas de lá). O que fica para as
próximas sessões são os cenários em `.tribunal/cenarios/`. Como escrever: [references/cenarios.md](references/cenarios.md).
Quando usar o sorteio, como ler a saída e como criar um para outra tela: [references/sorteio.md](references/sorteio.md).

**Agentes** (definidos em `.claude/agents/`)

| Papel | Agente | Faz | Grava |
|---|---|---|---|
| Testador | `tribunal-testador` | usa as telas da rodada só com teclado e dados realistas; relata positivos e negativos | cenários, achados `a-validar` |
| Juiz | `tribunal-juiz` | julga cada teste (VÁLIDO, COM RESSALVA, REFAZER) e as pendências; reproduz o que for preciso | testes, status |
| Auditor | `tribunal-auditor` | acha função ou tela que não funciona como deveria e passou batido | achados `a-validar` |
| Inovador | `tribunal-inovador` | ideias de teste e de melhoria (layout, organização, segurança), com fonte | achados de ideia e melhoria |
| Diabo | `tribunal-diabo` | duvida do Juiz, tenta furar o que passou, força o pior cenário | contestações, achados |
| Red Team | `tribunal-redteam` | segurança, só na cópia local, depois das 10 rodadas | achados de segurança (detalhe no privado) |

| Gestor | `tribunal-gestor` | monta e roda o turno com várias pessoas e PCs, confere se os números fecham | cenários, achados `a-validar` |
| Equipe | `tribunal-conferente` | uma pessoa do turno, no cargo pedido: usa, erra e critica o app e a pontuação com prova | cenários, achados e melhorias |
| CEO | `tribunal-ceo` | revê cada crítica e cada falha: custo, quem perde, o que recomendar ao dono | não grava (recomenda) |

Se o tipo de agente não aparecer na sessão (agente criado durante a sessão só aparece na seguinte),
use o `general-purpose` com: "Seu papel está em `.claude/agents/tribunal-<papel>.md`: leia esse arquivo
e siga-o." Cada agente começa do zero: mande no pedido o ID da rodada, as telas, os caminhos dos
arquivos (reconhecimento, rastros, cenários) e as pendências que dizem respeito a ele. Rode em paralelo
o que não depende um do outro.

## Etapa 0 · identificar o app (toda sessão, antes da primeira rodada)

1. `memoria.cjs recuperar` e depois `memoria.cjs resumo`. Se ainda não existe memória, `memoria.cjs iniciar`.
2. Confirme o app: `index.html` e `core.js` na raiz, versão no rodapé do `index.html`, últimos commits
   (`git log --oneline -5`) e o que a memória diz em `app`. Se o usuário falar de outro app (outro link,
   outros arquivos) ou a pasta não for o NOX P2, pare e pergunte: o robô e o plano foram feitos para ele.
3. Prepare o ambiente: `robo.cjs vendor` (se a pasta de cópias não existe) e `robo.cjs testes`. Se a
   bateria falhar, isso é o primeiro achado, e o Juiz precisa saber que a base já começa quebrada.
4. Diga ao usuário em poucas linhas: qual app e versão, onde roda (Chrome do PC do trabalho, instalado
   como app a partir do GitHub Pages; dados no navegador; nuvem no Firebase; cópia no Drive), em que pé
   está a memória e o que a próxima rodada vai testar. **Na primeira vez da conversa, espere o "pode
   começar".** Se ele já pediu a rodada, siga.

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
Dê a nota 0–5 de cada tela da rodada pela régua de [references/teclado.md](references/teclado.md)
(`memoria.cjs teclado <tela> <nota> --obs "o que falta para a próxima nota"`).

Implementar faz parte do pedido do dono ("avalie e implemente"). A cada rodada, corrija os achados de
**teclado** confirmados pelo Juiz nas telas da rodada, do mais grave para o menos, seguindo o "Como
implementar" da referência: na branch de trabalho, com cenário que passa a passar, `robo.cjs testes`
sem falha, `robo.cjs sorteio` sem falha nova, versão nova (`index.html` e `sw.js`), linha em `claude/app_p2_decisoes.md`, e
`status F-… corrigido`. Quem marca `verificado` é o Juiz. Mudança grande de comportamento (ex.: trocar
o que o Enter faz em todas as tabelas) passa antes pelo dono, com as opções e a recomendação.
Correção que não é de teclado (falha de cálculo, layout) só quando o dono pedir.

### 8. Fechar e salvar
1. Escreva `.tribunal/rodadas/<ID>.md` pelo modelo de [references/relatorio.md](references/relatorio.md)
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
[references/seguranca.md](references/seguranca.md), a lista de telas e o que as 10 rodadas acharam em
importação, login, permissões e backup. Tudo na cópia local; nada de Firebase, Drive, login do Google
ou endereço publicado. Os achados vão como `tipo: seguranca` (o detalhe vai sozinho para o privado).
Depois o Juiz confere cada achado (a prova é reproduzível na cópia local?) e o Diabo procura o que
ficou de fora. Feche a rodada e faça o commit (só a parte pública).

## O turno com a equipe

Um turno inteiro com gente trabalhando junto em PCs diferentes, críticas à pontuação e revisão do CEO. Rode quando o
dono pedir, antes de publicar mudança em nuvem, Drive, login, pontos ou Expedição, e uma vez por ciclo.
Ordem, papéis e lista do que pode acontecer: [references/equipe.md](references/equipe.md).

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
[references/relatorio.md](references/relatorio.md), a partir da memória e dos relatórios de rodada.
Passe o rascunho ao Juiz (toda afirmação tem ID ou evidência?) e ao Diabo (suavização, omissão, pior
cenário esquecido), corrija, e gere as duas versões: completa em `.tribunal/privado/` (entregue ao dono
como arquivo; não publique) e pública em `.tribunal/relatorios/` (vai para o git). Feche a rodada e faça
o commit. Um ciclo novo começa com `rodada abrir --novo-ciclo`.

## Pedidos que não são uma rodada inteira

- **"O que já foi testado/achado?"** → `resumo` (ou `.tribunal/MEMORIA.md`), em linguagem simples.
- **"Re-testa o que foi corrigido"** → `regressao --gravar` e o Juiz para os `corrigido`.
- **"Corrige o F-…"** → como no passo 7, com o achado que ele pediu, mesmo que não seja de teclado.
- **"Testa só a tela X"** → rodada com `--foco` e `--telas`, e `plano ajustar` depois.
- **"Sumiu lançamento" / "o outro PC está diferente"** → primeiro proteger (não abrir o PC atrasado com internet, baixar as
  cópias), depois reproduzir com `equipe`, depois recuperar no teste antes de ensinar o caminho ao dono.
- **"Publica"** → só com o pedido explícito do dono; antes, mostre o que vai junto (versões, achados
  corrigidos, testes) e lembre do teste na cópia de teste que ele costuma fazer.
- **"Essa ideia presta?", opinião franca, comparação com concorrentes** → skill `diabo` (mesma memória).
