# Navegação por teclado: régua, padrão e como implementar

O turno preenche tabelas com pressa: peso, caixas, contagem, divergência. Cada vez que a mão sai do
teclado para o mouse custa tempo, e cada salto de foco inesperado pode gravar número na célula errada.
Por isso o Tribunal avalia o teclado em toda rodada e implementa o que falta.

## Régua da nota (0 a 5, por tela)

A pior falha manda: se a tela tem qualquer item de um nível baixo, a nota fica nesse nível.

| Nota | A tela… |
|---|---|
| **0** | tem passo do trabalho normal que só se faz com mouse (botão sem foco, célula sem campo, item com clique e sem tecla) |
| **1** | dá para usar só com teclado, mas a navegação pode **gravar dado errado** (ex.: F-001), prende o foco, ou faz o foco sumir depois de gravar (o usuário digita no vazio) |
| **2** | funciona com esforço: o 1º campo pede muitos Tabs (mais de 10 depois de abrir a tela), as setas não andam na tabela, a ordem do Tab não segue a ordem visual, ou falta marca de foco em algum ponto |
| **3** | funciona bem: ↑ ↓ andam na mesma coluna, Enter grava e desce, Tab segue a ordem visual, a marca de foco aparece sempre, e o foco fica no lugar depois de gravar |
| **4** | o 3 e mais: chega ao 1º campo com até 3 teclas depois de abrir a tela, Esc desfaz a edição, Enter na última linha faz algo previsível (próxima ação ou linha nova), o foco volta ao lugar ao fechar janela, e há "pular para o conteúdo" |
| **5** | o 4 e mais: atalhos à vista (Ctrl+/ mostra a lista), Ctrl+Home e Ctrl+End, colar várias células de planilha (Ctrl+V), Ctrl+Enter vai ao próximo pendente, e nenhuma ação, nem rara, exige mouse |

O `robo.cjs tabelas` dá uma nota x/9 por tabela (↓ ↑ → ← Tab, Enter desce, Esc desfaz, foco fica
depois de gravar, marca de foco). Ela ajuda, mas a nota 0–5 é da tela inteira e leva em conta o
`mapa` (quantos Tabs até o 1º campo, o que só funciona com mouse) e os cenários do Testador.
Registre com: `node .claude/skills/tribunal/scripts/memoria.cjs teclado peso 3 --obs "o que falta para o 4"`.

## Como o app já funciona (base para não quebrar)

- `ui.js`, tratamento geral de teclas: ↑ ↓ e Enter vão para a mesma coluna na linha de cima ou de
  baixo; ← → mudam de célula quando o cursor está no começo ou no fim do texto; ao chegar, o texto é
  selecionado (digitar substitui). Data, arquivo, opção e controle deslizante ficam de fora.
- Telas com regra própria: **Contagem** (`contagem.js`, campos `data-g/r/c`), **Inventário**
  (`inventario.js`: Enter vai para a próxima linha; na última cria um palete novo), **Expedição**
  (`expedicao.js`: grade com seleção, Delete limpa, Esc tira a seleção, Enter abre o campo no painel)
  e **Pesagem** (`operacao.js`: depois de mudar um campo, o foco segue Peso bruto → Qtd cxs → próximo).
- Atalhos gerais: Ctrl+K busca rápida (`busca.js`), Ctrl+Z desfazer (`core.js`), Esc fecha janela.
- Marca de foco: `:focus-visible` e `.in:focus` em `app.css`.

## Padrão recomendado para preencher tabelas

É o jeito de planilha (Excel e Google Planilhas) que a equipe já conhece, ajustado ao app.

| Tecla | Faz | Por quê |
|---|---|---|
| **Enter** | grava e desce para a mesma coluna | igual planilha; é o movimento mais comum no turno (coluna de pesos, coluna de caixas) |
| **Shift+Enter** | grava e sobe | desfaz o Enter sem mouse |
| **↓ ↑** | gravam e andam na mesma coluna | o app já faz; tem que valer **também logo depois de digitar** (F-001) |
| **Tab / Shift+Tab** | próxima / anterior célula da linha, na ordem visual | preencher a linha inteira de um lote |
| **← →** | andam no texto; no começo ou no fim do texto, passam para a célula do lado | o app já faz; não atrapalha corrigir um dígito |
| **Esc** | desfaz a edição da célula (volta o valor de quando entrou); um segundo Esc sai da tabela ou fecha a janela | igual planilha; conserto rápido de engano |
| **F2** | edita sem apagar (cursor no fim) | ao chegar o texto vem selecionado; F2 permite só acrescentar |
| **Ctrl+Home / Ctrl+End** | primeira / última célula da tabela | tabelas longas (40+ lotes) |
| **Ctrl+Enter** | grava e vai para a próxima linha **pendente** (ex.: próximo lote sem peso) | pula o que já foi feito |
| **Espaço** | marca e desmarca caixas de seleção | padrão do navegador |
| **Ctrl+V** | cola várias células copiadas de planilha a partir da célula atual | balança, planilha do fornecedor |
| **Ctrl+/** | mostra os atalhos da tela | o Google Planilhas usa o mesmo; é combinação, então não dispara sem querer |
| **Ctrl+K** | busca rápida; ao abrir a tela, o foco vai para o 1º campo dela (F-004) | já existe; falta o foco |
| **1º Tab da página** | "Pular para o conteúdo" | hoje são 23 itens do menu e 6 botões antes do 1º campo (F-003) |

Evite: atalho de uma letra só fora de campo (dispara sem querer e conflita com leitor de tela; regra
WCAG 2.1.4), Ctrl+1…9 e Ctrl+W/T/N (são do Chrome), F1 (abre a ajuda do Chrome) e Alt+letra (menus).
Dentro de tabela de dados, a seta não "dá a volta" no fim da linha (padrão de grade de dados do W3C).

## Como implementar sem quebrar o resto

1. **Decida o movimento pela tecla, não pelo resultado.** O F-001 nasce de o código deduzir se "o
   foco já saiu" pelo `document.activeElement` depois de `desenhar()`. Guarde a tecla do último
   `keydown` (Enter, ↓, ↑, Tab) e decida o próximo campo com ela.
2. **Guarde o lugar antes de redesenhar e volte depois**: tela, chave da linha (ex.: `cod|forn`) e
   coluna (`data-col`). Depois de `desenhar()`, foque a mesma célula ou a próxima e chame `select()`.
3. **Esc**: guarde o valor ao entrar no campo (`dataset.orig`); no Esc, se mudou, volte o valor e
   não grave; se não mudou, deixe o Esc seguir (fechar janela, sair da tabela).
4. **Um lugar só**: prefira estender o tratamento geral do `ui.js`. Tela com regra própria (Contagem,
   Inventário, Expedição, Pesagem) continua com a dela, mas seguindo o mesmo padrão de teclas.
5. **Prove**: cenário do robô que falhava e passa a passar (o do achado), `robo.cjs tabelas` antes e
   depois (nota x/9), `robo.cjs testes` sem falha, e um caso novo em `teste/testes.js` quando a regra
   puder ser testada ali.
6. **Siga o jeito do repositório**: versão nova no rodapé do `index.html` e no `VERSAO` do `sw.js`
   (o mesmo número), uma linha em `claude/app_p2_decisoes.md` dizendo o que mudou em palavras simples,
   commit na branch de trabalho. **Nunca em `main`**: publicar é decisão do dono, depois de testar
   (ele costuma testar numa cópia de teste antes; o processo está no próprio `app_p2_decisoes.md`).
7. Marque o achado como `corrigido` (`status F-… corrigido --nota "commit abc123"`); quem marca
   `verificado` é o Juiz, depois de rodar o cenário de novo.

## Fontes

- W3C, padrão de grade (Grid) e exemplos de grade de dados: https://www.w3.org/WAI/ARIA/apg/patterns/grid/ e https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/
- W3C, como montar a interface de teclado: https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
- WCAG 2.2: teclado (2.1.1) https://www.w3.org/WAI/WCAG22/Understanding/keyboard · sem armadilha de foco (2.1.2) https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap · atalhos de uma tecla (2.1.4) https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts · pular blocos (2.4.1) https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks e a técnica do link "pular" https://www.w3.org/WAI/WCAG22/Techniques/general/G1 · ordem do foco (2.4.3) https://www.w3.org/WAI/WCAG22/Understanding/focus-order · foco visível (2.4.7) https://www.w3.org/WAI/WCAG22/Understanding/focus-visible · foco não escondido (2.4.11) https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum
- Atalhos do Excel (Enter desce, Tab vai para a direita, Esc cancela): https://support.microsoft.com/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f
- Atalhos do Google Planilhas (Ctrl+/ mostra a lista): https://support.google.com/docs/answer/181110
