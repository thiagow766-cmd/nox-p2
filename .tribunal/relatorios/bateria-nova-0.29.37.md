# NOX P2 · Bateria nova, às cegas (v0.29.37, 25/12)

8 testadores em cópia limpa do app, sem histórico nem testes antigos (o código ainda tem comentários sobre correções passadas, então não é 100% às cegas). Depois: Juiz, Auditor, Diabo, Inovador e Red Team. Produção não foi tocada. O app não foi alterado.

**Quanto confiar:** "Juiz" = reproduzido por um segundo agente. "Código" = eu li a linha. "Um agente" = visto por um só, falta conferir. Muitos cenários só mostravam o valor, sem conferir sozinhos, e o robô muitas vezes pôs o cursor direto no campo: as notas de teclado são indicativas.

## 1. Consertar primeiro

| # | Gravidade | O que acontece | Prova | Também no app publicado? |
|---|---|---|---|---|
| 1 | Crítica | Word da memória importado na Expedição entra com peso 1000 vezes maior (1.832 kg vira 1.832.580 kg) | Auditor + código | **Sim (código)** |
| 2 | Crítica | App aberto em duas janelas: a que ficou parada, ao digitar, apaga o que a outra gravou; depois do Novo dia, traz o turno fechado de volta e tira o dia do Histórico | Diabo (um agente) | não conferido |
| 3 | Crítica | Novo dia e pedido seguinte importado antes das 6h: o turno novo leva a data do anterior; no Novo dia seguinte o Controle de pedidos do 1º é substituído | Diabo (um agente) | não conferido |
| 4 | Crítica | Peso sem tara nem caixas sai como líquido na memória e no resumo para nota, com "ok" na Pesagem | Juiz + Diabo | não conferido |
| 5 | Alta | "-5", "12,3,4", "170+10" ou "x" apagam o valor que estava no campo, sem aviso | Juiz | não conferido |
| 6 | Alta | Depois de corrigir um peso, Controle de pedidos fica velho e a Divergência vem preenchida errada (236,08 em vez de 136,08). O Novo dia reenvia e corrige | Juiz; Diabo baixou de crítica | não conferido |
| 7 | Alta | Inventário com código fora do banco não desconta as caixas e não avisa | Juiz; Diabo baixou de crítica | não conferido |
| 8 | Alta | Refazer um dia já fechado: Memória e Expedição ficam no peso antigo, Controle no novo | Diabo | não conferido |
| 9 | Alta | Valores impossíveis são gravados: -50 ou 99999 caixas, preço -9, tara 900, 999 paletes (PDF de 1006 páginas), tara -5 peças, item de peso na loja 122 | Juiz | não conferido |
| 10 | Alta | "Conferido" continua marcado quando a quantidade cai de 751 para 711 | Juiz | não conferido |
| 11 | Alta | PDF de Relatórios: o sinal de menos dos descontos vira aspas | Juiz | não conferido |
| 12 | Alta | Esc numa célula do Banco de tara muda a data para hoje e altera qual tara a Triagem sugere | Juiz | não conferido |

**Atenção já:** não use a importação do Word na Expedição até o item 1 ser consertado, e confira se algum dia lançado assim ficou com peso absurdo. Use o app em **uma janela só**.

## 2. Médias confirmadas
- Média de caixa aceita 199/1 kg e leva o kg/cx para o Banco; pallet de 3000 kg; divergência de 999.999.999.
- Un/cx 60000 fica no cadastro mesmo apagando o campo.
- "1.250,5" recusado no item de peso; fora da pré aceita produto "3" e 2,5 unidades.
- Inventário: Enter repetido cria pallets repetidos; totais não fecham com pallet sem peso.
- Valor recusado e o cursor desce: o número seguinte cai na outra loja.
- Rendimento aceita custo 0 e fixa na peça.
- Relatórios: "Não enviados 0" com lote sem pesar; Esc apaga o texto digitado.
- Encarregado não consegue nem "Ver produtos" no Histórico. O aviso de dia fechado não diz como voltar.
- Um agente só: Inventário "Trazer da planilha" estraga textos ("1.068" vira 1,068 kg); e-mail importado usa o telefone da assinatura como código de barras; no tamanho de celular o menu ocupa meia tela e a barra de cima se sobrepõe.

## 3. Cada tela (teclado 0 a 5)

| Tela | Teclado | Funciona e é útil? | Organização e o que acrescentar |
|---|---|---|---|
| Abertura e navegação | 3 | Sim | Ao seguir um link, o cursor deve ir para a tela nova |
| Painel | 4 | Sim, contas batem | Alerta para valor fora do normal |
| Triagem | 3 | Sim | Sem limites nos campos; "Nunca separar" e botões de tara sem estilo; subir "Caixas que desceram" |
| Atacado | 3 | Sim | Total por loja somando produtos |
| Empilhador | 4 | Sim | Filtro "faltam conferir"; "mesmo nome para os de baixo" |
| Separação | 2 | Sim, validação fraca | Lenta: cerca de 22 teclas por loja; Enter no nome deveria fechar e avançar |
| Pesagem | 3,5 | Sim, essencial; 43 lotes conferidos | Setas não chegam aos botões de tara; cabeçalho fixo |
| Memória | 3 | PDF sim; Word com o erro 1 | Lista de lojas no topo |
| Pallets 3D | 3 | Sim | Explicar 54 x 60 paletes |
| Folhas e PDFs | 4 | Sim | Explicar 3.740 x 3.742 caixas (são contas diferentes, de propósito) |
| Expedição | 3 | Sim | 1º campo só na 31ª parada do Tab; coluna KG estreita |
| Painel da expedição / TV | 4 / 5 | Sim | |
| Divergências | 3 | Sim, muito útil | Setas na lista; Ctrl+Enter para salvar |
| Controle de pedidos | 4 | Sim, mas fica velho (6) | "A pesar" ao lado do percentual |
| Contagem | 4 | Sim, muito útil | Confirmar acima de 40 paletes |
| Inventário | 3 | Sim, com falhas | Marca "sem tara" na linha |
| Rendimento | 4 | Sim, contas certas | Tirar o "×" da ordem do Tab |
| Cadastros | 2 | Sim, essencial | Esc não pode gravar; cabeçalho fixo |
| Médias | 3 | Sim | Confirmar variação grande |
| Pontuação | 3 | Sim | Limites |
| Colaboradores | 3 | Sim, contas certas | Corta em 1536x864 |
| Relatórios | 3 | Sim, com o erro 11 | Atalho para baixar |
| Histórico / Backup / Novo dia | 4 / 4 / 5 | Sim | Backup escondido dentro do Banco de tara; "Desfazer Novo dia" à vista |

Funcionou bem: Enter repetido não apaga nada nas janelas perigosas; arquivo de backup estragado é recusado; o app abre sem internet; tema escuro legível.

## 4. Melhorias sugeridas, em ordem de valor
1. Campo com texto inválido não apaga: avisa e mantém o valor (P/M).
2. Uma tabela única de limites: impossível recusa, fora do normal pergunta (M).
3. Aviso de "lote sem tara" antes da memória (P).
4. Avisar quando já há outra janela aberta, e recarregar antes de gravar (M).
5. Data do turno novo pedir confirmação quando repete a do dia fechado (P).
6. "A pesagem mudou, reenviar" no Controle, Divergências e Relatórios (M).
7. "Conferido" desmarca ou avisa quando a quantidade muda (P).
8. Separação: repetir equipe nas outras lojas (M).

Não vale a pena: "tem certeza?" em tudo, atalhos globais de uma letra, trocar de framework.
Fontes do Inovador (vistas na busca, não abertas): nngroup.com/articles/confirmation-dialog, nngroup.com/articles/slips, w3.org/WAI/WCAG22/Understanding/error-identification.

## 5. O que já era conhecido
- Lote sem tara (F-097), valor apagado por letra (F-233) e peso com ponto (F-101) constavam como corrigidos: **o conserto cobriu um caso ou uma tela, não todos**.
- "Controle fica velho" tinha sido rejeitado (F-112); agora foi reproduzido.
- Word da memória tinha um teste pendente (F-127) que nunca foi feito.
- Perda no F5 com número ainda no campo, 24.925 lido como milhar e 3.740 x 3.742 são decisões suas; não contam como falha.
- Não achei na memória nada sobre duas janelas: é novo.

## Não testado
PDF real do Bluesoft, Google Drive, nuvem, Word aberto no Microsoft Word, fotos na divergência, impressão em papel.
