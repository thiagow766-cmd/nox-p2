# NOX P2 · Relatório do Tribunal · ciclo 1 · app v0.29.18

## 1. O que importa primeiro

- 10 rodadas e 1 rodada de segurança; 378 testes gravados.
- 285 achados: **149 abertos** (25 críticos, 18 altos, 85 médios, 21 baixos), 124 consertados e conferidos, 4 decididos por você, 8 rejeitados.
- Segurança: 9 achados, todos abertos.
- Teclado: das seis telas de preenchimento que começaram em 1 ou 2, cinco subiram; o Painel continua em 2; nenhuma passou de 3 (seção 4).
- A última regressão (353 testes) teve 1 piora, um roteiro velho já atualizado. Dos testes gravados, 107 têm "falhou" no último resultado; não apurei um a um o motivo (há roteiros que provam defeito ainda aberto e roteiros velhos).

> **Para agora:**
> 1. Há avisos de segurança no relatório privado.
> 2. **A correção das 20012 caixas ainda não está no ar.** O site publicado é a v0.29.6. Até publicar: depois de cada Peso bruto, veja onde o cursor está antes de digitar o próximo número e, no fim, confira a Qtd cxs de **todos** os lotes (o número pode ir até para o lote anterior).
> 3. **Até o conserto, não use Ctrl+Z para corrigir número.** Fora de um campo, ele pode apagar contagem, inventário, divergências ou peso, e não há Ctrl+Y.

**Os 8 problemas mais graves que continuam abertos** (são 25 críticos; a lista completa está na memória. Também perdem dado no uso diário: F-232, "Adicionar tara" igual troca a linha sem perguntar; F-167, mudar uma pessoa desfaz os grupos das outras; F-092, atacado pode gravar 1 un/cx)

1. **Ctrl+Z apaga muito mais que a última mudança** na Expedição, Divergências, Contagem, Inventário, Rendimento e depois de restaurar uma cópia. Um Ctrl+Z para corrigir um número leva junto a contagem do dia, o inventário inteiro ou o peso já lançado, e não há como voltar (F-023, F-160, F-183, F-201, F-214, F-215, F-254).
2. **Ponto de milhar vira casa decimal**: `1.068` é gravado como 1,068 kg, na Pesagem, no Inventário e no Rendimento (F-101, F-216, F-219). Na Pesagem, lote com tara fica vermelho; lote sem tara e sem média passa como "ok". Isso já acontece no site publicado.
3. **Letra digitada num número apaga o valor ou grava 0**, sem aviso: KG da Expedição, número da Divergência, Banco de tara, Contagem, preço do Rendimento (F-161, F-184, F-233, F-206, F-220).
4. **Peso somado duas vezes ou no dia errado** na Expedição ("Puxar do dia do app" com outro dia na tela; "Importar memória" num dia já ligado à Pesagem) (F-168, F-169).
5. **Planilha substitui tudo sem perguntar**: Banco de tara (uma aba só com cabeçalho deixa 0 produtos) e Controle de pedidos (146 linhas viraram 1) (F-235, F-192).
6. **Contagem gravada no dia de ontem** depois do Novo dia, com o app aberto (F-205).
7. **Amarração de outro fornecedor muda a tara do produto de hoje** e o líquido de lote já pesado (F-036). Este espera uma resposta sua (seção 6).
8. **Segurança: 4 falhas críticas** (seção 5).

**Já corrigido na branch `claude/sleepy-hamilton-87wfc7` e esperando você aprovar a publicação:** o que está no ar (`main`) é a v0.29.6; a branch está na v0.29.18. Entram nela o conserto do defeito das 20012 caixas, as correções que você pediu (Separação, dia fechado, painel de peso) e os consertos de teclado das 10 rodadas.

## 2. Pontos de melhoria, do mais urgente ao menos

Esforço: P = poucas linhas, num lugar só · M = vários lugares ou precisa de teste novo · G = muda como o app guarda os dados. É estimativa de leitura, não medida.

| # | Grav. | Tela | O que fazer | Por quê | Esf. | ID |
|---|---|---|---|---|---|---|
| 1 | crítica | várias | Ctrl+Z desfazer só a última mudança da tela em que se está, dizer o que desfez e ter Ctrl+Y | apaga contagem, inventário e peso | G | F-023, F-160, F-183, F-201, F-214, F-215, F-243, F-254 |
| 2 | crítica | Pesagem, Inventário, Rendimento, Controle de pedidos | Ler `1.068` como mil e sessenta e oito, ou recusar e avisar (como já foi aprovado para caixas, D-015) | peso 1000 vezes menor | M | F-101, F-193, F-216, F-219 |
| 3 | crítica | Expedição, Divergências, Cadastros, Contagem, Rendimento, Inventário, Painel | Recusar letra em número: avisar e não sair do campo, igual à Pesagem (v0.29.18) | o valor some calado | M | F-161, F-184, F-206, F-217, F-220, F-233, F-008. Parecido: na Expedição, `1,5` itens vira 15 (F-162) |
| 4 | crítica | Expedição | Não deixar "Puxar do dia" nem "Importar memória" somar o mesmo peso duas vezes ou em outro dia | peso do dia errado | M | F-168, F-169 |
| 5 | crítica | Expedição | Mudar uma pessoa na célula sem desfazer os grupos das outras; não apagar histórico ao tirar nome da equipe | itens e pontos mudam sozinhos | M | F-167, F-170 |
| 6 | crítica | Cadastros, Controle de pedidos | Antes de substituir por planilha ou linha repetida, mostrar "vai apagar N linhas" com Cancelar na frente | perde o banco | P | F-192, F-232, F-235, F-258, F-275 |
| 7 | crítica | Contagem | Depois do Novo dia, a tela passar para o turno novo | contagem no dia errado | P | F-205 |
| 8 | crítica | Painel | Amarração: avisar antes de trocar a tara de um lote já pesado | muda o líquido da nota | M | F-036 |
| 9 | crítica | Pedidos de atacado | Testar em dois dias o produto com o mesmo código interno do Bluesoft | pode gravar 1 un/cx | P | F-092 |
| 10 | alta | Memória de cálculo | Quadro "Conferir antes de gerar": líquido negativo, lote sem tara, peso longe do pedido | vai errado para a nota | M | F-096, F-097, F-110, F-111, F-106 |
| 11 | alta | Triagem | Aceitar mudar só Camadas ou só Cx/camada | a amarração nova não vale | P | F-037 |
| 12 | alta | Inventário | Pallet sem peso fora da média; pallet sem código não sumir do total | média pela metade | P | F-140, F-141 |
| 13 | alta | Pesagem | Mudar caixas pelo "+ fornecedor" desfazer o "aceito"; corrigir o kg/cx do aviso | aviso some ou mente | P | F-120, F-121, F-122 |
| 14 | alta | Painel, Cadastros | Recusar número absurdo ou negativo de tara e amarração | contas erradas depois | P | F-007, F-234, F-131, F-188, F-218, F-221 |
| 15 | alta | Controle de pedidos | Não contar "falta pesar" como não enviado; incluir o item fora da pré | ranking e atendimento errados | M | F-195, F-268 |
| 16 | alta/média | Triagem, Cadastros, Pedidos | Busca aceitar espaço e ignorar acento | "picanha fatiada" não acha | P | F-030, F-031, F-191, F-236, F-237, F-021 |
| 17 | média | Folhas | Loja com 2 páginas levar o número; um quadro "ficou de fora"; consertar nome `undefined_data.pdf` e símbolos | folha solta sem dono | M | F-135 a F-139, F-142 a F-149, F-153, F-154, F-123, F-125, F-098 |
| 18 | média | Médias | Poder corrigir ou apagar uma média; lote pesado depois do botão entrar | alerta de 10% errado | M | F-241, F-242, F-253 |
| 19 | média | Relatórios, Colaboradores, Pontuação | Dar nomes diferentes aos dois placares (ver seção 3, Relatórios); PDF não sair vazio nem desatualizado | gerência recebe número que não bate | M | F-276, F-244 a F-251 |
| 20 | média | Geral | "Copiar cód." pelo teclado; atalho para travar a tela; abrir o cartão do produto pelo teclado | hoje precisa de mouse ou 23 a 32 Tab | P | F-024, F-035, F-265 |
| 21 | média | Segurança | Confirmar antes de gerar novo código de recuperação; não dar aviso de alteração a quem só consulta | código impresso deixa de valer | P | F-261, F-262 |

## 3. Página por página

"Testado" quer dizer com o robô de teclado, na cópia local, com dados de exemplo. "Ver" quer dizer que há um problema registrado. O que não foi testado está escrito como não testado. As notas de teclado vão de 0 a 5 (5 é o melhor).

### Painel do dia · teclado 2/5
- **É útil?** Sim. Mostra o que falta no turno em 6 passos, e cada passo leva à tela.
- **Layout:** bom: os números no alto e os passos. Ruim: a tabela "Amarração por fornecedor" (45 linhas) ocupa o centro do painel e empurra o resto.
- **Itens:**

| Item | Como se preenche | Funciona? |
|---|---|---|
| Ir para a Triagem, Folhas e PDFs | Enter | sim |
| 6 passos | Enter abre a tela | em parte: passos 4, 5 e 6 podem mostrar estado errado (F-012, F-039, F-047) |
| Amarração: Cx/camada e Camadas | número; setas e Enter | em parte: grava 6,5 e 77 sem aviso, descarta letra calado, troca tara de lote pesado (F-007, F-008, F-036) |
| Cx por pallet | automático | não: nunca mostra número (F-009) |
| Do pedido de hoje / Mostrar todas | Enter | em parte (F-010) |
| Painel de peso pedido x mandado | só leitura | feito a seu pedido (D-022) |

- **Acrescentar:** recolher a amarração por padrão, deixando só as de hoje.
- **Teclado:** falta Esc desfazer e o 1º campo está longe (10 Tab pelo "Pular para a tela").

### Triagem · teclado 2/5
- **É útil?** Sim, é a tela que decide o turno.
- **Layout:** cartões claros. O botão "Nunca separar" cai sozinho numa linha embaixo de cada cartão, com cara de botão sem estilo (F-052): aumenta a rolagem em cada produto.

| Item | Como se preenche | Funciona? |
|---|---|---|
| Turno, Entrega, Responsável | data e texto; Enter confirma | sim |
| Importar PDFs | Enter abre o seletor | sim (a leitura de PDF real não foi medida neste ciclo) |
| Novo dia | janela começa no Cancelar | sim |
| Filtros (Todos, A classificar…) | Enter | sim |
| Buscar produto | texto | não para nome com espaço ou acento (F-030, F-031) |
| Unitário / Peso / Não separar | Enter | sim; em lote não registra quem decidiu (F-033) |
| Un/cx, amarração, tara | número | em parte: mudar só Camadas não vale (F-037) |
| Caixinha e ações em lote | Espaço | sim |
| Nome do produto (abre o cartão) | clique | não pelo teclado (F-035) |

- **Acrescentar:** Ctrl+Enter para o próximo pendente e setas entre cartões (F-048, F-049).

### Pedidos de atacado · teclado 2/5
- **É útil?** Sim, para pedido por caixa.
- **Layout:** simples; vazio explica o que fazer.

| Item | Como se preenche | Funciona? |
|---|---|---|
| Importar PDF de atacado | Enter | sim |
| Caixas por loja | número | sim nos casos testados (T-056, T-057) |
| Marcar/desmarcar loja | Espaço | sim |

- **Aberto:** F-092 (crítico, falta o teste de dois dias).

### Empilhador · teclado 3/5
- **É útil?** Sim: quanto descer, como montar, quem desceu.
- **Layout:** bom; é a tabela mais limpa do app.

| Item | Como se preenche | Funciona? |
|---|---|---|
| Quem desceu | nome; vírgula para dois | sim: corrige para a pessoa da equipe e avisa (D-008) |
| + ressuprimento | nome e pallets | sim; letra nos pallets apaga a linha, você escolheu manter (F-059) |
| Conferido | Espaço | sim |
| Detalhado / Só pallets, Copiar códigos | Enter | sim |

- **Aberto:** conferir o ↓/Enter em "Quem desceu" no Chrome de verdade (F-095).

### Separação das lojas · teclado 3/5
- **É útil?** Sim.
- **Layout:** os botões "+ Adicionar loja", "+ Item de peso" e "+ Item fora da pré" ficam espalhados pela largura; juntos à esquerda seriam mais fáceis de achar. "NF com problema" tem estilo diferente dos outros (visto na foto, sem ID).

| Item | Como se preenche | Funciona? |
|---|---|---|
| Filtro Loja | lista | sim |
| + Adicionar loja / peso / fora da pré | janela | sim, avisa número inválido como "12a", "-5", "2,5" (T-069, F-072) |
| Separaram / Conf. unid. / Conf. total / peso | "escolher ▾" | sim; PageDown vai à próxima loja (D-003) |
| Quem separou (por item) | toque no nome ou + | sim |
| Não separou | Enter; dá para voltar | sim |

### Pesagem · teclado 3/5
- **É útil?** Sim, é o coração do turno.
- **Layout:** bom; a fórmula no alto ajuda. A linha amarela mostra o que falta.

| Item | Como se preenche | Funciona? |
|---|---|---|
| Loja, Só o que falta pesar | lista e Enter | sim; F5 perde o filtro (F-107) |
| Média pallet azul e marrom | kg | sim |
| Peso bruto, Qtd cxs, Peso da cx, Peças, Embalagem | número; ↓ e Enter descem | sim para letra: avisa e segura o cursor (v0.29.18). **Não** para `1.068` (F-101) |
| + fornecedor | janela | em parte (F-120, F-121, F-122) |
| + tara, Az, Mr, B | Enter | sim; não mexi na aba de taras (seu pedido, F-036) |
| Não separou | Enter | sim |
| Peso líquido e Situação | automático | sim nos casos testados (T-105, T-122) |

- **Acrescentar:** avisar quando o líquido ficar muito longe do pedido (F-110).
- **Teclado:** falta Esc desfazer quando o valor é válido (F-005).

### Memória de cálculo · teclado 3/5
- **É útil?** Sim (nota fiscal).
- **Layout:** 3 botões e a prévia; claro. 31 Tab até o primeiro botão sem usar a busca.

| Item | Funciona? |
|---|---|
| PDF das memórias | em parte: líquido negativo e lote sem tara saem sem aviso (F-096, F-097); 11 lotes ou mais quebra em 2 páginas sem o nome da loja (F-125) |
| PDF do resumo para nota | mesmo problema |
| Word (.docx) | em parte (F-098); não conferido no Word de verdade (F-127) |

- **Acrescentar:** quadro "Conferir antes de gerar" (F-111) e reimprimir a memória de ontem (F-099).

### Pallets 3D · teclado 3/5
- **É útil?** Em parte: ajuda a ensinar a montagem; não muda nenhum dado.
- **Layout:** a legenda de baixo é escrita por cima do desenho (F-133, aparece na foto) e diz "os outros 1 são iguais" (F-134).

| Item | Como se usa | Funciona? |
|---|---|---|
| Lista de produtos | Tab e Enter | sim; as setas não andam na lista |
| Desenho | setas, + e −, 0 | sim (T-154) |
| Produto / Dia inteiro | Enter | em parte: produto sem amarração fica de fora sem aviso (F-130) |

- **Acrescentar:** recusar amarração absurda (F-131).

### Folhas e PDFs · teclado 4/5
- **É útil?** Sim.
- **Layout:** bom: opções à esquerda, prévia à direita.

| Item | Como se preenche | Funciona? |
|---|---|---|
| Folha, Orientação, Loja na tela | listas | sim (T-157, T-158) |
| Baixar PDF | Enter | em parte: F-135 a F-138, F-142 a F-146, F-153, F-154 |
| Baixar PDF do dia (tudo) | Enter | não é tudo: falta a Folha de separação (F-149) |
| Identificação do turno | Enter | não testado a fundo |

- **Acrescentar:** quadro "ficou de fora" (F-148); Ctrl+P imprimir a folha (F-139).
- Não conferi o conteúdo de todos os PDFs.

### Expedição · teclado 3/5
- **É útil?** Sim, é a base dos pontos e dos relatórios.
- **Layout:** muita coisa numa tela: 7 botões no alto, 6 indicadores, "Lançar por colaborador", tabela e painel lateral. Sugestão: juntar as importações num botão "Trazer dados".

| Item | Como se preenche | Funciona? |
|---|---|---|
| Dia, ‹ › | lista e Enter | sim |
| Puxar do dia do app | Enter | **não** com outro dia na tela (F-168) |
| Importar memória | arquivo | **não** em dia já ligado (F-169) |
| PDF do dia | Enter | sim (T-172) |
| Trazer mês (.xlsx) | arquivo | não testado (F-174) |
| Lançar por colaborador | `12:2 15:1` e Enter | sim (T-179, T-181); F5 volta o nome (F-166) |
| Grade | setas, Enter, Delete | sim; a célula não recebe foco de verdade |
| KG | número ou conta | **não**: letra apaga o peso (F-161); aceita 31 milhões (F-165) |
| Painel da célula | nomes e quantidades | em parte (F-162, F-167, F-171) |
| Abrir mês | janela | em parte (F-173) |
| Equipe e lojas | texto | **não**: tirar nome apaga histórico (F-170); espaço junta lojas (F-172) |

### Painel da expedição · teclado 3/5 · Modo TV 4/5
- **É útil?** Sim, para a gerência e a equipe.
- **Layout:** bom. A TV não rola: com 32 lojas, o mapa de calor corta as últimas (F-155).

| Item | Funciona? |
|---|---|
| Dia/Semana/Mês/Ano e período | sim (T-184) |
| PDF, Planilha, Comunicado do mês | sim (T-183) |
| Justificar falta, detalhe dos pontos, mapa de calor | sim (T-185, T-186, T-188) |
| Modo TV (entrar, sair, setas) | sim (T-190 a T-194, T-197, T-198); mês cheio falha (F-155) |
| Semana de mês que começa no fim de semana | rótulo errado "01/08 – 31/07" (F-158) |

- **Teclado:** 31 Tab até o primeiro controle sem a busca.

### Controle de pedidos · teclado 3/5
- **É útil?** Sim, mas hoje os números de atendimento enganam.

| Item | Funciona? |
|---|---|
| Enviar o dia de hoje | sim; a tabela continua no turno anterior (F-194) |
| Trazer histórico (.xlsx) | **não**: apaga linhas do mesmo turno, e `1.068,5` em texto entra como 0 (F-192, F-193) |
| Baixar planilha | não testado a fundo |
| Busca e abas | busca come o espaço (F-191) |
| Atendimento e Ranking | **não**: falta pesar conta como não enviado (F-195); item fora da pré não entra (F-268) |

### Divergências · teclado 3/5
- **É útil?** Sim.
- **Layout:** bom: indicadores, filtros, lista.

| Item | Como se preenche | Funciona? |
|---|---|---|
| + Nova divergência | janela | sim no fluxo (T-225, T-246); letra vira 0 (F-184), loja 999 e negativo entram (F-188), Esc descarta sem perguntar (F-189) |
| Importar e-mail (.eml), Trazer da planilha | arquivo | não testado a fundo |
| Lista, filtros, busca | teclado | sim (T-224, T-243) |
| Excluir | pela linha | sim (T-245) |
| Aba Painel | só leitura | dica das barras erra (F-190) |
| Ctrl+Z | — | **não** (F-183) |

### Colaboradores · teclado 3/5
- **É útil?** Sim.

| Item | Funciona? |
|---|---|
| Busca de pessoa, números, pessoa nova | sim (T-332, T-334, T-336) |
| Dia a dia e troca de período | não confirmado: os testes T-333 e T-335 falharam e não apurei o motivo |
| PDF | sai vazio se a pessoa não trabalhou no período (F-247) |
| Soma do dia a dia | não bate com o período por causa do bônus, sem explicar (F-248) |

### Relatórios · teclado 3/5
- **É útil?** Sim, economiza escrever a mensagem.
- **Layout:** bom: prévia e texto lado a lado.

| Item | Funciona? |
|---|---|
| Dia/Semana/Mês, caixinhas de seção | sim (T-338, T-339) |
| Baixar PDF, Copiar, Planilha | sim (T-337); conteúdo dos arquivos não conferido |
| Texto editável | não acompanha correção (F-250); "Voltar ao texto automático" não pergunta (F-249) |
| Texto automático | parênteses vazios quando não há peso anterior (F-251) |
| "Quem mais fez" | **dois placares com o mesmo nome "pontos"**: o texto conta itens + lojas conferidas e a tabela do PDF usa o sistema de pontos. Na foto de exemplo, 54 contra 96 para a mesma pessoa; a ordem do ranking também pode mudar. As duas contas seguem o que foi pedido; o problema é o nome (F-276) |

### Contagem de paletes · teclado 3/5
- **É útil?** Sim.
- **Layout:** bom: lojas à esquerda, viagens à direita.

| Item | Como se preenche | Funciona? |
|---|---|---|
| Dia do turno | data | em parte: fica no dia velho depois do Novo dia (F-205) |
| Paletes | número | **não** com letra (F-206); aceita 120 e `1e3` (F-210) |
| Contou, Conferiu a saída | nome | em parte (F-207) |
| Caminhão e Lojas | texto | aceita loja inexistente ou repetida (F-209) |
| PageDown / PageUp | Lojas ↔ Viagens | sim (v0.29.18) |
| Crachá, folhas | Enter | nome do crachá some (F-211) |

### Rendimento carne · teclado 3/5
- **É útil?** Sim, se o preço e o peso estiverem certos.
- **Layout:** no monitor 1536x864 a última coluna e o botão × ficam fora da tela (F-227).

| Item | Funciona? |
|---|---|
| Peça, Data, Peso total | `1.284` vira 1,284 kg (F-219) |
| Custo e aproveitamento (travados) | sim |
| % rendimento | aceita negativo e 133,6 (F-221) |
| Preço de venda | letra apaga o preço (F-220) |
| Loja, Quem separou | loja 99 entra (F-225); sem nome fica fora sem aviso (F-224) |
| Lançar na Expedição | sim (T-284); mudar o peso depois não atualiza (F-226) |
| Salvar, PDF | sim (T-279) |

### Inventário · teclado 3/5
- **É útil?** Sim.
- **Layout:** claro; colunas cinza são automáticas.

| Item | Funciona? |
|---|---|
| + Adicionar pallet, + 5 linhas | sim (T-277) |
| Setas e Enter nas células | sim (T-278); Esc não desfaz (F-005) |
| Peso bruto | `1.068` e letra erram (F-216, F-217); negativo entra (F-218) |
| Resumo e indicadores | pallet sem peso ou sem código distorce (F-140, F-141) |
| Guardar, PDF, planilha, trazer | sim no básico (T-274, T-276); conteúdo dos arquivos não conferido |
| Ctrl+Z | **não** (F-214) |

- **Teclado:** 35 Shift+Tab até a aba Resumo.

### Banco de tara e paletização (e Backup) · teclado 3/5
- **É útil?** Sim.
- **Layout:** bom; as pendentes em laranja ajudam. A tabela corta a última coluna na largura 1366.

| Item | Funciona? |
|---|---|
| Buscar | come espaço, não ignora acento (F-236, F-237) |
| Adicionar tara | troca linha igual sem perguntar (F-232) |
| Campos de número | letra apaga; negativo e 800 kg entram (F-233, F-234) |
| Apagar, Esquecer | sim (T-304, T-313); o cursor vai para a linha seguinte |
| Importar planilha | **não**: substitui tudo (F-235) |
| Backup: baixar, cópia agora, restaurar | sim (T-317, T-342, T-343, T-344); arquivo com cabeçalho certo e sem dados zera tudo (F-258, F-275); arquivo cortado é recusado (T-345); erro em inglês (F-259); Ctrl+Z depois de restaurar (F-254) |
| Pasta no PC e Google Drive | **não testado** |

### Médias de caixa · teclado 4/5
- **É útil?** Sim: alimenta as caixas a descer e o alerta de 10%.

| Item | Funciona? |
|---|---|
| Atualizar média | sim, sem contar o dia duas vezes (T-318, T-320); lote pesado depois não entra (F-253) |
| Médias guardadas | não dá para corrigir nem apagar (F-242); Ctrl+Z deixa o histórico (F-241) |

### Segurança e login · teclado 3/5
- **É útil?** Sim. Sem login, qualquer um no PC muda os dados; um dia já fechado fica bloqueado para todos (D-011).
- **Layout:** explica bem o que acontece ao ativar.

| Item | Funciona? |
|---|---|
| Ativar, criar pessoa, cargos, permissões | sim no básico (T-352, T-353, T-355, T-360, T-361) |
| Trava automática, destravar, trocar senha | em parte: ver seção 5 |
| Gerar novo código de recuperação | invalida o impresso sem confirmar (F-262) |
| Travar na hora | sem atalho (F-265) |
| Entrar pela nuvem | **não testado** (só funciona no endereço oficial) |

### Sistema de pontuação · teclado 3/5
- **É útil?** Sim.

| Item | Funciona? |
|---|---|
| Valores | sim (T-329); aceita 100 sem avisar (F-246) |
| Voltar tudo ao padrão | não volta o "pallet" antigo (F-245) |
| Mudanças | nomes repetidos (F-244); fora do Ctrl+Z (F-243) |

### Histórico de dias · teclado 3/5
- **É útil?** Sim.

| Item | Funciona? |
|---|---|
| Mês, abrir turno antigo, ver produtos, Descartar | sim (T-348 a T-350) |
| Depois de restaurar cópia + Ctrl+Z | dia fechado some e perde a proteção (F-254) |

- **Teclado:** mais de 30 Tab até o primeiro campo.

## 4. Teclado no app inteiro

**Padrão que o app segue agora:** ↑ ↓ andam na mesma coluna; Enter grava e desce; Tab segue a ordem da tela; ← → mudam de célula nas pontas do texto; Ctrl+K busca e vai à tela; "Pular para a tela" é o 1º Tab; janelas seguram o foco e o devolvem; PageDown passa de loja (Separação) e de Lojas para Viagens (Contagem).

**Prova:** um turno inteiro foi feito só com teclado: 2.257 teclas, 0 cliques (T-367). Isso mostra que o caminho fecha sem mouse; o teste não confere os pesos um a um (F-274).

**O que falta, em ordem:** (1) Ctrl+Z que desfaz só o último passo; (2) Esc desfazer o campo (F-005: não desfaz valor válido; na Pesagem só funciona no campo com valor recusado); (3) menos Tabs: escolher uma tela no menu deveria já pôr o cursor no 1º campo (hoje são cerca de 30 Tab em várias telas); (4) Copiar cód. e cartão do produto pelo teclado (F-024, F-035); (5) atalho para travar (F-265); (6) lista de atalhos com Ctrl+/.

| Tela | Antes | Agora |
|---|---|---|
| Triagem | 1 | 2 |
| Atacado | 1 | 2 |
| Empilhador | 1 | 3 |
| Separação | 1 | 3 |
| Pesagem | 1 | 3 |
| Painel | 2 | 2 |

As notas "Agora" de Painel, Triagem, Atacado, Empilhador e Separação foram dadas por mim na v0.29.18, sem revisão do Juiz. As outras telas foram avaliadas uma vez, já depois dos primeiros consertos, e por isso não têm "antes".

## 5. Segurança

| ID | Área | Gravidade | Status |
|---|---|---|---|
| S-001 | geral | alta | aberto |
| S-002 | geral | critica | aberto |
| S-003 | seguranca | media | aberto |
| S-004 | seguranca | media | aberto |
| S-005 | divergencias | critica | aberto |
| S-006 | seguranca | alta | aberto |
| S-007 | seguranca | critica | aberto |
| S-008 | seguranca | critica | aberto |
| S-009 | divergencias | media | aberto |

## 6. Decisões que dependem de você

1. **Publicar** a v0.29.18? Antes, o ideal é você testar na cópia de teste, no Chrome do Windows (a lista "Coluna" da Expedição não foi testada lá).
2. **F-036:** quando você escreveu "se você entendeu, me avisa": entendi que um fornecedor pode ter várias taras, o app guarda todas e a média, a Triagem escolhe a tara do fornecedor do dia e o painel de peso mostra quantas caixas de outro fornecedor foram para cada loja. "Não mexer nessa aba" eu li como o Banco de tara. Se era a Amarração do Painel, me diga, porque é lá que a tara do produto muda sozinha.
3. **Ctrl+Z (item 1):** é a maior mudança. Recomendo: desfazer só dentro da tela atual, um passo por vez, com aviso do que foi desfeito.
4. **F-268:** item fora da pré no Controle de pedidos: somar na linha do produto ou linha própria? Você já disse que na folha não soma, então recomendo linha própria.
5. **Cópia "Antes de: Novo dia":** restaurar sem login reabre um dia fechado sem senha. Manter assim? Recomendo manter (é o socorro de quem errou o Novo dia); depois de restaurar, não aperte Ctrl+Z (F-254).
6. **Segurança:** quer que eu corrija? (detalhe no relatório privado)

## 7. Como foi feito e limites

- Robô que só usa o teclado, numa cópia local com banco vazio; Testadores, Juiz, Auditor, Diabo, Inovador e Red Team separados; 10 rodadas e 1 rodada de segurança. O Diabo quebrou vários consertos meus antes de qualquer publicação (um deles crítico, F-271).
- **Não testado:** Chrome do Windows, login e nuvem do Firebase, Google Drive, o site publicado, conteúdo de todos os PDFs, Word de verdade, leitura de PDFs reais de fornecedor neste ciclo.
- Os dados são de exemplo. Um turno real pode mostrar o que os exemplos não mostram.
- A bateria do app passa 64 de 64 na v0.29.18; a última regressão teve 353 testes, com 1 roteiro velho atualizado.
