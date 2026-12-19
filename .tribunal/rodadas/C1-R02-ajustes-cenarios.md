# C1-R02 · Cenários ajustados pelo Claude (para o Juiz conferir)

Rodada C1-R02 (19/12/2026). Aqui fica tudo o que o Claude mudou em cenários que não escreveu, com o motivo e o resultado,
para o Juiz da rodada seguinte conferir se o ajuste preservou o que o teste prova. Nenhum detalhe de segurança.
Os resultados são do robô com o relógio fingido em 18/12/2026 22:30 (o pedido de exemplo é desse dia).

## 1. Refeitos a pedido do Juiz (parte 1 da C1-R02, cenários da C1-R01)
O T-043 (cenário do Auditor) fica com o Auditor desta rodada.

### T-040 · C1-R01/claude-triagem-exemplo-escondido-no-tab.json
passos 4, 5, 6 e 9, nome e objetivo, como o Juiz pediu: agora falha no 4, 6 e 9 com o defeito (v0.29.8) e passa numa cópia do app com a regra [hidden]{display:none!important} no CSS.
```diff
@@ -1,6 +1,6 @@
 {
- "nome": "Triagem: o botão escondido 'Usar pedido de exemplo' (F-016) está no caminho do Tab — Enter duas vezes troca o dia pelo exemplo",
- "objetivo": "F-016 visto pelo teclado. O botão foi tirado na v0.25.0 (atributo hidden), mas o estilo .bt o mostra. Na Triagem ele vem logo depois de 'Importar PDFs'. Quem anda com Tab e aperta Enter nele abre a janela 'Trocar pelo pedido de exemplo?' com o cursor em 'Usar o exemplo'; o segundo Enter troca o dia de trabalho (aqui, 50 linhas) pelo pedido de exemplo (157 linhas). O esperado seria o botão não existir para o teclado.",
+ "nome": "Triagem: o botão escondido 'Usar pedido de exemplo' (F-016) não pode estar no caminho do Tab — de 'Importar PDFs' o Tab vai para 'Novo dia', e Enter duas vezes não troca o dia pelo exemplo",
+ "objetivo": "F-016 visto pelo teclado. O botão 'Usar pedido de exemplo' foi tirado na v0.25.0 (atributo hidden), mas o estilo .bt o mostra, e na Triagem ele vem logo depois de 'Importar PDFs'. Esperado: o Tab passar direto de 'Importar PDFs' para 'Novo dia'; com isso, Enter duas vezes ali abre e fecha a janela do Novo dia (que começa no Cancelar desde a v0.29.8) e o dia de trabalho continua com as 50 linhas do preparo. Enquanto o defeito existir, o cenário falha no passo 4 (o cursor cai no botão escondido), no passo 6 (abre a janela 'Trocar pelo pedido de exemplo?') e no passo 9 (o 2º Enter troca as 50 linhas pelas 157 do exemplo). O preparo corta o pedido de exemplo para 50 linhas e põe um responsável de teste, só para o dia de trabalho ser diferente do exemplo.",
  "tela": "#triagem",
  "prep": [
   "amostra",
@@ -37,23 +37,18 @@
    "tecla": "Tab",
    "conferir": {
     "foco": {
-     "seletor": "#exemplo"
+     "seletor": "#novodia"
     }
    },
-   "fotoDepois": "exemplo-com-o-cursor"
+   "fotoDepois": "depois-de-importar-pdfs"
   },
   {
-   "anotar": "Esperado: o Tab passar direto de 'Importar PDFs' para 'Novo dia' (o botão de exemplo foi tirado na v0.25.0)."
+   "anotar": "Enter duas vezes onde o cursor está: com o conserto é o 'Novo dia' (abre a janela no Cancelar e o 2º Enter fecha); com o defeito é o botão escondido do exemplo."
   },
   {
    "tecla": "Enter",
    "conferir": {
-    "janela": {
-     "contem": "Trocar pelo pedido de exemplo"
-    },
-    "foco": {
-     "nome": "Usar o exemplo"
-    }
+    "js": "!/pedido de exemplo/i.test(document.getElementById('mbox').innerText)"
    }
   },
   {
@@ -65,7 +60,7 @@
   },
   {
    "conferir": {
-    "js": "S.recs.length === 50"
+    "js": "S.recs.length === 50 && S.resp === 'TESTE F-016'"
    }
   },
   {
```

### T-033 · C1-R01-correcoes/painel-amarracao-titulo-e-mostrar-todas.json
passos 2, 3, 6 e 7: a condição da espera foi para o js do conferir e a espera saiu. Passa na v0.29.8 e no protótipo; na v0.29.7 falha nos passos 2 a 8.
```diff
@@ -16,24 +16,20 @@
   },
   {
    "tecla": "Enter",
-   "espera": {
-    "js": "amAberto === false"
-   },
    "conferir": {
     "foco": {
      "nome": "Amarração por fornecedor"
-    }
+    },
+    "js": "amAberto === false"
    }
   },
   {
    "tecla": "Enter",
-   "espera": {
-    "js": "amAberto === true && !!document.querySelector('#amPainel tbody')"
-   },
    "conferir": {
     "foco": {
      "nome": "Amarração por fornecedor"
-    }
+    },
+    "js": "amAberto === true && !!document.querySelector('#amPainel tbody')"
    }
   },
   {
@@ -56,24 +52,20 @@
   },
   {
    "tecla": "Enter",
-   "espera": {
-    "js": "amTodos === true"
-   },
    "conferir": {
     "foco": {
      "nome": "Mostrar só"
-    }
+    },
+    "js": "amTodos === true"
    }
   },
   {
    "tecla": "Enter",
-   "espera": {
-    "js": "amTodos === false"
-   },
    "conferir": {
     "foco": {
      "nome": "Mostrar todas"
-    }
+    },
+    "js": "amTodos === false"
    }
   },
   {
```

### T-035 · C1-R01-correcoes/triagem-cartao-sai-da-aba.json
só o objetivo: diz por que o passo 1 usa js (preparo de 3 cartões a classificar).
```diff
@@ -1,6 +1,6 @@
 {
  "nome": "Triagem: quando o cartão sai da aba depois do Enter ou do Tab, o cursor fica num lugar seguro da Triagem",
- "objetivo": "F-029 e F-042: na aba 'A classificar', classificar um produto tira o cartão da aba. O cursor vai para a caixinha de marcar do cartão seguinte; no último cartão da lista, para a caixinha do cartão de cima; com a lista vazia, para o que existe antes dela. Nunca para um botão de outro produto (Unitário, Peso, Nunca separar), onde um 2º Enter mexeria nele sem querer. Na aba 'Com pendência', resolver as caixas e sair com Tab tira o cartão da aba: o cursor vai para o cartão seguinte. Em nenhum caso volta para o começo da página.",
+ "objetivo": "F-029 e F-042: na aba 'A classificar', classificar um produto tira o cartão da aba. O cursor vai para a caixinha de marcar do cartão seguinte; no último cartão da lista, para a caixinha do cartão de cima; com a lista vazia, para o que existe antes dela. Nunca para um botão de outro produto (Unitário, Peso, Nunca separar), onde um 2º Enter mexeria nele sem querer. Na aba 'Com pendência', resolver as caixas e sair com Tab tira o cartão da aba: o cursor vai para o cartão seguinte. Em nenhum caso volta para o começo da página. O passo 1 usa js só para o preparo: tira a classificação de mais 2 produtos do pedido de exemplo (974335 e 684563), para a aba 'A classificar' ter 3 cartões e dar para ver o cursor ir para o cartão seguinte, para o de cima e, por último, com a lista vazia. Não é parte do que se testa: daí em diante é só teclado.",
  "tela": "#triagem",
  "prep": "amostra",
  "passos": [
```

### T-038 · C1-R01-correcoes/triagem-data-do-turno-digitada.json
relógio 2026-12-18T22:30:00; passo 8 virou dois conferir (8 e 9); 2 ArrowLeft antes do 0105 e um conferir novo (o campo fica 2026-01-05); o último passo confere a lista inteira de dias. Passa na v0.29.8 e no protótipo; na v0.29.7 falha nos passos 5, 8, 9, 15 e 16.
```diff
@@ -2,6 +2,7 @@
  "nome": "Triagem: digitar a data do Turno só muda o dia quando a pessoa termina — um dia fechado no caminho não é regravado",
  "objetivo": "F-032: com um dia 01/12/2026 já fechado na Expedição (loja 5 com Separador e kg) e a memória de cálculo dele guardada, digitar 19/12/2026 no Turno pelo teclado (12 19 2026 no formato do robô, meio segundo por tecla) e confirmar com Enter: o turno vira 19/12, nenhum dia falso aparece na Expedição e o dia 01/12 continua igual. Depois, Esc no meio da digitação volta a data que estava. O dia 01/12 é preparo por código (é o estado de um dia real fechado).",
  "tela": "#triagem",
+ "relogio": "2026-12-18T22:30:00",
  "prep": [
   "amostra",
   {
@@ -51,17 +52,34 @@
   },
   {
    "conferir": {
-    "js": "Object.keys(M.exp.dias).every(d => ['2026-12-01', '2026-12-18', '2026-12-19'].indexOf(d) >= 0) && M.exp.dias['2026-12-01'].L['5'].sep === 'JOAO' && M.exp.dias['2026-12-01'].L['5'].kg === 812.5 && !!M.memHist['2026-12-01']"
+    "js": "Object.keys(M.exp.dias).every(d => ['2026-12-01', '2026-12-18', '2026-12-19'].indexOf(d) >= 0)"
    }
   },
   {
-   "anotar": "Esc no meio da digitação: começa a digitar outra data e desiste."
+   "conferir": {
+    "js": "M.exp.dias['2026-12-01'].L['5'].sep === 'JOAO' && M.exp.dias['2026-12-01'].L['5'].kg === 812.5 && !!M.memHist['2026-12-01']"
+   }
+  },
+  {
+   "anotar": "Esc no meio da digitação: começa a digitar outra data (01/05) e desiste. O cursor está no ano (o último pedaço digitado): duas setas para a esquerda levam ao mês, para o 0105 virar 01/05 e não cair no ano."
+  },
+  {
+   "tecla": "ArrowLeft"
+  },
+  {
+   "tecla": "ArrowLeft"
   },
   {
    "digitar": "0105",
    "atraso": 300
   },
   {
+   "conferir": {
+    "js": "/^2026-01-05$/.test(document.getElementById('turno').value)"
+   },
+   "fotoDepois": "0105-no-campo"
+  },
+  {
    "tecla": "Escape",
    "pausa": 300,
    "conferir": {
@@ -72,7 +90,7 @@
    "tecla": "Tab",
    "pausa": 400,
    "conferir": {
-    "js": "S.turno === '2026-12-19' && !M.exp.dias['2026-01-05'] && M.exp.dias['2026-12-01'].L['5'].sep === 'JOAO'",
+    "js": "S.turno === '2026-12-19' && Object.keys(M.exp.dias).sort().join() === '2026-12-01,2026-12-18,2026-12-19' && M.exp.dias['2026-12-01'].L['5'].sep === 'JOAO'",
     "semErros": true
    }
   }
```

### T-039 · C1-R01-correcoes/triagem-data-pela-metade-nao-vale.json
só o relógio 2026-12-18T22:30:00. Passa na v0.29.8 e no protótipo.
```diff
@@ -2,6 +2,7 @@
  "nome": "Triagem: data do Turno digitada pela metade não vale ao sair do campo (Ctrl+K, Tab) nem com F5",
  "objetivo": "Furo achado pelo Diabo na correção do F-032: digitar só 121 (o campo mostra 12/01) e sair do campo com Ctrl+K regravava o dia 01/12 já fechado e apagava a memória dele. Agora sair do campo no meio volta à data que estava, com aviso; só o Enter (ou o calendário) troca a data.",
  "tela": "#triagem",
+ "relogio": "2026-12-18T22:30:00",
  "prep": [
   "amostra",
   {
```

### T-014 · C1-R01/triagem-classificar.json
relógio 2026-12-18T22:30:00 e os textos dos passos 4, 9 e 14. Na v0.29.8 e no protótipo falha só no passo 22 (F-016), como antes.
```diff
@@ -2,6 +2,7 @@
  "nome": "Triagem: começo do turno só com teclado — data do Turno, Responsável, importar e classificar o produto que falta",
  "objetivo": "O encarregado abre a Triagem pelo Ctrl+K, troca a data do Turno e o Responsável, procura o botão de importar e classifica como Peso o único produto 'a classificar' (LINGUICA CHURRASCO SADIA KG), tudo só com teclado. Prova: S.turno, a entrega e a Expedição sem dias falsos; S.resp; que 'Importar PDFs' é alcançável pelo Tab; que o botão do pedido de exemplo (tirado na v0.25.0) não aparece; S.dec e M.mem do produto, o contador 'Triagem N' do menu e onde o foco fica depois de classificar. A data é digitada no formato do Chrome do robô (mês/dia/ano); no PC do trabalho é dia/mês/ano.",
  "tela": "#painel",
+ "relogio": "2026-12-18T22:30:00",
  "prep": "amostra",
  "bibliotecas": false,
  "passos": [
@@ -24,7 +25,7 @@
    "fotoDepois": "triagem-aberta"
   },
   {
-   "anotar": "Depois do Ctrl+K o foco volta para o começo da página (já é o F-004). Conta os Tab até a data do Turno."
+   "anotar": "Desde a v0.29.8 o Ctrl+K deixa o cursor na própria tela da Triagem (não mais no começo da página, F-004). Conta os Tab até a data do Turno."
   },
   {
    "tecla": "Tab",
@@ -46,7 +47,7 @@
    "atraso": 500
   },
   {
-   "anotar": "Desde a v0.29.8 a data digitada só vale quando a pessoa confirma: Enter, saindo do campo (Tab) ou escolhendo no calendário (F-032)."
+   "anotar": "Desde a v0.29.8 a data digitada só vale quando a pessoa confirma: Enter ou escolher no calendário. Sair do campo com Tab no meio da digitação volta para a data anterior, com aviso (F-032)."
   },
   {
    "tecla": "Enter"
@@ -72,7 +73,7 @@
    "mostrar": "'dias da Expedição depois: ' + JSON.stringify(Object.keys((M.exp || {}).dias || {}))"
   },
   {
-   "anotar": "Enquanto a data é digitada, cada tecla grava um turno no meio do caminho. A Expedição só pode ter o dia do turno de antes (17 ou 18/12) e o novo (19/12)."
+   "anotar": "Até a v0.29.7, cada tecla gravava um turno no meio do caminho (F-032). Com o relógio do robô em 18/12, a Expedição só pode ter o dia do turno de antes (18/12) e o novo (19/12)."
   },
   {
    "conferir": {
```

### T-012 · C1-R01/painel-amarracao-teclado.json
tirado o passo 5 (dava a volta inteira na página). Na v0.29.8 e no protótipo falha só no passo 16, antigo 17 (F-005), como antes.
```diff
@@ -33,16 +33,6 @@
    }
   },
   {
-   "tecla": "Tab",
-   "ate": {
-    "foco": {
-     "nome": "Amarração por fornecedor",
-     "tela": "painel"
-    }
-   },
-   "max": 40
-  },
-  {
    "tecla": "Enter",
    "espera": {
     "js": "amAberto === true && !!document.querySelector('#amPainel tbody')"
```

## 2. Ajustados à ordem nova do teclado da v0.29.9

A v0.29.9 corrigiu achados de teclado da C1-R02 (F-055, F-058, F-060, F-064, F-066, F-067, F-070, F-073, F-075, F-077,
F-078, F-079 e a parte do F-076 que o Juiz liberou). Nove cenários dos Testadores andavam pela ordem antiga e passaram a
falhar em passos que não eram o defeito. Foram ajustados só nesses passos; o resto ficou igual. Os passos que falham na
v0.29.9 são os mesmos achados abertos de antes (a numeração muda quando entram ou saem passos).

| Cenário (teste) | O que mudou | Por quê | v0.29.8, cenário de antes | v0.29.9, cenário ajustado |
|---|---|---|---|---|
| empilhador-f5 (T-054) | passo 15: 1 Tab do nome até os pallets (eram 2); passo 17: 2 Tab dos pallets até o Conferido (× no meio); nota antes do 15 | F-058 | falha 30, 39 | falha 31, 40 (os mesmos: F-013) |
| empilhador-nomes-errados (T-050) | passo 39 (Tab até o CONTRA FILE) virou conferência: o Enter do passo 33 já leva o cursor para lá; nota do 38 | F-060 | falha 9, 13, 17, 37, 43 | falha 9, 13, 17, 37, 43 |
| empilhador-teclado-tabela (T-051) | passos 42-43: ↑ volta à última linha do Unitário e ↓ vai ao Peso; ↑ antes do Tab do passo 45 (agora 47); o ↑ na 1ª linha do Peso confere a volta | F-060 | falha 23, 41, 43 | falha 23 |
| empilhador-ressuprimento (T-053) | (numeração de antes) o bloco do "jeito que funcionava" (17-25: +, nome, Tab, Tab pulando o ×) virou a conferência da ordem nova na mesma linha (nome → pallets → × → Conferido), 5 passos no lugar de 8; passo 30: Shift+Tab até os pallets; passos 45-46: o × pergunta antes (cursor no Cancelar), Shift+Tab até Tirar e Enter; passo 49: do Quem desceu, Tab até o + | F-058 | falha 12, 16, 37 | falha 34 (o antigo 37: F-059) |
| separacao-navegacao (T-064) | passo 19: Tab (era Shift+Tab) do botão até o KELVIN; passo 22: Shift+Tab (era Tab) de volta ao botão; nota do 18 | F-075 | passa | passa |
| separacao-quem-separou-12-lojas (T-065) | 14 passos do botão até o nome: Tab (era Shift+Tab) | F-075 | passa | passa |
| separacao-quem-fez-o-item (T-066) | passo 8: Tab (era Shift+Tab) | F-075 | falha 23 | passa (F-077) |
| separacao-f5-no-meio (T-071) | passos 6 e 39: Tab (era Shift+Tab) | F-075 | falha 35, 43 | falha 35, 43 |
| separacao-itens-a-mao (T-070) | saíram os passos 15-17 e 54-55 (o Enter no número já grava; as conferências deles foram para os passos 14 e 53 — o Juiz pediu assim); os passos 22-25 (filtrar a Loja 8 com as setas) viraram a conferência de que a tela já foi para a Loja 8 (passo 20); depois do 2º Enter no Tirar (agora no Cancelar) confere que o item continua e tira de propósito (Enter, Shift+Tab, Enter), com o cursor no "+ Item fora da pré"; no fim, o 2º Enter no Tirar do peso abre a janela de lançar e o Esc fecha | F-078, F-076, F-055, F-079 | falha 14, 37, 53, 79, 98 | falha 77 (o antigo 79: F-074) |

## 3. Ajustes que o Juiz pediu na C1-R02

| Cenário (teste) | O que mudou | v0.29.9 |
|---|---|---|
| separacao-erros-comuns (T-069) | passos 95 e 99 aceitam 1,6 ou 1600: o 99 confere só a letra no número (16o), independente de como o 1,6 anterior foi lido | falha 11, 14, 21, 35, 37, 54, 91, 92, 97, 99 (os mesmos achados abertos; 71 e 79 passaram com o F-070) |
| empilhador-copiar-codigos (T-055) | espera 5,5 s antes da 2ª cópia (o aviso da 1ª ainda podia estar na tela) | passa |
| os 8 de atacado (T-056 a T-063) | "relogio": "2026-12-18T22:30:00" no próprio cenário (o PDF e o estado são de 18/12) | iguais à v0.29.8, menos os que melhoraram com as correções: T-061 passa (F-055, F-066), T-063 só falha no 28 (F-068), T-058 só falha em 18, 19 e 28 |

## 4. Cenários novos das correções (escritos por quem corrigiu; o Juiz ainda não viu)

Em `.tribunal/cenarios/C1-R02-correcoes/`: T-072 a T-083. Todos falham na v0.29.8 no passo do defeito e passam na v0.29.9.
O primeiro protótipo do F-079 levava o cursor para a linha vizinha; o Juiz definiu que vai para o botão de lançar, e o
cenário foi refeito assim antes de entrar (separacao-tirar-item-cursor-vai-ao-botao-de-lancar).

## 5. Diferença passo a passo (antes → agora), cenários da C1-R02

Uma linha por passo; `-` é como estava, `+` é como ficou.

### atacado-adicionar-loja.json (46 → 46 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#atacado"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json"]
```

### atacado-cod-interno.json (45 → 45 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#atacado"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json", {"js": "window.lerSep = (l, p) => { const h = [...document.querySelectorAll('#v-separacao h2')].find(x => x.textContent.trim().startsWith('Loja ' + l + ' ')); if (!h) return 'sem loja'; let n = h.nextElementSibling; while (n && !n.classList.contains('tw')) n = n.nextElementSibling; if (!n) return 'sem tabela'; const tr = [...n.querySelectorAll('tbody tr')].find(r => r.textContent.includes(p)); return tr ? tr.querySelector('b.big').textContent.trim() : 'sem linha'; }; window.hamb = () => { const i = itens().find(x => x.cod === '678736'); return i ? { uncx: i.uncx, unid: unid(i), cxLoja12: caixasUnit(i, '12'), unLoja12: i.lojas['12'], atac: !!i.d.atac } : null; }", "nome": "leitores da Separação e do HAMB BOVINO no estado (só leem)"}]
```

### atacado-erros-caixas.json (29 → 29 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#atacado"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json"]
```

### atacado-f5.json (27 → 27 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#atacado"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json"]
```

### atacado-importar-pdf.json (34 → 34 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#painel"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json"]
```

### atacado-separar.json (29 → 29 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#atacado"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json", {"js": "window.lerSep = (l, p) => { const h = [...document.querySelectorAll('#v-separacao h2')].find(x => x.textContent.trim().startsWith('Loja ' + l + ' ')); if (!h) return 'sem loja'; let n = h.nextElementSibling; while (n && !n.classList.contains('tw')) n = n.nextElementSibling; if (!n) return 'sem tabela'; const tr = [...n.querySelectorAll('tbody tr')].find(r => r.textContent.includes(p)); return tr ? tr.querySelector('b.big').textContent.trim() : 'sem linha'; }; window.lerNaoSep = () => [...document.querySelectorAll('#expNs tbody tr')].map(tr => [...tr.cells].map(c => c.textContent.trim()))", "nome": "leitores da Separação e do quadro 'Pedido que não foi separado' (só leem a tela)"}]
```

### atacado-tirar-pedido.json (33 → 33 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#atacado"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json", {"js": "window.lerNaoSep = () => [...document.querySelectorAll('#expNs tbody tr')].map(tr => [...tr.cells].map(c => c.textContent.trim()))", "nome": "leitor do quadro 'Pedido que não foi separado' (só lê a tela)"}]
```

### atacado-turno-caixas.json (56 → 56 passos)
```diff
@@ -3,2 +3,3 @@
 tela: "#painel"
+relogio: "2026-12-18T22:30:00"
 prep: ["estado:arquivos/estado-atacado.json", {"js": "window.lerSep = (l, p) => { const h = [...document.querySelectorAll('#v-separacao h2')].find(x => x.textContent.trim().startsWith('Loja ' + l + ' ')); if (!h) return 'sem loja'; let n = h.nextElementSibling; while (n && !n.classList.contains('tw')) n = n.nextElementSibling; if (!n) return 'sem tabela'; const tr = [...n.querySelectorAll('tbody tr')].find(r => r.textContent.includes(p)); return tr ? tr.querySelector('b.big').textContent.trim() : 'sem linha'; }", "nome": "leitor da Separação: caixas de um produto numa loja (só lê a tela)"}]
```

### empilhador-copiar-codigos.json (18 → 19 passos)
```diff
@@ -21,3 +21,4 @@
 #16 {"anotar": "O robô não registra um aviso igual ao anterior: aqui confere o aviso na tela e a área de transferência, que foi limpa antes"}
-#17 {"tecla": "Space", "espera": {"js": "!document.getElementById('toast').hidden && document.getElementById('toast').textContent.includes('16 código(s) copiado(s)')", "foco": {"seletor": "#empCp"}}}
-#18 {"conferir": {"js": "navigator.clipboard.readText().then(t => t.split('\\n').length === 16 && t.split('\\n')[0] === '1222732')", "semErros": true}}
+#17 {"esperar": 5500}
+#18 {"tecla": "Space", "espera": {"js": "!document.getElementById('toast').hidden && document.getElementById('toast').textContent.includes('16 código(s) copiado(s)')", "foco": {"seletor": "#empCp"}}}
+#19 {"conferir": {"js": "navigator.clipboard.readText().then(t => t.split('\\n').length === 16 && t.split('\\n')[0] === '1222732')", "semErros": true}}
```

### empilhador-f5.json (39 → 40 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Empilhador: F5 no meio do preenchimento — nomes, ressuprimento e Conferido ficam; nome ainda no campo; F5 logo depois do Tab
-objetivo: No meio do turno a página é recarregada (F5, queda, app fechado sem querer). O que já saiu do campo há 1,5 s (2 nomes, 1 ressuprimento, 2 Conferido) tem que voltar igual, com os contadores; o nome ainda no campo (F-013) e o nome confirmado com Tab logo antes do F5 (F-014) também não deveriam sumir. A tela é aberta pelo endereço (preparo) e o teste começa no 'Pular para a tela'.
+objetivo: No meio do turno a página é recarregada (F5, queda, app fechado sem querer). O que já saiu do campo há 1,5 s (2 nomes, 1 ressuprimento, 2 Conferido) tem que voltar igual, com os contadores; o nome ainda no campo (F-013) e o nome confirmado com Tab logo antes do F5 (F-014) também não deveriam sumir. A tela é aberta pelo endereço (preparo) e o teste começa no 'Pular para a tela'. (Ajustado pelo Claude na C1-R02 à ordem nova do Tab no ressuprimento, F-058.)
 tela: "#empilhador"
@@ -19,26 +19,27 @@
 #14 {"digitar": "kel"}
-#15 {"tecla": "Tab", "vezes": 2, "espera": {"js": "document.activeElement.dataset.dmp === '1120924|0'"}}
-#16 {"digitar": "2"}
-#17 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.emp === '1120924'"}}
-#18 {"tecla": "Space", "espera": {"js": "S.emp['1120924'] === 1"}}
-#19 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.desc === '789043'"}}
-#20 {"anotar": "Linha 3 (BATATA PRE-FRITA): digita JORGE e ainda não saiu do campo"}
-#21 {"digitar": "jor"}
-#22 {"esperar": 1500}
-#23 {"mostrar": "JSON.stringify({ desceu: S.desceu, mais: S.desceuMais, emp: S.emp })"}
-#24 {"recarregar": true, "fotoDepois": "depois-do-f5"}
-#25 {"anotar": "Depois do F5: o que saiu do campo há 1,5 s tem que estar lá (nomes, ressuprimento, Conferido, contadores)"}
-#26 {"conferir": {"js": "location.hash === '#empilhador' && S.desceu['1222732'] === 'WELLINGTON' && S.desceu['1120924'] === 'CLEVERTON' && JSON.stringify(S.desceuMais['1120924']) === JSON.stringify([{ n: 'KELVIN', p: 2 }]) && S.emp['1222732'] === 1 && S.emp['1120924'] === 1"}}
-#27 {"conferir": {"valor": {"seletor": "#v-empilhador input[data-desc=\"1120924\"]", "igual": "CLEVERTON"}, "texto": {"seletor": "#v-empilhador .dmConta", "contem": "2,57 pallet(s) pela amarração → CLEVERTON 0,57 · KELVIN 2"}, "js": "document.querySelector('#v-empilhador input[data-desc=\"1222732\"]').value === 'WELLINGTON' && document.querySelector('#v-empilhador input[data-emp=\"1120924\"]').checked && document.getElementById('nEmp').textContent === '2/13'"}}
-#28 {"anotar": "O nome que ainda estava no campo (jor, sem Tab nem Enter) — F-013 diz que se perde"}
-#29 {"mostrar": "'BATATA PRE-FRITA depois do F5: campo \"' + document.querySelector('#v-empilhador input[data-desc=\"789043\"]').value + '\" · gravado: ' + (S.desceu['789043'] || '(nada)')"}
-#30 {"conferir": {"js": "S.desceu['789043'] === 'JORGE' || document.querySelector('#v-empilhador input[data-desc=\"789043\"]').value.toLowerCase() === 'jor'"}}
-#31 {"anotar": "F5 logo depois do Tab (sem esperar) — F-014 diz que o último se perde"}
-#32 {"tecla": "Tab", "espera": {"foco": {"seletor": "#pular"}}}
-#33 {"tecla": "Enter", "espera": {"foco": {"tela": "empilhador"}}}
-#34 {"tecla": "Tab", "ate": {"js": "document.activeElement.dataset.desc === '974335'"}, "max": 20}
-#35 {"digitar": "adr"}
-#36 {"tecla": "Tab", "pausa": 30, "espera": {"js": "S.desceu['974335'] === 'ADRIANO'"}}
-#37 {"recarregar": true}
-#38 {"mostrar": "'PAO DE ALHO depois do F5 imediato: ' + (S.desceu['974335'] || '(nada)') + ' · campo \"' + document.querySelector('#v-empilhador input[data-desc=\"974335\"]').value + '\"'"}
-#39 {"conferir": {"js": "S.desceu['974335'] === 'ADRIANO' && S.desceu['1222732'] === 'WELLINGTON'", "semErros": true}}
+#15 {"anotar": "Desde a v0.29.9 (F-058, C1-R02) o Tab vai do nome direto aos pallets e o × fica depois dos pallets: nome, Tab, número, Tab, Tab (×) e o Conferido"}
+#16 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.dmp === '1120924|0'"}}
+#17 {"digitar": "2"}
+#18 {"tecla": "Tab", "vezes": 2, "espera": {"js": "document.activeElement.dataset.emp === '1120924'"}}
+#19 {"tecla": "Space", "espera": {"js": "S.emp['1120924'] === 1"}}
+#20 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.desc === '789043'"}}
+#21 {"anotar": "Linha 3 (BATATA PRE-FRITA): digita JORGE e ainda não saiu do campo"}
+#22 {"digitar": "jor"}
+#23 {"esperar": 1500}
+#24 {"mostrar": "JSON.stringify({ desceu: S.desceu, mais: S.desceuMais, emp: S.emp })"}
+#25 {"recarregar": true, "fotoDepois": "depois-do-f5"}
+#26 {"anotar": "Depois do F5: o que saiu do campo há 1,5 s tem que estar lá (nomes, ressuprimento, Conferido, contadores)"}
+#27 {"conferir": {"js": "location.hash === '#empilhador' && S.desceu['1222732'] === 'WELLINGTON' && S.desceu['1120924'] === 'CLEVERTON' && JSON.stringify(S.desceuMais['1120924']) === JSON.stringify([{ n: 'KELVIN', p: 2 }]) && S.emp['1222732'] === 1 && S.emp['1120924'] === 1"}}
+#28 {"conferir": {"valor": {"seletor": "#v-empilhador input[data-desc=\"1120924\"]", "igual": "CLEVERTON"}, "texto": {"seletor": "#v-empilhador .dmConta", "contem": "2,57 pallet(s) pela amarração → CLEVERTON 0,57 · KELVIN 2"}, "js": "document.querySelector('#v-empilhador input[data-desc=\"1222732\"]').value === 'WELLINGTON' && document.querySelector('#v-empilhador input[data-emp=\"1120924\"]').checked && document.getElementById('nEmp').textContent === '2/13'"}}
+#29 {"anotar": "O nome que ainda estava no campo (jor, sem Tab nem Enter) — F-013 diz que se perde"}
+#30 {"mostrar": "'BATATA PRE-FRITA depois do F5: campo \"' + document.querySelector('#v-empilhador input[data-desc=\"789043\"]').value + '\" · gravado: ' + (S.desceu['789043'] || '(nada)')"}
+#31 {"conferir": {"js": "S.desceu['789043'] === 'JORGE' || document.querySelector('#v-empilhador input[data-desc=\"789043\"]').value.toLowerCase() === 'jor'"}}
+#32 {"anotar": "F5 logo depois do Tab (sem esperar) — F-014 diz que o último se perde"}
+#33 {"tecla": "Tab", "espera": {"foco": {"seletor": "#pular"}}}
+#34 {"tecla": "Enter", "espera": {"foco": {"tela": "empilhador"}}}
+#35 {"tecla": "Tab", "ate": {"js": "document.activeElement.dataset.desc === '974335'"}, "max": 20}
+#36 {"digitar": "adr"}
+#37 {"tecla": "Tab", "pausa": 30, "espera": {"js": "S.desceu['974335'] === 'ADRIANO'"}}
+#38 {"recarregar": true}
+#39 {"mostrar": "'PAO DE ALHO depois do F5 imediato: ' + (S.desceu['974335'] || '(nada)') + ' · campo \"' + document.querySelector('#v-empilhador input[data-desc=\"974335\"]').value + '\"'"}
+#40 {"conferir": {"js": "S.desceu['974335'] === 'ADRIANO' && S.desceu['1222732'] === 'WELLINGTON'", "semErros": true}}
```

### empilhador-nomes-errados.json (53 → 53 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Empilhador: erros comuns em 'Quem desceu' — nome com erro de digitação, fora da equipe, espaço no lugar da vírgula, repetido, vírgula sobrando, Enter duas vezes
-objetivo: Na coluna Quem desceu, descendo com Enter, o encarregado erra como no turno. O app tem que arrumar o que dá (repetido, vírgula sobrando, ponto e vírgula, espaços e maiúsculas) e avisar na hora quando o nome não é da equipe (erro de digitação, espaço no lugar da vírgula, pessoa de fora), porque esses pallets não contam ponto para ninguém. Enter duas vezes não pode gravar nada na linha pulada. Com dois nomes, os dois têm que aparecer inteiros (nada cortado na tela, decisão v0.9.8). A tela é aberta pelo endereço (preparo) e o teste começa no 'Pular para a tela'.
+objetivo: Na coluna Quem desceu, descendo com Enter, o encarregado erra como no turno. O app tem que arrumar o que dá (repetido, vírgula sobrando, ponto e vírgula, espaços e maiúsculas) e avisar na hora quando o nome não é da equipe (erro de digitação, espaço no lugar da vírgula, pessoa de fora), porque esses pallets não contam ponto para ninguém. Enter duas vezes não pode gravar nada na linha pulada. Com dois nomes, os dois têm que aparecer inteiros (nada cortado na tela, decisão v0.9.8). A tela é aberta pelo endereço (preparo) e o teste começa no 'Pular para a tela'. (Ajustado pelo Claude na C1-R02: o Enter da última linha do Unitário segue para a 1ª do Peso, F-060.)
 tela: "#empilhador"
@@ -42,4 +42,4 @@
 #37 {"conferir": {"js": "['915231', '678736'].every(c => { const i = document.querySelector('#v-empilhador input[data-desc=\"' + c + '\"]'); return i.scrollWidth <= i.clientWidth + 1; })"}}
-#38 {"anotar": "Até um nome só da equipe é cortado: MATHEUS LIMA na 1ª linha do Peso (CONTRA FILE), chegando com Tab"}
-#39 {"tecla": "Tab", "ate": {"js": "document.activeElement.dataset.desc === '640058'"}, "max": 6}
+#38 {"anotar": "Até um nome só da equipe é cortado: MATHEUS LIMA na 1ª linha do Peso (CONTRA FILE). Desde a v0.29.9 (F-060, C1-R02) o Enter na última linha do Unitário (passo 33) já leva o cursor para lá"}
+#39 {"conferir": {"js": "document.activeElement.dataset.desc === '640058'"}}
 #40 {"digitar": "math"}
```

### empilhador-ressuprimento.json (54 → 53 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Empilhador: ressuprimento pelo teclado (botão +) — o exemplo da decisão (22,6 → CLEVERTON 17,6 · WELLINGTON 5), ordem do Tab, número errado, tirar a linha e Enter duas vezes
-objetivo: Pelo teclado, anota que CLEVERTON desceu a BATATA PRE-FRITA e WELLINGTON ressupriu 5 pallets: Enter no + abre a linha com o cursor no nome; o preenchimento natural (nome, Tab, número, Enter) tem que gravar WELLINGTON 5; a divisão tem que aparecer como na decisão v0.22.5 e ir para os pontos; 0 e '5p' não podem ser gravados nem apagar o 5 em silêncio; mais que a conta mostra o alerta; × tira a linha sem perder o cursor; Enter duas vezes no + não cria lixo. A tela é aberta pelo endereço (preparo) e o teste começa no 'Pular para a tela'.
+objetivo: Pelo teclado, anota que CLEVERTON desceu a BATATA PRE-FRITA e WELLINGTON ressupriu 5 pallets: Enter no + abre a linha com o cursor no nome; o preenchimento natural (nome, Tab, número, Enter) tem que gravar WELLINGTON 5; a divisão tem que aparecer como na decisão v0.22.5 e ir para os pontos; 0 e '5p' não podem ser gravados nem apagar o 5 em silêncio; mais que a conta mostra o alerta; × tira a linha sem perder o cursor; Enter duas vezes no + não cria lixo. A tela é aberta pelo endereço (preparo) e o teste começa no 'Pular para a tela'. (Ajustado pelo Claude na C1-R02 à ordem nova do Tab e à pergunta antes de tirar a linha, F-058.)
 tela: "#empilhador"
@@ -21,39 +21,38 @@
 #16 {"conferir": {"js": "JSON.stringify((S.desceuMais || {})['789043']) === JSON.stringify([{ n: 'WELLINGTON', p: 5 }])"}, "foto": "depois-do-enter"}
-#17 {"anotar": "Agora do jeito que funciona: + de novo, nome, Tab, Tab (pula o ×), número, Tab"}
-#18 {"tecla": "Shift+Tab", "ate": {"js": "document.activeElement.dataset.dmadd === '789043'"}, "max": 6}
-#19 {"tecla": "Enter", "espera": {"js": "document.activeElement.dataset.dmn && document.activeElement.dataset.dmn.indexOf('789043|') === 0"}}
-#20 {"digitar": "wel"}
-#21 {"tecla": "Tab", "espera": {"js": "!!document.activeElement.dataset.dmx"}}
-#22 {"tecla": "Tab", "espera": {"js": "!!document.activeElement.dataset.dmp"}}
-#23 {"digitar": "5"}
-#24 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.emp === '789043'"}}
-#25 {"conferir": {"js": "(() => { const L = S.desceuMais['789043'].filter(x => x.n || x.p !== ''); return L.length === 1 && L[0].n === 'WELLINGTON' && L[0].p === 5; })()", "texto": {"seletor": "#v-empilhador .dmConta", "contem": "22,6 pallet(s) pela amarração → CLEVERTON 17,6 · WELLINGTON 5"}}, "foto": "divisao"}
-#26 {"esperar": 700}
-#27 {"mostrar": "JSON.stringify(expDia(S.turno).pts.pux)"}
-#28 {"conferir": {"js": "(() => { const p = expDia(S.turno).pts.pux; return p.CLEVERTON === 17.6 && p.WELLINGTON === 5; })()"}}
-#29 {"anotar": "Erros no número de pallets: 0, '5p' (letra junto) e 30 (mais que os 22,6 da conta)"}
-#30 {"tecla": "Shift+Tab", "espera": {"js": "!!document.activeElement.dataset.dmp"}}
-#31 {"digitar": "0"}
-#32 {"tecla": "Tab", "espera": {"aviso": {"contem": "só número maior que zero"}, "js": "S.desceuMais['789043'].some(x => x.n === 'WELLINGTON' && x.p === 5) && document.activeElement !== document.body"}}
-#33 {"tecla": "Shift+Tab", "espera": {"js": "!!document.activeElement.dataset.dmp && document.activeElement.value === '5'"}}
-#34 {"digitar": "5p"}
-#35 {"tecla": "Tab"}
-#36 {"mostrar": "'depois de 5p: ' + JSON.stringify(S.desceuMais['789043']) + ' · avisos: ' + JSON.stringify(window.__avisos.slice(-2).map(a => a.texto))"}
-#37 {"conferir": {"js": "S.desceuMais['789043'].some(x => x.n === 'WELLINGTON' && x.p === 5) || window.__avisos.some(a => /5p|número|numero/i.test(a.texto) && !/maior que zero/.test(a.texto))"}}
+#17 {"anotar": "Ordem do Tab na linha de ressuprimento, corrigida na v0.29.9 (F-058, C1-R02): nome → pallets → × → Conferido. Confere na linha que já existe, sem abrir outra"}
+#18 {"tecla": "Shift+Tab", "ate": {"js": "document.activeElement.dataset.dmn === '789043|0'"}, "max": 8}
+#19 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.dmp === '789043|0' && document.activeElement.value === '5'"}}
+#20 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.dmx === '789043|0'"}}
+#21 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.emp === '789043'"}}
+#22 {"conferir": {"js": "(() => { const L = S.desceuMais['789043'].filter(x => x.n || x.p !== ''); return L.length === 1 && L[0].n === 'WELLINGTON' && L[0].p === 5; })()", "texto": {"seletor": "#v-empilhador .dmConta", "contem": "22,6 pallet(s) pela amarração → CLEVERTON 17,6 · WELLINGTON 5"}}, "foto": "divisao"}
+#23 {"esperar": 700}
+#24 {"mostrar": "JSON.stringify(expDia(S.turno).pts.pux)"}
+#25 {"conferir": {"js": "(() => { const p = expDia(S.turno).pts.pux; return p.CLEVERTON === 17.6 && p.WELLINGTON === 5; })()"}}
+#26 {"anotar": "Erros no número de pallets: 0, '5p' (letra junto) e 30 (mais que os 22,6 da conta)"}
+#27 {"tecla": "Shift+Tab", "ate": {"js": "!!document.activeElement.dataset.dmp"}, "max": 3}
+#28 {"digitar": "0"}
+#29 {"tecla": "Tab", "espera": {"aviso": {"contem": "só número maior que zero"}, "js": "S.desceuMais['789043'].some(x => x.n === 'WELLINGTON' && x.p === 5) && document.activeElement !== document.body"}}
+#30 {"tecla": "Shift+Tab", "espera": {"js": "!!document.activeElement.dataset.dmp && document.activeElement.value === '5'"}}
+#31 {"digitar": "5p"}
+#32 {"tecla": "Tab"}
+#33 {"mostrar": "'depois de 5p: ' + JSON.stringify(S.desceuMais['789043']) + ' · avisos: ' + JSON.stringify(window.__avisos.slice(-2).map(a => a.texto))"}
+#34 {"conferir": {"js": "S.desceuMais['789043'].some(x => x.n === 'WELLINGTON' && x.p === 5) || window.__avisos.some(a => /5p|número|numero/i.test(a.texto) && !/maior que zero/.test(a.texto))"}}
+#35 {"tecla": "Shift+Tab", "espera": {"js": "!!document.activeElement.dataset.dmp"}}
+#36 {"digitar": "30"}
+#37 {"tecla": "Tab", "espera": {"texto": {"seletor": "#v-empilhador .dmConta", "contem": "ressuprimento maior que a conta: confira"}}}
 #38 {"tecla": "Shift+Tab", "espera": {"js": "!!document.activeElement.dataset.dmp"}}
-#39 {"digitar": "30"}
-#40 {"tecla": "Tab", "espera": {"texto": {"seletor": "#v-empilhador .dmConta", "contem": "ressuprimento maior que a conta: confira"}}}
-#41 {"tecla": "Shift+Tab", "espera": {"js": "!!document.activeElement.dataset.dmp"}}
-#42 {"digitar": "5"}
-#43 {"tecla": "Tab", "espera": {"texto": {"seletor": "#v-empilhador .dmConta", "contem": "CLEVERTON 17,6 · WELLINGTON 5"}}}
-#44 {"anotar": "Tirar a linha pelo teclado: × com Enter; o cursor não pode se perder"}
-#45 {"tecla": "Shift+Tab", "ate": {"js": "!!document.activeElement.dataset.dmx"}, "max": 4}
-#46 {"tecla": "Enter", "espera": {"js": "!(S.desceuMais || {})['789043'] && document.activeElement !== document.body && !!document.activeElement.closest('#v-empilhador')"}}
-#47 {"mostrar": "'cursor depois do ×: ' + (document.activeElement.dataset.dmadd ? '+ de ' + document.activeElement.dataset.dmadd : document.activeElement.dataset.emp ? 'Conferido de ' + document.activeElement.dataset.emp : document.activeElement.dataset.desc ? 'Quem desceu de ' + document.activeElement.dataset.desc : document.activeElement.tagName)"}
-#48 {"anotar": "Enter duas vezes no +: cria uma linha só e o 2º Enter desce para o próximo produto (a linha vazia fica, sem efeito na conta)"}
-#49 {"tecla": "Shift+Tab", "ate": {"js": "document.activeElement.dataset.dmadd === '789043'"}, "max": 6}
-#50 {"tecla": "Enter", "vezes": 2}
-#51 {"mostrar": "'linhas: ' + JSON.stringify((S.desceuMais || {})['789043']) + ' · cursor: ' + (document.activeElement.dataset.desc || document.activeElement.dataset.dmn || document.activeElement.tagName)"}
-#52 {"esperar": 700}
-#53 {"mostrar": "JSON.stringify(expDia(S.turno).pts.pux) + ' · ' + JSON.stringify(S.desceu)"}
-#54 {"conferir": {"js": "(S.desceuMais['789043'] || []).length === 1 && JSON.stringify(expDia(S.turno).pts.pux) === JSON.stringify({ CLEVERTON: 22.6 })", "semErros": true}}
+#39 {"digitar": "5"}
+#40 {"tecla": "Tab", "espera": {"texto": {"seletor": "#v-empilhador .dmConta", "contem": "CLEVERTON 17,6 · WELLINGTON 5"}}}
+#41 {"anotar": "Tirar a linha pelo teclado: o cursor já está no × (ele fica depois dos pallets). A linha tem nome e pallets, então o × pergunta antes, com o cursor no Cancelar (F-058, C1-R02): Shift+Tab até 'Tirar' e Enter; o cursor não pode se perder"}
+#42 {"conferir": {"js": "document.activeElement.dataset.dmx === '789043|0'"}}
+#43 {"tecla": "Enter", "espera": {"janela": {"contem": "Tirar esta linha do ressuprimento"}, "foco": {"tela": "janela", "nome": "Cancelar"}}}
+#44 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "#mbox [data-mb=\"0\"]"}}, "max": 4}
+#45 {"tecla": "Enter", "espera": {"semJanela": true, "js": "!(S.desceuMais || {})['789043'] && document.activeElement !== document.body && !!document.activeElement.closest('#v-empilhador')"}}
+#46 {"mostrar": "'cursor depois do ×: ' + (document.activeElement.dataset.dmadd ? '+ de ' + document.activeElement.dataset.dmadd : document.activeElement.dataset.emp ? 'Conferido de ' + document.activeElement.dataset.emp : document.activeElement.dataset.desc ? 'Quem desceu de ' + document.activeElement.dataset.desc : document.activeElement.tagName)"}
+#47 {"anotar": "Enter duas vezes no +: cria uma linha só e o 2º Enter desce para o próximo produto (a linha vazia fica, sem efeito na conta)"}
+#48 {"tecla": "Tab", "ate": {"js": "document.activeElement.dataset.dmadd === '789043'"}, "max": 3}
+#49 {"tecla": "Enter", "vezes": 2}
+#50 {"mostrar": "'linhas: ' + JSON.stringify((S.desceuMais || {})['789043']) + ' · cursor: ' + (document.activeElement.dataset.desc || document.activeElement.dataset.dmn || document.activeElement.tagName)"}
+#51 {"esperar": 700}
+#52 {"mostrar": "JSON.stringify(expDia(S.turno).pts.pux) + ' · ' + JSON.stringify(S.desceu)"}
+#53 {"conferir": {"js": "(S.desceuMais['789043'] || []).length === 1 && JSON.stringify(expDia(S.turno).pts.pux) === JSON.stringify({ CLEVERTON: 22.6 })", "semErros": true}}
```

### empilhador-teclado-tabela.json (53 → 55 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Empilhador: teclado na tabela — chegar pelo menu, setas, ↓ depois de digitar, End para acrescentar nome, Esc, → para o Conferido, Espaço, Enter na caixinha e a passagem do Unitário para o Peso
-objetivo: Prova como se anda na tabela do Empilhador só com teclado: quantos Tab do menu até o 1º campo, ↑ ↓ na mesma coluna (também logo depois de digitar), → e ← entre o nome e o Conferido, Espaço marca e desmarca com o contador acompanhando, Enter na caixinha só desce, End permite acrescentar um 2º nome sem apagar o 1º, Esc desfaz o que foi digitado (padrão de planilha; hoje F-005), e Enter/↓ na última linha do Unitário segue para o 1º campo do Peso, como numa coluna só.
+objetivo: Prova como se anda na tabela do Empilhador só com teclado: quantos Tab do menu até o 1º campo, ↑ ↓ na mesma coluna (também logo depois de digitar), → e ← entre o nome e o Conferido, Espaço marca e desmarca com o contador acompanhando, Enter na caixinha só desce, End permite acrescentar um 2º nome sem apagar o 1º, Esc desfaz o que foi digitado (padrão de planilha; hoje F-005), e Enter/↓ na última linha do Unitário segue para o 1º campo do Peso, como numa coluna só. (Ajustado pelo Claude na C1-R02: ↓ e Enter na última linha do Unitário seguem para o Peso e ↑ volta, F-060.)
 tela: "#painel"
@@ -46,13 +46,15 @@
 #41 {"conferir": {"js": "document.activeElement.dataset.desc === '640058'"}}
-#42 {"tecla": "ArrowDown"}
-#43 {"conferir": {"js": "document.activeElement.dataset.desc === '640058'"}}
-#44 {"anotar": "Como sair do Unitário para o Peso hoje: Tab (passa pelo + e pelo Conferido)"}
-#45 {"tecla": "Tab", "ate": {"js": "document.activeElement.dataset.desc === '640058'"}, "max": 6}
-#46 {"tecla": "Shift+Tab", "espera": {"foco": {"coluna": "Conferido", "linha": 9}, "js": "document.activeElement.dataset.emp === '678736'"}}
-#47 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.desc === '640058'"}}
-#48 {"tecla": "ArrowDown", "vezes": 3, "espera": {"foco": {"coluna": "Quem desceu", "linha": 4}, "js": "document.activeElement.dataset.desc === '697892'"}}
-#49 {"tecla": "ArrowUp", "vezes": 3, "espera": {"js": "document.activeElement.dataset.desc === '640058'"}}
-#50 {"anotar": "↑ na 1ª linha do Peso não volta para o Unitário (mesma regra da tabela)"}
-#51 {"tecla": "ArrowUp"}
-#52 {"mostrar": "'depois do ↑ na 1ª linha do Peso: ' + (document.activeElement.dataset.desc || document.activeElement.tagName)"}
-#53 {"conferir": {"js": "S.desceu['789043'] === 'CLEVERTON, KELVIN' && S.desceu['678736'] === 'ADRIANO' && Object.keys(S.emp).join() === '789043'", "semErros": true}, "foto": "fim"}
+#42 {"anotar": "Desde a v0.29.9 (F-060, C1-R02) o Enter já passou para o Peso: ↑ volta para a última linha do Unitário e ↓ desce de novo para o Peso"}
+#43 {"tecla": "ArrowUp", "espera": {"js": "document.activeElement.dataset.desc === '678736'"}}
+#44 {"tecla": "ArrowDown", "espera": {"js": "document.activeElement.dataset.desc === '640058'"}}
+#45 {"anotar": "Pelo Tab também chega: volta à última linha do Unitário e o Tab passa pelo + e pelo Conferido"}
+#46 {"tecla": "ArrowUp", "espera": {"js": "document.activeElement.dataset.desc === '678736'"}}
+#47 {"tecla": "Tab", "ate": {"js": "document.activeElement.dataset.desc === '640058'"}, "max": 6}
+#48 {"tecla": "Shift+Tab", "espera": {"foco": {"coluna": "Conferido", "linha": 9}, "js": "document.activeElement.dataset.emp === '678736'"}}
+#49 {"tecla": "Tab", "espera": {"js": "document.activeElement.dataset.desc === '640058'"}}
+#50 {"tecla": "ArrowDown", "vezes": 3, "espera": {"foco": {"coluna": "Quem desceu", "linha": 4}, "js": "document.activeElement.dataset.desc === '697892'"}}
+#51 {"tecla": "ArrowUp", "vezes": 3, "espera": {"js": "document.activeElement.dataset.desc === '640058'"}}
+#52 {"anotar": "↑ na 1ª linha do Peso volta para a última do Unitário (F-060, C1-R02)"}
+#53 {"tecla": "ArrowUp", "espera": {"js": "document.activeElement.dataset.desc === '678736'"}}
+#54 {"mostrar": "'depois do ↑ na 1ª linha do Peso: ' + (document.activeElement.dataset.desc || document.activeElement.tagName)"}
+#55 {"conferir": {"js": "S.desceu['789043'] === 'CLEVERTON, KELVIN' && S.desceu['678736'] === 'ADRIANO' && Object.keys(S.emp).join() === '789043'", "semErros": true}, "foto": "fim"}
```

### separacao-erros-comuns.json (99 → 99 passos)
```diff
@@ -99,3 +99,3 @@
 #94 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao tr:not(.fora) input[data-nfq='1222732'][data-l='3']"}}, "max": 30}
-#95 {"conferir": {"valor": {"seletor": "#v-separacao tr:not(.fora) input[data-nfq='1222732'][data-l='3']", "igual": "1,6"}}}
+#95 {"conferir": {"js": "['1,6', '1600'].indexOf(document.querySelector(\"#v-separacao tr:not(.fora) input[data-nfq='1222732'][data-l='3']\").value) >= 0"}}
 #96 {"digitar": "16o"}
@@ -103,2 +103,2 @@
 #98 {"mostrar": "'campo: ' + document.querySelector(\"#v-separacao tr:not(.fora) input[data-nfq='1222732'][data-l='3']\").value + ' · gravado: ' + JSON.stringify(S.nf['3'].qs['1222732'])"}
-#99 {"conferir": {"js": "S.nf['3'].qs['1222732'] === 1.6", "semErros": true}, "fotoDepois": "99-16o-por-cima-do-1-6"}
+#99 {"conferir": {"js": "[1.6, 1600].indexOf(S.nf['3'].qs['1222732']) >= 0", "semErros": true}, "fotoDepois": "99-16o-por-cima-do-1-6"}
```

### separacao-f5-no-meio.json (43 → 43 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Separação: F5 no meio do preenchimento da Loja 1 — o que já foi anotado continua lá (equipe, Não separou, NF, quantidade, observação)
-objetivo: O encarregado abre a Loja 1 pelo Ctrl+K e, só com teclado, marca KELVIN, 'Não separou' na LASANHA, NF 4587123 com 50 na 1ª quantidade e uma observação; espera um instante e aperta F5: tudo tem que continuar em S e na tela, na mesma tela. Depois digita 210 na 2ª quantidade sem sair do campo e aperta F5 (F-013), e marca JORGE e aperta F5 logo em seguida (F-014): o número e o nome também têm que ficar.
+objetivo: O encarregado abre a Loja 1 pelo Ctrl+K e, só com teclado, marca KELVIN, 'Não separou' na LASANHA, NF 4587123 com 50 na 1ª quantidade e uma observação; espera um instante e aperta F5: tudo tem que continuar em S e na tela, na mesma tela. Depois digita 210 na 2ª quantidade sem sair do campo e aperta F5 (F-013), e marca JORGE e aperta F5 logo em seguida (F-014): o número e o nome também têm que ficar. (Ajustado pelo Claude na C1-R02: o botão escolher/fechar agora fica antes dos nomes, F-075.)
 tela: "#painel"
@@ -10,3 +10,3 @@
 #5 {"tecla": "Enter", "espera": {"existe": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}
-#6 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}, "max": 20}
+#6 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}, "max": 20}
 #7 {"tecla": "Enter", "espera": {"js": "S.colab['1'] === 'KELVIN'"}}
@@ -43,3 +43,3 @@
 #38 {"tecla": "Enter", "espera": {"existe": "button[data-seq='u'][data-l='1'][data-n='JORGE']"}}
-#39 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='JORGE']"}}, "max": 20}
+#39 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='JORGE']"}}, "max": 20}
 #40 {"tecla": "Enter", "pausa": 0, "espera": {"js": "S.colab['1'] === 'KELVIN, JORGE'"}}
```

### separacao-itens-a-mao.json (98 → 97 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Separação: '+ Item fora da pré', '+ Item de peso' e '+ Adicionar loja' pelas janelas, só com teclado — preencher, Enter, salvar, editar, tirar e para onde o cursor volta
-objetivo: A tela já está aberta (preparo); o teste começa no 1º Tab da página ('Pular para a tela'). Item fora da pré na Loja 8 pelo código (801224, LASANHA): a janela abre com o cursor na Loja, o código preenche produto e un/cx, as caixas calculam as unidades; Enter no último campo tem que salvar (como a janela de pallets da Pesagem); salvo pelo botão, confere S.fora, a tela, a folha e o cursor de volta no botão; filtra a tela pela Loja 8 no seletor 'Loja' (setas) para chegar ao item; editar as caixas (sem duplicar); tirar (a janela 'Tirar' tem que abrir no Cancelar, F-055; Esc devolve o cursor; Enter duas vezes tira). Item de peso na Loja 8 (7702, PATINHO, 35,5 kg; com o filtro a loja já vem preenchida e é aceita com Tab): Enter no campo tem que salvar; salvo pelo botão, confere S.recs, Pesagem (43 → 44), Folha da balança e o cursor; 'Tirar' desfaz (44 → 43). Adicionar loja: Loja 10 sem pedido, com 5 caixas de frigorífico (S.lojasExtra, S.obs, folha); 'Tirar loja' tem que tirar a loja da tela e da folha. No fim, Enter duas vezes no 'Tirar' de um item de peso da Loja 8 (esse Tirar não tem janela): depois de tirar, o cursor vai para o próximo botão; o 2º Enter não pode marcar nada na loja (frigorífico).
+objetivo: A tela já está aberta (preparo); o teste começa no 1º Tab da página ('Pular para a tela'). Item fora da pré na Loja 8 pelo código (801224, LASANHA): a janela abre com o cursor na Loja, o código preenche produto e un/cx, as caixas calculam as unidades; Enter no último campo tem que salvar (como a janela de pallets da Pesagem); salvo pelo botão, confere S.fora, a tela, a folha e o cursor de volta no botão; filtra a tela pela Loja 8 no seletor 'Loja' (setas) para chegar ao item; editar as caixas (sem duplicar); tirar (a janela 'Tirar' tem que abrir no Cancelar, F-055; Esc devolve o cursor; Enter duas vezes tira). Item de peso na Loja 8 (7702, PATINHO, 35,5 kg; com o filtro a loja já vem preenchida e é aceita com Tab): Enter no campo tem que salvar; salvo pelo botão, confere S.recs, Pesagem (43 → 44), Folha da balança e o cursor; 'Tirar' desfaz (44 → 43). Adicionar loja: Loja 10 sem pedido, com 5 caixas de frigorífico (S.lojasExtra, S.obs, folha); 'Tirar loja' tem que tirar a loja da tela e da folha. No fim, Enter duas vezes no 'Tirar' de um item de peso da Loja 8 (esse Tirar não tem janela): depois de tirar, o cursor vai para o próximo botão; o 2º Enter não pode marcar nada na loja (frigorífico). (Ajustado pelo Claude na C1-R02 às correções F-055, F-076, F-078 e F-079: Enter no número grava, a tela vai para a loja do item, a janela de tirar começa no Cancelar e o cursor volta ao botão de lançar.)
 tela: "#separacao"
@@ -18,32 +18,32 @@
 #13 {"anotar": "Enter no último campo preenchido (Caixas): numa janela de cadastro rápido, Enter grava — a janela de pallets da Pesagem faz isso (operacao.js:414)"}
-#14 {"tecla": "Enter", "espera": {"js": "(S.fora || []).length === 1", "semJanela": true}}
-#15 {"anotar": "Salva pelo botão: Tab até 'Salvar' e Enter"}
-#16 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Salvar"}}, "max": 6}
-#17 {"tecla": "Enter", "espera": {"semJanela": true, "aviso": {"contem": "LASANHA FORNO MINAS 600G BOLONHESA entrou na loja 8 como item fora da pré"}, "foco": {"seletor": "#foraAdd"}}}
-#18 {"mostrar": "JSON.stringify(S.fora)"}
-#19 {"conferir": {"js": "(() => { const a = (S.fora || [])[0]; return S.fora.length === 1 && a.loja === '8' && a.prod === 'LASANHA FORNO MINAS 600G BOLONHESA' && a.cod === '801224' && a.uncx === 6 && a.cx === 4 && a.un === 24 && a.por === S.resp; })()"}}
-#20 {"conferir": {"js": "(() => { const h = [...document.querySelectorAll('#v-separacao h2')].find(x => /^Loja 8\\b/.test(x.textContent)); const tr = document.querySelector('#v-separacao tr.fora'); return !!h && /\\+ 1 fora da pré/.test(h.textContent) && !!tr && /LASANHA/.test(tr.textContent) && /sem pré/.test(tr.textContent); })()"}, "fotoDepois": "fora-na-loja-8"}
-#21 {"conferir": {"js": "FOLHAS.sep.fazer().blocos.find(b => b.loja === '8').rows.some(r => r.c[0] === 'sem pré' && /LASANHA/.test(r.c[2]) && r.c[5] === '4' && r.c[6] === '24')"}}
-#22 {"anotar": "O item novo ficou na Loja 8, a 6ª loja da lista (a tela continua em 'Todas'): filtra pela loja no seletor 'Loja' com as setas"}
-#23 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "#sepLoja"}}, "max": 6}
-#24 {"tecla": "ArrowDown", "ate": {"valor": {"seletor": "#sepLoja", "igual": "8"}}, "max": 12}
-#25 {"conferir": {"foco": {"seletor": "#sepLoja"}, "js": "document.querySelectorAll('#v-separacao h2').length === 1 && /^Loja 8\\b/.test(document.querySelector('#v-separacao h2').textContent)"}}
-#26 {"anotar": "Editar: eram 5 caixas, não 4"}
-#27 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao tr.fora button[data-fedit]"}}, "max": 60}
-#28 {"tecla": "Enter", "espera": {"janela": {"contem": "Editar item fora da pré"}, "foco": {"seletor": "#fPr"}}}
-#29 {"tecla": "Tab", "ate": {"foco": {"seletor": "#fCx"}}, "max": 4}
-#30 {"digitar": "5"}
-#31 {"conferir": {"valor": {"seletor": "#fUn", "igual": "30"}}}
-#32 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Salvar"}}, "max": 6}
-#33 {"tecla": "Enter", "espera": {"semJanela": true, "js": "S.fora.length === 1 && S.fora[0].cx === 5 && S.fora[0].un === 30", "foco": {"seletor": "#v-separacao tr.fora button[data-fedit]"}}}
-#34 {"anotar": "Tirar o item: a janela é de apagar, o cursor tem que começar no Cancelar (F-055)"}
-#35 {"tecla": "Tab", "espera": {"foco": {"seletor": "#v-separacao tr.fora button[data-ftira]"}}}
-#36 {"tecla": "Enter", "espera": {"janela": {"contem": "Tirar LASANHA FORNO MINAS 600G BOLONHESA da loja 8"}}, "fotoDepois": "janela-tirar"}
-#37 {"conferir": {"foco": {"tela": "janela", "nome": "Cancelar"}}}
-#38 {"tecla": "Escape", "espera": {"semJanela": true, "foco": {"seletor": "#v-separacao tr.fora button[data-ftira]"}, "js": "S.fora.length === 1"}}
-#39 {"anotar": "Enter duas vezes no 'Tirar' (botão da linha + janela)"}
-#40 {"tecla": "Enter", "espera": {"janela": {"contem": "Tirar LASANHA"}}}
-#41 {"tecla": "Enter"}
-#42 {"mostrar": "'itens fora da pré depois do 2º Enter: ' + (S.fora || []).length"}
-#43 {"conferir": {"semJanela": true, "foco": {"tela": "separacao"}, "naoExiste": "#v-separacao tr.fora"}}
+#14 {"tecla": "Enter", "espera": {"js": "(S.fora || []).length === 1", "semJanela": true, "aviso": {"contem": "LASANHA FORNO MINAS 600G BOLONHESA entrou na loja 8 como item fora da pré"}, "foco": {"seletor": "#foraAdd"}}}
+#15 {"mostrar": "JSON.stringify(S.fora)"}
+#16 {"conferir": {"js": "(() => { const a = (S.fora || [])[0]; return S.fora.length === 1 && a.loja === '8' && a.prod === 'LASANHA FORNO MINAS 600G BOLONHESA' && a.cod === '801224' && a.uncx === 6 && a.cx === 4 && a.un === 24 && a.por === S.resp; })()"}}
+#17 {"conferir": {"js": "(() => { const h = [...document.querySelectorAll('#v-separacao h2')].find(x => /^Loja 8\\b/.test(x.textContent)); const tr = document.querySelector('#v-separacao tr.fora'); return !!h && /\\+ 1 fora da pré/.test(h.textContent) && !!tr && /LASANHA/.test(tr.textContent) && /sem pré/.test(tr.textContent); })()"}, "fotoDepois": "fora-na-loja-8"}
+#18 {"conferir": {"js": "FOLHAS.sep.fazer().blocos.find(b => b.loja === '8').rows.some(r => r.c[0] === 'sem pré' && /LASANHA/.test(r.c[2]) && r.c[5] === '4' && r.c[6] === '24')"}}
+#19 {"anotar": "O item novo é da Loja 8 e a tela estava em 'Todas': desde a v0.29.9 (F-076, C1-R02) a tela vai sozinha para a Loja 8 depois de Salvar, como no '+ Item de peso' — não precisa mais filtrar pelo seletor 'Loja'"}
+#20 {"conferir": {"foco": {"seletor": "#foraAdd"}, "js": "document.getElementById('sepLoja').value === '8' && document.querySelectorAll('#v-separacao h2').length === 1 && /^Loja 8\\b/.test(document.querySelector('#v-separacao h2').textContent)"}}
+#21 {"anotar": "Editar: eram 5 caixas, não 4"}
+#22 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao tr.fora button[data-fedit]"}}, "max": 60}
+#23 {"tecla": "Enter", "espera": {"janela": {"contem": "Editar item fora da pré"}, "foco": {"seletor": "#fPr"}}}
+#24 {"tecla": "Tab", "ate": {"foco": {"seletor": "#fCx"}}, "max": 4}
+#25 {"digitar": "5"}
+#26 {"conferir": {"valor": {"seletor": "#fUn", "igual": "30"}}}
+#27 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Salvar"}}, "max": 6}
+#28 {"tecla": "Enter", "espera": {"semJanela": true, "js": "S.fora.length === 1 && S.fora[0].cx === 5 && S.fora[0].un === 30", "foco": {"seletor": "#v-separacao tr.fora button[data-fedit]"}}}
+#29 {"anotar": "Tirar o item: a janela é de apagar, o cursor tem que começar no Cancelar (F-055)"}
+#30 {"tecla": "Tab", "espera": {"foco": {"seletor": "#v-separacao tr.fora button[data-ftira]"}}}
+#31 {"tecla": "Enter", "espera": {"janela": {"contem": "Tirar LASANHA FORNO MINAS 600G BOLONHESA da loja 8"}}, "fotoDepois": "janela-tirar"}
+#32 {"conferir": {"foco": {"tela": "janela", "nome": "Cancelar"}}}
+#33 {"tecla": "Escape", "espera": {"semJanela": true, "foco": {"seletor": "#v-separacao tr.fora button[data-ftira]"}, "js": "S.fora.length === 1"}}
+#34 {"anotar": "Enter duas vezes no 'Tirar' (botão da linha + janela)"}
+#35 {"tecla": "Enter", "espera": {"janela": {"contem": "Tirar LASANHA"}}}
+#36 {"tecla": "Enter"}
+#37 {"mostrar": "'itens fora da pré depois do 2º Enter: ' + (S.fora || []).length"}
+#38 {"anotar": "Desde a v0.29.9 (F-055, C1-R02) a janela de tirar começa no Cancelar: o 2º Enter fecha a janela e nada é apagado"}
+#39 {"conferir": {"semJanela": true, "foco": {"seletor": "#v-separacao tr.fora button[data-ftira]"}, "existe": "#v-separacao tr.fora", "js": "(S.fora || []).length === 1"}}
+#40 {"anotar": "Agora tira de propósito: Enter no 'Tirar', Shift+Tab até o botão vermelho e Enter; o cursor vai para o '+ Item fora da pré' (F-079)"}
+#41 {"tecla": "Enter", "espera": {"janela": {"contem": "Tirar LASANHA"}, "foco": {"tela": "janela", "nome": "Cancelar"}}}
+#42 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "#mbox [data-mb=\"0\"]"}}, "max": 4}
+#43 {"tecla": "Enter", "espera": {"semJanela": true, "naoExiste": "#v-separacao tr.fora", "js": "(S.fora || []).length === 0", "foco": {"seletor": "#foraAdd"}}}
 #44 {"anotar": "Item de peso: PATINHO 35,5 kg a mais para a Loja 8"}
@@ -57,47 +57,46 @@
 #52 {"digitar": "35,5"}
-#53 {"tecla": "Enter", "espera": {"js": "S.recs.some(r => r.manual && r.dest === '8')", "semJanela": true}}
-#54 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Adicionar"}}, "max": 4}
-#55 {"tecla": "Enter", "espera": {"semJanela": true, "aviso": {"contem": "PATINHO BOVINO KG 7702 (35,5 kg) entrou na loja 8"}, "foco": {"seletor": "#pesoAdd"}}}
-#56 {"mostrar": "JSON.stringify(S.recs.filter(r => r.manual))"}
-#57 {"conferir": {"js": "(() => { const r = S.recs.filter(x => x.manual); return r.length === 1 && r[0].dest === '8' && r[0].cod === '7702' && r[0].prod === 'PATINHO BOVINO KG 7702' && r[0].qPed === 35.5 && /^PESO-/.test(r[0].pre); })()"}}
-#58 {"conferir": {"js": "document.getElementById('nPeso').textContent === '0/44' && linhasPeso().find(g => g.loja === '8').linhas.some(x => x.cod === '7702' && x.ped === 35.5) && FOLHAS.bal.fazer().blocos.find(b => b.loja === '8').rows.some(r => /PATINHO/.test(r.c[3]))", "valor": {"seletor": "#sepLoja", "igual": "8"}}, "fotoDepois": "peso-na-loja-8"}
-#59 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao button[data-mtira]"}}, "max": 40}
-#60 {"tecla": "Enter", "espera": {"aviso": {"contem": "Item de peso tirado da loja 8"}, "js": "!S.recs.some(r => r.manual) && document.getElementById('nPeso').textContent === '0/43'"}}
-#61 {"conferir": {"foco": {"tela": "separacao"}}, "fotoDepois": "peso-tirado"}
-#62 {"anotar": "'+ Adicionar loja': a Loja 10 não tem pedido hoje, mas tem 5 caixas de frigorífico para puxar"}
-#63 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "#lojaAdd"}}, "max": 60}
-#64 {"tecla": "Enter", "espera": {"janela": {"contem": "Adicionar loja na separação"}, "foco": {"seletor": "#laL"}}}
-#65 {"digitar": "10"}
-#66 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Adicionar"}}, "max": 3}
-#67 {"tecla": "Enter", "espera": {"semJanela": true, "aviso": {"contem": "Loja 10 adicionada"}, "foco": {"seletor": "#lojaAdd"}, "js": "(S.lojasExtra || []).indexOf('10') >= 0 && document.getElementById('sepLoja').value === '10'"}}
-#68 {"conferir": {"texto": {"seletor": "#v-separacao h2", "contem": "Loja 10 · sem itens no pedido de hoje"}, "existe": "button[data-lojatira='10']"}, "fotoDepois": "loja-10-adicionada"}
-#69 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-obe='frig'][data-obt='cx'][data-l='10']"}}, "max": 10}
-#70 {"tecla": "Enter", "espera": {"js": "S.obs['10'].frig === 'cx'", "existe": "input[data-obq='10|frig.cx']"}}
-#71 {"tecla": "Tab", "espera": {"foco": {"seletor": "input[data-obq='10|frig.cx']"}}}
-#72 {"digitar": "5"}
-#73 {"tecla": "Tab", "espera": {"js": "S.obs['10'].q['frig.cx'] === 5"}}
-#74 {"conferir": {"js": "(() => { const b = FOLHAS.sep.fazer().blocos.find(x => x.loja === '10'); return !!b && b.depois[0] === 'Frigorífico: 5 caixas'; })()"}}
-#75 {"anotar": "Engano: era a Loja 11, não a 10. 'Tirar loja' (título: 'Tirar esta loja da separação de hoje') tem que tirar a Loja 10 da tela e da folha de separação"}
-#76 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-lojatira='10']"}}, "max": 15}
-#77 {"tecla": "Enter", "espera": {"js": "(S.lojasExtra || []).indexOf('10') < 0"}}
-#78 {"mostrar": "'na tela: ' + [...document.querySelectorAll('#v-separacao h2')].map(h => h.textContent.replace(/\\s+/g, ' ').trim()).join(' | ') + ' · na folha: ' + JSON.stringify(FOLHAS.sep.fazer().blocos.filter(b => b.loja === '10').map(b => b.depois)) + ' · S.obs: ' + JSON.stringify(S.obs)"}
-#79 {"conferir": {"js": "!FOLHAS.sep.fazer().blocos.some(b => b.loja === '10') && !dadosSeparacao().some(g => g.loja === '10')"}, "fotoDepois": "depois-de-tirar-loja"}
-#80 {"conferir": {"foco": {"tela": "separacao"}, "semErros": true}}
-#81 {"anotar": "Enter duas vezes no 'Tirar' do item de peso (sem janela de confirmação, operacao.js:275). No passo 60 o cursor foi para o 'Palete fechado' da loja depois de tirar: o 2º Enter não pode marcar frigorífico"}
-#82 {"tecla": "Control+k", "espera": {"foco": {"seletor": "#qkIn"}}}
-#83 {"digitar": "loja 8"}
-#84 {"tecla": "Enter", "espera": {"js": "location.hash === '#separacao' && document.getElementById('sepLoja').value === '8'"}}
-#85 {"tecla": "Tab", "ate": {"foco": {"seletor": "#pesoAdd"}}, "max": 10}
-#86 {"tecla": "Enter", "espera": {"janela": {"contem": "Adicionar item de peso"}, "foco": {"seletor": "#ipL"}, "valor": {"seletor": "#ipL", "igual": "8"}}}
-#87 {"tecla": "Tab", "espera": {"foco": {"seletor": "#ipP"}}}
-#88 {"digitar": "7702"}
-#89 {"tecla": "Tab", "ate": {"foco": {"seletor": "#ipK"}}, "max": 3}
-#90 {"digitar": "12"}
-#91 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Adicionar"}}, "max": 4}
-#92 {"tecla": "Enter", "espera": {"semJanela": true, "aviso": {"contem": "PATINHO BOVINO KG 7702 (12 kg) entrou na loja 8"}, "foco": {"seletor": "#pesoAdd"}}}
-#93 {"mostrar": "'antes: S.obs[8] = ' + JSON.stringify((S.obs || {})['8'] || null) + ' · itens de peso manuais: ' + S.recs.filter(r => r.manual).length"}
-#94 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao button[data-mtira]"}}, "max": 40}
-#95 {"tecla": "Enter", "pausa": 60, "conferir": {"aviso": {"contem": "Item de peso tirado da loja 8"}}}
-#96 {"tecla": "Enter"}
-#97 {"mostrar": "'depois: S.obs[8] = ' + JSON.stringify((S.obs || {})['8'] || null) + ' · foco: ' + document.activeElement.textContent.trim() + ' · folha da Loja 8, depois dos itens: ' + JSON.stringify((FOLHAS.sep.fazer().blocos.find(b => b.loja === '8') || {}).depois)"}
-#98 {"conferir": {"js": "!(S.obs || {})['8'] && !S.recs.some(r => r.manual)", "semErros": true}, "fotoDepois": "98-enter-duas-vezes-no-tirar-do-peso"}
+#53 {"tecla": "Enter", "espera": {"js": "S.recs.some(r => r.manual && r.dest === '8')", "semJanela": true, "aviso": {"contem": "PATINHO BOVINO KG 7702 (35,5 kg) entrou na loja 8"}, "foco": {"seletor": "#pesoAdd"}}}
+#54 {"mostrar": "JSON.stringify(S.recs.filter(r => r.manual))"}
+#55 {"conferir": {"js": "(() => { const r = S.recs.filter(x => x.manual); return r.length === 1 && r[0].dest === '8' && r[0].cod === '7702' && r[0].prod === 'PATINHO BOVINO KG 7702' && r[0].qPed === 35.5 && /^PESO-/.test(r[0].pre); })()"}}
+#56 {"conferir": {"js": "document.getElementById('nPeso').textContent === '0/44' && linhasPeso().find(g => g.loja === '8').linhas.some(x => x.cod === '7702' && x.ped === 35.5) && FOLHAS.bal.fazer().blocos.find(b => b.loja === '8').rows.some(r => /PATINHO/.test(r.c[3]))", "valor": {"seletor": "#sepLoja", "igual": "8"}}, "fotoDepois": "peso-na-loja-8"}
+#57 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao button[data-mtira]"}}, "max": 40}
+#58 {"tecla": "Enter", "espera": {"aviso": {"contem": "Item de peso tirado da loja 8"}, "js": "!S.recs.some(r => r.manual) && document.getElementById('nPeso').textContent === '0/43'"}}
+#59 {"conferir": {"foco": {"tela": "separacao"}}, "fotoDepois": "peso-tirado"}
+#60 {"anotar": "'+ Adicionar loja': a Loja 10 não tem pedido hoje, mas tem 5 caixas de frigorífico para puxar"}
+#61 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "#lojaAdd"}}, "max": 60}
+#62 {"tecla": "Enter", "espera": {"janela": {"contem": "Adicionar loja na separação"}, "foco": {"seletor": "#laL"}}}
+#63 {"digitar": "10"}
+#64 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Adicionar"}}, "max": 3}
+#65 {"tecla": "Enter", "espera": {"semJanela": true, "aviso": {"contem": "Loja 10 adicionada"}, "foco": {"seletor": "#lojaAdd"}, "js": "(S.lojasExtra || []).indexOf('10') >= 0 && document.getElementById('sepLoja').value === '10'"}}
+#66 {"conferir": {"texto": {"seletor": "#v-separacao h2", "contem": "Loja 10 · sem itens no pedido de hoje"}, "existe": "button[data-lojatira='10']"}, "fotoDepois": "loja-10-adicionada"}
+#67 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-obe='frig'][data-obt='cx'][data-l='10']"}}, "max": 10}
+#68 {"tecla": "Enter", "espera": {"js": "S.obs['10'].frig === 'cx'", "existe": "input[data-obq='10|frig.cx']"}}
+#69 {"tecla": "Tab", "espera": {"foco": {"seletor": "input[data-obq='10|frig.cx']"}}}
+#70 {"digitar": "5"}
+#71 {"tecla": "Tab", "espera": {"js": "S.obs['10'].q['frig.cx'] === 5"}}
+#72 {"conferir": {"js": "(() => { const b = FOLHAS.sep.fazer().blocos.find(x => x.loja === '10'); return !!b && b.depois[0] === 'Frigorífico: 5 caixas'; })()"}}
+#73 {"anotar": "Engano: era a Loja 11, não a 10. 'Tirar loja' (título: 'Tirar esta loja da separação de hoje') tem que tirar a Loja 10 da tela e da folha de separação"}
+#74 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-lojatira='10']"}}, "max": 15}
+#75 {"tecla": "Enter", "espera": {"js": "(S.lojasExtra || []).indexOf('10') < 0"}}
+#76 {"mostrar": "'na tela: ' + [...document.querySelectorAll('#v-separacao h2')].map(h => h.textContent.replace(/\\s+/g, ' ').trim()).join(' | ') + ' · na folha: ' + JSON.stringify(FOLHAS.sep.fazer().blocos.filter(b => b.loja === '10').map(b => b.depois)) + ' · S.obs: ' + JSON.stringify(S.obs)"}
+#77 {"conferir": {"js": "!FOLHAS.sep.fazer().blocos.some(b => b.loja === '10') && !dadosSeparacao().some(g => g.loja === '10')"}, "fotoDepois": "depois-de-tirar-loja"}
+#78 {"conferir": {"foco": {"tela": "separacao"}, "semErros": true}}
+#79 {"anotar": "Enter duas vezes no 'Tirar' do item de peso (sem janela de confirmação, operacao.js:275). Antes o cursor ia para o 'Palete fechado' da loja e o 2º Enter marcava o frigorífico; desde a v0.29.9 (F-079, C1-R02) vai para o '+ Item de peso' e o 2º Enter só abre a janela de lançar"}
+#80 {"tecla": "Control+k", "espera": {"foco": {"seletor": "#qkIn"}}}
+#81 {"digitar": "loja 8"}
+#82 {"tecla": "Enter", "espera": {"js": "location.hash === '#separacao' && document.getElementById('sepLoja').value === '8'"}}
+#83 {"tecla": "Tab", "ate": {"foco": {"seletor": "#pesoAdd"}}, "max": 10}
+#84 {"tecla": "Enter", "espera": {"janela": {"contem": "Adicionar item de peso"}, "foco": {"seletor": "#ipL"}, "valor": {"seletor": "#ipL", "igual": "8"}}}
+#85 {"tecla": "Tab", "espera": {"foco": {"seletor": "#ipP"}}}
+#86 {"digitar": "7702"}
+#87 {"tecla": "Tab", "ate": {"foco": {"seletor": "#ipK"}}, "max": 3}
+#88 {"digitar": "12"}
+#89 {"tecla": "Tab", "ate": {"foco": {"tela": "janela", "nome": "Adicionar"}}, "max": 4}
+#90 {"tecla": "Enter", "espera": {"semJanela": true, "aviso": {"contem": "PATINHO BOVINO KG 7702 (12 kg) entrou na loja 8"}, "foco": {"seletor": "#pesoAdd"}}}
+#91 {"mostrar": "'antes: S.obs[8] = ' + JSON.stringify((S.obs || {})['8'] || null) + ' · itens de peso manuais: ' + S.recs.filter(r => r.manual).length"}
+#92 {"tecla": "Tab", "ate": {"foco": {"seletor": "#v-separacao button[data-mtira]"}}, "max": 40}
+#93 {"tecla": "Enter", "pausa": 60, "conferir": {"aviso": {"contem": "Item de peso tirado da loja 8"}}}
+#94 {"tecla": "Enter", "espera": {"janela": {"contem": "Adicionar item de peso"}}}
+#95 {"tecla": "Escape", "espera": {"semJanela": true, "foco": {"seletor": "#pesoAdd"}}}
+#96 {"mostrar": "'depois: S.obs[8] = ' + JSON.stringify((S.obs || {})['8'] || null) + ' · foco: ' + document.activeElement.textContent.trim() + ' · folha da Loja 8, depois dos itens: ' + JSON.stringify((FOLHAS.sep.fazer().blocos.find(b => b.loja === '8') || {}).depois)"}
+#97 {"conferir": {"js": "!(S.obs || {})['8'] && !S.recs.some(r => r.manual)", "semErros": true}, "fotoDepois": "98-enter-duas-vezes-no-tirar-do-peso"}
```

### separacao-navegacao.json (24 → 24 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Separação: chegar pela busca, entrar na 1ª loja, passar pelos 4 'escolher ▾' sem o Tab prender e marcar quem separou
-objetivo: O encarregado sai do Painel do dia, abre a Separação pelo Ctrl+K digitando sem acento, chega ao 1º item da tela e ao 'escolher ▾' de 'Separaram (unidades e atacado)' da Loja 1 contando as teclas, confere que o Tab passa dos 4 'escolher ▾' seguidos e entra na tabela (o mapa do reconhecimento parou ali com 'foco preso'), abre a equipe com Enter, chega ao KELVIN contando as teclas, marca com Enter (S.colab e o cursor no mesmo nome) e fecha a lista com Enter, com o cursor no mesmo botão.
+objetivo: O encarregado sai do Painel do dia, abre a Separação pelo Ctrl+K digitando sem acento, chega ao 1º item da tela e ao 'escolher ▾' de 'Separaram (unidades e atacado)' da Loja 1 contando as teclas, confere que o Tab passa dos 4 'escolher ▾' seguidos e entra na tabela (o mapa do reconhecimento parou ali com 'foco preso'), abre a equipe com Enter, chega ao KELVIN contando as teclas, marca com Enter (S.colab e o cursor no mesmo nome) e fecha a lista com Enter, com o cursor no mesmo botão. (Ajustado pelo Claude na C1-R02: o botão escolher/fechar agora fica antes dos nomes, F-075.)
 tela: "#painel"
@@ -22,7 +22,7 @@
 #17 {"conferir": {"foco": {"seletor": "button[data-sab='1|u']", "nome": "fechar"}}}
-#18 {"anotar": "Medida: quantas teclas do botão 'fechar ▴' até o KELVIN (4º nome da equipe de 16). Os nomes ficam antes do botão."}
-#19 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}, "max": 20}
+#18 {"anotar": "Medida: quantas teclas do botão 'fechar ▴' até o KELVIN (4º nome da equipe de 16). Desde a v0.29.9 (F-075, C1-R02) os nomes ficam depois do botão: 4 Tab"}
+#19 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}, "max": 20}
 #20 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['1'] === 'KELVIN'", "foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']", "visivel": true}}, "fotoDepois": "kelvin-marcado"}
 #21 {"conferir": {"js": "document.querySelector(\"button[data-seq='u'][data-l='1'][data-n='KELVIN']\").classList.contains('on') && document.querySelectorAll(\"#v-separacao button[data-sqi='u'][data-l='1'][data-n='KELVIN']\").length === 9"}}
-#22 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-sab='1|u']"}}, "max": 20}
+#22 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-sab='1|u']"}}, "max": 20}
 #23 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='1']\").length === 0", "foco": {"seletor": "button[data-sab='1|u']", "nome": "escolher"}}}
```

### separacao-quem-fez-o-item.json (40 → 40 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Separação: quem fez cada item — tirar um nome do item, marcar outra pessoa pela janela do + e voltar ao padrão, só com teclado
-objetivo: O encarregado abre a Loja 2 pelo Ctrl+K ('loja 2'), marca JORGE e WELLINGTON como equipe, tira o WELLINGTON do 1º item com Enter no nome (o cursor fica no nome), abre a janela do + no 2º item, marca RENATO com Enter (o cursor tem que continuar no RENATO, dentro da janela), fecha com Esc (o cursor volta ao +), confere S.sepq e o texto automático do Separador na Expedição, depois usa 'Voltar ao padrão da loja' e tira o último nome de um item (aviso 'Ninguém marcado').
+objetivo: O encarregado abre a Loja 2 pelo Ctrl+K ('loja 2'), marca JORGE e WELLINGTON como equipe, tira o WELLINGTON do 1º item com Enter no nome (o cursor fica no nome), abre a janela do + no 2º item, marca RENATO com Enter (o cursor tem que continuar no RENATO, dentro da janela), fecha com Esc (o cursor volta ao +), confere S.sepq e o texto automático do Separador na Expedição, depois usa 'Voltar ao padrão da loja' e tira o último nome de um item (aviso 'Ninguém marcado'). (Ajustado pelo Claude na C1-R02: o botão escolher/fechar agora fica antes dos nomes, F-075.)
 tela: "#painel"
@@ -12,3 +12,3 @@
 #7 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='2']\").length === 16"}}
-#8 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='2'][data-n='JORGE']"}}, "max": 20}
+#8 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='2'][data-n='JORGE']"}}, "max": 20}
 #9 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['2'] === 'JORGE'"}}
```

### separacao-quem-separou-12-lojas.json (87 → 87 passos)
```diff
@@ -1,3 +1,3 @@
 nome: Separação: anotar quem separou as 12 lojas do pedido de exemplo só com teclado e conferir Expedição, folha e o passo 4 do Painel
-objetivo: Caminho do turno: o encarregado abre a Separação pelo Ctrl+K (vindo do Painel do dia) e, loja por loja, com Tab, Enter e Shift+Tab, marca quem separou as unidades (12 lojas, a 6 com dois nomes), na Loja 1 também o Conf. unid. e mais um nome no peso. Confere em S (colab, confU, colabP), na Expedição do dia (Separador, Conf. unidades e Pesos automáticos), na Folha de separação e no passo 4 do Painel do dia (12 de 12, feito). As teclas de cada loja ficam medidas pelo "ate".
+objetivo: Caminho do turno: o encarregado abre a Separação pelo Ctrl+K (vindo do Painel do dia) e, loja por loja, com Tab, Enter e Shift+Tab, marca quem separou as unidades (12 lojas, a 6 com dois nomes), na Loja 1 também o Conf. unid. e mais um nome no peso. Confere em S (colab, confU, colabP), na Expedição do dia (Separador, Conf. unidades e Pesos automáticos), na Folha de separação e no passo 4 do Painel do dia (12 de 12, feito). As teclas de cada loja ficam medidas pelo "ate". (Ajustado pelo Claude na C1-R02: o botão escolher/fechar agora fica antes dos nomes, F-075.)
 tela: "#painel"
@@ -12,3 +12,3 @@
 #7 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='1']\").length === 16"}}
-#8 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}, "max": 20}
+#8 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}, "max": 20}
 #9 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['1'] === 'KELVIN'", "foco": {"seletor": "button[data-seq='u'][data-l='1'][data-n='KELVIN']"}}}
@@ -17,3 +17,3 @@
 #12 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-sconf='U'][data-l='1']\").length === 16"}}
-#13 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-sconf='U'][data-l='1'][data-n='THIAGO']"}}, "max": 20}
+#13 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-sconf='U'][data-l='1'][data-n='THIAGO']"}}, "max": 20}
 #14 {"tecla": "Enter", "espera": {"js": "(S.confU || {})['1'] === 'THIAGO'", "foco": {"seletor": "button[data-sconf='U'][data-l='1'][data-n='THIAGO']"}}}
@@ -21,3 +21,3 @@
 #16 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='p'][data-l='1']\").length === 16"}}
-#17 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='p'][data-l='1'][data-n='ENZO']"}}, "max": 20}
+#17 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='p'][data-l='1'][data-n='ENZO']"}}, "max": 20}
 #18 {"tecla": "Enter", "espera": {"js": "(S.colabP || {})['1'] === 'THIAGO, ENZO'", "foco": {"seletor": "button[data-seq='p'][data-l='1'][data-n='ENZO']"}}, "fotoDepois": "loja-1-equipes"}
@@ -26,3 +26,3 @@
 #21 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='2']\").length === 16"}}
-#22 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='2'][data-n='JORGE']"}}, "max": 20}
+#22 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='2'][data-n='JORGE']"}}, "max": 20}
 #23 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['2'] === 'JORGE'", "foco": {"seletor": "button[data-seq='u'][data-l='2'][data-n='JORGE']"}}}
@@ -31,3 +31,3 @@
 #26 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='3']\").length === 16"}}
-#27 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='3'][data-n='WELLINGTON']"}}, "max": 20}
+#27 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='3'][data-n='WELLINGTON']"}}, "max": 20}
 #28 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['3'] === 'WELLINGTON'", "foco": {"seletor": "button[data-seq='u'][data-l='3'][data-n='WELLINGTON']"}}}
@@ -36,3 +36,3 @@
 #31 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='6']\").length === 16"}}
-#32 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='6'][data-n='KELVIN']"}}, "max": 20}
+#32 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='6'][data-n='KELVIN']"}}, "max": 20}
 #33 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['6'] === 'KELVIN'", "foco": {"seletor": "button[data-seq='u'][data-l='6'][data-n='KELVIN']"}}}
@@ -44,3 +44,3 @@
 #39 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='7']\").length === 16"}}
-#40 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='7'][data-n='ADRIANO']"}}, "max": 20}
+#40 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='7'][data-n='ADRIANO']"}}, "max": 20}
 #41 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['7'] === 'ADRIANO'", "foco": {"seletor": "button[data-seq='u'][data-l='7'][data-n='ADRIANO']"}}}
@@ -49,3 +49,3 @@
 #44 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='8']\").length === 16"}}
-#45 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='8'][data-n='CASSIO']"}}, "max": 20}
+#45 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='8'][data-n='CASSIO']"}}, "max": 20}
 #46 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['8'] === 'CASSIO'", "foco": {"seletor": "button[data-seq='u'][data-l='8'][data-n='CASSIO']"}}}
@@ -54,3 +54,3 @@
 #49 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='12']\").length === 16"}}
-#50 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='12'][data-n='GIULIANO']"}}, "max": 20}
+#50 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='12'][data-n='GIULIANO']"}}, "max": 20}
 #51 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['12'] === 'GIULIANO'", "foco": {"seletor": "button[data-seq='u'][data-l='12'][data-n='GIULIANO']"}}}
@@ -59,3 +59,3 @@
 #54 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='15']\").length === 16"}}
-#55 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='15'][data-n='PEDRO']"}}, "max": 20}
+#55 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='15'][data-n='PEDRO']"}}, "max": 20}
 #56 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['15'] === 'PEDRO'", "foco": {"seletor": "button[data-seq='u'][data-l='15'][data-n='PEDRO']"}}}
@@ -64,3 +64,3 @@
 #59 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='20']\").length === 16"}}
-#60 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='20'][data-n='RENATO']"}}, "max": 20}
+#60 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='20'][data-n='RENATO']"}}, "max": 20}
 #61 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['20'] === 'RENATO'", "foco": {"seletor": "button[data-seq='u'][data-l='20'][data-n='RENATO']"}}}
@@ -69,3 +69,3 @@
 #64 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='21']\").length === 16"}}
-#65 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='21'][data-n='GABRIEL']"}}, "max": 20}
+#65 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='21'][data-n='GABRIEL']"}}, "max": 20}
 #66 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['21'] === 'GABRIEL'", "foco": {"seletor": "button[data-seq='u'][data-l='21'][data-n='GABRIEL']"}}}
@@ -74,3 +74,3 @@
 #69 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='29']\").length === 16"}}
-#70 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='29'][data-n='EMERSON']"}}, "max": 20}
+#70 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='29'][data-n='EMERSON']"}}, "max": 20}
 #71 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['29'] === 'EMERSON'", "foco": {"seletor": "button[data-seq='u'][data-l='29'][data-n='EMERSON']"}}}
@@ -79,3 +79,3 @@
 #74 {"tecla": "Enter", "espera": {"js": "document.querySelectorAll(\"#v-separacao button[data-seq='u'][data-l='31']\").length === 16"}}
-#75 {"tecla": "Shift+Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='31'][data-n='CLEVERTON']"}}, "max": 20}
+#75 {"tecla": "Tab", "ate": {"foco": {"seletor": "button[data-seq='u'][data-l='31'][data-n='CLEVERTON']"}}, "max": 20}
 #76 {"tecla": "Enter", "espera": {"js": "(S.colab || {})['31'] === 'CLEVERTON'", "foco": {"seletor": "button[data-seq='u'][data-l='31'][data-n='CLEVERTON']"}}}
```
