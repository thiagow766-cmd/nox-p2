# Memória do Tribunal e do Diabo · NOX P2

> Refeito sozinho por `.claude/skills/tribunal/scripts/memoria.cjs`. **Não edite à mão**: a fonte é `memoria.json`.

Atualizada em 18/12/2026, 18:34 · app v0.29.7 · ciclo 1 · 56 achado(s), 0 decisão(ões), 40 teste(s) salvos

## Onde paramos

- **Última fechada:** C1-R01 · Abertura, navegação geral, Painel do dia e Triagem testados só com teclado: 18 testes dos Testadores (10 válidos, 8 com ressalva) e F-001 verificado. Graves: F-036 (crítica, a validar: amarração no Painel troca a tara e muda o peso líquido de lote já pesado), F-032 (data do Turno criava dias falsos; corrigida a parte da digitação), F-014, F-007, F-016, F-023, F-037, F-038. 14 achados de teclado corrigidos na v0.29.8 (branch de trabalho, não publicada), com 14 cenários que falham na v0.29.7 e passam na v0.29.8.
- **Rodadas do Tribunal no ciclo:** 1 de 10 · próxima: R02 (Pedidos de atacado + Empilhador + Separação das lojas)

## Contestados (julgar de novo) (1)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-054 | alta | Painel do dia | não funciona como deveria | T-010 não prova o positivo 'o F5 mantém o que já saiu do campo' do Juiz do Painel: com Tab e F5 em seguida, os dois números da amarração somem | contestado | C1-R01 |

## Corrigidos aguardando re-teste (14)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-032 | crítica | Triagem | não funciona como deveria | Digitar a data do Turno cria dias falsos na Expedição: cada tecla grava um turno no meio do caminho (0002-12-19, 0020-12-19, 0202-12-19, 2026-01-18...) | corrigido | C1-R01 |
| F-003 | alta | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Falta 'Pular para o conteúdo': na Pesagem o primeiro campo só chega no 35º Tab (antes passam 23 itens do menu e 6 botões da barra de cima) | corrigido | - |
| F-015 | alta | Triagem | navegação por teclado | Triagem: o botão 'Importar PDFs (Bluesoft ou atacado)' não recebe foco — com o banco vazio não dá para começar o turno só com teclado | corrigido | C1-R01 |
| F-028 | alta | Triagem | não funciona como deveria | Novo dia: a janela abre com o foco em 'Novo dia mesmo assim'; Enter duas vezes (botão + janela) zera o turno | corrigido | C1-R01 |
| F-029 | alta | Triagem | não funciona como deveria | Triagem: Enter em Unitário/Peso/Não separar, num filtro ou em 'Abrir / fechar todos' tira o cursor do lugar; o Tab seguinte volta ao 1º cartão (36 Tab para voltar à LASANHA) | corrigido | C1-R01 |
| F-004 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Depois de abrir uma tela pela busca rápida (Ctrl+K → Enter) o foco volta para o começo da página; o Tab seguinte cai no menu e um Enter ali abre outra tela | corrigido | - |
| F-006 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Painel do dia, Empilhador (Unitário) e Expedição: depois de editar um campo e apertar Tab, o cursor se perde e o próximo Tab começa do menu | corrigido | - |
| F-011 | média | Painel do dia | navegação por teclado | Painel do dia: Enter no título 'Amarração por fornecedor' (fechar ou abrir) ou em 'Mostrar todas as 45 pendentes' tira o cursor do lugar — o próximo Tab começa no topo do Painel | corrigido | C1-R01 |
| F-017 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Janelas do app (Ajuda '?', treinamento e as outras abertas por janela()): fechar com Esc deixa o cursor na página — para voltar ao botão '?' foram 29 Tab | corrigido | C1-R01 |
| F-018 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Janela aberta não segura o Tab: com a Ajuda aberta, 5 Tab levam o cursor para o menu atrás da janela, e um Enter ali troca a tela de trás | corrigido | C1-R01 |
| F-019 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Busca rápida: fechar com Esc sem escolher nada não devolve o cursor ao campo onde ele estava; o próximo Tab nem volta para a tela | corrigido | C1-R01 |
| F-020 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Busca rápida: o Tab sai da caixa de busca e, depois disso, o Esc não fecha mais a busca, que fica aberta por cima da tela | corrigido | C1-R01 |
| F-025 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Menu 'só ícones': andando com Tab o menu não abre (só abre com o mouse em cima) e o link com o cursor mostra só o ícone, sem o nome da tela | corrigido | C1-R01 |
| F-034 | média | Triagem | não funciona como deveria | Enter no tipo que já está marcado (ex.: 'Unitário' aceso) desclassifica o produto sem aviso e ele volta para 'A classificar' | corrigido | C1-R01 |

## A validar pelo Juiz (20)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-036 | crítica | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: preencher a amarração de outro fornecedor troca a tara do produto de hoje e muda o líquido de lote já pesado, sem aviso | a-validar | C1-R01 |
| F-037 | alta | Triagem | não funciona como deveria | Triagem: mudar só as Camadas (ou só as Cx por camada) de um produto que já tem amarração não vale — o campo volta ao número antigo e os pallets seguem com a amarração velha | a-validar | C1-R01 |
| F-038 | alta | Triagem | não funciona como deveria | Novo dia, voltar o turno pelo Histórico de dias e fazer o Novo dia de novo conta a pesagem do mesmo dia duas vezes na média de caixa (kg médio do fornecedor muda sem aviso) | a-validar | C1-R01 |
| F-042 | alta | Triagem | ideia de teste | Testar junto com o conserto do F-029: na Triagem, um Enter a mais depois de classificar não pode desclassificar o produto (F-034) nem classificar o produto seguinte sem ninguém olhar — hoje isso não acontece só porque o cursor se perde | a-validar | C1-R01 |
| F-044 | alta | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar junto com os consertos do F-003 e do F-004: o cursor nunca pode pousar sozinho no Turno da Triagem (um número digitado ali troca o dia do turno, como no F-032); a busca de produto tem que pousar dentro do cartão do produto | a-validar | C1-R01 |
| F-045 | alta | Triagem | acréscimo para ficar mais eficiente | Triagem: escolher no Turno um dia que já foi fechado (ex.: ontem, por engano no calendário) junta o turno aberto com esse dia e apaga a memória de cálculo dele sem perguntar; o conserto do F-032 não cobre a data inteira, então pedir confirmação | a-validar | C1-R01 |
| F-055 | alta | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Outras janelas perigosas abrem com o cursor no botão que apaga: Enter duas vezes em 'Nunca separar' (Triagem) tira o produto de hoje e das próximas importações; 'Zerar cadastros' apaga banco de tara, paletização e médias | a-validar | C1-R01 |
| F-002 | média | Pesagem | não funciona como deveria | Pesagem: número inválido em Qtd cxs é descartado em silêncio (sem aviso) e o app volta ao valor da Triagem | a-validar | - |
| F-039 | média | Painel do dia | não funciona como deveria | Painel do dia: o passo '4. Separação das lojas' nunca fica feito quando alguma loja só pediu peso — ela não tem onde anotar 'quem separou (unidades)', e o passo conta só isso | a-validar | C1-R01 |
| F-040 | média | Triagem | não funciona como deveria | Checklist do Novo dia acusa 'Sem quem separou: peso da loja …' em todas as lojas de peso, mesmo com o THIAGO marcado (padrão) na Separação e lançado em PESOS | a-validar | C1-R01 |
| F-041 | média | Triagem | não funciona como deveria | Triagem: 'Caixas que desceram' digitado como a tela escreve (1.130) vira 1 caixa — o ponto de milhar é lido como vírgula | a-validar | C1-R01 |
| F-047 | média | Painel do dia | acréscimo para ficar mais eficiente | Painel do dia e checklist do Novo dia dão a Memória de cálculo como gerada mesmo depois que a pesagem muda: ninguém é avisado de que a memória que foi para a loja ficou velha | a-validar | C1-R01 |
| F-048 | média | Triagem | acréscimo para ficar mais eficiente | Triagem: setas para andar entre os cartões (↑ ↓ vão ao mesmo botão do cartão de cima ou de baixo, ← → entre os botões do cartão) e cada fileira de botões de loja vira uma parada só do Tab | a-validar | C1-R01 |
| F-049 | média | Triagem | acréscimo para ficar mais eficiente | Triagem: Ctrl+Enter leva ao próximo produto pendente (a classificar ou com campo que falta), já com o cartão aberto e o cursor no campo amarelo; resolver uma pendência custou 87 teclas na R01 | a-validar | C1-R01 |
| F-050 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Teste fixo para todas as telas: nada que o app esconde (atributo hidden) pode aparecer; o mesmo erro já apareceu no menu (v0.22.0) e em dois botões (F-016) | a-validar | C1-R01 |
| F-051 | média | Triagem | ideia de teste | Testar 'Dividir por loja' só com teclado e conferir que a soma das caixas das lojas fecha com as Caixas que desceram (Fixar cx, Mandar só o pedido, − / + repetido): nenhum teste cobre a divisão que decide quanto cada loja recebe | a-validar | C1-R01 |
| F-053 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar: no Ctrl+K, digitar só o número da loja (ex.: 3) num turno do tamanho real pode não mostrar a loja — os produtos vêm antes e a lista corta em 40 | a-validar | C1-R01 |
| F-043 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Busca rápida: produto de hoje que está em 'Nunca separar' aparece no Ctrl+K, mas o Enter abre a Triagem com 'Nada nesta aba' | a-validar | C1-R01 |
| F-046 | baixa | Painel do dia | não funciona como deveria | Painel do dia, Resumo por grupo: a coluna Kg do Peso soma pacotes como se fossem kg quando o produto vem em pacote | a-validar | C1-R01 |
| F-052 | baixa | Triagem | layout / visual | Triagem: o botão 'Nunca separar' de cada cartão cai numa linha sozinho, embaixo da caixinha de marcar e com o visual padrão do navegador; cada cartão fica uns 40 px mais alto | a-validar | C1-R01 |

## Abertos (18)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-007 | alta | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: 6,5 caixas por camada e 77 camadas são gravados sem aviso, a linha some da lista na hora e o número errado passa a valer na Triagem | aberto | C1-R01 |
| F-014 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | F5 (ou fechar o app) logo depois de sair do campo apaga o último número sem aviso: na Pesagem, 298 kg confirmado com Tab sumiu no F5 seguinte | aberto | C1-R01 |
| F-016 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Botões que o app esconde continuam na tela: 'Usar pedido de exemplo' (tirado na v0.25.0) segue na Triagem logo depois do Responsável, e 'Atalho do app' não some no app instalado | aberto | C1-R01 |
| F-023 | alta | App inteiro (menu, barra de cima, busca, login, tema) | acréscimo para ficar mais eficiente | Ctrl+Z não tem volta e não diz o que desfez: um Ctrl+Z a mais apagou o pedido importado inteiro (157 linhas) e o Ctrl+Y não traz de volta | aberto | C1-R01 |
| F-008 | média | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: número com letra ('1o', '12 cx') é descartado sem aviso — e, se o campo já tinha número, o número gravado no Banco de tara é apagado | aberto | C1-R01 |
| F-009 | média | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: a coluna 'Cx por pallet' nunca mostra número — a linha sai da lista no instante em que Cx/camada e Camadas ficam preenchidas, e quem digitou não vê o resultado | aberto | C1-R01 |
| F-010 | média | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: 'do pedido de hoje' não reconhece produto de hoje que está no Banco de tara com outro código — com o pedido de exemplo o bloco diz 2, mas são 7 linhas (Contra Filé da Frigotil e Picanha da Bordon ficam fora) | aberto | C1-R01 |
| F-013 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Painel do dia, Amarração por fornecedor: o número digitado e ainda não confirmado (cursor no campo) se perde com F5; o que já saiu do campo fica | aberto | C1-R01 |
| F-024 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Copiar cód. só funciona com o mouse: o botão liga e desliga pelo teclado, mas não há como copiar o código de uma linha só com teclado | aberto | C1-R01 |
| F-026 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar na R09 (com login): Ctrl+Z no Painel do dia e em outras telas 'só de ver' não faz nada, sem aviso, para quem não é administrador | aberto | C1-R01 |
| F-030 | média | Triagem | não funciona como deveria | Busca da Triagem come o espaço: 'picanha fatiada' vira 'picanhafatiada' no campo e não acha nada | aberto | C1-R01 |
| F-031 | média | Triagem | não funciona como deveria | Busca da Triagem não acha com acento: 'linguiça' não mostra LINGUICA CHURRASCO SADIA KG (no Ctrl+K acha) | aberto | C1-R01 |
| F-033 | média | Triagem | não funciona como deveria | 'Não separar' em lote não registra quem decidiu nem a hora (feito cartão por cartão, registra) | aberto | C1-R01 |
| F-035 | média | Triagem | não funciona como deveria | Cartão do produto da Triagem só abre com o mouse (clique no nome); pelo teclado não dá para abrir um cartão só | aberto | C1-R01 |
| F-005 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Esc não desfaz o que foi digitado no campo (Pesagem) | aberto | - |
| F-012 | baixa | Painel do dia | não funciona como deveria | Painel do dia sem pedido importado: o passo '5. Pesou' diz 'sem produtos de peso hoje' antes de se saber o que veio no pedido | aberto | C1-R01 |
| F-021 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Busca rápida não acha a tela 'Segurança e login': 'seguranca' dá 'Nada encontrado' | aberto | C1-R01 |
| F-022 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | layout / visual | Caminho no alto mostra pedaço do contador do menu: 'Turno / Empilhador 0/' e 'Turno / Pesagem 0/' | aberto | C1-R01 |

## Verificados (corrigidos e re-testados) (1)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-001 | crítica | Pesagem | navegação por teclado | Pesagem: ↓ ou Enter depois de digitar o Peso bruto pula para Qtd cxs da mesma linha e o que se digita em seguida é somado às caixas (200 virou 20012 caixas gravadas) | verificado | - |

## Rejeitados pelo Juiz (1)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-027 | alta | Triagem | não funciona como deveria | Triagem: um Ctrl+Z a mais apaga o pedido importado inteiro (157 linhas) e não há como refazer; o aviso só diz 'Desfeito' | rejeitado | C1-R01 |

## Segurança (1)

Só o mínimo aqui, porque o repositório é público. Detalhes, reprodução e correção ficam em `.tribunal/privado/` (fora do git) e no relatório entregue ao dono do app.

| ID | Gravidade | Área | Status | Rodada |
|---|---|---|---|---|
| S-001 | alta | geral | a-validar | C1-R01 |

## Testes salvos (último resultado)

| ID | Tela | Teste | Resultado | Juiz | Rodada | Cenário |
|---|---|---|---|---|---|---|
| T-001 | Pesagem | Pesagem: ↓ depois de digitar o Peso bruto desce para o próximo lote e não mexe nas caixas | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/T-001-pesagem-seta-depois-de-digitar.json |
| T-002 | Pesagem | Pesagem: Enter depois de digitar o Peso bruto desce para o próximo lote e não mexe nas caixas | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/F-001/enter-depois-de-digitar.json |
| T-003 | Pesagem | Pesagem: ↑ depois de digitar o Peso bruto sobe para o lote de cima e não mexe nas caixas | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/F-001/seta-cima-depois-de-digitar.json |
| T-004 | Pesagem | Pesagem: → depois do Peso bruto vai para Qtd cxs com a sugestão marcada; digitar troca a sugestão; ↓ desce na mesma coluna | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/F-001/seta-direita-e-caixas.json |
| T-005 | Pesagem | Pesagem: Tab depois do Peso bruto vai para Qtd cxs com a sugestão marcada; digitar troca a sugestão | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/F-001/tab-depois-de-digitar.json |
| T-006 | Pesagem | Pesagem: clicar no Peso bruto de outro lote depois de digitar o peso leva o cursor para lá (não para a Qtd cxs) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/F-001/clique-depois-de-digitar.json |
| T-007 | Pesagem | Pesagem: Shift+Tab depois de digitar o Peso bruto volta para o campo anterior (não pula para a Qtd cxs) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/F-001/shift-tab-depois-de-digitar.json |
| T-008 | Painel do dia | Painel do dia: os números dos 6 passos batem com o estado e com as outras telas (sem pedido, com o pedido de exemplo e depois de conferir no Empilhador) | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/painel-passos-numeros.json |
| T-009 | Painel do dia | Painel do dia: os 8 links (Ir para a Triagem, Folhas e PDFs e os 6 passos) abrem a tela certa com Enter | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/painel-passos-links.json |
| T-010 | Painel do dia | Painel do dia: preencher a Amarração por fornecedor de 3 produtos como no turno, conferir o que foi gravado, o Cx por pallet, o efeito na Triagem e que fechar/abrir o bloco e o F5 não perdem nada | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-turno.json |
| T-011 | Painel do dia | Painel do dia: erros comuns de digitação na Amarração por fornecedor (vírgula, número absurdo, zero, letra no lugar do zero, 'cx' depois do número) | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-erros.json |
| T-012 | Painel do dia | Painel do dia: teclado na Amarração por fornecedor — abrir e fechar o bloco, setas, Enter, Esc, 'Mostrar todas' e 'Abrir no Banco de tara' | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-teclado.json |
| T-013 | Painel do dia | Painel do dia: F-006 — depois de editar um campo da Amarração e sair com Tab ou Shift+Tab, o cursor continua na tabela (também quando a linha completa sai da lista) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-f006.json |
| T-014 | Triagem | Triagem: começo do turno só com teclado — data do Turno, Responsável, importar e classificar o produto que falta | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/triagem-classificar.json |
| T-015 | Triagem | Triagem: resolver pendência e não perder trabalho — F5 no meio e Novo dia por engano | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/triagem-nao-perder.json |
| T-016 | Triagem | Triagem: filtros e busca só com teclado — nome, código, GTIN, busca que não acha, duas palavras e acento | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/triagem-busca-filtros.json |
| T-017 | Triagem | Triagem: ações em lote só com teclado — marcar 3 produtos com Espaço e mandar para 'Não separar' | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/triagem-lote.json |
| T-018 | Triagem | Triagem: classificar errado e corrigir só com teclado — foco depois do Enter, Enter de novo e Ctrl+Z | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/triagem-erro-ctrlz.json |
| T-019 | Triagem | Triagem: o que o clique no nome do produto faz (mouse, de propósito) e o jeito de fazer o mesmo pelo teclado | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/triagem-nome-produto-mouse.json |
| T-020 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: abrir o app do zero (banco vazio e com o pedido do dia) e chegar ao começo do trabalho só com teclado | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/geral-abertura.json |
| T-021 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: trocar de tela pelo menu só com Tab, Shift+Tab e Enter | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/geral-menu.json |
| T-022 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: busca rápida (Ctrl+K) só com teclado: escolher com as setas, abrir com Enter e fechar com Esc | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/geral-busca-rapida.json |
| T-023 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: botões da barra de cima pelo teclado: menu (☰), Copiar cód., Ajuda (?) e tema | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/geral-barra-de-cima.json |
| T-024 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: Ctrl+Z desfaz a última mudança fora de um campo (mesmo em outra tela) e não atrapalha o desfazer dentro do campo | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/geral-desfazer.json |
| T-025 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: recarregar (F5) no meio do turno não tira da tela nem perde o que foi digitado | falhou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01/geral-recarregar.json |
| T-026 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: 'Pular para a tela' leva do começo da página ao 1º Peso bruto da Pesagem em poucas teclas | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-pular-para-a-tela.json |
| T-027 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: a busca rápida leva o cursor para a tela aberta e, fechada sem escolher, devolve o cursor ao campo | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-leva-e-devolve-o-cursor.json |
| T-028 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: abrir a busca de novo logo depois de escolher uma tela não tira o cursor da caixa de busca | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-de-novo-logo-depois.json |
| T-029 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: Esc na busca rápida devolve o cursor ao campo com o número marcado (digitar troca o número, não emenda) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-esc-devolve-campo-marcado.json |
| T-030 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: com uma janela aberta, Ctrl+K não abre a busca por cima (o Tab e o Enter continuam na janela) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-nao-abre-com-janela.json |
| T-031 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: a janela de Ajuda segura o Tab e, ao fechar, devolve o cursor ao botão '?' (também no treinamento) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-janela-segura-e-devolve-o-cursor.json |
| T-032 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: menu 'só ícones' abre com o cursor do teclado e mostra o nome da tela (mouse fora do menu) | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-menu-so-icones-com-teclado.json |
| T-033 | Painel do dia | Painel do dia: Enter no título da Amarração e em 'Mostrar todas' deixa o cursor no lugar | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/painel-amarracao-titulo-e-mostrar-todas.json |
| T-034 | Triagem | Triagem: Enter num tipo, num filtro ou em 'Abrir / fechar todos' deixa o cursor no lugar | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-enter-deixa-o-cursor-no-lugar.json |
| T-035 | Triagem | Triagem: quando o cartão sai da aba depois do Enter ou do Tab, o cursor fica num lugar seguro da Triagem | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-cartao-sai-da-aba.json |
| T-036 | Triagem | Triagem: 'Importar PDFs' pelo teclado — o Tab chega no botão e o Enter abre a escolha de arquivo | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-importar-pdfs-pelo-teclado.json |
| T-037 | Triagem | Triagem: 'Novo dia' abre com o cursor no Cancelar — Enter duas vezes não zera o turno | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-novo-dia-comeca-no-cancelar.json |
| T-038 | Triagem | Triagem: digitar a data do Turno só muda o dia quando a pessoa termina — um dia fechado no caminho não é regravado | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-data-do-turno-digitada.json |
| T-039 | Triagem | Triagem: data do Turno digitada pela metade não vale ao sair do campo (Ctrl+K, Tab) nem com F5 | passou | robô (regressão) | C1-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-data-pela-metade-nao-vale.json |
| T-040 | Triagem | Triagem: o botão escondido 'Usar pedido de exemplo' (F-016) está no caminho do Tab — Enter duas vezes troca o dia pelo exemplo | falhou | - | C1-R01 | .tribunal/cenarios/C1-R01/claude-triagem-exemplo-escondido-no-tab.json |

## Teclado por tela (nota 0 a 5)

| Tela | Nota | Observação | Rodada |
|---|---|---|---|
| App inteiro (menu, barra de cima, busca, login, tema) | 2 | v0.29.8: 'Pular para a tela' no 1º Tab, a busca leva à tela e devolve o cursor, janelas seguram o Tab e devolvem o cursor, Importar PDFs no Tab, menu só ícones abre com o teclado. Para o 3: escolher a tela no menu deixa o cursor no link (~30 Tabs até o 1º item da tela) e botões escondidos aparecem no Tab (F-016). Para o 4: Esc desfaz o campo (F-005). Para o 5: Copiar cód. pelo teclado (F-024) e lista de atalhos (Ctrl+/). | C1-R01 |
| Painel do dia | 2 | v0.29.8: Enter no título da Amarração e em 'Mostrar todas' deixa o cursor no lugar (F-011); o Tab não se perde quando a linha completa sai da lista (F-006). Setas, Enter, Tab e marca de foco funcionam (tabelas 8/9). Para o 3: pelo menu o 1º campo (Cx/camada) fica a 39 Tabs (10 pelo 'Pular para a tela'). Para o 4: Esc desfaz (F-005) e o F5 não perde o número ainda no campo (F-013). | C1-R01 |
| Pesagem | 1 | Provisória (preparação, régua de references/teclado.md): ↓ ou Enter logo depois de digitar o Peso bruto podem gravar caixas erradas (F-001, a validar). Setas, Tab e marca de foco funcionam; o 1º campo fica a ~35 Tabs (F-003); Esc não desfaz (F-005). | - |
| Triagem | 1 | v0.29.8: cursor fica no lugar depois do Enter (F-029), Enter repetido não desclassifica (F-034), Novo dia começa no Cancelar (F-028), Importar PDFs no Tab (F-015), data só vale com Enter (F-032), 1 Tab do 'Pular para a tela' até o Turno. Fica em 1 por causa do F-016: 'Usar pedido de exemplo' (escondido desde a v0.25.0) está no caminho do Tab e Enter duas vezes troca o dia pelo exemplo (T-040). Para o 2: esconder de verdade (F-016). Para o 3: abrir o cartão pelo teclado (F-035), setas entre cartões (F-048) e marca de foco no botão do calendário da data. | C1-R01 |

## Rodadas

| Rodada | Tipo | Foco | Testes (válidos / refeitos) | Achados | Fechada | Relatório |
|---|---|---|---|---|---|---|
| C1-R01 | tribunal | Abertura e navegação geral + Painel do dia + Triagem | 33 (18 / 0) | F-003, F-004, F-005, F-006, F-007, F-008, F-009, F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018, F-019, F-020, F-021, F-022, F-023, F-024, F-025, F-026, F-027, F-028, F-029, F-030, F-031, F-032, F-033, F-034, F-035, F-036, F-037, F-038, F-039, F-040, F-041, F-042, F-043, F-044, F-045, F-046, F-047, F-048, F-049, F-050, F-051, F-052, F-053, F-054, F-055, S-001 | 18/12/2026, 18:34 | [C1-R01](rodadas/C1-R01.md) |

## Plano do ciclo 1

- ✅ R01: Abertura e navegação geral + Painel do dia + Triagem
- ⬜ R02: Pedidos de atacado + Empilhador + Separação das lojas
- ⬜ R03: Pesagem + Memória de cálculo
- ⬜ R04: Pallets 3D + Folhas e PDFs
- ⬜ R05: Expedição (grade) + Painel da expedição + Modo TV
- ⬜ R06: Divergências + Controle de pedidos
- ⬜ R07: Contagem de paletes + Inventário + Rendimento carne
- ⬜ R08: Cadastros + Médias + Sistema de pontuação + Colaboradores + Relatórios
- ⬜ R09: Segurança e login + Histórico de dias + Backup + Novo dia
- ⬜ R10: Turno inteiro de ponta a ponta só com teclado + re-teste do que foi corrigido ou contestado
- ⬜ Red Team (segurança) · ⬜ Relatório final revisado
