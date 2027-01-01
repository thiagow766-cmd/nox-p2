# Equipe: vários computadores, várias pessoas, ao mesmo tempo

Leia antes de testar qualquer coisa que passe de um PC para outro (nuvem, Google Drive, backup, login,
troca de versão) e antes de rodar o **turno com a equipe**.

**Por que existe.** Até 27/12 o robô testava um PC só e bloqueava a nuvem. O F-487 (PC parado no dia 14
apaga os dias 15 a 23 do outro só de abrir) e o F-488 (a nuvem para e ninguém é avisado) passaram por 40
rodadas sem ninguém ver. O defeito não estava em nenhuma tela: estava **entre** os computadores.

## O que o modo `equipe` faz

`robo.cjs equipe` abre vários PCs separados (cada um com o seu banco, a sua hora, a sua internet e a sua
versão do app) ligados a uma nuvem e a um Google Drive **de mentira**, na memória desta máquina
(`scripts/nuvem-falsa.cjs`). A nuvem de verdade nunca é tocada: a rede externa é cortada na rota e no DNS.
O tempo do app anda 40 vezes mais rápido (1 minuto = 1,5 s) só nas esperas de 3 s ou mais.

```bash
node .claude/skills/pandora/scripts/robo.cjs equipe .tribunal/cenarios/equipe/caso-14-de-dezembro.json --passos
node .claude/skills/pandora/scripts/robo.cjs equipe <roteiro.json> --app publicada        # a versão que está no ar
node .claude/skills/pandora/scripts/robo.cjs equipe sorteio --n 12 --velha publicada      # ao acaso; metade dos sorteios com um PC desatualizado
node .claude/skills/pandora/scripts/robo.cjs equipe sorteio --semente 7 --so 3 --inteiro  # repete um, sem encurtar
```

### O livro (o que decide se passou)
Cada lançamento é anotado depois que o PC gravou: quem, onde, valor e **o que aquele PC mostrava antes**.
No `nadaSumiu`, cada um tem de estar em todos os PCs, ou ter sido trocado por alguém que o viu.
"Os PCs estão iguais" não basta: dois PCs podem concordar e os dois terem perdido o trabalho.

| Resultado | Quer dizer | Gravidade |
|---|---|---|
| `SUMIU` | não está em PC nenhum nem em cópia | crítica |
| `SUMIU NA DISPUTA` | duas pessoas mexeram no mesmo lugar sem ver uma à outra, e o que perdeu não ficou em lugar nenhum | crítica |
| `FALTA NO OUTRO PC` | um PC tem, o outro não, com os dois ligados e parados | alta |
| `APAGADO VOLTOU` | alguém apagou e um PC atrasado trouxe de volta | alta |
| `SÓ NA CÓPIA, SEM AVISO` | dá para recuperar, mas ninguém ficou sabendo | média |

Os lançamentos entram pelas funções do app: provam o **dado**, não a tela. Navegação se prova no cenário de
teclado, ou com `tela`, `tecla` e `digitar` no roteiro.

### Escrever um roteiro
`pcs` (nome → `{ "versao": "atual|velha|publicada|v0.29.6|<commit>", "relogio": minutos, "internet": false, "conta": "conta do Google" }`),
`nuvem.regras` (`novas` = a equipe não grava o login, `antigas`), `inicio` (data e hora) e `passos`. Exemplo pronto: `caso-14-de-dezembro.json`.

| Passo (`"faz"`) | O que faz |
|---|---|
| `criarLogin` `criarPessoa` `ligarNuvem` `entrarPelaNuvem` | montar a equipe (a senha de cada um sai do nome) |
| `abrir` `fechar` `entrar` `travar` `recarregar` | o dia a dia do PC |
| `lancar` `apagar` (`tipo`: `exp` `peso` `colab` `cont` `div` `tara` `pts`, e as listas com `id` da linha: `fech` frigorífico, `cam` caminhão, `desce` ressuprimento, `rendh` Rendimento, `inv` Inventário; `dia`, `loja`, `campo`, `valor`) | vai para o livro |
| `pedido` `novoDia` | turno com pedido de exemplo; fecha o turno (também vai para o livro) |
| `internet` (`ligada`) · `rede` (`atraso`, `perdeResposta`, `falhaDepois`, `status` 403/429/503, `normal`) | defeitos de rede |
| `relogio` (`minutos`) · `passar` (`horas`, `minutos`) | hora errada num PC; o tempo passa em todos (o PC parado trava, como no turno) |
| `atualizarApp` (`versao`, `tecla`) | troca a versão com os dados que estão lá; com `"tecla": "F5"` recarrega pelo teclado, sem ela é como o botão do mouse |
| `drive` `restaurar` `copias` `restaurarCopia` `principal` `baixarTudo` | cópias e recuperação, pelos botões da tela |
| `tela` `focar` `tecla` `digitar` `ver` `foto` | mexer e olhar como pessoa |
| `juntos: […]` | ao mesmo tempo |
| `assentar` `nadaSumiu` `iguais` `avisou` (`texto`) `conferir` (`js`) | o juízo; no `conferir` só vale `true` (ou número, lista, objeto): texto é falha e aparece como "VEIO …" |
| `aoVivo` (`max` s, `kb`, `em`) · `trafego` (`leituras`, `gravacoes`, `kb`) | a mudança chegou aos outros no tempo e no tamanho; o gasto da nuvem no trecho |

Roteiro de um computador usa `cenario`; com a lista `pcs`, usa `equipe`. A `regressao` reconhece os dois e roda os de vários
PCs com `--velha publicada`. Roteiro que prova defeito do app publicado fica gravado como `falhou`: falhar de novo é o esperado.

Todo roteiro termina com `assentar`, `nadaSumiu` e `iguais`. Se a perda é **esperada** no roteiro
(por exemplo, restaurar um backup velho de propósito), diga isso no `objetivo` e confira o que tem de ficar.

Opções do roteiro: `"ritmo": 1` roda em tempo real (para medir segundos de verdade; sem ela o relógio do app corre);
em `pcs`, `"versao": "velha"` começa no app publicado e `"celular": true` abre com tela de 390 × 844 e toque.
Mudança pequena da nuvem não regrava tudo: o rastro mostra o que cada PC gravou e o tamanho.

## O que pode acontecer (lista de cobertura)

Marque na rodada o que foi testado. O que ficar sem roteiro vira `ideia-teste`.

**Entre computadores**
1. PC atrasado só abre · 2. PC sem internet por dias volta · 3. dois PCs lançam em lugares diferentes ao mesmo tempo ·
4. dois PCs no mesmo campo · 5. um fecha o turno (Novo dia) e o outro ainda pesa · 6. fechado com envio na fila ·
7. gravou na nuvem e a resposta se perdeu · 8. envio pela metade · 9. nuvem recusa, enche ou cai (403, 429, 503) ·
10. relógio de um PC errado · 11. apagado num PC volta pelo outro · 12. duas janelas no mesmo PC · 13. trava sozinho com envio na fila ·
14. dois PCs em nuvens diferentes

**Versões**
15. app velho e novo juntos na mesma nuvem · 16. atualiza no meio do turno · 17. volta para a versão anterior ·
18. a versão velha lê o que a nova gravou

**Pessoas e contas**
19. pessoa tirada da equipe com o PC aberto · 20. senha trocada em outro PC · 21. cargo mudado com a tela aberta ·
22. duas pessoas criadas em PCs diferentes · 23. outra conta do Google no "Enviar ao Drive" ·
24. "Restaurar", "Zerar", "Usar este PC como principal" ou "Baixar tudo" no PC errado

**Recuperar** (só conta se a recuperação foi **feita**, não se "existe backup")
25. pela cópia do navegador · 26. pelo Google Drive · 27. pelo arquivo na pasta do PC · 28. os turnos guardados por inteiro ·
29. PC novo só com o Drive · 30. navegador limpo · 31. depois de recuperar num PC, o outro não perde nada

**Tamanho e números**
32. um ano de turnos (dados em várias partes) · 33. disco cheio · 34. pontos, totais e % iguais em todos os PCs ·
35. regra de pontos mudada num PC com o outro lançando

**Pergunta obrigatória em toda falha de rede ou de nuvem:** alguém no turno ficaria sabendo? Use `avisou`.

## O turno com a equipe

Um turno inteiro, do pedido ao fechamento, com gente trabalhando junto em PCs diferentes e depois dizendo o que
achou. Rode quando o dono pedir, antes de publicar mudança em nuvem, Drive, login, pontos ou Expedição, e no
mínimo uma vez por ciclo.

| Papel | Agente | O que faz |
|---|---|---|
| Gestor | `tribunal-gestor` | monta a escala (quem, em qual PC, com qual versão e qual defeito), escreve e roda os roteiros do turno, confere se os números fecham entre os PCs |
| Equipe | `tribunal-conferente` (um por pessoa) | usa o app no papel dado: conferente, empilhador, separador, encarregado, pessoa nova. Critica o app e a pontuação do ponto de vista de quem trabalha |
| CEO | `tribunal-ceo` | revê cada crítica e cada falha com o custo no negócio e decide o que recomendar ao dono |

**Ordem**: Gestor (escala e turno) → Equipe em paralelo, no máximo 3 por vez → Gestor junta as críticas repetidas →
Juiz valida as falhas (roda de novo) → Diabo tenta perder dado nos roteiros que passaram → CEO revê tudo, item por item.

**Crítica de pontos não é opinião solta.** Cada uma traz a conta: o que a pessoa fez, quantos pontos o app deu
(`pontosPeriodo`), quanto daria para quem fez outra função no mesmo tempo, e quem sai prejudicado se a regra mudar.
A regra é decisão do dono (cabeçalho de `pontos.js` e `claude/app_p2_decisoes.md`): o CEO recomenda, o dono decide,
e nada de pontuação muda sem ele.

As pessoas são inventadas. Nome de verdade da equipe não entra em roteiro, relatório ou memória (o repositório é público).

## Armadilhas do próprio teste

- **PC sem ninguém dentro não sincroniza.** `nadaSumiu` só olha PCs abertos, com pessoa dentro e internet normal.
- **`rede` com defeito tira o PC do juízo.** Volte com `"normal": true` antes do fim.
- **Alarme falso do sorteio**: antes de virar achado, leia o `rastro.md`, rode com `--so N --inteiro` e escreva o roteiro curto.
- **Janela aberta segura a nuvem** por até 90 s (para não trocar os dados embaixo de quem responde). Se `assentar` falhar com
  "[trocando]", veja primeiro qual janela está aberta: foi assim que apareceu o F-495.
- **Passar não prova que avisa.** Um roteiro em que nada sumiu ainda pode ter deixado a pessoa no escuro.
- **Regras da nuvem**: rode os roteiros de login e pessoas com `novas` e `antigas`.

Ideias de fora que entraram aqui: roteiros ao acaso em vários aparelhos, encurtados até o caminho mínimo, e a regra
"concordar não é estar certo" (Super Productivity, *Fixing sync with the fuzz machine*, lido só pelo resumo da busca);
conferir o histórico no fim, como o Jepsen e o Elle fazem com bancos de dados; gravação condicionada a `updateTime`
(documentação do Firestore, *Precondition*).
