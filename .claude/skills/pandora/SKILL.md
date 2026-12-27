---
name: pandora
description: Bateria completa e definitiva do NOX P2 (app da expedição noturna deste repositório). Abre a "caixa" numa cópia do app e solta tudo o que pode dar errado, com quatro linhas de trabalho (código e contas, turno e telas, dados e computadores, design e ideias), cada uma com líder, cinco funcionários de jeitos diferentes (bom, mediano, ruim, diabo, ideias), gestor e programador; um gestor geral; um programador revisor; cinco invasores; quatro tribunais de quatro vozes; juiz final; placar de pontos; defeitos plantados para medir a própria equipe; e uma página em que o dono decide item por item (sempre, só agora, depois, não). Use quando o usuário falar em Pandora, abrir a caixa, teste completo, testar tudo, várias equipes ou bots, invadir ou quebrar o sistema no meio do turno, medir se os testes prestam, procurar ideias, funções e desenhos novos ou funções velhas que não servem mais, ou quando ele responder um relatório da Pandora ("P01-003 sempre"). Para uma tela só, um reteste ou uma pergunta sobre a memória, use a skill tribunal.
---

# Pandora

A lenda: Pandora abriu a caixa, todos os males saíram, e no fundo ficou a esperança. Aqui a caixa é aberta **numa cópia do
app**, com nuvem e Drive de mentira, para os males aparecerem antes do turno. O que fica no fundo é a lista do que vale fazer.

O dono do app é supervisor da expedição, não programador: fale com ele em português simples, com número e consequência.
**Você é o juiz final**, não o dono: recomenda, e quem decide é ele.

## O que faz a Pandora valer mais que "55 opiniões"

Muitos agentes conversando não garantem acerto: quando debatem cedo, tendem a concordar com a maioria mesmo errada. Por isso:

- **A prova vence a conversa.** O programa recusa falha sem prova, e o gestor refaz uma prova de cada pessoa.
- **Primeiro sozinho, depois junto.** O mural só abre para quem já entregou, e voto é escrito sem ver o dos outros.
- **A equipe também é testada.** Plantam-se defeitos de propósito na cópia. Se ela não acha os que nós sabemos que estão lá,
  o silêncio dela sobre o resto não vale nada.
- **Ponto só depois da sentença**, e certeza errada custa. Quem acha não dá a própria nota.

Regras que todas as cadeiras seguem, formato das entregas e tabela de pontos: [references/regras.md](references/regras.md).
Leia antes de abrir a caixa. Produção é intocável, o repositório é público, e `main` só com pedido do dono.

## As cadeiras

`node .claude/skills/pandora/scripts/pandora.cjs cadeiras` lista todas, com a função de cada uma.

| Quem | Cadeira | Agente |
|---|---|---|
| 4 líderes, um por linha: dizem quem olha o quê | `L1-lider` … `L4-lider` | `pandora-lider` |
| 5 funcionários por linha: bom, mediano, ruim, diabo, ideias | `L1-bom` `L1-medio` `L1-ruim` `L1-diabo` `L1-ideias` … | `pandora-funcionario` |
| 4 gestores: refazem uma prova de cada um e avaliam | `L1-gestor` … | `pandora-gestor` |
| Gestor geral: olha os gestores e os invasores | `GG` | `pandora-gestor-geral` |
| 4 programadores, um por linha, e 1 revisor: dizem a causa e o preço antes do voto, consertam depois do sim do dono | `L1-prog` … `PR` | `pandora-programador` |
| 5 invasores: Porta, Ladrão, Sabotador, Apagão, Caçador | `X1` … `X5` | `pandora-invasor` |
| 4 tribunais × 4 vozes: ideia positiva, ideia negativa, contra, a favor | `T1-valor` `T1-risco` `T1-contra` `T1-favor` … | `pandora-jurado` |
| Juiz final | você | |
| Quem decide | o dono | |

| Tamanho | Cadeiras | Quando |
|---|---|---|
| `rapida` | 12 (uma linha, `--linhas 3`) | mudança numa parte só |
| `media` | 29 | antes de publicar |
| `completa` | 55 | uma vez por versão grande, ou quando o dono pedir tudo |

A completa gasta muito do limite de uso da conta. Diga isso ao dono antes, e ofereça a média se ele não pediu "tudo".

## Abrir a caixa

1. **Confirme o app**: `git log --oneline -3`, versão no `index.html`, `memoria.cjs recuperar` e `resumo` (memória do Tribunal,
   que é a mesma), `pandora.cjs regras` (o que o dono já mandou fazer sempre ou nunca). Diga em 3 linhas qual app, onde
   roda e o tamanho da caixa. Se já existe caixa aberta, continue nela: `pandora.cjs proximos` diz onde parou.
2. **Linha de base**: `robo.cjs testes`. Se falhar, conserte ou registre antes.
3. **Meça a bateria automática**: `pandora.cjs medir --n 40 --semente 1`. Mostra quantos defeitos plantados os testes
   automáticos pegam e quais escaparam. Guarde o número: ele tem de subir de caixa em caixa. (Mede só a bateria rápida, não
   os cenários de teclado.)
4. **Plante** (completa e média): `pandora.cjs plantar --n 8 --saida <pasta temporária>`. O gabarito vai para o privado e só o
   Gestor geral abre. Não conte aos funcionários quantos são nem onde.
5. **Abra**: `pandora.cjs abrir --tamanho completa --raiz <a pasta> --foco "…"`.

## Rodar

`pandora.cjs proximos` diz sempre quem é o próximo. Para cada cadeira, `pandora.cjs pedido <cadeira>` imprime o pedido
pronto: mande inteiro ao agente da tabela. Se o tipo de agente não aparecer na sessão, use `general-purpose` com o mesmo
pedido (ele já manda ler o arquivo do papel). **No máximo 3 por vez**: a máquina é uma só, e teste com a máquina cheia
dá falso alarme.

1. **Líderes** fazem o plano da linha.
2. **Trabalho**: funcionários e invasores, sem ver o mural.
3. **Conversa**: os diabos e os invasores leem o mural, trocam recados e tentam ataques em dupla (continue o mesmo agente com
   `SendMessage`: "o mural abriu; siga o passo 5 do seu papel").
4. **Gestores** refazem, juntam repetidos e avaliam. Toda avaliação começa pelo que a pessoa fez bem, com fato, e traz uma
   correção. Se a nota for menor que 5, a pessoa refaz a missão **uma** vez com essa correção.
5. **Gestor geral** confere os gestores, os invasores e o gabarito.
6. **Programadores, parecer**: causa raiz (arquivo e linha), tamanho do conserto e o que ele pode quebrar. Ainda não consertam:
   é para o tribunal votar sabendo o preço.
7. **Tribunais**: cada voz vota sozinha. Acordo é 3 de 4; como duas vozes puxam para cada lado, 3 iguais sempre têm alguém dos
   dois. Deu 2 a 2: segunda rodada, e só muda de voto quem trouxer fato novo.

Avise o dono quando sair algo crítico, sem esperar o fim.

## Juiz final

Para cada item, **confira você mesmo** e dê a sentença (`pandora.cjs sentenca`, JSON com `item`, `decisao` fazer, testar ou
nao, `motivo`, `conferi`, `regra` e, se couber, `trava`):

- Não é obrigado a seguir o tribunal, mas tem de dizer por quê. Item que ficou 2 a 2 é o que mais precisa da sua mão.
- Item sobre defeito plantado: `nao`, com o motivo "defeito plantado" (quem pegou ganha os pontos dele).
- `regra` é a frase exata do que passa a ser feito **sem perguntar** se o dono marcar "Sempre". Estreita: "consertar na
  versão de teste, com teste automático, falha que perde dado", e não "corrigir falhas". Sem palavra de programador: o dono lê.
- `trava`: `publicar`, `apagar`, `pontos`, `acesso` ou `gasto`. Esses nunca viram "Sempre": perguntam toda vez.

Depois, `pandora.cjs levar` passa o que foi confirmado para a memória do Tribunal (F-… ou S-…).

## Entregar ao dono

1. `pandora.cjs relatorio` gera o texto público e a **página de decisão** (no privado, com a parte de segurança). Mande a página
   como arquivo ao dono; não publique.
2. Na conversa, em ordem de importância: o que é grave e o que acontece no turno; quantos defeitos plantados a equipe pegou
   (e o que isso diz sobre o que ela não achou); quem trabalhou melhor e por quê; o que ficou sem testar; o que só ele decide.
   Antes de mandar, passe pelo `diabo-revisor`: nada de elogio à toa nem de "tudo certo" sem prova.
3. Ele responde colando o texto da página ("Pandora P-01: P01-003 sempre; P01-004 nao"): grave com `pandora.cjs dono --texto "…"`.
   **Sempre** = faz agora e nas próximas sem perguntar · **Só agora** = esta vez · **Depois** = volta na próxima caixa · **Não** =
   não faz e não volta a propor.
4. **Programadores consertam** só o que ele aprovou (`pandora.cjs proximos` diz qual é de quem). Cada um trabalha na sua cópia
   (`git worktree`), mostra o teste falhando antes e passando depois, e **outro** programador revisa: ninguém revisa o próprio.
   Voltou da revisão, conserta de novo. Você junta na branch de trabalho os que passaram, roda a bateria inteira e a prova
   original de cada item, e chama o Juiz do Tribunal para marcar `verificado`. Item de linhas diferentes que mexe no mesmo arquivo
   vai um depois do outro, não ao mesmo tempo.
5. `pandora.cjs fechar`, commit de `.tribunal/` e `.claude/` (confira que nada do privado entrou) e push na branch de trabalho.

Sem a resposta do dono, a caixa fica aberta. Silêncio não é aprovação.
