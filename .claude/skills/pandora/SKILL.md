---
name: pandora
description: Testa, audita, ataca e melhora o NOX P2 (app da expedição noturna deste repositório). É a junção do Tribunal com a Pandora, com memória em .tribunal/. Dois tamanhos - a rodada (Testador só no teclado, Juiz, Auditor, Diabo, Inovador, Red Team, turno com Gestor, equipe e CEO) e a caixa (quatro linhas, invasores, programadores, quatro tribunais, pontos e página em que o dono decide item por item). Use sempre que ele falar em Tribunal, Pandora, rodada, caixa, testar, auditar ou revisar o app ou uma tela, bateria de teste, re-testar, teclado, segurança, invadir ou quebrar o sistema, nuvem, Drive, backup, PC desatualizado, lançamento que sumiu, PC diferente do outro, turno com a equipe, pontuação, bots ou programadores, ideias, funções e desenhos novos, o que já foi testado, achado ou decidido, "corrige o F-012", relatório, ou responder a página ("P01-003 sempre").
---

# Pandora

A lenda: Pandora abriu a caixa, todos os males saíram, e no fundo ficou a esperança. Aqui a caixa é aberta **numa cópia do
app**, com nuvem e Drive de mentira, para os males aparecerem antes do turno. O que fica no fundo é a lista do que vale fazer.

O dono do app é supervisor da expedição, não programador: fale com ele em português simples, com número e consequência
("o app gravou 20012 caixas no lugar de 12"). Você recomenda; **quem decide é ele**.

## Qual tamanho

| O pedido | Vá para |
|---|---|
| Uma tela, uma parte, "próxima rodada", "roda o tribunal", re-teste, teclado, Red Team, turno com a equipe | **Rodada**: [references/rodada.md](references/rodada.md) |
| "Abre a Pandora", testar tudo, várias equipes e invasores, antes de publicar versão grande, ideias para o app inteiro | **Caixa**: [references/caixa.md](references/caixa.md) |
| Uma pergunta, um conserto, uma resposta da página de decisão | **Pedidos rápidos**, no fim desta página |

Na dúvida, comece pela rodada: ela resolve quase tudo por muito menos. A caixa completa usa 55 agentes e gasta muito do limite de
uso da conta, então diga o tamanho ao dono antes. As duas gravam na mesma memória: o que uma acha, a outra não repete.

## Regras fixas (e por quê)

1. **Produção é intocável.** `main` é o que o GitHub Pages publica para o turno: nunca faça push, merge ou PR para `main` sem o
   dono pedir isso com todas as letras. Trabalhe na branch de trabalho da sessão. O robô bloqueia Firebase, Drive e login do
   Google; ninguém contorna o bloqueio.
2. **O repositório é público.** Detalhe de segurança fica só em `.tribunal/privado/` (fora do git) e no arquivo entregue ao dono.
   Nem em commit, nem em relatório de rodada, nem em comentário de código. Nome de verdade da equipe também não.
3. **Sem prova, não existe.** Achado aponta para rastro, foto, linha de código ou conta refeita, e outro consegue repetir.
4. **Teclado de verdade.** Teste que usa mouse, `focar` ou `js` na parte testada não prova navegação: o Juiz manda refazer.
5. **A memória é a fonte.** Leia antes, grave durante (pelos scripts, nunca à mão) e salve no git ao fechar. O que não foi gravado
   não aconteceu, porque a máquina desta sessão é descartável.
6. **Decisão do dono vale.** Não reabra decisão (D-…, "Ideias recusadas por agora" em `claude/app_p2_decisoes.md`), ideia barrada
   (B-…) nem resposta dele na caixa (`pandora.cjs regras`) sem fato novo, e diga qual é o fato.
7. **O defeito mora também entre os computadores.** Mudou ou vai publicar algo em `nuvem.js`, `juntar.js`, `drive.js`, `backup.js`,
   `turnos.js`, gravação (`core.js`) ou login? Rode os roteiros de `.tribunal/cenarios/equipe/` e o `equipe sorteio`, com e sem
   `--velha publicada`. O F-487 passou por 40 rodadas porque ninguém ligava dois PCs.
8. **"Tem backup" não é prova.** Recuperação só conta depois de feita no teste, até o dado voltar nos dois PCs.
9. **Quem faz não julga o próprio trabalho.** Quem consertou não marca `verificado`, quem achou não dá a própria nota.

Antes do primeiro trabalho da sessão, leia [references/comum.md](references/comum.md) (o app, gravidade, como gravar e escrever).
Na caixa, leia também [references/regras.md](references/regras.md) (formato das entregas e pontos).

## Etapa 0 · confirmar o app (uma vez por sessão)

1. `memoria.cjs recuperar`, depois `memoria.cjs resumo`. Sem memória ainda: `memoria.cjs iniciar`. Rodada ou caixa aberta de uma
   sessão que caiu no meio? Continue essa, não abra outra.
2. Confirme o app: `index.html` e `core.js` na raiz, versão no `index.html`, `git log --oneline -5`. Se ele falar de outro app ou a
   pasta não for o NOX P2, pare e pergunte: o robô e o plano foram feitos para este.
3. `robo.cjs vendor` (se a pasta de cópias não existe) e `robo.cjs testes`. Se a bateria falhar, isso já é o primeiro achado.
4. Diga em poucas linhas: app e versão, onde roda (Chrome do PC do trabalho e celular, pelo GitHub Pages; dados no navegador; nuvem no
   Firebase; cópia no Drive), em que pé está a memória e o que vem agora. Se ele já pediu o trabalho, siga sem esperar.

## Ferramentas

Rode da raiz do repositório e escreva o caminho inteiro em cada comando (variável não passa de um comando para o outro).

**Memória** · `node .claude/skills/pandora/scripts/memoria.cjs <comando>`

| Comando | Para quê |
|---|---|
| `recuperar` | traz e junta a memória gravada em outras branches do GitHub (sessões anteriores) |
| `resumo [--completo]` | onde paramos: rodada aberta, contestados, corrigidos, a validar, abertos, decisões |
| `rodada abrir [--tipo tribunal\|redteam\|relatorio] [--foco "…"] [--telas a,b]` · `rodada fechar <<JSON` | abre e fecha rodada |
| `achado <<JSON` · `nota <ID> "…"` · `status <ID> <status> --por <papel> --nota "…" [--gravidade --tipo --tela]` | achados (F-…, S-…); o Juiz reclassifica no `status` |
| `teste <<JSON` · `aposentar <T-ID> --decisao D-…` (função que o dono tirou: sai da regressão, fica no registro) · `teclado <tela> <0-5> --obs "…"` · `decisao <<JSON` | testes (T-…), notas de teclado, decisões (D-…) |
| `plano [ajustar <<JSON]` · `buscar "texto"` · `ver <ID>` | plano das 10 rodadas, busca, item inteiro |

Status de achado: `a-validar` → `aberto` ou `rejeitado` (Juiz) → `corrigido` (quem corrigiu) → `verificado` (Juiz, depois de
re-testar). `contestado` (Diabo) volta para o Juiz. `decidido` = o dono escolheu manter, ligado a uma decisão (`--decisao D-…`).

**Robô** · `node .claude/skills/pandora/scripts/robo.cjs <modo>` (Playwright + Chromium)

| Modo | Para quê |
|---|---|
| `testes` | bateria automática do app (`teste/testes.html`): linha de base, tem que dar tudo certo |
| `regressao [--gravar] [--parte k/n]` | roda de novo os testes guardados (T-…) e mostra o que piorou ou melhorou |
| `mapa '#tela' [--prep amostra]` | ordem do Tab, quantas teclas até o 1º campo, o que só funciona com mouse |
| `tabelas '#tela' [--prep amostra]` | ↓ ↑ → ← Tab, Enter, Esc e foco depois de gravar em cada tabela (nota x/9) |
| `sorteio [datas\|peso\|separacao\|contagem]` | ações ao acaso com regra que vale sempre (nada se perde, Ctrl+Z volta um passo, F5 guarda): [references/sorteio.md](references/sorteio.md) |
| `cenario <arquivo.json>` | executa um cenário só com teclado; grava `rastro.md`, fotos e downloads: [references/cenarios.md](references/cenarios.md) |
| `equipe <roteiro.json>` · `equipe sorteio [--velha publicada]` | vários PCs, pessoas e versões ao mesmo tempo, com nuvem e Drive de mentira; um livro confere que nenhum lançamento sumiu: [references/equipe.md](references/equipe.md) |
| `vendor` | bibliotecas do app vindas do npm, quando a rede bloqueia o cdnjs (uma vez por máquina) |

O robô sobe o app numa cópia com banco vazio e separado, e grava em `.tribunal/evidencias/` (fora do git; se faltar disco, apague
pastas antigas de lá). O que fica para as próximas sessões são os cenários em `.tribunal/cenarios/`.

**Caixa** · `node .claude/skills/pandora/scripts/pandora.cjs <comando>`: `proximos` diz sempre o próximo passo; `medir` e `plantar` põem
defeitos de propósito numa cópia para ver se os testes e a equipe pegam. O resto está em [references/caixa.md](references/caixa.md).

## Quem trabalha

Os agentes estão em `.claude/agents/`. Os `tribunal-…` servem à rodada, os `pandora-…` às cadeiras da caixa, e o `tribunal-juiz` às duas.

| Papel | Agente | Faz |
|---|---|---|
| Testador | `tribunal-testador` | usa as telas só com teclado e dados realistas; relata o bom e o ruim com rastro |
| Juiz | `tribunal-juiz` | julga cada teste e cada pendência; reproduz o que for preciso; é quem marca `verificado` |
| Auditor | `tribunal-auditor` | acha o que não funciona como deveria e passou batido |
| Inovador | `tribunal-inovador` | ideias de teste e de melhoria, com fonte |
| Diabo | `tribunal-diabo` | duvida do Juiz, tenta furar o que passou, força o pior cenário |
| Red Team | `tribunal-redteam` | segurança, só na cópia local (detalhe no privado) |
| Gestor | `tribunal-gestor` | monta e roda o turno com várias pessoas e PCs, confere se os números fecham |
| Equipe | `tribunal-conferente` | uma pessoa do turno, no cargo pedido: usa, erra e critica o app e a pontuação com prova |
| CEO | `tribunal-ceo` | revê cada crítica e cada falha: custo, quem perde, o que recomendar ao dono |
| Cadeiras da caixa | `pandora-lider`, `-funcionario`, `-gestor`, `-gestor-geral`, `-programador`, `-invasor`, `-jurado` | [references/caixa.md](references/caixa.md) |

Se o tipo de agente não aparecer na sessão (o criado agora só aparece na seguinte), use o `general-purpose` com: "Seu papel está em
`.claude/agents/<agente>.md`: leia esse arquivo e siga-o." Cada agente começa do zero: mande o ID da rodada, as telas, os caminhos
dos arquivos e as pendências dele. **No máximo 3 por vez**: a máquina é uma só, e teste com a máquina cheia dá falso alarme.

## Pedidos rápidos

- **"O que já foi testado/achado?"** → `resumo` (ou `.tribunal/MEMORIA.md`), em linguagem simples.
- **"Re-testa o que foi corrigido"** → `regressao --gravar` e o Juiz para os `corrigido`.
- **"Corrige o F-…"** → na branch de trabalho: cenário ou teste que falha antes e passa depois, `robo.cjs testes` e `sorteio` sem falha
  nova, versão nova (`index.html` e `sw.js`), `node teste/carimbo.cjs`, linha em `claude/app_p2_decisoes.md`, `status F-… corrigido`.
- **"Testa só a tela X"** → rodada com `--foco` e `--telas`, e `plano ajustar` depois.
- **"Sumiu lançamento" / "o outro PC está diferente"** → primeiro proteger (não abrir o PC atrasado com internet, baixar as cópias),
  depois reproduzir com `equipe`, depois recuperar no teste antes de ensinar o caminho ao dono.
- **Resposta da página ("P01-003 sempre; P01-004 nao")** → `pandora.cjs dono --texto "…"` e siga [references/caixa.md](references/caixa.md),
  "Entregar ao dono".
- **"Os testes prestam?"** → `pandora.cjs medir --n 40 --semente <nova>`: quantos defeitos plantados eles pegam.
- **"Publica"** → só com o pedido explícito; antes, mostre o que vai junto (versões, achados corrigidos, testes).
- **"Essa ideia presta?", opinião franca, comparação com concorrentes** → skill `diabo` (mesma memória).
