# Sorteio: sequências ao acaso com regra que vale sempre

O cenário repete **um** caminho que alguém pensou. O sorteio inventa centenas e confere, a cada passo, regras que
nunca podem quebrar. Nasceu na C2-R01, quando o Juiz achou por sorteio um Ctrl+Z que levava embora o que a pessoa
tinha mandado deixar (F-448): a bateria inteira, com 653 testes, tinha rodado sem pegar.

```bash
node .claude/skills/pandora/scripts/robo.cjs sorteio                        # os quatro, cerca de 1 min
node .claude/skills/pandora/scripts/robo.cjs sorteio peso --semente 12      # uma tela, outra semente
node .claude/skills/pandora/scripts/robo.cjs sorteio peso --semente 12 --so 5   # só a sequência 5, com o passo a passo
node .claude/skills/pandora/scripts/robo.cjs sorteio datas --n 300 --raiz DIR   # mais sequências, em outra cópia do app
```

| Sorteio | O que faz | Teclado de verdade? |
|---|---|---|
| `datas` | troca a data do Turno entre quatro dias, com Ctrl+Z, dia fechado, valor mudado à mão e o **mesmo número** nos dois turnos | **não**: chama as funções do app. Prova a conta, não a navegação |
| `peso` | Pesagem: digita, anda, erra, desfaz, recarrega, troca de tela | sim |
| `separacao` | Separação: quantidades, observação e os botões de marcar | sim |
| `contagem` | Contagem: paletes, nomes, caminhões e pontos do frigorífico | sim |

Nos três de teclado só o estado de partida, o primeiro campo e tirar o cursor de um campo quando não há botão perto
(o Ctrl+Z do app não vale dentro do campo) são por código. Com o cursor num campo, o F5 é a tecla; fora dele, o
Chromium do robô não recarrega pela tecla e quem recarrega é o robô.

## As regras

1. Só andar (setas, Tab, Enter, PageDown) não muda dado nenhum.
2. Digitar muda só aquele campo, e o que fica guardado é o que foi digitado. Nada em outra parte do app: cadastros
   inteiros e todos os outros dias são comparados (só o dia do próprio turno se atualiza sozinho).
3. Valor errado é recusado **com aviso**, sem mexer em nada, e o Esc devolve o número de antes.
4. O cursor chega marcando o número (senão o próximo gruda: as 20012 caixas), não some, e a seta leva para a
   mesma coluna da linha de cima ou de baixo.
5. Botão de marcar muda só o que é dele, faz alguma coisa e mexe na **pessoa escrita nele**.
6. Ctrl+Z volta exatamente um passo.
7. F5 e troca de tela não perdem nem trocam nada, nem com o número ainda no campo.
8. Três números digitados depressa ficam nas três linhas certas, e o peso líquido bate com a conta refeita pelo sorteio.
9. Nenhum erro de JavaScript.

Nas `datas`, o terceiro sorteio (`datasModelo`) guarda por fora duas camadas por dia, a do outro turno e a deste, e
calcula o que o app tem de mostrar depois de cada troca. É a regra mais forte: não depende de o número ser diferente
para saber de quem ele é.

O quarto (`datasFrig`) é a lista do Frigorífico, que não tem lugar fixo: linhas iguais nos dois turnos, ✕, "+ Colaborador",
outro turno acrescentando, trocando e apagando. Cada linha do modelo é um objeto que anda de um dia para o outro, com o que
o outro turno escreveu e o lançamento deste. Ao simular a edição de uma linha, mude os campos dela (`Object.assign`), como
a tela faz: trocar o objeto inteiro apaga a marca (`id`) que diz de quem ela é.
O ✕ é clicado na própria tela, porque é lá que o app anota que a pessoa mexeu naquela linha (F-466).

Um modelo que copia a regra do app não vê o defeito que está na regra (F-467 passou por isso). Por isso o `datasFrig` tem uma
conferência que não usa regra nenhuma: o Ctrl+Z logo depois de trocar a data tem de devolver todos os dias iguais à foto de
antes. O `datasModelo` faz a mesma conferência nas lojas, nos caminhões e na Expedição. E os dois conferem que o aviso "Voltou em"
aparece quando algo de outro turno voltou, e só então. Os dois também apagam só um campo, ou digitam 0 no lugar dele (o número da loja,
a placa, o número da linha): o que sobra continua sendo do outro turno. O `datasModelo` tem passos forçados (`guia`) para juntar dois iguais e
mudar um, e para apagar só um campo e trocar a data; sem eles, essas falhas escapam. O `datasFrig` volta de propósito a sequências raras que quebraram o app: Deixar depois de um ✕, e a linha igual corrigida em
outro dia. Ao mudar o sorteio, estrague uma cópia do app no ponto novo e confira se ele acusa.

## Como ler a saída

- **PASSOU**: nenhuma falha nova. Não quer dizer "sem defeito": quer dizer que essas sequências não quebraram essas regras.
- **❌**: falha nova. Vem a menor sequência que quebrou. Rode com `--so <número>` e **reproduza num cenário** antes de
  registrar: várias falhas da primeira versão eram regra errada do sorteio, não defeito do app (ex.: digitar o
  mesmo valor que o campo já mostrava não grava nada, e está certo).
- **⚠ já registrado (F-…)**: achado ainda aberto na memória; não derruba o sorteio.
- **❌ VOLTOU (F-…)**: o achado consta como corrigido e apareceu de novo. É regressão.

Achado novo confirmado: registre na memória e, se o sorteio for continuar batendo nele, ponha o número e a mensagem em
`CONHECIDOS`, no fim de `scripts/sorteio.cjs`. Não precisa tirar depois do conserto: quem manda é o status na memória.

## Criar um para outra tela

Em `scripts/sorteio.cjs`: em `instalar`, o que a tela guarda (`guardado`), que campo está com o cursor (`campo`) e o que
cada botão pode mudar (`botao`); em `TELAS`, o estado de partida e as teclas; em `VALORES`, o que se digita em cada tipo
de campo, **com valores que o app tem de recusar**.

Antes de confiar nele, **prove que ele pega defeito**: copie o app para uma pasta fora do repositório, estrague uma linha
de propósito (gravar na loja errada, não marcar o número, aceitar letra) e rode com `--raiz`. Se passar, o sorteio é
fraco: falta uma ação ou uma regra. Foi assim que se viu que ele nunca saía de um campo com PageDown.
Na C2-R01 o Juiz plantou dez defeitos que passavam (F-458); as regras acima foram apertadas até os dez caírem.

## Simulação da data do turno (sem navegador)

`node .claude/skills/pandora/scripts/simdata.cjs . 6000 15,14,15` roda 6.000 noites com três PCs em que um corrige a data
do turno enquanto os outros lançam, apagam e trocam valores. Rode sempre que mexer em `jtCadastros`, `jtDatas`, `jtNaData` ou
`nuvemReceber`: o defeito F-569 dependia da ordem de chegada, e o roteiro no navegador passava 4 vezes em 5.

`node .claude/skills/pandora/scripts/simvelho.cjs . 4000` roda 4.000 noites com dois ou três PCs no app novo e um ou dois no publicado, que
manda o turno inteiro a cada lançamento. Confere que nada some calado, que o corrigido não volta ao velho e que o apagado que volta aparece
em Conferir. Com uma semente no fim (`… . 1 254`) mostra a noite passo a passo. Rode sempre que mexer em `juntar.js` ou na troca de `nuvem.js`:
leva um minuto e acha ordem que o robô leva horas para sortear. Em metade das noites o PC no app publicado busca de minuto em minuto, como o
de verdade, e às vezes apaga um número: o fim da linha diz quantos desses ficaram com aviso em Conferir e quantos avisos saíram sem ninguém
ter apagado nada (tem que ficar perto de zero).
