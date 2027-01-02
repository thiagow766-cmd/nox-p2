# Memória do Tribunal e do Diabo · NOX P2

> Refeito sozinho por `.claude/skills/pandora/scripts/memoria.cjs`. **Não edite à mão**: a fonte é `memoria.json`.

Atualizada em 02/01/2027, 00:14 · app v0.29.46 · ciclo 2 · 650 achado(s), 58 decisão(ões), 972 teste(s) salvos

## Onde paramos

- **Última fechada:** C2-R02 · Turno com a equipe em vários PCs, nuvem, Drive e app desatualizado. Consertadas as perdas de dados achadas, feita a pontuação por item e a trava de versão (F-534 a F-616). O Juiz aprovou a b5490cb para segunda, 04/01/2027, às 10:00; bateria, regressão e sorteio rodaram nela sem piora. Falta o 'pode publicar' do dono.
- **Rodadas do Tribunal no ciclo:** 2 de 10 · próxima: R03 (Pesagem + Memória de cálculo)

## Corrigidos aguardando re-teste (157)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-036 | crítica | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: preencher a amarração de outro fornecedor troca a tara do produto de hoje e muda o líquido de lote já pesado, sem aviso | corrigido | C1-R01 |
| F-092 | crítica | Pedidos de atacado | não funciona como deveria | Testar em dois dias: produto de atacado com Cód. interno igual ao de um produto do Bluesoft, com a amarração preenchida na Triagem, grava Un/cx 1 na Memória e na Paletização — no dia seguinte o mesmo código vindo na pré pode sair com 1 unidade por caixa | corrigido | C1-R02 |
| F-101 | crítica | Pesagem | não funciona como deveria | Pesagem: Peso bruto digitado com ponto de milhar e sem vírgula (1.068) é gravado como 1,068 kg, com Situação ok e sem aviso | corrigido | C1-R03 |
| F-160 | crítica | Expedição | não funciona como deveria | Expedição: Ctrl+Z não desfaz o que foi lançado na tela e, no lugar, desfaz o trabalho anterior (apagou o peso da Pesagem) | corrigido | C1-R05 |
| F-161 | crítica | Expedição | não funciona como deveria | Expedição: letra digitada no KG apaga o peso da loja sem aviso | corrigido | C1-R05 |
| F-167 | crítica | Expedição | não funciona como deveria | Expedição: mudar a quantidade de uma pessoa no painel da célula desfaz os grupos das outras e muda o total de itens sem aviso | corrigido | C1-R05 |
| F-168 | crítica | Expedição | não funciona como deveria | Expedição: 'Puxar do dia do app' com outro dia na tela soma o peso de hoje no dia que está aberto (ontem ficou com 8.389 kg em vez de 100) | corrigido | C1-R05 |
| F-169 | crítica | Expedição | não funciona como deveria | Expedição: 'Importar memória' num dia já ligado à Pesagem soma o mesmo peso de novo (opção 'Somar' vem marcada) | corrigido | C1-R05 |
| F-183 | crítica | Divergências | não funciona como deveria | Divergências: Ctrl+Z depois de lançar divergências apaga todas elas e ainda o trabalho anterior (peso da Pesagem) | corrigido | C1-R06 |
| F-184 | crítica | Divergências | não funciona como deveria | Divergências: letra no número (29O,5) é gravada como 0 sem aviso e vira falta do peso inteiro | corrigido | C1-R06 |
| F-192 | crítica | Controle de pedidos | não funciona como deveria | Controle de pedidos: trazer a planilha apaga, sem avisar, as linhas já guardadas do mesmo turno (146 linhas viraram 1) | corrigido | C1-R06 |
| F-201 | crítica | Contagem de paletes | não funciona como deveria | Contagem: Ctrl+Z para desfazer um número apaga a contagem inteira do dia | corrigido | C1-R07 |
| F-205 | crítica | Contagem de paletes | não funciona como deveria | Contagem: depois do Novo dia, com o app aberto, a tela continua no turno anterior e a contagem de hoje é gravada no dia de ontem | corrigido | C1-R07 |
| F-214 | crítica | Inventário | não funciona como deveria | Inventário: Ctrl+Z apaga o inventário inteiro (não só a última mudança) e ainda pode levar o peso da Pesagem | corrigido | C1-R07 |
| F-215 | crítica | Rendimento carne | não funciona como deveria | Rendimento carne: Ctrl+Z depois de apagar um corte volta o cálculo inteiro para o padrão e o peso digitado some | corrigido | C1-R07 |
| F-216 | crítica | Inventário | não funciona como deveria | Inventário: peso com ponto de milhar e sem vírgula (1.068) vira 1,068 kg, líquido fica negativo e não há aviso | corrigido | C1-R07 |
| F-219 | crítica | Rendimento carne | não funciona como deveria | Rendimento carne: peso 1.284 (ponto de milhar) vira 1,284 kg sem aviso e segue para venda, PDF e Expedição | corrigido | C1-R07 |
| F-232 | crítica | Banco de tara e paletização | não funciona como deveria | Cadastros: Adicionar tara de um código e fornecedor que já existem troca a linha sem perguntar e apaga tara, peças e embalagem que ficarem vazias ou com letra | corrigido | C1-R08 |
| F-233 | crítica | Banco de tara e paletização | não funciona como deveria | Cadastros: letra ou ponto de milhar num número do Banco de tara ou da Paletização apaga o valor gravado sem aviso | corrigido | C1-R08 |
| F-235 | crítica | Banco de tara e paletização | não funciona como deveria | Cadastros: importar a planilha substitui o banco de tara inteiro na hora, sem perguntar — uma aba só com cabeçalho deixa o banco com 0 produtos | corrigido | C1-R08 |
| F-254 | crítica | Histórico de dias | não funciona como deveria | Backup: Ctrl+Z depois de restaurar uma cópia volta o turno mas não o Histórico de dias — o dia fechado some do resumo e deixa de ser protegido | corrigido | C1-R09 |
| F-007 | alta | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: 6,5 caixas por camada e 77 camadas são gravados sem aviso, a linha some da lista na hora e o número errado passa a valer na Triagem | corrigido | C1-R01 |
| F-023 | alta | App inteiro (menu, barra de cima, busca, login, tema) | acréscimo para ficar mais eficiente | Ctrl+Z não tem volta e não diz o que desfez: um Ctrl+Z a mais apagou o pedido importado inteiro (157 linhas) e o Ctrl+Y não traz de volta | corrigido | C1-R01 |
| F-037 | alta | Triagem | não funciona como deveria | Triagem: mudar só as Camadas (ou só as Cx por camada) de um produto que já tem amarração não vale — o campo volta ao número antigo e os pallets seguem com a amarração velha | corrigido | C1-R01 |
| F-096 | alta | Memória de cálculo | não funciona como deveria | Memória de cálculo: lote com peso líquido negativo (bruto digitado errado) vai para o PDF e para o resumo da nota sem nenhum aviso | corrigido | C1-R03 |
| F-097 | alta | Memória de cálculo | não funciona como deveria | Memória de cálculo: lote sem tara de caixa sai com Peso da Caixa 0,000 e só o palete descontado, sem aviso | corrigido | C1-R03 |
| F-121 | alta | Pesagem | não funciona como deveria | Pesagem: mudar as caixas pelo '+ fornecedor' não desfaz o 'aceito' da linha | corrigido | C1-R03 |
| F-140 | alta | Inventário | não funciona como deveria | Inventário: pallet ainda sem peso bruto entra nas caixas do Kg líquido/cx e a média sai pela metade no Resumo, no indicador, no PDF e na planilha | corrigido | C1-R04 |
| F-141 | alta | Inventário | não funciona como deveria | Inventário: pallet pesado sem Cód. interno some do total, do PDF e da planilha sem aviso | corrigido | C1-R04 |
| F-170 | alta | Expedição | não funciona como deveria | Equipe e lojas: tirar um nome da equipe apaga os itens e conferências dele dos meses já lançados (ranking, Por colaborador, comunicado) | corrigido | C1-R05 |
| F-193 | alta | Controle de pedidos | não funciona como deveria | Controle de pedidos: número escrito como texto na planilha (1.068,5) entra como 0 kg no histórico, sem aviso | corrigido | C1-R06 |
| F-195 | alta | Controle de pedidos | não funciona como deveria | Controle de pedidos: Atendimento e Ranking contam o que ainda falta pesar como não enviado (CONTRA FILE 5,9% atendido, lojas 0% em kg, com 0 rupturas) | corrigido | C1-R06 |
| F-206 | alta | Contagem de paletes | não funciona como deveria | Contagem: letra digitada por engano em Paletes apaga o número que estava lá, sem aviso | corrigido | C1-R07 |
| F-220 | alta | Rendimento carne | não funciona como deveria | Rendimento carne: letra no Preço de venda apaga o preço sem aviso e a margem final muda de 13,3% para -10,4% | corrigido | C1-R07 |
| F-234 | alta | Banco de tara e paletização | não funciona como deveria | Cadastros: número negativo ou absurdo (tara -0,8 ou 800 kg, amarração -6,5) é gravado sem aviso | corrigido | C1-R08 |
| F-236 | alta | Banco de tara e paletização | não funciona como deveria | Cadastros: a busca come o espaço enquanto se digita ("contra file" vira "contrafile") e a tabela fica vazia | corrigido | C1-R08 |
| F-243 | alta | Sistema de pontuação | não funciona como deveria | Sistema de pontuação: a mudança de regra não entra no Ctrl+Z; um Ctrl+Z depois de pesar um lote volta a regra junto e apaga o registro da mudança, sem avisar | corrigido | C1-R08 |
| F-281 | alta | Triagem | não funciona como deveria | Pedido que chega depois do Novo dia na mesma data apaga os pontos do dia fechado (ajudante, quem desceu, pallets) | corrigido | C1-R11 |
| F-285 | alta | Médias de caixa | não funciona como deveria | Médias: Corrigir aceita valor absurdo (2540 kg) ou líquido maior que a caixa cheia (250 > 23) e grava sem avisar | corrigido | C1-R11 |
| F-293 | alta | Pesagem | não funciona como deveria | Memória: o atalho do lote suspeito leva ao Peso bruto sem selecionar o valor, e o número certo digitado por cima se junta ao errado | corrigido | C1-R11 |
| F-623 | alta | Sistema de pontuação | não funciona como deveria | Vários PCs: a data em que a regra por item começou podia andar para a frente sozinha, e os dias do meio voltavam para a regra antiga | corrigido | - |
| F-624 | alta | Sistema de pontuação | não funciona como deveria | Dois administradores: voltar um valor da pontuação ao padrão é desfeito quando o outro muda outro valor ao mesmo tempo | corrigido | - |
| F-008 | média | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: número com letra ('1o', '12 cx') é descartado sem aviso — e, se o campo já tinha número, o número gravado no Banco de tara é apagado | corrigido | C1-R01 |
| F-009 | média | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: a coluna 'Cx por pallet' nunca mostra número — a linha sai da lista no instante em que Cx/camada e Camadas ficam preenchidas, e quem digitou não vê o resultado | corrigido | C1-R01 |
| F-010 | média | Painel do dia | não funciona como deveria | Painel do dia, Amarração por fornecedor: 'do pedido de hoje' não reconhece produto de hoje que está no Banco de tara com outro código — com o pedido de exemplo o bloco diz 2, mas são 7 linhas (Contra Filé da Frigotil e Picanha da Bordon ficam fora) | corrigido | C1-R01 |
| F-024 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Copiar cód. só funciona com o mouse: o botão liga e desliga pelo teclado, mas não há como copiar o código de uma linha só com teclado | corrigido | C1-R01 |
| F-026 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar na R09 (com login): Ctrl+Z no Painel do dia e em outras telas 'só de ver' não faz nada, sem aviso, para quem não é administrador | corrigido | C1-R01 |
| F-030 | média | Triagem | não funciona como deveria | Busca da Triagem come o espaço: 'picanha fatiada' vira 'picanhafatiada' no campo e não acha nada | corrigido | C1-R01 |
| F-031 | média | Triagem | não funciona como deveria | Busca da Triagem não acha com acento: 'linguiça' não mostra LINGUICA CHURRASCO SADIA KG (no Ctrl+K acha) | corrigido | C1-R01 |
| F-033 | média | Triagem | não funciona como deveria | 'Não separar' em lote não registra quem decidiu nem a hora (feito cartão por cartão, registra) | corrigido | C1-R01 |
| F-035 | média | Triagem | não funciona como deveria | Cartão do produto da Triagem só abre com o mouse (clique no nome); pelo teclado não dá para abrir um cartão só | corrigido | C1-R01 |
| F-039 | média | Painel do dia | não funciona como deveria | Painel do dia: o passo '4. Separação das lojas' nunca fica feito quando alguma loja só pediu peso — ela não tem onde anotar 'quem separou (unidades)', e o passo conta só isso | corrigido | C1-R01 |
| F-040 | média | Triagem | não funciona como deveria | Checklist do Novo dia acusa 'Sem quem separou: peso da loja …' em todas as lojas de peso, mesmo com o TOBIAS marcado (padrão) na Separação e lançado em PESOS | corrigido | C1-R01 |
| F-043 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Busca rápida: produto de hoje que está em 'Nunca separar' aparece no Ctrl+K, mas o Enter abre a Triagem com 'Nada nesta aba' | corrigido | C1-R01 |
| F-047 | média | Painel do dia | acréscimo para ficar mais eficiente | Painel do dia e checklist do Novo dia dão a Memória de cálculo como gerada mesmo depois que a pesagem muda: ninguém é avisado de que a memória que foi para a loja ficou velha | corrigido | C1-R01 |
| F-048 | média | Triagem | acréscimo para ficar mais eficiente | Triagem: setas para andar entre os cartões (↑ ↓ vão ao mesmo botão do cartão de cima ou de baixo, ← → entre os botões do cartão) e cada fileira de botões de loja vira uma parada só do Tab | corrigido | C1-R01 |
| F-049 | média | Triagem | acréscimo para ficar mais eficiente | Triagem: Ctrl+Enter leva ao próximo produto pendente (a classificar ou com campo que falta), já com o cartão aberto e o cursor no campo amarelo; resolver uma pendência custou 87 teclas na R01 | corrigido | C1-R01 |
| F-099 | média | Memória de cálculo | acréscimo para ficar mais eficiente | Memória de cálculo: depois do Novo dia não há como reimprimir a memória de ontem sem reabrir o turno com senha de administrador | corrigido | C1-R03 |
| F-106 | média | Pesagem | acréscimo para ficar mais eficiente | Pesagem sem média de caixa cadastrada: peso 100 vezes maior (31250 no lugar de 312,50) é aceito como ok, sem aviso | corrigido | C1-R03 |
| F-111 | média | Memória de cálculo | acréscimo para ficar mais eficiente | Memória de cálculo: quadro 'Conferir antes de gerar' com cada lote suspeito e Enter para ir direto ao campo dele na Pesagem | corrigido | C1-R03 |
| F-120 | média | Pesagem | não funciona como deveria | Pesagem: em lote com dois fornecedores o aviso 'fora da média' mostra kg/cx errado (conta só as caixas do principal) | corrigido | C1-R03 |
| F-122 | média | Pesagem | não funciona como deveria | Pesagem, + fornecedor: aceita meia caixa (2,5) sem aviso | corrigido | C1-R03 |
| F-123 | média | Folhas e PDFs | não funciona como deveria | Folha 'Pesagem (aba Peso)' em PDF não mostra as caixas do outro fornecedor: a conta do líquido não fecha no papel | corrigido | C1-R03 |
| F-124 | média | Divergências | não funciona como deveria | Divergências: o quadro da memória de cálculo de lote com dois fornecedores mostra '4 × 0,9' e tara das caixas 5,800 (faltam as 2 cx do outro) | corrigido | C1-R03 |
| F-125 | média | Memória de cálculo | layout / visual | Memória de cálculo em PDF: loja com 11 lotes ou mais sai em 2 páginas, e a 2ª (legenda) não diz de qual loja é | corrigido | C1-R03 |
| F-130 | média | Pallets 3D | não funciona como deveria | Pallets 3D: produto do pedido sem amarração fica fora da lista e do Dia inteiro sem aviso, e o total de pallets parece completo | corrigido | C1-R04 |
| F-131 | média | Pallets 3D | não funciona como deveria | Pallets 3D: amarração digitada errada na Triagem (210 cx por camada e 80 camadas) é aceita sem aviso e os 431 cx viram 1 pallet só | corrigido | C1-R04 |
| F-135 | média | Folhas e PDFs | não funciona como deveria | Folhas e PDFs: Contagem (2 folhas) e Inventário (3 folhas) baixam como 'undefined_data.pdf', sem dizer qual folha é | corrigido | C1-R04 |
| F-136 | média | Folhas e PDFs | não funciona como deveria | Folhas e PDFs: baixar a Memória de cálculo de UMA loja marca a memória do dia inteiro como gerada no Painel | corrigido | C1-R04 |
| F-138 | média | Folhas e PDFs | acréscimo para ficar mais eficiente | Folhas e PDFs: a Folha de separação sai sem o produto ainda não classificado (11 linhas, 11 lojas no exemplo) e nada avisa na hora de gerar | corrigido | C1-R04 |
| F-142 | média | Folhas e PDFs | não funciona como deveria | Folha de separação: loja com mais linhas que a página continua em folhas sem o número da loja | corrigido | C1-R04 |
| F-143 | média | Folhas e PDFs | não funciona como deveria | Resumo do dia: loja desmarcada no atacado não aparece e a folha afirma 'Nenhuma loja fora hoje' | corrigido | C1-R04 |
| F-144 | média | Folhas e PDFs | não funciona como deveria | Folha 'Não separar hoje': se uma loja já tinha sido tirada antes, a quantidade e o nº de lojas saem menores que o pedido | corrigido | C1-R04 |
| F-146 | média | Folhas e PDFs | acréscimo para ficar mais eficiente | Empilhador: item fora da pré não entra nas folhas do Empilhador nem no total de caixas a descer | corrigido | C1-R04 |
| F-153 | média | Folhas e PDFs | não funciona como deveria | Folhas e PDFs: seta, visto ou emoji digitados na observação da loja saem como lixo na Folha de separação (→ vira !’ e 👍 vira Ø=ÜM), sem aviso | corrigido | C1-R04 |
| F-154 | média | Folhas e PDFs | não funciona como deveria | Resumo do dia (PDF): 'Volumes a separar hoje' soma unidades, caixas do atacado e quilos num número só (40.638 un + 65 cx + 7.960 kg = 48.663) | corrigido | C1-R04 |
| F-155 | média | Modo TV | layout / visual | Modo TV: no mês com as 32 lojas o mapa de calor é cortado embaixo e as últimas lojas não aparecem (a TV não rola) | corrigido | C1-R05 |
| F-162 | média | Expedição | não funciona como deveria | Expedição: '1,5' no campo de itens do painel vira 15 sem aviso | corrigido | C1-R05 |
| F-165 | média | Expedição | não funciona como deveria | Expedição: aceita 31.250.000 kg ou 1.500 itens numa loja sem avisar | corrigido | C1-R05 |
| F-171 | média | Expedição | não funciona como deveria | Expedição: 'Aplicar em todas as lojas atendidas' em Conf. peso dá conferência de peso em loja que não teve peso | corrigido | C1-R05 |
| F-172 | média | Expedição | não funciona como deveria | Equipe e lojas: lojas digitadas na mesma linha com espaço viram um número só ('1 2 3' salva a loja 123) | corrigido | C1-R05 |
| F-188 | média | Divergências | não funciona como deveria | Divergências: loja inexistente (999) e recebido negativo (-5000) são gravados sem aviso | corrigido | C1-R06 |
| F-189 | média | Divergências | não funciona como deveria | Divergências: F5 ou Esc no meio do preenchimento jogam fora tudo que foi digitado, sem perguntar | corrigido | C1-R06 |
| F-191 | média | Controle de pedidos | não funciona como deveria | Controle de pedidos: a busca come o espaço enquanto se digita ('contra file' vira 'contrafile') e a tabela fica vazia | corrigido | C1-R06 |
| F-194 | média | Controle de pedidos | não funciona como deveria | Controle de pedidos: depois de 'Enviar o dia de hoje' a tabela continua mostrando o turno anterior | corrigido | C1-R06 |
| F-207 | média | Contagem de paletes | não funciona como deveria | Contagem: nome digitado errado em 'Contou' é gravado como pessoa nova e nome pela metade escolhe um colega sem avisar | corrigido | C1-R07 |
| F-209 | média | Contagem de paletes | não funciona como deveria | Contagem: loja que não existe (71) e loja repetida em dois caminhões são aceitas sem aviso e os paletes aparecem contados duas vezes | corrigido | C1-R07 |
| F-210 | média | Contagem de paletes | não funciona como deveria | Contagem: Paletes aceita 120 e '1e3' (vira 1000) sem perguntar | corrigido | C1-R07 |
| F-211 | média | Contagem de paletes | não funciona como deveria | Contagem: nome em 'Conferido por' do crachá some ao lançar um palete, e o crachá sai sem nome | corrigido | C1-R07 |
| F-217 | média | Inventário | não funciona como deveria | Inventário: letra no Peso bruto (1o68,5) apaga o peso sem aviso e o texto errado continua no campo | corrigido | C1-R07 |
| F-218 | média | Inventário | não funciona como deveria | Inventário: peso líquido negativo ou quantidade de caixas absurda (400000) entra nos totais sem nenhum aviso | corrigido | C1-R07 |
| F-221 | média | Rendimento carne | não funciona como deveria | Rendimento carne: aceita % de rendimento negativo (-5) e de 133,6 num corte sem recusar | corrigido | C1-R07 |
| F-224 | média | Rendimento carne | não funciona como deveria | Rendimento carne: corte com Loja mas sem Quem separou fica fora do lançamento na Expedição sem aviso (o kg da loja some) | corrigido | C1-R07 |
| F-225 | média | Rendimento carne | não funciona como deveria | Rendimento carne: aceita loja que não existe (99) e lança o kg dela na Expedição | corrigido | C1-R07 |
| F-226 | média | Rendimento carne | não funciona como deveria | Rendimento carne: mudar o peso depois de lançar deixa a Expedição com o kg antigo, e a tela continua dizendo "Na Expedição" sem avisar que está diferente | corrigido | C1-R07 |
| F-237 | média | Banco de tara e paletização | não funciona como deveria | Cadastros: a busca não acha sem acento ("figado" não mostra Fígado) | corrigido | C1-R08 |
| F-241 | média | Médias de caixa | não funciona como deveria | Médias: Ctrl+Z depois de atualizar volta as médias mas deixa o Histórico de médias com as linhas desfeitas | corrigido | C1-R08 |
| F-242 | média | Médias de caixa | acréscimo para ficar mais eficiente | Médias: não dá para corrigir nem apagar uma média errada — depois que o Ctrl+Z não alcança, a caixa cheia errada continua valendo no alerta da Pesagem | corrigido | C1-R08 |
| F-244 | média | Sistema de pontuação | não funciona como deveria | Sistema de pontuação: nas Mudanças, unidades e saída aparecem com o mesmo nome ('Divergência aceita (erro do CD)'), não dá para saber qual foi mudada | corrigido | C1-R08 |
| F-245 | média | Sistema de pontuação | não funciona como deveria | Sistema de pontuação: quem tinha mudado o 'pallet' antigo não consegue voltar ao padrão; digitar 1 ou 'Voltar tudo ao padrão' continua em 2 | corrigido | C1-R08 |
| F-246 | média | Sistema de pontuação | não funciona como deveria | Sistema de pontuação: aceita 100 pontos por pallet (1,00 sem a vírgula) sem avisar e recalcula todos os dias anteriores | corrigido | C1-R08 |
| F-247 | média | Colaboradores | não funciona como deveria | Colaboradores: o PDF baixa vazio, sem aviso, quando a pessoa aberta não trabalhou no período escolhido | corrigido | C1-R08 |
| F-248 | média | Colaboradores | não funciona como deveria | Colaboradores: a soma do dia a dia não bate com os pontos do período; o bônus de sequência não aparece em nenhum dia | corrigido | C1-R08 |
| F-249 | média | Relatórios | não funciona como deveria | Relatórios: 'Voltar ao texto automático' apaga o texto escrito à mão sem perguntar, e não há como desfazer | corrigido | C1-R08 |
| F-250 | média | Relatórios | acréscimo para ficar mais eficiente | Relatórios: texto editado à mão não acompanha correção na Expedição; o PDF sai com 40 itens no texto e 100 nos quadros | corrigido | C1-R08 |
| F-253 | média | Médias de caixa | não funciona como deveria | Médias: lote pesado depois de clicar em Atualizar média nunca entra na média — o Novo dia pula o dia inteiro sem avisar | corrigido | C1-R08 |
| F-258 | média | Banco de tara e paletização | não funciona como deveria | Backup: arquivo com cabeçalho certo e sem dados é aceito e zera turno e cadastros, com erro de JavaScript; depois do F5 ficam os cadastros iniciais | corrigido | C1-R09 |
| F-261 | média | Segurança e login | não funciona como deveria | Quem só consulta destrava a tela e recebe aviso vermelho de alteração, e o Registro de acesso anota que a pessoa tentou mudar a tela sem ela ter feito nada | corrigido | C1-R09 |
| F-262 | média | Segurança e login | não funciona como deveria | Segurança: um Enter em "Gerar novo código de recuperação" invalida o código impresso sem confirmar, e Esc fecha o novo sem a pessoa anotar | corrigido | C1-R09 |
| F-265 | média | App inteiro (menu, barra de cima, busca, login, tema) | acréscimo para ficar mais eficiente | PC dividido: não há atalho para travar a tela; pelo teclado são 23 a 32 Tab até o botão "Travar" e a busca Ctrl+K não o acha | corrigido | C1-R09 |
| F-268 | média | Controle de pedidos | não funciona como deveria | Item fora da pré enviado à loja não entra no Controle de pedidos: o histórico mostra menos do que saiu | corrigido | C1-R10 |
| F-275 | média | Banco de tara e paletização | não funciona como deveria | Restaurar backup aceita arquivo com formato errado: app não abre os dados ou o turno e os cadastros somem sem aviso | corrigido | C1-RT1 |
| F-276 | média | Relatórios | organização da tela | Relatórios: o mesmo relatório dá dois placares diferentes para a mesma pessoa (texto 54 pts, tabela do PDF 96) | corrigido | C1-RT1 |
| F-279 | média | Empilhador | não funciona como deveria | Quem ajudou o empilhador: dois nomes com vírgula na mesma linha viram uma pessoa que não existe e os pontos somem sem aviso | corrigido | C1-R11 |
| F-280 | média | Empilhador | não funciona como deveria | Quem ajudou o empilhador: número negativo ou '1.068,5' é apagado sem aviso, e a mesma pessoa em duas linhas soma 400 pallets sem perguntar | corrigido | C1-R11 |
| F-283 | média | Memória de cálculo | não funciona como deveria | Memória de cálculo: a memória reimpressa de outro dia sai assinada com o responsável do turno de hoje, não com o de quem fez aquele dia | corrigido | C1-R11 |
| F-284 | média | Memória de cálculo | não funciona como deveria | Memória de cálculo: depois do Novo dia na mesma noite, o dia que acabou de fechar não aparece para reimprimir | corrigido | C1-R11 |
| F-286 | média | Médias de caixa | não funciona como deveria | Médias: corrigir o fornecedor da última pesagem, com 2 fornecedores, não atualiza o valor geral do produto e a caixa cheia errada continua valendo quando o fornecedor não é reconhecido | corrigido | C1-R11 |
| F-294 | média | Pallets 3D | navegação por teclado | Pallets 3D: depois de mudar 'Paletes que cabem no caminhão', o Tab não sai do campo | corrigido | C1-R11 |
| F-295 | média | Pallets 3D | não funciona como deveria | Pallets 3D: 0, 100 ou número negativo no caminhão são ignorados sem aviso, e 1.5 vira caminhão de 1 palete | corrigido | C1-R11 |
| F-297 | média | Triagem | navegação por teclado | Triagem: Ctrl+Enter em produto com 'faltam N cx' deixa o cursor no botão Peso, a 24 Tab das Caixas que desceram | corrigido | C1-R11 |
| F-298 | média | Empilhador | navegação por teclado | Empilhador: são 43 Tab do alto da tela até '+ Ajudante', com só 14 produtos | corrigido | C1-R11 |
| F-491 | média | Banco de tara e paletização | não funciona como deveria | Backup do Drive não leva os turnos guardados por inteiro, e a tela não avisa | corrigido | - |
| F-494 | média | Triagem | não funciona como deveria | Turno só com anotações (sem pedido ainda) era trocado sem guardar cópia | corrigido | C2-R02 |
| F-495 | média | Painel do dia | não funciona como deveria | Ao abrir, o app dizia que sumiu um turno que foi fechado em outro PC, e segurava a nuvem | corrigido | C2-R02 |
| F-496 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | A lista 'Conferir' (dois PCs mudaram o mesmo lugar) podia ficar só em um PC até a próxima mudança de cadastro | corrigido | C2-R02 |
| F-497 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Pessoa parada numa tela de só consultar apaga o que o outro PC acabou de lançar (versão publicada v0.29.45) | corrigido | C2-R02 |
| F-513 | média | Folhas e PDFs | navegação por teclado | Folhas: o quadro 'Ficou de fora' entrou entre a escolha da loja e o Baixar; loja, Tab, Enter leva à Triagem em vez de baixar | corrigido | C2-R02 |
| F-515 | média | Folhas e PDFs | navegação por teclado | Folhas: o quadro 'Ficou de fora' entrou entre 'Baixar PDF do dia' e 'Identificação do turno', e o Enter de costume levava à Triagem | corrigido | C2-R02 |
| F-516 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Clicar num botão logo depois de digitar num campo não fazia nada: a tela era redesenhada no meio do clique | corrigido | C2-R02 |
| F-625 | média | Sistema de pontuação | navegação por teclado | Sistema de pontuação: digitar o dia em "Vale a partir de" grava a data pela metade | corrigido | - |
| F-012 | baixa | Painel do dia | não funciona como deveria | Painel do dia sem pedido importado: o passo '5. Pesou' diz 'sem produtos de peso hoje' antes de se saber o que veio no pedido | corrigido | C1-R01 |
| F-021 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Busca rápida não acha a tela 'Segurança e login': 'seguranca' dá 'Nada encontrado' | corrigido | C1-R01 |
| F-022 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | layout / visual | Caminho no alto mostra pedaço do contador do menu: 'Turno / Empilhador 0/' e 'Turno / Pesagem 0/' | corrigido | C1-R01 |
| F-098 | baixa | Memória de cálculo | não funciona como deveria | Memória de cálculo em Word: lote com dois fornecedores sai com ponto e vírgula misturados (0.800 + 1,100) | corrigido | C1-R03 |
| F-107 | baixa | Pesagem | não funciona como deveria | Pesagem: F5 perde a loja escolhida no filtro e volta a mostrar todas | corrigido | C1-R03 |
| F-133 | baixa | Pallets 3D | layout / visual | Pallets 3D: a legenda de baixo é escrita por cima do desenho e tampa o pallet incompleto | corrigido | C1-R04 |
| F-134 | baixa | Pallets 3D | não funciona como deveria | Pallets 3D: legenda escreve 'os outros 1 são iguais' quando há 2 pallets cheios | corrigido | C1-R04 |
| F-137 | baixa | Folhas e PDFs | não funciona como deveria | Folhas e PDFs: sem pedido importado, 'Empilhador — pallets a descer' baixa um PDF zerado em vez de avisar | corrigido | C1-R04 |
| F-139 | baixa | Folhas e PDFs | acréscimo para ficar mais eficiente | Folhas e PDFs: Ctrl+P imprime a tela do app (menu, botões e a prévia encolhida), não a folha | corrigido | C1-R04 |
| F-145 | baixa | Folhas e PDFs | não funciona como deveria | Folha de tara: quantidade pedida quebrada sai arredondada (12,5 kg vira 13) | corrigido | C1-R04 |
| F-158 | baixa | Painel da expedição | não funciona como deveria | Painel da expedição: mês que começa no fim de semana mostra a semana como '01/08 – 31/07' na tabela Por semana | corrigido | C1-R05 |
| F-166 | baixa | Expedição | não funciona como deveria | Expedição: F5 perde o que ainda não teve Enter e o Lançar por colaborador volta para TOBIAS / Separador / Junto | corrigido | C1-R05 |
| F-173 | baixa | Expedição | não funciona como deveria | Abrir mês: a 'Planilha do mês' de um mês sem lançamento sai só com a aba CONFIG, mas a tela promete uma aba por dia | corrigido | C1-R05 |
| F-190 | baixa | Divergências | não funciona como deveria | Divergências, aba Painel: a dica das barras nunca mostra quantas foram aceitas (procura o status antigo) | corrigido | C1-R06 |
| F-227 | baixa | Rendimento carne | layout / visual | Rendimento carne: no monitor 1536x864 a coluna Quem separou fica cortada e o botão × fica fora da tela | corrigido | C1-R07 |
| F-251 | baixa | Relatórios | layout / visual | Relatórios: quando o período anterior não tem peso, o texto para a gerência sai com parênteses vazios: 'Peso: 1,22 t ()' | corrigido | C1-R08 |
| F-259 | baixa | Banco de tara e paletização | não funciona como deveria | Backup: arquivo cortado mostra o erro técnico em inglês (Expected ':' after property name in JSON...) | corrigido | C1-R09 |
| F-282 | baixa | Modo TV | utilidade duvidosa | Modo TV: pouco uso provável e custo de manutenção; proposta é tirar (dono decide) | corrigido | C1-R11 |
| F-287 | baixa | Médias de caixa | navegação por teclado | Médias: na janela Corrigir, o cursor abre no botão Guardar, Enter no campo não faz nada, e com campo vazio ou zero a janela fecha e perde o que foi digitado | corrigido | C1-R11 |
| F-288 | baixa | Médias de caixa | navegação por teclado | Médias: depois de apagar uma média o cursor vai para a tela inteira, sem marca, e a pessoa perde o lugar | corrigido | C1-R11 |
| F-289 | baixa | Relatórios | não funciona como deveria | Relatórios: o aviso "os números mudaram" continua mesmo depois de reescrever o texto com os números novos; só some apagando o texto | corrigido | C1-R11 |
| F-290 | baixa | Rendimento carne | layout / visual | Rendimento carne: as colunas cabem, mas os campos ficaram estreitos e cortam nomes (Alcatra com maminha, Retalho (carne de segunda), WASHINGTON em Quem separou), mesmo em 1536 px | corrigido | C1-R11 |
| F-291 | baixa | Modo TV | layout / visual | Modo TV em 1366x768: o mapa de calor das 32 lojas encolhe para letra de cerca de 10 px, difícil de ler numa TV | corrigido | C1-R11 |
| F-299 | baixa | Segurança e login | não funciona como deveria | Tela travada pelo Alt+L diz 'Ficou 15 minutos sem uso', mesmo tendo sido travada na hora | corrigido | C1-R11 |
| F-300 | baixa | Folhas e PDFs | layout / visual | Resumo para nota: páginas de continuação de uma loja grande não dizem de qual loja são | corrigido | C1-R11 |
| F-489 | baixa | Pesagem | não funciona como deveria | Pesagem: com Enter rápido ou segurado, o aviso de erro vai juntando "Agora: Loja destino 2. Agora: Loja destino 3…" e não sai da tela | corrigido | C2-R01 |

## A validar pelo Juiz (5)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-400 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Robô: reprovar sozinho, em todo teste, quando o cursor se perde, quando o app esconde um erro ou quando as telas mostram pesos diferentes | a-validar | C2-R01 |
| F-401 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Robô: 'rodízio do campo', a mesma sequência de teclas em qualquer campo de número, mostrando o que mais mudou nos dados além do campo | a-validar | C2-R01 |
| F-402 | média | App inteiro (menu, barra de cima, busca, login, tema) | acréscimo para ficar mais eficiente | Dia fechado: guardar os números do fechamento e avisar em vermelho se algum deles mudar sozinho depois | a-validar | C2-R01 |
| F-403 | média | Segurança e login | acréscimo para ficar mais eficiente | Tela de início e tela de entrar: dizer o que está guardado neste aparelho (turno, hora da última gravação, cópia) e, se o turno sumiu, oferecer a cópia ali | a-validar | C2-R01 |
| F-404 | média | Segurança e login | acréscimo para ficar mais eficiente | Tela de entrar: voltar ao campo em que a pessoa estava, avisar Caps Lock, ter 'Mostrar senha' e dizer quantos segundos faltam na espera | a-validar | C2-R01 |

## Abertos (19)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-537 | crítica | Expedição | não funciona como deveria | App publicado: o que foi lançado sem internet some quando a internet volta e a pessoa digita a senha de novo, sem aviso | aberto | C2-R02 |
| F-573 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | App publicado: o que a pessoa digita enquanto o turno novo de outro PC está chegando some, sem aviso | aberto | C2-R02 |
| F-044 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar junto com os consertos do F-003 e do F-004: o cursor nunca pode pousar sozinho no Turno da Triagem (um número digitado ali troca o dia do turno, como no F-032); a busca de produto tem que pousar dentro do cartão do produto | aberto | C1-R01 |
| F-050 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Teste fixo para todas as telas: nada que o app esconde (atributo hidden) pode aparecer; o mesmo erro já apareceu no menu (v0.22.0) e em dois botões (F-016) | aberto | C1-R01 |
| F-051 | média | Triagem | ideia de teste | Testar 'Dividir por loja' só com teclado e conferir que a soma das caixas das lojas fecha com as Caixas que desceram (Fixar cx, Mandar só o pedido, − / + repetido): nenhum teste cobre a divisão que decide quanto cada loja recebe | aberto | C1-R01 |
| F-053 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar: no Ctrl+K, digitar só o número da loja (ex.: 3) num turno do tamanho real pode não mostrar a loja — os produtos vêm antes e a lista corta em 40 | aberto | C1-R01 |
| F-082 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Conferir no Chrome de verdade (aba comum e app instalado): o Tab no último campo da página volta para o item anterior? No robô, desde a v0.29.8, a Triagem com a aba vazia fica num ciclo (#busca ↔ 'Copiar códigos') e o Tab nunca sai da página | aberto | C1-R02 |
| F-095 | média | Empilhador | ideia de teste | T-051 e T-074 passaram mas não provam o ↓ e o Enter no 'Quem desceu' do Chrome de verdade: com a lista de nomes aberta, o ↓ escolhe a sugestão e o Enter numa sugestão marcada não chega ao app | aberto | C1-R02 |
| F-147 | média | Folhas e PDFs | ideia de teste | Testar o fechamento das contas: cada folha, PDF e Pallets 3D tem de somar o pedido ou dizer quanto ficou de fora | aberto | C1-R04 |
| F-274 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | T-367 passou mas não prova que o turno grava os números certos: confere presença e somas, não os valores digitados | aberto | C1-R10 |
| F-552 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: quem ainda está no app antigo volta de propósito um peso ao valor certo e o app novo devolve o errado (o diário do F-549 toma a volta por gravação atrasada) | aberto | C2-R02 |
| F-577 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Peso apagado volta sem aviso num PC que acabou de entrar pela nuvem, quando um PC parado no app antigo manda tudo | aberto | C2-R02 |
| F-582 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Apagado no app antigo volta sem aviso quando os PCs novos ligados acabaram de recarregar (F5) ou de entrar pela nuvem | aberto | C2-R02 |
| F-127 | baixa | Memória de cálculo | ideia de teste | Memória em Word: conferir no Word de verdade loja com mais de 10 lotes (quebra de página e legenda) | aberto | C1-R03 |
| F-174 | baixa | Expedição | ideia de teste | Testar: trazer de volta pelo app a planilha que o próprio app gerou | aberto | C1-R05 |
| F-588 | baixa | Controle de pedidos | não funciona como deveria | Simulação da data corrigida: linhas do Controle de pedidos faltam no dia certo em poucas noites | aberto | C2-R02 |
| F-590 | baixa | Contagem de paletes | não funciona como deveria | Contagem: dois caminhões no mesmo lugar da viagem, um deles de um PC no app antigo: fica um só na tela e o outro vai para Conferir | aberto | C2-R02 |
| F-601 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Máquina lenta e digitação sem pausa: a nuvem pode não entrar nem mandar enquanto a pessoa digita, porque o limite de 90 s recomeça | aberto | C2-R02 |
| F-621 | baixa | Expedição | acréscimo para ficar mais eficiente | Número acima do pedido, ainda não confirmado, some sem aviso quando a tela trava ou recarrega | aberto | - |

## Verificados (corrigidos e re-testados) (427)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-001 | crítica | Pesagem | navegação por teclado | Pesagem: ↓ ou Enter depois de digitar o Peso bruto pula para Qtd cxs da mesma linha e o que se digita em seguida é somado às caixas (200 virou 20012 caixas gravadas) | verificado | - |
| F-032 | crítica | Triagem | não funciona como deveria | Digitar a data do Turno cria dias falsos na Expedição: cada tecla grava um turno no meio do caminho (0002-12-19, 0020-12-19, 0202-12-19, 2026-01-18...) | verificado | C1-R01 |
| F-045 | crítica | Triagem | não funciona como deveria | Triagem: escolher no Turno um dia que já foi fechado (ex.: ontem, por engano no calendário) junta o turno aberto com esse dia e apaga a memória de cálculo dele sem perguntar; o conserto do F-032 não cobre a data inteira, então pedir confirmação | verificado | C1-R01 |
| F-061 | crítica | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: Cód. interno igual ao de um produto da pré-transferência de hoje junta os dois e muda o Un/cx do outro para 1, sem aviso — o HAMB BOVINO da Loja 12 vai de 5 para 67 caixas, e corrigir o código não desfaz (fica 60) | verificado | C1-R02 |
| F-071 | crítica | Separação das lojas | não funciona como deveria | Separação, NF com problema (SEFAZ): produto que está na pré e também entrou como item fora da pré na mesma loja divide uma Qtde separada só — as duas linhas mostram o mesmo número e a Folha de separação com NF imprime a quantidade duas vezes | verificado | C1-R02 |
| F-083 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Enter na última linha de uma tabela não anda e deixa o cursor no fim do número: o número seguinte gruda no anterior — no atacado 4 caixas viraram 410 e na Pesagem 298 kg viraram 298.312,5 kg, sem aviso | verificado | C1-R02 |
| F-100 | crítica | Pesagem | não funciona como deveria | Pesagem: Tab depois de corrigir Peso da cx, Peças/cx ou Peso emb volta para o Peso bruto marcado, e o próximo número digitado troca o peso já pesado | verificado | C1-R03 |
| F-108 | crítica | Triagem | não funciona como deveria | Depois do Novo dia na mesma data, um pedido que chega apaga a memória de cálculo guardada do dia fechado, sem senha e sem aviso | verificado | C1-R03 |
| F-114 | crítica | Pesagem | não funciona como deveria | Pesagem, + fornecedor: Enter nas Caixas fecha a janela e descarta o que foi digitado (conserto do F-105 na v0.29.11) | verificado | C1-R03 |
| F-116 | crítica | Memória de cálculo | não funciona como deveria | Memória de cálculo: na 2ª leva da mesma data (depois do Novo dia) o primeiro valor do lote fica congelado; a correção do peso e das caixas nunca é guardada | verificado | C1-R03 |
| F-159 | crítica | Expedição | navegação por teclado | Expedição: Backspace ou Delete depois de digitar a quantidade (ou num botão) apaga a célula inteira da loja sem aviso | verificado | C1-R05 |
| F-175 | crítica | Modo TV | não funciona como deveria | Modo TV: Ctrl+Z com a TV aberta desfaz o trabalho do turno (o peso digitado sumiu) sem que se veja nada | verificado | C1-R05 |
| F-196 | crítica | Divergências | não funciona como deveria | Divergências: ao editar, depois do Usar o número digitado no Recebido gruda no antigo (290 + 285 vira 285290) e salva sem aviso | verificado | C1-R06 |
| F-197 | crítica | Expedição | não funciona como deveria | Expedição: Tab depois do KG da última loja volta o cursor para a loja anterior, e o que se digita a seguir apaga o KG dela | verificado | C1-R06 |
| F-202 | crítica | Contagem de paletes | navegação por teclado | Contagem: no quadro Frigorífico/transferência/peso o foco pula para os caminhões e o número de pallets é digitado nas 'Lojas' da viagem | verificado | C1-R07 |
| F-203 | crítica | Contagem de paletes | navegação por teclado | Contagem: depois de usar 'Quem contou (todas)' o foco pula para a tabela, o resto do que se digita vai para Paletes e apaga a quantidade da loja | verificado | C1-R07 |
| F-228 | crítica | Contagem de paletes | não funciona como deveria | Contagem: Tab depois de digitar deixa o cursor no mesmo campo, e o que se digita em seguida substitui o número de paletes ou o nome do caminhão | verificado | C1-R07 |
| F-271 | crítica | Contagem de paletes | não funciona como deveria | Contagem: PageDown logo depois de digitar os paletes não sai do campo, e o próximo número digitado troca o da loja sem aviso | verificado | C1-R10 |
| F-277 | crítica | Folhas e PDFs | não funciona como deveria | Folha impressa do Empilhador sai com 0 caixas e 0 pallets em todos os produtos de Peso antes de se informar o que desceu | verificado | C1-R11 |
| F-301 | crítica | Pedidos de atacado | não funciona como deveria | Atacado: meia caixa (2,5) virava caixa inteira na Triagem e no Empilhador, e a loja recebia caixa a mais | verificado | C2-R01 |
| F-313 | crítica | Separação das lojas | não funciona como deveria | Item fora da pré: unidades que não fecham caixa gravavam as caixas de um número digitado pela metade (244 un viravam 3 caixas) | verificado | C2-R01 |
| F-323 | crítica | Expedição | não funciona como deveria | Corrigir a data do Turno deixava o peso nos dois dias e dobrava no Painel | verificado | C2-R01 |
| F-331 | crítica | Relatórios | não funciona como deveria | Relatórios: % de atendimento saía maior ou menor que o real | verificado | C2-R01 |
| F-332 | crítica | Rendimento carne | não funciona como deveria | Rendimento carne: Voltar ao padrão e lançar de novo contava a peça duas vezes | verificado | C2-R01 |
| F-338 | crítica | Contagem de paletes | não funciona como deveria | Contagem: depois de um Novo dia antes das 6h, a noite seguinte gravava por cima do dia fechado | verificado | C2-R01 |
| F-344 | crítica | Segurança e login | não funciona como deveria | Com o login ligado, apertar F5 ou fechar o app na tela de entrar apaga o turno e todos os cadastros | verificado | C2-R01 |
| F-346 | crítica | Contagem de paletes | não funciona como deveria | Contagem deixada aberta desde o Novo dia das 5h40: o primeiro número digitado na noite seguinte entra no dia já fechado e apaga o de ontem | verificado | C2-R01 |
| F-350 | crítica | Separação das lojas | não funciona como deveria | Item fora da pré sem Un. por caixa: digitar as Unidades apaga as Caixas que já tinham sido digitadas (3 cx somem) e o Empilhador fica sem quantidade | verificado | C2-R01 |
| F-351 | crítica | Separação das lojas | não funciona como deveria | Item fora da pré: corrigir Un. por caixa em Editar troca as unidades pedidas (244 viram 372) sem aviso | verificado | C2-R01 |
| F-379 | crítica | Expedição | não funciona como deveria | Corrigir a data do Turno quando o dia antigo já foi fechado deixa o peso nos dois dias e muda o dia fechado | verificado | C2-R01 |
| F-381 | crítica | Controle de pedidos | não funciona como deveria | Corrigir a data do Turno depois de enviar ao Controle de pedidos deixa o mesmo pedido nos dois dias e dobra a semana | verificado | C2-R01 |
| F-382 | crítica | Expedição | não funciona como deveria | KG apagado e trazido de volta pelo 'Puxar do dia do app' fica parado: o próximo lote pesado não entra na Expedição | verificado | C2-R01 |
| F-386 | crítica | Rendimento carne | não funciona como deveria | Rendimento: a 2ª peça do mesmo tipo na noite substitui a 1ª na Expedição e nos cálculos salvos | verificado | C2-R01 |
| F-397 | crítica | Expedição | não funciona como deveria | Pôr a data do Turno num dia já fechado (com a senha) e corrigir de volta zera a Expedição do dia fechado: 11.949 kg viram 0 (F-379 consertado só para quem não usou a senha) | verificado | C2-R01 |
| F-398 | crítica | Controle de pedidos | não funciona como deveria | Turno fechado com a data errada, reaberto e corrigido: o mesmo pedido fica nos dois dias do Controle de pedidos e a semana dobra (F-381 consertado só para turno ainda não fechado) | verificado | C2-R01 |
| F-406 | crítica | Pesagem | não funciona como deveria | Atacado com o mesmo código de um produto de Peso, na mesma loja: a Pesagem soma caixas com quilos (140 kg + 3 cx viram 143) e o nº do pedido de atacado sai como pré-transferência na Folha da balança, na Memória e no Resumo para nota | verificado | C2-R01 |
| F-408 | crítica | Banco de tara e paletização | não funciona como deveria | Paletização, 'Juntar Memória + Banco + dia' com atacado no dia grava 1 unidade por caixa no produto: na noite seguinte a pré de 216 unidades sai como 216 caixas, sem pedir o Un/cx (F-092 e F-348 por outro caminho) | verificado | C2-R01 |
| F-411 | crítica | Rendimento carne | não funciona como deveria | Rendimento: Ctrl+Z depois de Lançar diz 'Desfeito', mas a peça fica na Expedição; lançar de novo põe 160 kg no lugar de 80, e nenhum botão tira a peça que sobrou | verificado | C2-R01 |
| F-417 | crítica | Pesagem | não funciona como deveria | Lote com peso líquido negativo entra na média da caixa no Novo dia: contra filé passa de 23,965 para 7,465 kg por caixa no cadastro, e a noite seguinte pede 3 vezes mais caixas (F-393 pela metade) | verificado | C2-R01 |
| F-454 | crítica | Triagem | não funciona como deveria | Data do Turno: se o dia errado já tem o mesmo número no mesmo lugar, o número do turno some ao corrigir a data de novo ou dar Ctrl+Z, sem aviso | verificado | C2-R01 |
| F-461 | crítica | Triagem | não funciona como deveria | Data do Turno: com linhas iguais no Frigorífico, ou depois do ✕, a linha de outro turno vai embora ou a do turno some, sem aviso | verificado | C2-R01 |
| F-487 | crítica | Segurança e login | não funciona como deveria | Nuvem: um PC com dados antigos apaga os dias novos do outro PC, sem perguntar e sem guardar cópia | verificado | - |
| F-499 | crítica | Expedição | não funciona como deveria | Expedição: duas pessoas pesam lotes diferentes da mesma loja ao mesmo tempo e o KG e os lotes da loja ficam só com o lote de uma delas; se o turno fecha assim, fica errado de vez | verificado | C2-R02 |
| F-500 | crítica | Contagem de paletes | não funciona como deveria | Contagem: duas pessoas acrescentam uma linha no Frigorífico (ou um caminhão cada) ao mesmo tempo e a linha de uma some de todos os PCs; o aviso só diz 'ficou …, o outro era …' | verificado | C2-R02 |
| F-501 | crítica | Empilhador | não funciona como deveria | Empilhador: duas pessoas lançam ressuprimento do mesmo produto ao mesmo tempo e o de uma some de todos os PCs sem aviso nenhum | verificado | C2-R02 |
| F-502 | crítica | Rendimento carne | não funciona como deveria | Rendimento: dois cálculos novos salvos ao mesmo tempo em aparelhos diferentes: um deles some dos Cálculos salvos sem aviso | verificado | C2-R02 |
| F-503 | crítica | Inventário | não funciona como deveria | Inventário: dois pallets do mesmo produto lançados ao mesmo tempo em aparelhos diferentes viram um só, e o total do estoque sai menor | verificado | C2-R02 |
| F-517 | crítica | Pesagem | não funciona como deveria | Pesagem: marcar caixa branca em todas as lojas tira da conta o lote que outra pessoa pesou na mesma hora em outro PC; o turno fecha sem esses quilos e ninguém é avisado | verificado | C2-R02 |
| F-534 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Novo dia num PC com o app velho e internet lenta: o turno em que a equipe está trabalhando sai de todas as telas e não vai para o Histórico em PC nenhum | verificado | C2-R02 |
| F-535 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | PC parado há dias, na primeira troca com a nuvem depois de atualizado, devolve valores velhos por cima do que foi corrigido, em todos os PCs e sem avisar quem corrigiu | verificado | C2-R02 |
| F-536 | crítica | Sistema de pontuação | não funciona como deveria | Pontos: PC parado há dias que abre o turno sem internet muda o início da pontuação por item, e os pontos de cinco dias já fechados são refeitos pela regra antiga | verificado | C2-R02 |
| F-547 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Um PC sem internet com o turno vazio, que volta depois das 6h da manhã, tira da tela de todos o turno que a equipe ainda está fechando (157 linhas e 2 lotes), sem ninguém ter digitado nada nele | verificado | C2-R02 |
| F-549 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: um PC ainda no app velho desfaz em todos os PCs a correção de peso feita no app novo (140,5 volta a 104,5), e o aviso fica escondido | verificado | C2-R02 |
| F-551 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: o PC que atualiza no meio do turno apaga de TODOS os PCs o que a equipe lançou no app novo enquanto ele estava no velho (5 lançamentos somem, sem cópia e sem aviso) | verificado | C2-R02 |
| F-554 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: se a sala corrige e fecha, e outro PC atualiza DEPOIS da correção, um PC ainda no app velho desfaz a correção em todos (140,5 volta a 104,5), sem aviso e com o Conferir escondido (F-549 consertado só pela metade) | verificado | C2-R02 |
| F-557 | crítica | nuvem | não funciona como deveria | Backup de ontem restaurado no app velho sem internet: ao atualizar, o PC troca o turno aberto de toda a equipe pelo de ontem | verificado | C2-R02 |
| F-558 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: backup de hoje mais cedo restaurado no app velho sem internet, com 3 lançamentos novos por cima: ao atualizar, 5 pesos da equipe somem de todos os PCs, sem cópia e sem aviso | verificado | C2-R02 |
| F-561 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: backup de hoje cedo restaurado no app velho sem internet, num PC com o relógio mais de 10 minutos atrás do relógio de quem lançou: 2 pesos, a tara e a correção da equipe somem de todos, sem aviso | verificado | C2-R02 |
| F-564 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: um Ctrl+Z no app velho sem internet tira também o que a sala tinha acabado de lançar; ao atualizar, o app entende que foi apagado de propósito e 2 KG da sala somem de todos os PCs, sem aviso | verificado | C2-R02 |
| F-565 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: a correção feita sem internet no app velho some ao atualizar, sem aviso e fora de Conferir, se a nuvem ganhou um retrato novo enquanto o PC estava fora | verificado | C2-R02 |
| F-566 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dia da atualização: a data do turno corrigida no app velho sem internet faz os KG e os paletes ficarem contados nos dois dias depois de atualizar | verificado | C2-R02 |
| F-567 | crítica | Triagem | não funciona como deveria | Dia da atualização: pedido revisado importado no app velho sem internet é desfeito ao atualizar: as linhas canceladas voltam sem aviso e as quantidades voltam às antigas | verificado | C2-R02 |
| F-569 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Data do turno corrigida num PC enquanto outro, sem internet, lança no dia antigo: o lançamento fica no dia antigo com o turno no novo; com os dois no app novo, a Contagem do dia fica nos dois dias, sem aviso | verificado | C2-R02 |
| F-571 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Com um PC no app antigo gravando por cima, o pedido acertado num PC atualizado era desfeito por outro PC atualizado | verificado | C2-R02 |
| F-572 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Valor apagado ou tara corrigida no app novo voltava quando um PC no app antigo, que estava sem internet, mandava tudo de novo | verificado | C2-R02 |
| F-574 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Caminhão da viagem e linha do frigorífico somem ou voltam ao valor velho quando um PC no app antigo grava no meio | verificado | C2-R02 |
| F-584 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Janela esquecida aberta: o que se salvava depois sumia sem aviso quando outro PC lançava no meio | verificado | C2-R02 |
| F-585 | crítica | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Janela aberta salva a cópia antiga e apaga, sem aviso, o que outro PC mudou no mesmo lugar | verificado | C2-R02 |
| F-589 | crítica | Pesagem | não funciona como deveria | Peso do lote dobrava (500 kg viravam 1.000 kg) quando um PC mexia nele e outro importava mais uma transferência do mesmo produto | verificado | C2-R02 |
| F-592 | crítica | Pesagem | não funciona como deveria | Peso digitado logo depois de fechar uma janela demorada é cortado: 98,45 vira 98, sem aviso | verificado | C2-R02 |
| F-596 | crítica | Pesagem | não funciona como deveria | Número digitado bem na hora em que a nuvem junta perde os primeiros algarismos | verificado | C2-R02 |
| F-003 | alta | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Falta 'Pular para o conteúdo': na Pesagem o primeiro campo só chega no 35º Tab (antes passam 23 itens do menu e 6 botões da barra de cima) | verificado | - |
| F-015 | alta | Triagem | navegação por teclado | Triagem: o botão 'Importar PDFs (Bluesoft ou atacado)' não recebe foco — com o banco vazio não dá para começar o turno só com teclado | verificado | C1-R01 |
| F-016 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Botões que o app esconde continuam na tela: 'Usar pedido de exemplo' (tirado na v0.25.0) segue na Triagem logo depois do Responsável, e 'Atalho do app' não some no app instalado | verificado | C1-R01 |
| F-028 | alta | Triagem | não funciona como deveria | Novo dia: a janela abre com o foco em 'Novo dia mesmo assim'; Enter duas vezes (botão + janela) zera o turno | verificado | C1-R01 |
| F-029 | alta | Triagem | não funciona como deveria | Triagem: Enter em Unitário/Peso/Não separar, num filtro ou em 'Abrir / fechar todos' tira o cursor do lugar; o Tab seguinte volta ao 1º cartão (36 Tab para voltar à LASANHA) | verificado | C1-R01 |
| F-038 | alta | Triagem | não funciona como deveria | Novo dia, voltar o turno pelo Histórico de dias e fazer o Novo dia de novo conta a pesagem do mesmo dia duas vezes na média de caixa (kg médio do fornecedor muda sem aviso) | verificado | C1-R01 |
| F-041 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Triagem: 'Caixas que desceram' digitado como a tela escreve (1.130) vira 1 caixa — o ponto de milhar é lido como vírgula | verificado | C1-R01 |
| F-042 | alta | Triagem | ideia de teste | Testar junto com o conserto do F-029: na Triagem, um Enter a mais depois de classificar não pode desclassificar o produto (F-034) nem classificar o produto seguinte sem ninguém olhar — hoje isso não acontece só porque o cursor se perde | verificado | C1-R01 |
| F-055 | alta | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Outras janelas perigosas abrem com o cursor no botão que apaga: Enter duas vezes em 'Nunca separar' (Triagem) tira o produto de hoje e das próximas importações; 'Zerar cadastros' apaga banco de tara, paletização e médias | verificado | C1-R01 |
| F-058 | alta | Empilhador | navegação por teclado | Empilhador, ressuprimento (+): o Tab depois do nome de quem ressupriu cai no × (tirar a linha); nome, Tab, número e Enter apaga a linha sem aviso e os pallets ficam todos com quem começou | verificado | C1-R02 |
| F-062 | alta | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: o campo Caixas aceita '12 cx', '1o' (letra o) e '-3' sem aviso e grava 0 — a loja sai da Separação e da folha; '7,5' vira 7, também calado | verificado | C1-R02 |
| F-067 | alta | Pedidos de atacado | navegação por teclado | Pedidos de atacado: depois de importar o PDF pelo teclado o cursor sai de 'Importar PDF de atacado' e cai em 'Tirar este pedido do dia' do 1º pedido — dois Enter em seguida tiram o pedido que já estava no dia | verificado | C1-R02 |
| F-068 | alta | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: importar de novo o mesmo PDF desfaz as correções (caixas, lojas desmarcadas, Cód. interno) e a tela do atacado só avisa 'Há avisos.' — o 'foi substituído' fica escondido na Triagem | verificado | C1-R02 |
| F-070 | alta | Separação das lojas | navegação por teclado | Separação: na janela '+ Item de peso' a Loja já vem preenchida pelo filtro e o cursor fica no fim do número; quem digita a loja de novo (3) grava o item na Loja 33 — entra na Pesagem, na Folha da balança e na Expedição da loja errada | verificado | C1-R02 |
| F-073 | alta | Separação das lojas | navegação por teclado | Separação: depois do Enter em 'Não separou' o cursor vai junto com o item para o 'Voltar a separar', no fim da tabela e fora da área visível — a tela não rola, a pessoa perde o lugar e um Enter a mais desfaz sem ela ver | verificado | C1-R02 |
| F-074 | alta | Separação das lojas | não funciona como deveria | Separação: 'Tirar loja' não tira a loja adicionada quando ela tem Frigorífico, Transferência ou observação — o botão some, a loja continua na tela e na Folha de separação ('Frigorífico: 5 caixas') e nada avisa | verificado | C1-R02 |
| F-079 | alta | Separação das lojas | navegação por teclado | Separação: Enter duas vezes no 'Tirar' do item de peso tira o item e marca 'Frigorífico: palete fechado' na loja — depois de tirar, o cursor cai no botão 'Palete fechado' e a folha passa a pedir um palete que ninguém pediu, sem aviso | verificado | C1-R02 |
| F-084 | alta | Empilhador | acréscimo para ficar mais eficiente | Empilhador: uma letra em 'Quem desceu' escolhe calado o 1º nome da equipe que começa com ela — 'c' vira CAMILO (não CRISTOVAO), 'r' ROGERIO, 'e' EDVALDO, 'g' GILBERTO — e os pallets contam ponto para a pessoa errada | verificado | C1-R02 |
| F-086 | alta | Separação das lojas | navegação por teclado | Separação, Pendentes da semana: Enter duas vezes em 'Separado' dá baixa também no produto de baixo — o cursor cai no 'Separado' da linha seguinte e o 2º Enter marca, sem aviso | verificado | C1-R02 |
| F-087 | alta | Triagem | não funciona como deveria | Triagem, Dividir por loja: com 'Dividir todas as caixas' ligado e todas as lojas em 'Fixar cx', a sobra não vai para loja nenhuma, mas o cartão diz 'divididas entre as lojas' — Separação e Pesagem somam 77 e o Empilhador manda descer 79 | verificado | C1-R02 |
| F-088 | alta | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: tirar o pedido do dia depois de desmarcar uma loja apaga o registro dessa loja — os 4 cx da Loja 3 somem de 'Pedido que não foi separado', da Expedição e dos Pendentes da semana | verificado | C1-R02 |
| F-089 | alta | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: importar de novo um pedido que foi tirado do dia traz o pedido de volta, mas as linhas continuam como 'pedido tirado do dia' na Expedição — vão para Pendentes da semana e relatórios como não separadas, sendo separadas | verificado | C1-R02 |
| F-093 | alta | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Conserto do F-055 só pega janela com botão vermelho: 'Restaurar a cópia', 'Restaurar backup', 'Abrir o turno' e 'Trocar pelo pedido de exemplo' trocam o dia inteiro e continuam abrindo no botão que troca — Enter duas vezes restaura uma cópia antiga | verificado | C1-R02 |
| F-094 | alta | Separação das lojas | não funciona como deveria | Separação: '+ Item de peso' de um produto que a loja já tem no pedido se junta à linha do pedido e fica sem 'Tirar' — 12 kg lançados por engano na Loja 31 só saem com 'Não separou', que tira também os 60 kg do pedido | verificado | C1-R02 |
| F-102 | alta | Pesagem | navegação por teclado | Pesagem, + fornecedor: Tab depois de digitar o fornecedor tira o cursor da janela e as Caixas digitadas se perdem | verificado | C1-R03 |
| F-103 | alta | Pesagem | navegação por teclado | Pesagem com "Só o que falta pesar": Tab depois do peso joga o cursor no "+ fornecedor" do lote seguinte; o número seguinte some e o Enter abre uma janela | verificado | C1-R03 |
| F-117 | alta | Pesagem | não funciona como deveria | Pesagem, Tara palete: mudar a origem com a seta joga o cursor no '+ Az' e o Enter soma um pallet a mais (tara em dobro) | verificado | C1-R03 |
| F-163 | alta | Expedição | navegação por teclado | Expedição: com uma célula marcada, Enter nos botões não aciona o botão — 'Separado (+)' não liga e o lançamento soma no grupo errado | verificado | C1-R05 |
| F-176 | alta | Modo TV | não funciona como deveria | Modo TV: o Voltar do navegador troca a tela por baixo, a TV continua na frente e Delete apaga a célula escondida da Expedição | verificado | C1-R05 |
| F-177 | alta | Expedição | não funciona como deveria | Expedição: Esc no campo 'Fica registrado como' grava o texto pela metade em vez de desistir (três separadores viraram 'KEL') | verificado | C1-R05 |
| F-185 | alta | Divergências | navegação por teclado | Divergências: não dá para abrir uma divergência da lista pelo teclado (ver, aceitar, justificar e excluir só com mouse) | verificado | C1-R06 |
| F-204 | alta | Contagem de paletes | navegação por teclado | Contagem: escolher 'Quem contou (todas)' com as setas marca o 1º nome da lista (TOBIAS) em todas as lojas, não o escolhido | verificado | C1-R07 |
| F-208 | alta | Contagem de paletes | navegação por teclado | Contagem: ao digitar o mês (ou dia) com 2 algarismos no 'Dia do turno', a data muda no 1º e o foco sai do campo | verificado | C1-R07 |
| F-222 | alta | Rendimento carne | navegação por teclado | Rendimento carne: uma seta no campo Peça descarta o cálculo digitado (peso, loja, quem separou) sem perguntar | verificado | C1-R07 |
| F-223 | alta | Rendimento carne | navegação por teclado | Rendimento carne: Enter duas vezes no × apaga dois cortes (sem confirmação e o cursor cai no × do corte seguinte) | verificado | C1-R07 |
| F-240 | alta | Médias de caixa | navegação por teclado | Médias: já atualizadas hoje, a janela abre no botão que atualiza de novo — Enter Enter conta o mesmo dia duas vezes | verificado | C1-R08 |
| F-252 | alta | Banco de tara e paletização | navegação por teclado | Cadastros: depois do conserto do F-238, Enter repetido ou seguro no Apagar apaga uma tara atrás da outra, de produtos diferentes (30 Enter = 30 linhas) | verificado | C1-R08 |
| F-278 | alta | Pallets 3D | não funciona como deveria | Pallets 3D: a estimativa de paletes por loja e de caminhões ignora todo o Peso enquanto não se informa o que desceu | verificado | C1-R11 |
| F-302 | alta | Triagem | não funciona como deveria | Importar o atacado antes da pré-transferência trocava um produto de Peso para Unitário | verificado | C2-R01 |
| F-303 | alta | Triagem | não funciona como deveria | PDF revisado da mesma pré-transferência era ignorado com a mensagem verde de totais conferidos | verificado | C2-R01 |
| F-304 | alta | Triagem | não funciona como deveria | Só com atacado importado, o turno ficava com a data da noite anterior | verificado | C2-R01 |
| F-305 | alta | Pedidos de atacado | não funciona como deveria | Atacado: Adicionar loja numa loja desmarcada somava com as caixas antigas sem perguntar | verificado | C2-R01 |
| F-314 | alta | Separação das lojas | não funciona como deveria | Separação: a barra Copiar códigos da loja copiava calada os códigos de outra loja | verificado | C2-R01 |
| F-315 | alta | Separação das lojas | não funciona como deveria | Separação: Mesma equipe da loja anterior registrava conferência que não aconteceu | verificado | C2-R01 |
| F-316 | alta | Empilhador | não funciona como deveria | Empilhador: Conferido continuava marcado depois que as caixas a descer mudavam | verificado | C2-R01 |
| F-317 | alta | Empilhador | não funciona como deveria | Empilhador: Copiar códigos levava código inexistente e deixava fora os itens fora da pré | verificado | C2-R01 |
| F-318 | alta | Folhas e PDFs | não funciona como deveria | Resumo do dia: Volumes pedidos do fora da pré somava unidades com caixas | verificado | C2-R01 |
| F-324 | alta | Expedição | não funciona como deveria | Expedição: importar dois arquivos da mesma loja com Substituir guardava só o último | verificado | C2-R01 |
| F-325 | alta | Expedição | não funciona como deveria | Expedição: peso líquido negativo entrava no KG e diminuía o total | verificado | C2-R01 |
| F-326 | alta | Expedição | não funciona como deveria | Expedição: KG 24.925 virava 24925 sem perguntar | verificado | C2-R01 |
| F-330 | alta | Divergências | não funciona como deveria | Divergências: a planilha do próprio app perdia reclamações ao ser trazida de volta | verificado | C2-R01 |
| F-333 | alta | Sistema de pontuação | não funciona como deveria | Pontos: tirar uma pessoa da equipe mudava os pontos de dias já lançados | verificado | C2-R01 |
| F-334 | alta | Rendimento carne | não funciona como deveria | Rendimento carne: apagar um cálculo salvo deixava o peso na Expedição para sempre | verificado | C2-R01 |
| F-335 | alta | Rendimento carne | não funciona como deveria | Rendimento carne: Abrir um cálculo salvo apagava sem perguntar o que foi digitado | verificado | C2-R01 |
| F-339 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Duas abas: a aba esquecida travava sozinha e derrubava a aba em uso no meio da digitação | verificado | C2-R01 |
| F-341 | alta | Empilhador | não funciona como deveria | Empilhador: com a quantidade dividida entre as lojas, o Conferido era gravado mas a caixinha aparecia desmarcada (criado e corrigido na v0.29.41, antes de publicar) | verificado | C2-R01 |
| F-345 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | O aviso 'O turno anterior não está no app' (recuperar da cópia) nunca aparece ao abrir: a conferência roda antes de os dados carregarem | verificado | C2-R01 |
| F-348 | alta | Triagem | não funciona como deveria | Atacado antes da pré (F-302 incompleto): basta preencher a amarração do atacado na Triagem para o produto de Peso da pré entrar como Unitário e sumir da Pesagem, hoje e nos dias seguintes | verificado | C2-R01 |
| F-349 | alta | Triagem | não funciona como deveria | Atacado antes da pré: o que foi decidido para o atacado passa calado para o produto da pré de mesmo código (27 caixas viram 5; loja 7 fica sem os 140 kg) e se perde no atacado | verificado | C2-R01 |
| F-352 | alta | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: a linha da loja "fora hoje" aparece quebrada, com código na tela e o campo Caixas vazio, e o que se digita nela não grava (criado pelo conserto do F-307) | verificado | C2-R01 |
| F-353 | alta | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: Adicionar caixas para uma loja "fora hoje" é aceito calado e a loja continua sem separar | verificado | C2-R01 |
| F-354 | alta | Pedidos de atacado | não funciona como deveria | Atacado: digitar 12 em Unidades por caixa na Triagem (o número da embalagem) transforma 7 caixas em 0,58 em todas as telas, sem aviso | verificado | C2-R01 |
| F-355 | alta | Triagem | não funciona como deveria | PDF revisado em que um produto saiu da pré: o app responde "Nada novo · totais conferidos" em verde e o produto cancelado continua no dia | verificado | C2-R01 |
| F-356 | alta | Triagem | não funciona como deveria | Pré com o mesmo produto em duas linhas (120 + 30): a 2ª linha é descartada com "totais conferidos" e, ao importar de novo, o app oferece trocar 120 por 30 | verificado | C2-R01 |
| F-364 | alta | Separação das lojas | não funciona como deveria | Item fora da pré: apagar as Caixas deixa as Unidades calculadas no campo, e o Enter grava de novo as 50 caixas apagadas | verificado | C2-R01 |
| F-380 | alta | Expedição | não funciona como deveria | Pedido da noite seguinte entra no dia já fechado antes de a pessoa responder 'Turno novo': a loja nova fica lançada nos dois dias | verificado | C2-R01 |
| F-383 | alta | Expedição | não funciona como deveria | KG digitado na loja errada e apagado na hora: o peso daquela loja nunca mais entra na Expedição | verificado | C2-R01 |
| F-384 | alta | Divergências | não funciona como deveria | Trazer a planilha de Divergências perde uma de duas reclamações do mesmo produto, nota e loja (Peso e Avaria) | verificado | C2-R01 |
| F-385 | alta | Divergências | não funciona como deveria | Reclamação sem GTIN aberta e salva fica dobrada quando a mesma planilha é trazida de novo | verificado | C2-R01 |
| F-387 | alta | Expedição | não funciona como deveria | Corrigir a data do Turno deixa no dia errado o que foi digitado à mão na Expedição, sem avisar | verificado | C2-R01 |
| F-388 | alta | Expedição | navegação por teclado | Depois da pergunta do KG (24,925 ou 24.925) o cursor some: o próximo número digitado se perde e são 51 Tabs para voltar | verificado | C2-R01 |
| F-389 | alta | Expedição | não funciona como deveria | KG com conta e ponto de milhar: 1.130+200 grava 201,13 kg em vez de 1.330, sem perguntar | verificado | C2-R01 |
| F-390 | alta | Expedição | não funciona como deveria | Equipe vazia: 'Lançar por colaborador' grava número sem nome e diz que lançou | verificado | C2-R01 |
| F-391 | alta | Expedição | não funciona como deveria | Sem conferente automático, 'Puxar do dia do app' credita os pesos ao primeiro nome da equipe | verificado | C2-R01 |
| F-393 | alta | Relatórios | não funciona como deveria | Lote com peso líquido negativo: Expedição mostra 300,08 kg e Painel, Controle de pedidos e Relatórios mostram 294,4 | verificado | C2-R01 |
| F-394 | alta | Inventário | não funciona como deveria | Inventário: corrigir o código apaga o fornecedor digitado à mão e as caixas deixam de ser descontadas | verificado | C2-R01 |
| F-399 | alta | Triagem | não funciona como deveria | Atacado só com caixas inteiras: quando desce 1 caixa a menos, o app manda 1,5 e 2,5 caixas para lojas que pediram 2 e 3 (ninguém pediu caixa quebrada) | verificado | C2-R01 |
| F-405 | alta | Divergências | não funciona como deveria | Corrigir o Tipo de uma reclamação no app e trazer a planilha de novo cria a reclamação em dobro (criado pelo conserto do F-384) | verificado | C2-R01 |
| F-407 | alta | Triagem | não funciona como deveria | Novo dia: a checklist diz 'Pesagem completa' com um lote de peso líquido negativo, enquanto o menu, o Painel e o Resumo do dia dizem 42 de 43 (F-393 não chegou aqui) | verificado | C2-R01 |
| F-409 | alta | Rendimento carne | não funciona como deveria | Rendimento: na noite seguinte a tela continua com a data da noite anterior; 'Nova peça' mantém essa data e o corte é lançado no dia já fechado (18/12 vai de 124 para 254 kg e 21/12 fica com 0) | verificado | C2-R01 |
| F-410 | alta | Contagem de paletes | não funciona como deveria | Corrigir a data do Turno deixa a Contagem de paletes no dia antigo: a tela, a folha e os crachás do turno ficam com 0 paletes, sem avisar | verificado | C2-R01 |
| F-414 | alta | Relatórios | não funciona como deveria | Relatório para a gerência diz 'Unidades/caixas: 100% atendido' com 60 unidades de leite faltando em 4 lojas: a sobra da caixa fechada do pão cobre a falta do leite e o limite de 100% esconde a conta | verificado | C2-R01 |
| F-415 | alta | Expedição | não funciona como deveria | KG digitado por engano numa loja que JÁ tinha peso e apagado: a loja fica com 0 kg e os próximos lotes não entram na Expedição (F-383 consertado só para loja ainda sem peso) | verificado | C2-R01 |
| F-418 | alta | Folhas e PDFs | não funciona como deveria | Resumo para emissão de nota continua descontando o lote negativo: total da loja 2 sai 142,590 kg na folha e 143,79 na Expedição, sem aviso ao imprimir (F-393 pela metade) | verificado | C2-R01 |
| F-423 | alta | Controle de pedidos | não funciona como deveria | Controle de pedidos: as análises somam caixas do atacado com unidades da pré quando o mesmo código vem em turnos diferentes (5 cx + 216 un = 221 'cx') | verificado | C2-R01 |
| F-424 | alta | Rendimento carne | ideia de teste | Testar: corrigir a data do Turno depois de lançar cortes do Rendimento na Expedição (o corte vai junto ou fica no dia velho?) | verificado | C2-R01 |
| F-426 | alta | Rendimento carne | não funciona como deveria | Corrigir a data do Turno deixa os cortes do Rendimento no dia antigo, sem avisar: 124,3 kg ficam em 17/12 e 18/12 fica com 0 | verificado | C2-R01 |
| F-428 | alta | Separação das lojas | não funciona como deveria | Atacado antes da pré: 'quem separou' fica no produto errado quando a pré chega; o item do DIEGO vai para a pré e o atacado passa a contar também para o ANDRE (F-349 pela metade) | verificado | C2-R01 |
| F-429 | alta | Triagem | não funciona como deveria | F5 (ou Esc) na pergunta 'Que turno é este?' vale como 'É o mesmo turno': o pedido da próxima noite fica no dia já fechado e a pergunta não volta | verificado | C2-R01 |
| F-431 | alta | Triagem | não funciona como deveria | Ctrl+Z depois de escolher 'Turno novo' leva o pedido de volta para o dia já fechado, sem senha, sem pergunta e sem dizer que a data mudou | verificado | C2-R01 |
| F-433 | alta | Rendimento carne | não funciona como deveria | Rendimento: não dá para digitar a data pelo teclado; a cada número a tela se redesenha, o cursor sai do campo e 21/12/2026 vira 18/02/2026 | verificado | C2-R01 |
| F-435 | alta | Rendimento carne | não funciona como deveria | Rendimento: data digitada com ano de 2 números (18/12/26) é aceita como ano 0026 e os cortes vão para um dia que ninguém vê | verificado | C2-R01 |
| F-450 | alta | Pesagem | não funciona como deveria | Ctrl+Z: números digitados com menos de 1 segundo entre um e outro viram um passo só, e um Ctrl+Z apaga todos | verificado | C2-R01 |
| F-460 | alta | Segurança e login | não funciona como deveria | "Baixar tudo da nuvem" e entrar pela nuvem num PC novo: com o cursor ainda no campo da senha, a gravação de saída põe os dados velhos por cima dos que acabaram de chegar | verificado | C2-R01 |
| F-466 | alta | Triagem | não funciona como deveria | Data do Turno: ✕ na linha do Frigorífico que é dos dois turnos apaga também a do outro turno, sem aviso | verificado | C2-R01 |
| F-471 | alta | Triagem | não funciona como deveria | Data do Turno: linha do Frigorífico igual nos dois turnos, corrigida pelo turno em outro dia, troca a do outro turno quando a data volta | verificado | C2-R01 |
| F-488 | alta | Segurança e login | não funciona como deveria | Nuvem parada não avisa: o PC fica dias sem mandar nada e a tela não diz | verificado | - |
| F-493 | alta | Segurança e login | não funciona como deveria | Nuvem fica parada quando o relógio do PC é acertado para trás ou quando uma conexão nunca responde | verificado | C2-R02 |
| F-504 | alta | Pesagem | não funciona como deveria | Pesagem: quem digita um peso e vai logo para uma tela que só pode ver tem o KG da Expedição desfeito, e o Registro de acesso anota que a pessoa tentou mexer nela | verificado | C2-R02 |
| F-508 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Nuvem: com cinco aparelhos em uso as leituras passam do que cabe num turno de 8 horas do plano grátis (128 por minuto; cabem 104) | verificado | C2-R02 |
| F-510 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Google Drive: depois de um envio, o app envia tudo de novo a cada 30 segundos, sem ninguém mexer | verificado | C2-R02 |
| F-511 | alta | Expedição | não funciona como deveria | Expedição: quando chega uma mudança de outro PC, o cursor some do campo em que a pessoa estava | verificado | C2-R02 |
| F-512 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Dois PCs fazem Novo dia: o que já foi lançado no turno novo que sai, antes de o pedido entrar, some sem cópia se for ressuprimento, conferente ou ajudante | verificado | C2-R02 |
| F-518 | alta | Pesagem | não funciona como deveria | Pesagem: o 2º fornecedor lançado na Triagem muda o líquido de lote já pesado sem avisar: 12 caixas contadas viram 8, e 23 contadas viram 27 | verificado | C2-R02 |
| F-521 | alta | Sistema de pontuação | acréscimo para ficar mais eficiente | Pontos: loja sem separador anotado dá todos os pallets dela a quem pesou; no pedido de exemplo o conferente do peso fica com 13,9 em vez de 10,2 | verificado | C2-R02 |
| F-524 | alta | Sistema de pontuação | não funciona como deveria | Pontos: quem aparece em mais de um grupo da mesma loja tem os itens multiplicados na divisão dos pallets; com 2 dos 9 itens leva 13,8 dos 26 pallets e passa quem fez 6 | verificado | C2-R02 |
| F-529 | alta | Expedição | acréscimo para ficar mais eficiente | Pontos por item: o app não compara os itens lançados com os do pedido; FIFO 50 numa loja de 13 itens dá 5 pontos, e o mesmo produto repetido como fora da pré dá mais 0,1 por vez | verificado | C2-R02 |
| F-538 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | App novo: um Novo dia feito sem internet num PC parado troca o turno cheio da equipe por um turno vazio na tela de todo mundo | verificado | C2-R02 |
| F-539 | alta | Empilhador | não funciona como deveria | Empilhador com app velho e novo juntos: o "Conferido" do velho apaga a quantidade de quem desceu, e a quantidade do novo deixa o Painel do velho em branco | verificado | C2-R02 |
| F-540 | alta | Banco de tara e paletização | não funciona como deveria | Banco de tara: a tara corrigida durante a folga volta em dobro quando um PC parado há dias entra na nuvem | verificado | C2-R02 |
| F-546 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Novo dia feito sem internet com um só nome anotado ainda tira da tela de todos o turno cheio da equipe (157 linhas e um lote pesado) | verificado | C2-R02 |
| F-548 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Fechar no X com o número no campo ainda perde o número, sem aviso, se antes disso chegou alguma coisa da nuvem no mesmo lugar ou na mesma lista | verificado | C2-R02 |
| F-550 | alta | Expedição | não funciona como deveria | Expedição aberta com o turno de ontem continua no dia velho quando a nuvem traz o turno de hoje, e o KG digitado vai para o dia errado sem aviso | verificado | C2-R02 |
| F-553 | alta | Expedição | não funciona como deveria | Expedição: quem está lançando os KG de ontem é jogado para o dia de hoje quando outro PC faz Novo dia, com o cursor no mesmo campo; o KG seguinte de ontem é gravado em hoje | verificado | C2-R02 |
| F-555 | alta | Expedição | não funciona como deveria | Expedição: com o mês novo ainda não aberto e o pedido fora, o dia do turno não aparece; a tela abre no último dia do mês velho, já fechado, e o KG digitado vai para lá sem aviso | verificado | C2-R02 |
| F-556 | alta | Contagem de paletes | não funciona como deveria | Contagem: no Novo dia feito em outro PC, o palete de ontem é gravado em hoje (o cursor continuava na mesma loja) | verificado | C2-R02 |
| F-559 | alta | Empilhador | não funciona como deveria | Empilhador: no Novo dia feito em outro PC, o nome de quem desceu ontem entra no produto de hoje | verificado | C2-R02 |
| F-570 | alta | Expedição | não funciona como deveria | Dia da atualização: KG de um dia anterior corrigido sem internet no app velho volta ao valor antigo se outro PC gravou depois, e o aviso não diz qual lugar | verificado | C2-R02 |
| F-576 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Conferir diz "Ficou o valor deste PC; o outro está nas cópias" num PC em que ficou o valor do outro e não há cópia | verificado | C2-R02 |
| F-578 | alta | Contagem de paletes | não funciona como deveria | Contagem: caminhão tirado da viagem por quem está no app antigo volta em todos os PCs, sem aviso | verificado | C2-R02 |
| F-579 | alta | Pesagem | não funciona como deveria | Pesagem: peso apagado por quem está no app antigo volta em todos os PCs, sem aviso, mesmo com todos ligados | verificado | C2-R02 |
| F-586 | alta | Pesagem | não funciona como deveria | Pallet contado duas vezes: janela dos pallets aberta enquanto outro PC importa outra transferência do mesmo produto | verificado | C2-R02 |
| F-587 | alta | Pesagem | não funciona como deveria | Caixa branca em todas as lojas tira o peso do lote que outro PC pesou com a janela aberta | verificado | C2-R02 |
| F-591 | alta | App inteiro (menu, barra de cima, busca, login, tema) | acréscimo para ficar mais eficiente | Trava de versão: a nuvem recusa gravação de PC com o app desatualizado, e ele avisa para atualizar | verificado | C2-R02 |
| F-597 | alta | Pesagem | não funciona como deveria | Número parado pela metade por mais de 90 s: a nuvem grava a metade, tira o cursor e o resto some (98,45 vira 98) | verificado | C2-R02 |
| F-598 | alta | Pesagem | não funciona como deveria | Número parado pela metade e data do turno corrigida em outro PC: o campo volta sem a vírgula e 98,45 vira 9845 | verificado | C2-R02 |
| F-602 | alta | Expedição | não funciona como deveria | Lançar por colaborador: a mudança de outro PC troca a pessoa escolhida e deixa o texto pronto, e os itens vão para o nome errado | verificado | C2-R02 |
| F-603 | alta | Triagem | não funciona como deveria | Triagem: ajuste em lote com uma loja escolhida volta para 'todas' depois do primeiro ajuste, e o segundo vai para todas as lojas | verificado | C2-R02 |
| F-604 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Trava de versão: a internet cai com o Wi-Fi ligado, e o PC fica fora do ar até ela voltar | verificado | C2-R02 |
| F-605 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Trava de versão: a internet volta sem o navegador avisar, e o PC desatualizado manda para a nuvem antes de conferir a versão | verificado | C2-R02 |
| F-606 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Trava de versão: site com o index.html novo e outros arquivos ainda velhos deixa o PC com versões misturadas, dizendo que atualizou | verificado | C2-R02 |
| F-607 | alta | Triagem | não funciona como deveria | Trava de versão: o app sai do ar no meio da importação dos PDFs, e o pedido fica incompleto sem aviso | verificado | C2-R02 |
| F-002 | média | Pesagem | não funciona como deveria | Pesagem: número inválido em Qtd cxs é descartado em silêncio (sem aviso) e o app volta ao valor da Triagem | verificado | - |
| F-004 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Depois de abrir uma tela pela busca rápida (Ctrl+K → Enter) o foco volta para o começo da página; o Tab seguinte cai no menu e um Enter ali abre outra tela | verificado | - |
| F-006 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Painel do dia, Empilhador (Unitário) e Expedição: depois de editar um campo e apertar Tab, o cursor se perde e o próximo Tab começa do menu | verificado | - |
| F-011 | média | Painel do dia | navegação por teclado | Painel do dia: Enter no título 'Amarração por fornecedor' (fechar ou abrir) ou em 'Mostrar todas as 45 pendentes' tira o cursor do lugar — o próximo Tab começa no topo do Painel | verificado | C1-R01 |
| F-017 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Janelas do app (Ajuda '?', treinamento e as outras abertas por janela()): fechar com Esc deixa o cursor na página — para voltar ao botão '?' foram 29 Tab | verificado | C1-R01 |
| F-018 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Janela aberta não segura o Tab: com a Ajuda aberta, 5 Tab levam o cursor para o menu atrás da janela, e um Enter ali troca a tela de trás | verificado | C1-R01 |
| F-019 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Busca rápida: fechar com Esc sem escolher nada não devolve o cursor ao campo onde ele estava; o próximo Tab nem volta para a tela | verificado | C1-R01 |
| F-020 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Busca rápida: o Tab sai da caixa de busca e, depois disso, o Esc não fecha mais a busca, que fica aberta por cima da tela | verificado | C1-R01 |
| F-025 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Menu 'só ícones': andando com Tab o menu não abre (só abre com o mouse em cima) e o link com o cursor mostra só o ícone, sem o nome da tela | verificado | C1-R01 |
| F-034 | média | Triagem | não funciona como deveria | Enter no tipo que já está marcado (ex.: 'Unitário' aceso) desclassifica o produto sem aviso e ele volta para 'A classificar' | verificado | C1-R01 |
| F-046 | média | Painel do dia | não funciona como deveria | Painel do dia, Resumo por grupo: a coluna Kg do Peso soma pacotes como se fossem kg quando o produto vem em pacote | verificado | C1-R01 |
| F-056 | média | Empilhador | acréscimo para ficar mais eficiente | Empilhador: nome que não é da equipe em 'Quem desceu' (WELINGTON com um L, 'wel cle' sem vírgula, pessoa de fora) é gravado sem aviso e os pallets desse produto não contam ponto para ninguém | verificado | C1-R02 |
| F-057 | média | Empilhador | layout / visual | Empilhador: o campo 'Quem desceu' corta o nome — 'MARCELO LIM', 'ANSELMO, WEI', 'WASHINGTON,' — e não dá para conferir quem foi anotado sem entrar em cada campo | verificado | C1-R02 |
| F-060 | média | Empilhador | navegação por teclado | Empilhador: descendo a coluna 'Quem desceu' com Enter (ou ↓), o cursor para na última linha do Unitário e não passa para o Peso — 3 Tab para continuar, passando pelo + e pelo Conferido | verificado | C1-R02 |
| F-064 | média | Pedidos de atacado | navegação por teclado | Pedidos de atacado: Enter no campo Caixas do 'Adicionar loja' não faz nada — a loja não entra, não há aviso e o número fica parado no campo | verificado | C1-R02 |
| F-065 | média | Pedidos de atacado | acréscimo para ficar mais eficiente | Pedidos de atacado: 'Adicionar loja' aceita loja que não está na lista de lojas (122, dedo escorregou no 12) sem avisar nem perguntar — as caixas vão para uma loja que não existe | verificado | C1-R02 |
| F-066 | média | Pedidos de atacado | navegação por teclado | Pedidos de atacado: depois de confirmar 'Tirar' na janela do pedido, o cursor fica perdido na página — o Tab seguinte não chega a nada da tela | verificado | C1-R02 |
| F-072 | média | Separação das lojas | não funciona como deveria | Separação: letra nas quantidades ('12a' e '16o' na Qtde separada da NF, 'abc' no Frigorífico) é descartada sem aviso, o campo continua mostrando o texto e, se já havia número gravado, ele é apagado | verificado | C1-R02 |
| F-075 | média | Separação das lojas | navegação por teclado | Separação: 'escolher ▾' abre os 16 nomes da equipe mas o cursor fica no 'fechar ▴', que vem depois deles — marcar o KLEBER custou 13 Shift+Tab e voltar ao 'fechar ▴' mais 13 Tab | verificado | C1-R02 |
| F-076 | média | Separação das lojas | acréscimo para ficar mais eficiente | Separação: com 'Todas' as lojas na tela não há como pular de uma loja para a seguinte — o Tab passa por todos os botões de cada linha (31 a 69 Tab entre lojas) e anotar quem separou nas 12 lojas do pedido de exemplo levou 840 teclas | verificado | C1-R02 |
| F-077 | média | Separação das lojas | navegação por teclado | Separação, janela 'Quem fez este item': depois do Enter num nome o cursor some, e o Tab seguinte recomeça no 1º nome da lista | verificado | C1-R02 |
| F-078 | média | Separação das lojas | navegação por teclado | Separação: Enter no último campo das janelas '+ Item fora da pré' e '+ Item de peso' não grava nem avisa — é preciso Tab até 'Salvar' ou 'Adicionar' e Enter | verificado | C1-R02 |
| F-104 | média | Pesagem | navegação por teclado | Pesagem, janela da Tara palete: depois de somar um pallet de média (+ Az ou + Mr) o cursor sai da janela | verificado | C1-R03 |
| F-105 | média | Pesagem | navegação por teclado | Pesagem, + fornecedor: a janela abre no Salvar (7 Shift+Tab até o campo Fornecedor) e Enter nas Caixas não grava | verificado | C1-R03 |
| F-109 | média | Empilhador | navegação por teclado | Empilhador: depois de tirar a linha do ressuprimento o cursor fica no 'Quem desceu' com o nome marcado, e digitar outro nome troca quem começou | verificado | C1-R03 |
| F-110 | média | Pesagem | acréscimo para ficar mais eficiente | Pesagem: comparar o líquido do lote com a Qtde pedida e avisar quando ficar muito longe (pega peso 1.000 ou 100 vezes errado mesmo sem média de caixa) | verificado | C1-R03 |
| F-115 | média | Pesagem | não funciona como deveria | Pesagem com 'Só o que falta pesar': loja já toda pesada continua na tela como tabela vazia (regressão do conserto do F-103) | verificado | C1-R03 |
| F-119 | média | Pesagem | não funciona como deveria | Pesagem com 'Só o que falta pesar': loja já toda pesada continua na tela só com o título e a tabela vazia | verificado | C1-R03 |
| F-128 | média | Pesagem | navegação por teclado | Pesagem, janela da Tara palete: Enter duas vezes em Tirar remove os dois pallets (o cursor vai para o Tirar vizinho) | verificado | C1-R03 |
| F-132 | média | Pallets 3D | navegação por teclado | Pallets 3D: não há como girar nem aproximar o desenho pelo teclado, só arrastando e rolando o mouse | verificado | C1-R04 |
| F-148 | média | Folhas e PDFs | acréscimo para ficar mais eficiente | Folhas e Pallets 3D: um quadro único 'Ficou de fora' antes de imprimir, com o que não entrou e o caminho para resolver | verificado | C1-R04 |
| F-149 | média | Folhas e PDFs | organização da tela | Folhas e PDFs: o botão 'Baixar PDF do dia (tudo)' não leva a Folha de separação, e quem imprime por ele pode ficar sem ela | verificado | C1-R04 |
| F-150 | média | Pallets 3D | navegação por teclado | Pallets 3D: a marca de foco do desenho (conserto do F-132) fica coberta pela imagem e sobra um fio de 1 px; quem usa o teclado mal vê que o cursor está lá | verificado | C1-R04 |
| F-156 | média | Modo TV | navegação por teclado | Modo TV: o teclado continua mexendo no Painel escondido atrás (Tab e Enter baixam PDF sem ninguém ver; Ctrl+K troca de tela com a TV por cima) | verificado | C1-R05 |
| F-157 | média | Painel da expedição | navegação por teclado | Painel da expedição: os quadrados do mapa de calor, que abrem o dia na Expedição, só funcionam com o mouse | verificado | C1-R05 |
| F-164 | média | Expedição | navegação por teclado | Expedição: do painel de lançamento não dá para voltar à grade com Esc; nos conferentes as setas ficam presas na lista de nomes | verificado | C1-R05 |
| F-178 | média | Painel da expedição | navegação por teclado | Painel da expedição: quadrado do mapa de calor sem vizinho na linha nem na coluna não é alcançado pelas setas | verificado | C1-R05 |
| F-179 | média | Painel da expedição | layout / visual | Painel da expedição: no quadrado com borda vermelha de alerta não dá para ver que o cursor está nele | verificado | C1-R05 |
| F-182 | média | Expedição | navegação por teclado | Expedição: depois de usar um botão pelo teclado, as setas andam na grade mas Enter repete o botão e Delete não apaga | verificado | C1-R05 |
| F-186 | média | Divergências | navegação por teclado | Divergências: Tab no fim da tela fica preso entre o filtro de mês e a busca e não volta ao menu nem aos botões de cima | verificado | C1-R06 |
| F-187 | média | Divergências | navegação por teclado | Divergências: Enter em 'Usar' no Puxar do turno joga o cursor para fora da janela (volta ao começo dela) | verificado | C1-R06 |
| F-229 | média | Contagem de paletes | não funciona como deveria | Contagem: depois de escolher a data ou 'Quem contou (todas)' pelo teclado, o 1º clique de mouse num botão (ex.: Folha PDF) não faz nada | verificado | C1-R07 |
| F-230 | média | Contagem de paletes | navegação por teclado | Contagem: Esc em 'Quem contou (todas)' não desiste, e ao sair do campo o nome é marcado em todas as lojas sem nome | verificado | C1-R07 |
| F-238 | média | Banco de tara e paletização | navegação por teclado | Cadastros: depois de Apagar uma tara o cursor cai no campo Fornecedor da linha de baixo e o Ctrl+Z não desfaz | verificado | C1-R08 |
| F-239 | média | Banco de tara e paletização | navegação por teclado | Cadastros: a janela Adicionar tara abre com o cursor em Salvar, não no código — o que se digita se perde e são 6 Shift+Tab para começar | verificado | C1-R08 |
| F-255 | média | Histórico de dias | navegação por teclado | Histórico: trocar o mês pelas setas joga o cursor para a página — são cerca de 31 Tab para voltar à lista de meses | verificado | C1-R09 |
| F-256 | média | Histórico de dias | navegação por teclado | Histórico: Descartar turno — Enter no campo "digite DESCARTAR" não faz nada e nem avisa; é preciso Tab até o botão | verificado | C1-R09 |
| F-257 | média | Histórico de dias | navegação por teclado | Histórico: depois de Descartar (ou Abrir) um turno o cursor cai no começo da página | verificado | C1-R09 |
| F-260 | média | Segurança e login | navegação por teclado | Tela travada com o treinamento aberto: Enter não destrava (vai para o treinamento escondido) e a pessoa fica presa na senha | verificado | C1-R09 |
| F-263 | média | Segurança e login | navegação por teclado | Entrar, destravar, "Esqueci a senha" e "Já guardei" deixam o cursor no começo da página: quem estava pesando perde o lugar (37 Tab para voltar) | verificado | C1-R09 |
| F-266 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Tela trava com a busca Ctrl+K aberta: ao destravar a busca continua por cima, sem cursor, e o Esc não fecha | verificado | C1-R09 |
| F-267 | média | Pesagem | navegação por teclado | Pesagem: conta inválida no peso bruto (letra) descarta o número e o cursor segue para o lote de baixo | verificado | C1-R10 |
| F-269 | média | Contagem de paletes | navegação por teclado | Contagem: do alto da tela até o 1º caminhão da viagem são 108 Tab, passando por todas as lojas | verificado | C1-R10 |
| F-270 | média | Expedição | navegação por teclado | Expedição: digitar o nome na lista 'Coluna' para em 'Conf. unidades' e o lançamento em lote vai para a coluna errada | verificado | C1-R10 |
| F-272 | média | Pesagem | não funciona como deveria | Pesagem: letra no Peso da cx é descartada sem aviso, o cursor desce e a conta usa o peso antigo | verificado | C1-R10 |
| F-306 | média | Painel do dia | não funciona como deveria | Painel não alertava falta de caixas em produto Unitário | verificado | C2-R01 |
| F-307 | média | Pedidos de atacado | não funciona como deveria | Atacado: loja posta fora hoje na Triagem continuava em Vai separar | verificado | C2-R01 |
| F-308 | média | Triagem | não funciona como deveria | Triagem: Peso da camada gravava kg por caixa acima do limite de 100 | verificado | C2-R01 |
| F-309 | média | Pedidos de atacado | não funciona como deveria | Atacado: não dava para corrigir a loja para meia caixa | verificado | C2-R01 |
| F-310 | média | Triagem | não funciona como deveria | Importação com total divergente não dizia qual soma e qual total do PDF | verificado | C2-R01 |
| F-311 | média | Triagem | não funciona como deveria | Triagem: F5 com o número ainda no campo perdia o que foi digitado | verificado | C2-R01 |
| F-319 | média | Separação das lojas | não funciona como deveria | Separação: Copiar códigos da loja deixava fora o atacado | verificado | C2-R01 |
| F-320 | média | Separação das lojas | não funciona como deveria | Separação: item de peso sem código entrava na cópia com código inventado | verificado | C2-R01 |
| F-321 | média | Pallets 3D | não funciona como deveria | Estimativa de paletes ignorava os itens fora da pré sem avisar | verificado | C2-R01 |
| F-322 | média | Contagem de paletes | não funciona como deveria | Folha Paletes por câmara: loja contada com 0 saía com a estimativa | verificado | C2-R01 |
| F-327 | média | Expedição | não funciona como deveria | Expedição: KG apagado à mão voltava sozinho | verificado | C2-R01 |
| F-328 | média | Expedição | não funciona como deveria | Expedição: lançar todas em Conf. total num dia sem loja atendida marcava as 32 lojas | verificado | C2-R01 |
| F-329 | média | Memória de cálculo | não funciona como deveria | Memória de cálculo: embalagem com 4 casas saía arredondada e a conta não fechava à mão | verificado | C2-R01 |
| F-336 | média | Inventário | não funciona como deveria | Inventário: corrigir o código mantinha o fornecedor antigo e não descontava as caixas | verificado | C2-R01 |
| F-337 | média | Divergências | não funciona como deveria | Divergências: a ida e volta pela planilha apagava a data em que foi resolvida | verificado | C2-R01 |
| F-340 | média | Histórico de dias | não funciona como deveria | Histórico: reabrir um dia fechado e fechar de novo deixava o dia duas vezes | verificado | C2-R01 |
| F-342 | média | Painel do dia | acréscimo para ficar mais eficiente | Painel vazio não tinha botão para importar os PDFs | verificado | C2-R01 |
| F-347 | média | Segurança e login | navegação por teclado | Primeira tela, Restaurar backup: abre a aba certa, mas o cursor fica no começo da página e faltam 40 Tab até o botão Restaurar backup | verificado | C2-R01 |
| F-357 | média | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: produto marcado Não separar na Triagem continua em "Vai separar: 7 cx" | verificado | C2-R01 |
| F-358 | média | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: Adicionar loja aceita 7,3 caixas, que o campo Caixas da mesma tela recusa | verificado | C2-R01 |
| F-359 | média | Triagem | não funciona como deveria | Atacado com meia caixa: Caixas que desceram recusa 6,5 e grava 7, com "Caixa não desce quebrada" (F-312 pegou também o atacado) | verificado | C2-R01 |
| F-360 | média | Triagem | não funciona como deveria | Atacado com meia caixa e caixas a menos: a divisão dá à loja 12 mais do que ela pediu (1 em vez de 0,5) enquanto as outras ficam faltando | verificado | C2-R01 |
| F-361 | média | Pedidos de atacado | não funciona como deveria | Meia caixa aparece com ponto (2.5) em vez de vírgula na Folha de separação impressa, na Triagem, no Empilhador, nos Pallets 3D, no Painel e no próprio campo do atacado | verificado | C2-R01 |
| F-362 | média | Triagem | não funciona como deveria | Dividir por loja do atacado: a coluna Pelo pedido arredonda (3 cx) e a coluna Caixas não (2.5), com ajuste 0; a conta não fecha | verificado | C2-R01 |
| F-363 | média | Separação das lojas | não funciona como deveria | Copiar códigos: atacado sem PLU no PDF copia a referência do fornecedor (55021) como se fosse código do sistema (F-320) | verificado | C2-R01 |
| F-366 | média | Triagem | não funciona como deveria | PDF revisado, Manter as antigas: a mensagem fica verde, "Nada novo · 1 repetidos ignorados · totais conferidos", sem dizer que 2 linhas do PDF são diferentes do dia | verificado | C2-R01 |
| F-367 | média | Triagem | não funciona como deveria | PDF revisado, Usar as quantidades novas: um Ctrl+Z na Triagem volta as quantidades do PDF velho (contra a decisão do F-023) | verificado | C2-R01 |
| F-368 | média | Painel do dia | não funciona como deveria | Painel não alerta falta de caixas em Unitário de peso fixo (F-306 só cobre o Unitário comum) | verificado | C2-R01 |
| F-369 | média | Empilhador | não funciona como deveria | Empilhador: a amarração muda, a montagem passa de 2 pallets + 95 cx para 8 pallets + 47 cx, e o Conferido continua marcado | verificado | C2-R01 |
| F-370 | média | Empilhador | não funciona como deveria | Empilhador: item fora da pré sem Conferido não entra na contagem; menu, tela e Painel dizem 13/13 e "Empilhador conferiu — feito" | verificado | C2-R01 |
| F-371 | média | Empilhador | navegação por teclado | Empilhador: Ctrl+Z logo depois de marcar o Conferido, com o cursor na caixinha, não faz nada e não avisa | verificado | C2-R01 |
| F-373 | média | Triagem | navegação por teclado | Importar PDFs pelo botão do Painel: depois de importar, o cursor fica perdido no começo da página e o 1º Tab cai na data do Turno | verificado | C2-R01 |
| F-374 | média | Segurança e login | não funciona como deveria | Backup com senha de outro PC: quem digita a senha e depois cancela a restauração fica com o login do outro PC ligado neste | verificado | C2-R01 |
| F-395 | média | Inventário | não funciona como deveria | Inventário: trocar para um código que o app não conhece mantém o nome do produto antigo | verificado | C2-R01 |
| F-412 | média | Rendimento carne | não funciona como deveria | Rendimento: segunda peça da MESMA loja (só o peso muda) ainda troca a primeira na Expedição sem perguntar: 80 kg somem (F-386 pela metade) | verificado | C2-R01 |
| F-413 | média | Divergências | não funciona como deveria | Divergências arredonda a meia caixa do atacado: 2,5 enviadas aparecem como 3 e a falta de meia caixa como -1, na lista e em 'Puxar do turno'; o PDF e o Controle dizem 2,5 e -0,5 (F-361 não chegou aqui) | verificado | C2-R01 |
| F-416 | média | Banco de tara e paletização | não funciona como deveria | O código inventado '529433-AT' aparece para a pessoa: na busca (Ctrl+K) como um segundo produto igual e em Cadastros, Memória de produtos (criado pelo conserto do F-348) | verificado | C2-R01 |
| F-419 | média | Inventário | não funciona como deveria | Inventário: pallet com peso líquido negativo diminui o total e o kg por caixa, com 'Falta pesar 0, tudo pesado'; o PDF e a planilha saem com o total errado e sem aviso (F-393 não chegou aqui) | verificado | C2-R01 |
| F-420 | média | Memória de cálculo | não funciona como deveria | Resumo para nota: o TOTAL DA LOJA desconta o lote de peso líquido negativo (loja 1 sai com 327,580 kg; os três lotes certos somam 350,000) | verificado | C2-R01 |
| F-421 | média | Relatórios | não funciona como deveria | Relatórios: a planilha não diz que há linhas sem pesar (nem a tabela de atendimento do PDF), e o texto diz '7.460 kg enviados de 7.460 kg pedidos' com 3 lotes sem peso | verificado | C2-R01 |
| F-422 | média | Divergências | não funciona como deveria | Importar e-mail da loja (.eml): NF escrita com ponto (104.455) entra como 104, e o aviso confirma 'NF 104' | verificado | C2-R01 |
| F-425 | média | Relatórios | ideia de teste | Decidir e testar: produto de peso fixo entra em 'kg enviados' do Relatório, mas não no KG da Expedição (140 kg enviados e Peso 0 no mesmo relatório) | verificado | C2-R01 |
| F-427 | média | Contagem de paletes | não funciona como deveria | Contagem em andamento às 6h da manhã é partida em dois dias: lojas 1, 2 e 3 ficam em 18/12 e as lojas 6 e 7, digitadas um minuto depois, vão para 19/12 (efeito do conserto do F-346) | verificado | C2-R01 |
| F-430 | média | Rendimento carne | não funciona como deveria | Rendimento: depois de Nova peça, lojas e nomes preenchidos por corte somem sem perguntar ao abrir outro cálculo ou apertar Nova peça de novo (o F-335, verificado, voltou por este caminho) | verificado | C2-R01 |
| F-437 | média | Divergências | não funciona como deveria | Divergências: planilha com 'Avaria' some quando o app já tem 'Não recebido' do mesmo produto, NF, loja e data, os dois sem quantidade (efeito do conserto do F-405) | verificado | C2-R01 |
| F-438 | média | Contagem de paletes | não funciona como deveria | Contagem: sair da tela ou dar F5 depois das 6h no meio da contagem ainda vira o dia, sem aviso; as lojas seguintes vão para 19/12 | verificado | C2-R01 |
| F-439 | média | Separação das lojas | não funciona como deveria | NF com problema: quantidade digitada para o atacado passa para o produto da pré de mesmo código quando a pré chega depois | verificado | C2-R01 |
| F-442 | média | Divergências | navegação por teclado | Divergências, Puxar do turno: não dá para digitar o dia da separação; no primeiro número o quadro se refaz, o cursor sai do campo e a data vira outra | verificado | C2-R01 |
| F-443 | média | Divergências | navegação por teclado | Divergências, Puxar do turno: na lista Turno, a primeira seta refaz o quadro e o cursor vai para o começo da página; não dá para andar dois turnos | verificado | C2-R01 |
| F-445 | média | Triagem | não funciona como deveria | Data do Turno: depois de desfazer (Ctrl+Z) ou voltar a data, corrigir de novo deixa no dia antigo o que tinha ficado no conflito, sem avisar | verificado | C2-R01 |
| F-446 | média | Banco de tara e paletização | não funciona como deveria | Alarme falso: tirar pedidos do dia de propósito e apertar F5 abre "O turno anterior não está no app", e o Enter traz os pedidos cancelados de volta | verificado | C2-R01 |
| F-447 | média | Banco de tara e paletização | não funciona como deveria | Banco do navegador voltou atrás: com a pergunta "O turno anterior não está no app" na tela, um F5 faz a pergunta sumir de vez e o turno fica com 10 linhas em vez de 157 | verificado | C2-R01 |
| F-448 | média | Triagem | não funciona como deveria | Data do Turno: Ctrl+Z depois de voltar ao dia antigo leva junto o que a pessoa tinha mandado deixar lá, e o aviso não diz | verificado | C2-R01 |
| F-452 | média | Triagem | não funciona como deveria | Data do Turno: Ctrl+Z da troca de data não devolve o número que o turno digitou por cima do de outro turno; ele fica no dia errado, sem aviso | verificado | C2-R01 |
| F-455 | média | Triagem | não funciona como deveria | Data do Turno: a linha do Frigorífico e o caminhão de outro turno vão junto para o dia novo e ficam contados nos dois dias | verificado | C2-R01 |
| F-459 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Ctrl+Z seguido: o app devolve o cursor ao campo e o segundo Ctrl+Z não volta mais nada, apesar do aviso "Ctrl+Z de novo volta mais um passo" | verificado | C2-R01 |
| F-462 | média | Triagem | não funciona como deveria | Data do Turno: o Conferido por do turno some quando o outro dia já tem outro nome, e o Ctrl+Z não devolve | verificado | C2-R01 |
| F-463 | média | Triagem | não funciona como deveria | Data do Turno: número que o turno corrigiu para o mesmo do outro turno não vai junto, sem aviso | verificado | C2-R01 |
| F-467 | média | Triagem | não funciona como deveria | Data do Turno: o Ctrl+Z não devolve a linha do Frigorífico quando a mesma pessoa tem outra linha no dia | verificado | C2-R01 |
| F-472 | média | Triagem | não funciona como deveria | Data do Turno: Ctrl+Z não separa de novo dois lançamentos iguais do próprio turno que viraram um só | verificado | C2-R01 |
| F-473 | média | Triagem | não funciona como deveria | Data do Turno: o que a pessoa apagou de propósito volta quando a data muda, sem nenhum aviso | verificado | C2-R01 |
| F-474 | média | Contagem de paletes | não funciona como deveria | Contagem: depois de desfazer a data, o Ctrl+Z não devolve a única linha do Frigorífico nem o "Conferido por" apagados | verificado | C2-R01 |
| F-475 | média | Contagem de paletes | não funciona como deveria | Contagem: "Tirar viagem" com a data errada leva embora o caminhão de outro turno que estava na viagem de baixo | verificado | C2-R01 |
| F-477 | média | Triagem | não funciona como deveria | Data do Turno: dois lançamentos iguais do turno viram um; se ele é corrigido antes do Ctrl+Z da data, o outro some sem aviso | verificado | C2-R01 |
| F-482 | média | Pesagem | não funciona como deveria | Pesagem: o aviso "longe do pedido, confira a vírgula" sai em peso certo, porque compara antes da tara do palete ser marcada | verificado | C2-R01 |
| F-486 | média | Pesagem | não funciona como deveria | Pesagem: na última linha da loja, o aviso 'Loja destino X' apaga na hora o aviso de erro do peso que acabou de ser digitado | verificado | - |
| F-490 | média | Pesagem | acréscimo para ficar mais eficiente | Pesagem: tara do palete em branco passa como "ok", e nem o "Conferir antes de gerar" avisa que o palete entrou no líquido | verificado | C2-R01 |
| F-498 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Com um PC desatualizado numa tela de só consultar, os PCs gravavam na nuvem sem parar | verificado | C2-R02 |
| F-505 | média | Controle de pedidos | não funciona como deveria | Controle de pedidos: lote pesado sem internet antes de o turno fechar em outro aparelho continua 'Falta pesar', embora Expedição e Memória já tenham o peso | verificado | C2-R02 |
| F-506 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Conferir (dois PCs mudaram o mesmo lugar): mostra '…' no lugar do que saiu, texto cru da nota com várias linhas e peso com ponto no lugar da vírgula | verificado | C2-R02 |
| F-507 | média | Painel do dia | não funciona como deveria | PC desatualizado parado no Painel (só ver) faz a nuvem gravar sem parar e não mostra o que os outros lançam | verificado | C2-R02 |
| F-509 | média | Sistema de pontuação | não funciona como deveria | Pontos: loja sem nenhum lote pesado dá ao conferente do peso todos os lotes do pedido; ao pesar o 1º lote, os pontos dele caem | verificado | C2-R02 |
| F-514 | média | Folhas e PDFs | layout / visual | Folha de separação escreve 'un' no produto de peso fixo, e a Triagem escreve 'kg' para o mesmo número | verificado | C2-R02 |
| F-519 | média | Pesagem | não funciona como deveria | Pesagem: peso sem a vírgula avisa na hora na caixa branca (1.042 kg), mas não no lote normal (2005 no lugar de 200,5): só a cor da linha muda e o Enter já foi para o lote seguinte | verificado | C2-R02 |
| F-520 | média | Pesagem | navegação por teclado | Pesagem: depois do 'Não separou' com o motivo, o cursor cai no botão '+ fornecedor' do lote seguinte, e não no peso dele | verificado | C2-R02 |
| F-522 | média | Sistema de pontuação | acréscimo para ficar mais eficiente | Pontos: conferente do peso tirado de Pesos na Separação porque não separou perde também os lotes que conferiu: 43 lotes pesados dão 0 ponto | verificado | C2-R02 |
| F-523 | média | Pesagem | acréscimo para ficar mais eficiente | Pesagem: marcar um pallet azul pelo teclado custa 22 teclas por lote, fora o peso; a caixa branca custa 1 | verificado | C2-R02 |
| F-525 | média | Empilhador | não funciona como deveria | Empilhador: pedido que aumenta depois de descer já soma os pontos do que falta, antes de alguém apertar 'Já desceu' | verificado | C2-R02 |
| F-526 | média | Separação das lojas | não funciona como deveria | Separação: 'O colaborador não pegou' não tira o ponto quando a loja foi lançada à mão na Expedição, e 'Faltou no estoque' conta o item duas vezes | verificado | C2-R02 |
| F-527 | média | Separação das lojas | não funciona como deveria | Dois PCs dão motivos diferentes para o mesmo item: o aviso mostra o nome e um código de hora, e o motivo que ficou some em 'E mais 1' | verificado | C2-R02 |
| F-528 | média | Empilhador | acréscimo para ficar mais eficiente | Ressuprimento sem teto: 60 pallets num produto que tem 2,57 dão 6 pontos a quem ressupriu e zeram quem desceu, só com um texto miúdo na linha | verificado | C2-R02 |
| F-531 | média | Sistema de pontuação | acréscimo para ficar mais eficiente | Pontos: item que sai por motivo justo guarda o 0,1, mas a parte dos pallets da loja vai para o colega; e o empilhador perde os pallets que já desceu | verificado | C2-R02 |
| F-532 | média | Separação das lojas | acréscimo para ficar mais eficiente | Separação: dois PCs marcam pessoas diferentes na mesma loja ao mesmo tempo e só um nome fica; o outro separador fica sem ponto até alguém abrir o Conferir | verificado | C2-R02 |
| F-541 | média | Painel do dia | acréscimo para ficar mais eficiente | Avisar que o turno aberto é de dias atrás quando o PC volta de uma folga sem internet | verificado | C2-R02 |
| F-542 | média | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Testar: PC que voltou do app velho para o novo ficou preso na tela "O app foi aberto em outra janela" com uma janela só | verificado | C2-R02 |
| F-543 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | PC no app novo que abre uma vez a cópia velha e volta para a nova fica preso em 'O app foi aberto em outra janela', com uma janela só | verificado | C2-R02 |
| F-544 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Número ainda no campo some quando a janela é fechada no X ou recarregada com o mouse (com login) | verificado | C2-R02 |
| F-545 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Turno fechado antes das 6h volta para a tela de todos quando outro PC, ainda com ele aberto, atualiza depois (defeito do primeiro conserto do F-534, nunca publicado) | verificado | C2-R02 |
| F-560 | média | Expedição | não funciona como deveria | Faixa 'O turno passou para': oferece voltar ao dia errado em duas trocas seguidas e quando a data do turno é corrigida na Triagem | verificado | C2-R02 |
| F-562 | média | Triagem | não funciona como deveria | Triagem: com o cursor parado em Responsável ou Turno, sem ninguém digitar, o PC deixa de mandar e de receber por até 90 segundos | verificado | C2-R02 |
| F-568 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Conferir depois de atualizar: linha confusa ou repetida para pedido, tara e data do turno, e alguns campos do turno ficam de fora | verificado | C2-R02 |
| F-575 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | PC que atualiza sem ter visto a última versão da nuvem: o que foi apagado nele volta sem aparecer em Conferir | verificado | C2-R02 |
| F-580 | média | Pesagem | não funciona como deveria | Conferir mostra o peso sem dizer a loja | verificado | C2-R02 |
| F-581 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Conferir diz "apagado num PC com o app antigo" quando ninguém apagou: aquele PC só estava sem internet | verificado | C2-R02 |
| F-583 | média | Triagem | não funciona como deveria | Pergunta 'Que turno é este?' aberta em vários PCs parava a troca com a nuvem por minutos | verificado | C2-R02 |
| F-593 | média | Pesagem | não funciona como deveria | Peso apagado volta sem aviso quando outro PC importa mais uma transferência do mesmo lote | verificado | C2-R02 |
| F-595 | média | Separação das lojas | não funciona como deveria | Pontos: um item anotado faz a loja contar como anotada, e os itens sem nome dão pallet a quem sobrou | verificado | C2-R02 |
| F-599 | média | Expedição | não funciona como deveria | Lista da equipe: nome digitado e parado mais de 90 s some ao sair do campo, e o Salvar diz que salvou | verificado | C2-R02 |
| F-600 | média | Expedição | não funciona como deveria | Pontos: loja com parte dos itens anotada dá ao conferente de unidades só os itens anotados | verificado | C2-R02 |
| F-608 | média | Expedição | não funciona como deveria | Trava de versão: o texto que só grava no botão some aos 60 segundos, sem os 5 minutos | verificado | C2-R02 |
| F-609 | média | Segurança e login | não funciona como deveria | Trava de versão: recarrega no meio do código de recuperação, sem faixa nem espera | verificado | C2-R02 |
| F-610 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Trava de versão: janela fechada pelo limite de 5 minutos não deixa aviso do que se perdeu | verificado | C2-R02 |
| F-612 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Depois de atualizar, o cursor não volta ao campo em que a pessoa estava | verificado | C2-R02 |
| F-613 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Cópia do app que entrou com um arquivo velho fica assim até a próxima versão | verificado | C2-R02 |
| F-614 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Da versão publicada hoje para esta, com internet lenta, dois F5 seguidos ainda deixam versões misturadas | verificado | C2-R02 |
| F-616 | média | Cadastros | não funciona como deveria | Fechar com Esc a senha da cópia, em Recuperar o turno, para as cópias automáticas até recarregar | verificado | C2-R02 |
| F-619 | média | Colaboradores | não funciona como deveria | Colaboradores para quem só vê: não dava para trocar o período nem abrir uma pessoa | verificado | - |
| F-005 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Esc não desfaz o que foi digitado no campo (Pesagem) | verificado | - |
| F-052 | baixa | Triagem | layout / visual | Triagem: o botão 'Nunca separar' de cada cartão cai numa linha sozinho, embaixo da caixinha de marcar e com o visual padrão do navegador; cada cartão fica uns 40 px mais alto | verificado | C1-R01 |
| F-069 | baixa | Pedidos de atacado | layout / visual | Pedidos de atacado: o campo Cód. interno é estreito e corta o código de 13 dígitos ('78900000000…') — para conferir o código é preciso entrar no campo e andar com as setas | verificado | C1-R02 |
| F-080 | baixa | Separação das lojas | acréscimo para ficar mais eficiente | Separação: F5 volta o filtro 'Loja' para 'Todas' — quem estava numa loja recomeça do topo da lista e precisa escolher a loja de novo | verificado | C1-R02 |
| F-081 | baixa | Painel do dia | navegação por teclado | Painel do dia: depois do Enter em 'Mostrar todas as 45 pendentes' o cursor fica no botão (agora 'Mostrar só 8'), mas o botão desce para o fim da lista e a tela não rola: quem usa o teclado não vê onde está o cursor | verificado | C1-R02 |
| F-090 | baixa | Separação das lojas | não funciona como deveria | Separação: o TOBIAS (conferente automático) não sai de 'Separaram o peso' quando está sozinho — Enter no nome não faz nada e a Expedição continua com 'TOBIAS 4' em Pesos | verificado | C1-R02 |
| F-091 | baixa | Empilhador | não funciona como deveria | Empilhador: o 'Subtotal Unitário' da coluna Pedido soma unidades com caixas do atacado (40.638 un + 65 cx = '40.703'), na tela e na folha do Empilhador | verificado | C1-R02 |
| F-126 | baixa | Pesagem | navegação por teclado | Pesagem, janela da Tara palete: depois de 'Tirar' um pallet o cursor sai para a página | verificado | C1-R03 |
| F-129 | baixa | Separação das lojas | navegação por teclado | Separação: Enter no título Pendentes da semana abre a lista, mas o cursor pula para depois dela (NF com problema) | verificado | C1-R03 |
| F-151 | baixa | Pallets 3D | layout / visual | Pallets 3D: a dica nova de teclado é escrita por cima do quadro da amarração (conserto do F-132) | verificado | C1-R04 |
| F-152 | baixa | Pallets 3D | não funciona como deveria | Pallets 3D, Dia inteiro com muitos produtos: a tecla − (e a roda para afastar) aproxima de repente em vez de afastar | verificado | C1-R04 |
| F-180 | baixa | Modo TV | não funciona como deveria | Modo TV: aviso em janela que surge com a TV aberta fica escondido, e ao sair o cursor vai para o botão de trás, não para a janela | verificado | C1-R05 |
| F-181 | baixa | Expedição | não funciona como deveria | Expedição: apagar Pesos com Delete tira também o Conf. peso e o aviso só fala de Pesos | verificado | C1-R05 |
| F-198 | baixa | Divergências | ideia de teste | T-217 passou mas não prova o Enter duplo em Salvar e lançar outro | verificado | C1-R06 |
| F-199 | baixa | Divergências | navegação por teclado | Divergências: com a mesma pessoa em Separador e Pesos, Enter no botão de Pesos leva o cursor para o botão de Separador | verificado | C1-R06 |
| F-200 | baixa | Divergências | navegação por teclado | Divergências: digitar na busca e apertar Tab logo em seguida traz o cursor de volta para a busca | verificado | C1-R06 |
| F-231 | baixa | Rendimento carne | navegação por teclado | Rendimento carne: sem digitar nada, uma seta na lista Peça já abre 'O cálculo não foi salvo e será descartado' | verificado | C1-R07 |
| F-264 | baixa | Segurança e login | navegação por teclado | Segurança, janela "Trocar a senha": Enter no campo "Repita" não faz nada, e a janela abre com o cursor no botão e não no campo da nova senha | verificado | C1-R09 |
| F-273 | baixa | Pesagem | layout / visual | Pesagem: depois do Esc o campo volta ao peso gravado mas continua com a borda vermelha de inválido | verificado | C1-R10 |
| F-312 | baixa | Triagem | não funciona como deveria | Triagem: Caixas que desceram aceitava 400,5 e calculava 400 | verificado | C2-R01 |
| F-343 | baixa | Segurança e login | não funciona como deveria | Segurança: Enter em Repita a senha não ativava o login e o texto pedia 6 letras, mas o mínimo é 8 | verificado | C2-R01 |
| F-365 | baixa | Separação das lojas | não funciona como deveria | Item fora da pré: a mensagem da conta fica do número pela metade ("1 unidades dão 0,13 caixas: ficam 1 caixas") com 16 un e 2 cx certas nos campos | verificado | C2-R01 |
| F-372 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | organização da tela | Caixas a descer com dois números: quando descem mais caixas que o pedido, Painel, Triagem, Resumo do dia e Pallets 3D dizem 3.811 e o Empilhador (tela e folha) diz 3.740 | verificado | C2-R01 |
| F-375 | baixa | Histórico de dias | navegação por teclado | Histórico, Abrir um dia fechado: apertar Enter duas vezes na senha certa fecha a pergunta 'Abrir o turno?' e nada abre | verificado | C2-R01 |
| F-376 | baixa | Banco de tara e paletização | navegação por teclado | Restaurar backup protegido: Enter no campo Senha não faz nada, só o botão Abrir | verificado | C2-R01 |
| F-377 | baixa | Segurança e login | não funciona como deveria | Ativar o login: continuar apertando Enter em Repita a senha abre uma janela de impressão do código por toque | verificado | C2-R01 |
| F-378 | baixa | Segurança e login | layout / visual | Primeira tela: no tema escuro a lua do logotipo some no fundo, e o aviso do Alt+L aparece atrás da tela | verificado | C2-R01 |
| F-392 | baixa | Separação das lojas | não funciona como deveria | Equipe vazia: 'escolher' na Separação abre uma lista vazia sem dizer onde cadastrar os nomes | verificado | C2-R01 |
| F-396 | baixa | Expedição | não funciona como deveria | Importar o mesmo arquivo de memória duas vezes não soma de novo, mas diz '1 loja(s) lançada(s)' | verificado | C2-R01 |
| F-432 | baixa | Contagem de paletes | não funciona como deveria | Contagem aberta desde a noite anterior: digitar no caminhão da 3ª viagem depois da virada do turno dá erro e o texto se perde | verificado | C2-R01 |
| F-434 | baixa | Expedição | não funciona como deveria | Expedição, coluna KG: Esc desfaz o número digitado, mas o cursor sai da célula e o que se digita em seguida não entra em lugar nenhum | verificado | C2-R01 |
| F-440 | baixa | Memória de cálculo | não funciona como deveria | Memória de cálculo diz que as linhas que faltam pesar 'ficam fora da memória', mas o lote com peso negativo está nela | verificado | C2-R01 |
| F-441 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | O código inventado '-AT' ainda aparece no Empilhador, no Controle de pedidos, no Painel e nas folhas do Empilhador | verificado | C2-R01 |
| F-444 | baixa | Divergências | não funciona como deveria | Divergências, Puxar do turno: digitar o dia deixa na lista Turno datas que ninguém escolheu (18/01 e 01/12 ao digitar 17/12) | verificado | C2-R01 |
| F-449 | baixa | Triagem | não funciona como deveria | Data do Turno: quem passa por um dia ocupado e segue para um terceiro dia não é lembrado do que ficou no primeiro | verificado | C2-R01 |
| F-451 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Recarregar em menos de 0,3 segundo depois de marcar um botão ou dar Ctrl+Z perde essa última ação | verificado | C2-R01 |
| F-453 | baixa | Banco de tara e paletização | acréscimo para ficar mais eficiente | Turno perdido: fechar a pergunta com Esc e apertar F5 sem mudar nada faz ela voltar, a cada F5 | verificado | C2-R01 |
| F-456 | baixa | Triagem | não funciona como deveria | Data do Turno: o Ctrl+Z não avisa quando um número do turno fica no dia de onde ele saiu | verificado | C2-R01 |
| F-457 | baixa | Triagem | não funciona como deveria | Data do Turno: a janela diz que fica o valor do dia de volta, mas entra o do turno | verificado | C2-R01 |
| F-458 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Sorteio do Tribunal: regras frouxas que deixam passar defeito plantado | verificado | C2-R01 |
| F-464 | baixa | Triagem | não funciona como deveria | Data do Turno: a linha do Frigorífico chega no dia novo com uma linha vazia em cima | verificado | C2-R01 |
| F-465 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Sorteio datas: o modelo não cobre linhas iguais do Frigorífico, ✕, Conferido por nem outro turno apagando | verificado | C2-R01 |
| F-468 | baixa | Triagem | não funciona como deveria | Data do Turno: aviso "Ficou só em…" aparece depois que a pessoa já desfez a troca com Ctrl+Z | verificado | C2-R01 |
| F-469 | baixa | Contagem de paletes | não funciona como deveria | Contagem: linha do Frigorífico gravada antes desta versão não aceita Ctrl+Z depois de trocar a data e voltar | verificado | C2-R01 |
| F-470 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | ideia de teste | Sorteio: alarme falso com PageUp na Contagem, e o modelo do Frigorífico copia a regra que faz o Ctrl+Z errar | verificado | C2-R01 |
| F-476 | baixa | Triagem | não funciona como deveria | Data do Turno: linha do Frigorífico que troca de nome em outro dia volta ao lado da linha da mesma pessoa, sem aviso | verificado | C2-R01 |
| F-478 | baixa | Triagem | não funciona como deveria | Aviso da troca de data some em 9 segundos, mesmo com cinco frases e instruções | verificado | C2-R01 |
| F-479 | baixa | Contagem de paletes | não funciona como deveria | Contagem: digitar 0 no lugar de apagar, com a data errada: os paletes do outro turno voltam e o aviso não diz | verificado | C2-R01 |
| F-480 | baixa | Inventário | não funciona como deveria | Inventário: Enter (ou Repetir) copia o pallet; se o produto copiado é desconhecido e o novo código também, o nome do produto anterior fica no código novo | verificado | C2-R01 |
| F-481 | baixa | Expedição | não funciona como deveria | Expedição: importar dois arquivos já somados da mesma loja repete a loja no aviso ("já somado antes nas lojas 20, 20") | verificado | C2-R01 |
| F-483 | baixa | Pallets 3D | não funciona como deveria | Ficou de fora, nos Pallets 3D: produto unitário sem Un/cx aparece como "sem as caixas" | verificado | C2-R01 |
| F-484 | baixa | Folhas e PDFs | não funciona como deveria | Ficou de fora: quem não tem acesso à Triagem vê o botão "Resolver na Triagem", e o Enter joga a pessoa no Painel | verificado | C2-R01 |
| F-485 | baixa | Pesagem | não funciona como deveria | Pesagem: pedido em pacote sem o "Kg por pacote" avisa "longe dos 80 kg pedidos, confira a vírgula", quando o que falta é o cadastro | verificado | C2-R01 |
| F-533 | baixa | Separação das lojas | navegação por teclado | Separação: digitar 'Loja 3' no filtro Loja para na loja 1; só as setas escolhem a loja certa | verificado | C2-R02 |
| F-563 | baixa | Expedição | não funciona como deveria | Faixa 'O turno passou para': aparece para outra pessoa que entrou no mesmo PC, e presa no alto cobre o campo ao subir com a seta | verificado | C2-R02 |
| F-594 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Enquanto a janela está aberta com mudança esperando, o que este PC já tinha lançado também não sobe | verificado | C2-R02 |
| F-611 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Trava de versão: gravação lenta vira "não está conseguindo guardar", e o PC não tenta atualizar de novo sozinho | verificado | C2-R02 |
| F-615 | baixa | Banco de tara e paletização | não funciona como deveria | Restaurar uma cópia da lista pode ser cortado pela saída do ar, sem aviso | verificado | C2-R02 |
| F-617 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | A faixa de versão nova pode mostrar o número da versão que o PC já tem | verificado | C2-R02 |
| F-618 | baixa | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | A espera de 30 minutos das marcas não acaba se o relógio do PC voltar | verificado | C2-R02 |
| F-620 | baixa | Separação das lojas | não funciona como deveria | Esc na pergunta do item fora da pré repetido fecha tudo e perde o que foi digitado | verificado | - |
| F-622 | baixa | Separação das lojas | não funciona como deveria | Item fora da pré: Esc com o cursor em Caixas ou Unidades dá erro de JavaScript | verificado | - |

## Decididos (o usuário escolheu manter) (6)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-014 | alta | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | F5 (ou fechar o app) logo depois de sair do campo apaga o último número sem aviso: na Pesagem, 298 kg confirmado com Tab sumiu no F5 seguinte | decidido | C1-R01 |
| F-436 | alta | Triagem | não funciona como deveria | Divisão com amarração preenchida: loja recebe mais do que pediu enquanto a que pediu mais fica com menos da metade (20, 12 e 3 cx com 34 que desceram viram 8, 18 e 8) | decidido | C2-R01 |
| F-530 | alta | Sistema de pontuação | acréscimo para ficar mais eficiente | Pontos: o conferente automático do peso ganha também como separador de todo peso que ninguém marcou; é o 1º da noite com 10,2 pontos sem nenhum lote pesado e sem ninguém digitar o nome dele | decidido | C2-R02 |
| F-013 | média | App inteiro (menu, barra de cima, busca, login, tema) | não funciona como deveria | Painel do dia, Amarração por fornecedor: o número digitado e ainda não confirmado (cursor no campo) se perde com F5; o que já saiu do campo fica | decidido | C1-R01 |
| F-059 | média | Empilhador | não funciona como deveria | Empilhador, ressuprimento: pallets digitados com letra ('5p') apagam os 5 pallets já gravados sem aviso — a linha fica sem número e os pallets voltam para quem começou | decidido | C1-R02 |
| F-063 | média | Pedidos de atacado | não funciona como deveria | Pedidos de atacado: 'Adicionar loja' aceita meia caixa (2,5) sem aviso — a tela fica com '2.5' (com ponto) e 'Vai separar: 25,5 cx', e a Separação manda 3 caixas | decidido | C1-R02 |

## Rejeitados pelo Juiz (11)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-118 | crítica | Pesagem | não funciona como deveria | Pesagem, + fornecedor: Enter no campo recém-digitado (Caixas) joga o número fora e fecha a janela | rejeitado | C1-R03 |
| F-492 | crítica | Segurança e login | não funciona como deveria | Nuvem desliga sozinha quando a tela trava e a pessoa volta em menos de 15 segundos, e fica desligada o resto do turno sem avisar | rejeitado | C2-R02 |
| F-027 | alta | Triagem | não funciona como deveria | Triagem: um Ctrl+Z a mais apaga o pedido importado inteiro (157 linhas) e não há como refazer; o aviso só diz 'Desfeito' | rejeitado | C1-R01 |
| F-054 | alta | Painel do dia | não funciona como deveria | T-010 não prova o positivo 'o F5 mantém o que já saiu do campo' do Juiz do Painel: com Tab e F5 em seguida, os dois números da amarração somem | rejeitado | C1-R01 |
| F-085 | média | Separação das lojas | ideia de teste | Testar 'Pendentes da semana' só com teclado: Enter duas vezes em 'Separado' pode dar baixa também no produto da linha de baixo — nenhum teste da rodada passou por esses botões | rejeitado | C1-R02 |
| F-112 | média | Memória de cálculo | ideia de teste | Testar: peso corrigido depois de gerar a memória — Resumo para nota, Controle de pedidos e Divergências ficam com o número novo ou o velho? | rejeitado | C1-R03 |
| F-113 | média | Memória de cálculo | ideia de teste | Testar: memória de uma loja com muitos lotes continua legível no PDF de 1 página e nenhum lote se perde | rejeitado | C1-R03 |
| F-296 | média | Empilhador | não funciona como deveria | Empilhador: número negativo ou acima de 200 em 'Pallets puxados' (ajudante) é apagado sem aviso, e a pessoa fica sem os pontos | rejeitado | C1-R11 |
| F-212 | baixa | Contagem de paletes | navegação por teclado | Contagem: Esc não desfaz o número que está sendo trocado | rejeitado | C1-R07 |
| F-213 | baixa | Contagem de paletes | não funciona como deveria | Contagem: F5 com número digitado e ainda sem Enter perde esse número | rejeitado | C1-R07 |
| F-292 | baixa | Modo TV | layout / visual | Modo TV: nomes completos saem cortados com reticências nos rankings, e em "Quem mais fez" some o número de funções | rejeitado | C1-R11 |

## Segurança (25)

Só o mínimo aqui, porque o repositório é público. Detalhes, reprodução e correção ficam em `.tribunal/privado/` (fora do git) e no relatório entregue ao dono do app.

| ID | Gravidade | Área | Status | Rodada |
|---|---|---|---|---|
| S-002 | crítica | geral | corrigido | C1-R05 |
| S-005 | crítica | divergencias | corrigido | C1-RT1 |
| S-007 | crítica | seguranca | corrigido | C1-RT1 |
| S-008 | crítica | seguranca | corrigido | C1-RT1 |
| S-020 | crítica | seguranca | aberto | C2-R02 |
| S-001 | alta | geral | corrigido | C1-R01 |
| S-006 | alta | seguranca | corrigido | C1-RT1 |
| S-010 | alta | seguranca | verificado | C2-R01 |
| S-011 | alta | seguranca | verificado | C2-R01 |
| S-016 | alta | seguranca | verificado | C2-R01 |
| S-021 | alta | seguranca | verificado | C2-R02 |
| S-022 | alta | geral | verificado | C2-R02 |
| S-025 | alta | seguranca | verificado | C2-R02 |
| S-003 | média | seguranca | corrigido | C1-R09 |
| S-004 | média | seguranca | corrigido | C1-R09 |
| S-009 | média | divergencias | corrigido | C1-RT1 |
| S-012 | média | seguranca | verificado | C2-R01 |
| S-013 | média | seguranca | decidido | C2-R01 |
| S-014 | média | seguranca | aberto | C2-R01 |
| S-023 | média | geral | a-validar | C2-R02 |
| S-015 | baixa | seguranca | verificado | C2-R01 |
| S-017 | baixa | seguranca | verificado | C2-R01 |
| S-018 | baixa | seguranca | verificado | C2-R01 |
| S-019 | baixa | seguranca | verificado | C2-R01 |
| S-024 | baixa | geral | verificado | C2-R02 |

## Decisões

| ID | Data | Decisão | Por | Motivo | Ref. |
|---|---|---|---|---|---|
| D-001 | 20/12/2026 | O dono escolheu manter separado (F-061): o item do atacado não junta com o produto da pré nem muda o Un/cx dele; avisar quando o código já existe no dia. | usuario |  |  |
| D-002 | 20/12/2026 | O dono aprovou (escolha pendente desde a R01, como o F-060 no Empilhador). Rolar até o título da loja e avisar a loja nova. | usuario |  |  |
| D-003 | 20/12/2026 | O dono escolheu PageDown (F-076). Cursor no 'escolher ▾' da loja, título à vista; fora do filtro Loja e do campo de observação. | usuario |  |  |
| D-004 | 20/12/2026 | O dono pediu corrigir: a sobra não pode ficar sem loja. | usuario |  |  |
| D-005 | 20/12/2026 | O dono pediu corrigir. | usuario |  |  |
| D-006 | 20/12/2026 | O dono pediu aviso para '12 cx', '1o', '-3' e '7,5', em vez de gravar 0 calado. | usuario |  |  |
| D-007 | 20/12/2026 | O dono escolheu não mexer: meia caixa no Adicionar loja (F-063), '5p' no ressuprimento (F-059) e F5 logo depois de digitar (F-013, F-014). | usuario |  |  |
| D-008 | 20/12/2026 | O dono pediu: o nome vai para a pessoa da equipe mais parecida e o app avisa. | usuario |  |  |
| D-009 | 20/12/2026 | O dono aprovou a proposta do Inovador. | usuario |  |  |
| D-010 | 20/12/2026 | O dono pediu: Cód. interno cabe no campo; subtotal do Empilhador não mistura unidades com caixas; TOBIAS sai do peso com Enter; F5 mantém a loja do filtro. | usuario |  |  |
| D-011 | 20/12/2026 | O dono: quando alguém tentar mexer num dia fechado, aparece o aviso de que o dia já foi fechado e pede a senha do administrador. Vale também para reabrir e fechar de novo (F-038). | usuario |  |  |
| D-012 | 20/12/2026 | O dono pediu resolver. | usuario |  |  |
| D-013 | 20/12/2026 | O dono aprovou: não junta com a linha do pedido da loja. | usuario |  |  |
| D-014 | 20/12/2026 | O dono pediu: aviso de erro e não sair do campo até a quantidade certa. Para não prender o teclado (WCAG 2.1.2), o Esc volta o número de antes. | usuario |  |  |
| D-015 | 20/12/2026 | O dono aprovou: 1.130 vale mil cento e trinta. | usuario |  |  |
| D-016 | 20/12/2026 | O dono: o item fora da pré tem código próprio (não o nº de pedido) e aparece na mesma folha de separação da loja, sem somar com o produto da pré. | usuario |  |  |
| D-017 | 20/12/2026 | O dono aprovou. | usuario |  |  |
| D-018 | 20/12/2026 | O dono: a loja fica na folha por causa da observação; o app avisa ao tentar tirar. | usuario |  |  |
| D-019 | 20/12/2026 | O dono aprovou. | usuario |  |  |
| D-020 | 20/12/2026 | O dono aprovou. | usuario |  |  |
| D-021 | 20/12/2026 | O dono aprovou: ex. ANSELMO 3 · WASHINGTON 2. | usuario |  |  |
| D-022 | 20/12/2026 | O dono: o painel é para mostrar o peso que foi pedido e o peso que foi mandado para as lojas. | usuario |  |  |
| D-023 | 26/12/2026 | Divisão do atacado por camada inteira (Caixas por camada preenchido) pode passar do pedido de uma loja: é assim mesmo, como na planilha. | dono | Respondido em 26/12/2026 na lista de perguntas | F-436 |
| D-024 | 26/12/2026 | Corrigir a data do Turno leva junto para o dia novo a Contagem de paletes, os cortes do Rendimento e o que foi digitado à mão na Expedição. Se o dia novo já tiver algo lançado, o app pergunta antes. | dono | Respondido em 26/12/2026 na lista de perguntas | F-387, F-410, F-426, F-323 |
| D-025 | 27/12/2026 | O KG da Expedição é só o que passou na balança. O Relatório mostra separado quanto foi pesado e quanto é peso fixo. | dono | Respondido em 27/12/2026 na lista de perguntas | F-425 |
| D-026 | 27/12/2026 | Na Pesagem, avisar (sem travar) quando o lote ficar abaixo da metade ou acima de uma vez e meia do que a loja pediu. | dono | Respondido em 27/12/2026 na lista de perguntas | F-110 |
| D-027 | 27/12/2026 | O quadro Ficou de fora, em Folhas e Pallets 3D, só aparece quando algum item não entrou, com o motivo, e não trava a impressão. | dono | Respondido em 27/12/2026 na lista de perguntas | F-148 |
| D-028 | 27/12/2026 | Fechar com Esc a pergunta do turno e apertar F5 faz ela voltar: fica como está. | dono | Respondido em 27/12/2026 na lista de perguntas | F-453 |
| D-029 | 27/12/2026 | As bibliotecas de PDF, planilha e 3D ficam guardadas dentro do app, nas mesmas versões. | dono | Respondido em 27/12/2026 na lista de perguntas | S-015 |
| D-030 | 27/12/2026 | O histórico antigo do GitHub não será reescrito. | dono | Respondido em 27/12/2026 na lista de perguntas | S-013 |
| D-031 | 27/12/2026 | Skill Pandora pedida pelo dono em 27/12: bateria completa com quatro linhas, invasores, programadores, quatro tribunais e decisão do dono item por item. O Tribunal continua para uma tela só, reteste e memória; as duas usam a mesma memória. Medida de partida: a bateria automática pegou 4 de 40 defeitos plantados (semente 1, v0.29.46). | dono | pedido do dono |  |
| D-032 | 27/12/2026 | Pedido do dono em 27/12/2026: 'unifica as duas skills'. A Pandora passa a ter dois tamanhos com as mesmas regras, robô e memória: a rodada (o antigo Tribunal) e a caixa (a bateria grande). A pasta .claude/skills/tribunal deixou de existir; os agentes tribunal-* continuam. O modo Diabo segue separado, porque é um jeito de conversar. | dono |  |  |
| D-033 | 27/12/2026 | A cada envio ao Google Drive, um backup completo novo em NOX P2 / Segurança, que o app nunca troca nem apaga (pedido do dono em 27/12/2026; detalhe em claude/app_p2_decisoes.md). | dono |  |  |
| D-034 | 28/12/2026 | Produto com dois fornecedores na mesma noite (Peso, Unitário e peso fixo) fica num item só, com '+ 2º fornecedor' na Triagem. Do 2º saem as caixas digitadas, que enchem lojas inteiras na ordem; o resto é do 1º. Empilhador, Pallets 3D e pontos veem uma linha por fornecedor; Separação, folha e Controle de pedidos, uma linha por produto. | dono | Pedido de 28/12: 'tem produto que tem dois fornecedores tanto para o peso, unitários e peso fixo, só arrumar um jeito de ter os dois'. A regra da divisão foi escolhida pelo Claude e está explicada ao dono. |  |
| D-035 | 31/12/2026 | Pesagem: produto de caixa branca vem com tudo descontado; o botão Caixa branca (ou a tecla B) deixa só o peso líquido para preencher, por produto ou por loja, sem mexer no que já foi pesado. | dono | Pedido de 31/12/2026. |  |
| D-036 | 31/12/2026 | Contagem de paletes: loja com crachá já impresso sai da lista de impressão. O app marca sozinho depois do PDF, e a loja volta se a contagem mudar. | dono | Pedido de 31/12/2026, para não imprimir folha repetida. A volta quando a contagem muda foi escolha do Claude, explicada ao dono. |  |
| D-037 | 31/12/2026 | Paletes por loja: só quantidade de unidade, peso, atacado, frigorífico e transferência, com total e média por loja. Sem amarração, sem o que falta e sem porcentagem. | dono | Pedido de 31/12/2026: 'não precisa de tudo isso'. |  |
| D-038 | 31/12/2026 | Pontuação por item + pallet (separador, quem desceu, conferentes), com data de início; dias anteriores ficam na regra antiga. | dono | 31/12/2026: 'Pode seguir este sistema, conversa com a aba das contagem'. Valores que o app escolheu e o dono ainda pode mudar: organizou 0,3; aberta 0,3; gravidade 0,3. |  |
| D-039 | 31/12/2026 | Item que sai da loja pede motivo; só 'O colaborador não pegou' tira o ponto. Contagem de paletes manda nos pallets dos pontos e dá o conferente da saída. | dono | 30/12 e 31/12/2026. |  |
| D-040 | 31/12/2026 | Empilhador sem 'Conferido': o nome em 'Quem desceu' vale como feito. | dono | 31/12/2026: 'Só uma pessoa desce'. |  |
| D-041 | 31/12/2026 | Tela de entrada com a doca viva: 07:00 abre, 07:00 às 19:00 recebimento, 19:00 às 20:00 fecha com transferências encostando, 20:00 às 07:00 fechada com luz passando. | dono | 31/12/2026: gostou das duas primeiras imagens e pediu um painel dinâmico pelo horário. |  |
| D-042 | 01/01/2027 | Janela para atualizar todos os PCs juntos: qualquer dia às 10:00 (hora de Brasília), entre turnos. A versão nova é publicada pouco antes das 10:00 desse dia, e não antes: com internet, PC que abre ou recarrega já pega a versão nova sozinho, e publicar de véspera deixaria metade dos PCs em cada versão durante a noite. | dono | Resposta do dono em 01/01/2027 à pergunta 4 da rodada C2-R02 (F-537). O pedido de publicar ainda não foi feito. | F-537, F-573, F-584 |
| D-043 | 01/01/2027 | Quem pesa também separa o peso: o nome automático de Pesos continua ganhando como separador do peso e como conferente do peso. | dono | 01/01/2027, pergunta 1 da rodada C2-R02: resposta A. | F-530 |
| D-044 | 01/01/2027 | Regra por item: loja (ou peso da loja) sem separador anotado não dá ponto a outra pessoa; a parte fica em 'Pallets que não contaram para ninguém' e o Novo dia avisa quais lojas faltam. | dono | 01/01/2027: 'Loja sem separador anotado não dá ponto a outra pessoa. Aparecendo um aviso na hora de fechar o turno'. | F-521 |
| D-045 | 01/01/2027 | Regra por item: conferente do peso ganha só pelos lotes que pesou, com ponto maior pela responsabilidade, e perde na mesma proporção se tiver divergência. Número escolhido pelo app, à espera do dono: o dobro (lote 0,2; divergência de peso aceita 2; gravidade 0,6 a cada 5 kg). | dono | 01/01/2027: 'ganha só pelos lotes que pesou. Sim, ganha uma pontuação maior por conta da responsabilidade e também perde da mesma proporção se tiver divergência'. O dono não disse quanto maior. | F-509, F-522 |
| D-046 | 01/01/2027 | Lote pesado sem a tara do palete: o app lembra ao gerar a memória e o resumo para nota, sem travar. | dono | 01/01/2027, pergunta 3 da rodada C2-R02: sim. | F-490 |
| D-047 | 01/01/2027 | Todos os PCs atualizam juntos na segunda-feira, 04/01/2027, às 10:00 (hora de Brasília). A publicação é pouco antes, só depois do 'pode publicar' do dono nessa manhã. | dono | Resposta do dono em 01/01/2027: 'segunda, dobro'. Completa a D-042. Não é ainda o pedido de publicar. | F-537, F-573, F-584, D-042 |
| D-048 | 01/01/2027 | Conferente do peso vale o dobro: 0,20 por lote pesado e perde 2 por divergência aceita (era 0,10 e 1). | dono | Resposta do dono em 01/01/2027: 'segunda, dobro'. Fecha o número que faltava na D-045. Já era o que estava no código (0996039). | F-509, F-522, D-045 |
| D-049 | 01/01/2027 | Trava de versão: PC com o app desatualizado não trabalha nem troca nada com a nuvem até atualizar. Quando sai versão nova, o app avisa; enquanto atualiza, fica fora do ar, e volta sozinho. Pedido do dono em 01/01/2027, para não acontecer falha de PC em versão diferente. | usuario |  | F-591 |
| D-050 | 01/01/2027 | v0.29.46 publicada em 01/01/2027, à noite (21:16 de Brasília), antes da segunda combinada: não havia turno acontecendo. Cada aparelho atualiza antes de ser usado de novo; segunda às 10:00 vira a conferência de todos os PCs. | usuario | Dono, por escrito, em 01/01/2027: 'Pode publicar então.' Muda a data da D-047. |  |
| D-051 | 01/01/2027 | Versão nova que não chega num PC: ele trabalha sem nuvem e atualiza depois, em vez de travar. Loja com só parte dos itens anotada: itens sem nome não dão ponto a ninguém e o Novo dia avisa (confirma D-044 e F-595). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-052 | 01/01/2027 | Conferente de unidades ganha por todos os itens da loja que conferiu, mesmo que só parte tenha separador anotado (F-600). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-053 | 01/01/2027 | Dois PCs marcam separadores diferentes na mesma loja ao mesmo tempo: ficam os dois nomes (F-532). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-054 | 01/01/2027 | Item que sai por motivo justo: o separador mantém a parte dele nos pallets da loja, e o empilhador mantém o que já desceu (F-531). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-055 | 01/01/2027 | Número acima do possível (ressuprimento maior que o produto, itens acima do pedido, fora da pré repetido): o app pergunta antes de gravar, sem travar (F-528, F-529). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-056 | 01/01/2027 | Pesagem pelo teclado: A soma um pallet azul e M um marrom no campo da tara (F-523). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-057 | 01/01/2027 | PC que volta com turno de dias atrás: aviso ao abrir (F-541). | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |
| D-058 | 01/01/2027 | Separador vê os próprios pontos, e só os dele. | usuario | Dono, por escrito, em 01/01/2027: 'Sim', à pergunta sobre fazer as escolhas 3 a 9 como recomendado. |  |

## Testes salvos (último resultado)

| ID | Tela | Teste | Resultado | Juiz | Rodada | Cenário |
|---|---|---|---|---|---|---|
| T-001 | Pesagem | Pesagem: ↓ depois de digitar o Peso bruto desce para o próximo lote e não mexe nas caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/T-001-pesagem-seta-depois-de-digitar.json |
| T-002 | Pesagem | Pesagem: Enter depois de digitar o Peso bruto desce para o próximo lote e não mexe nas caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/F-001/enter-depois-de-digitar.json |
| T-003 | Pesagem | Pesagem: ↑ depois de digitar o Peso bruto sobe para o lote de cima e não mexe nas caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/F-001/seta-cima-depois-de-digitar.json |
| T-004 | Pesagem | Pesagem: → depois do Peso bruto vai para Qtd cxs com a sugestão marcada; digitar troca a sugestão; ↓ desce na mesma coluna | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/F-001/seta-direita-e-caixas.json |
| T-005 | Pesagem | Pesagem: Tab depois do Peso bruto vai para Qtd cxs com a sugestão marcada; digitar troca a sugestão | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/F-001/tab-depois-de-digitar.json |
| T-006 | Pesagem | Pesagem: clicar no Peso bruto de outro lote depois de digitar o peso leva o cursor para lá (não para a Qtd cxs) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/F-001/clique-depois-de-digitar.json |
| T-007 | Pesagem | Pesagem: Shift+Tab depois de digitar o Peso bruto volta para o campo anterior (não pula para a Qtd cxs) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/F-001/shift-tab-depois-de-digitar.json |
| T-008 | Painel do dia | Painel do dia: os números dos 6 passos batem com o estado e com as outras telas (sem pedido, com o pedido de exemplo e depois de conferir no Empilhador) | passou | válido | - | .tribunal/cenarios/C1-R01/painel-passos-numeros.json |
| T-009 | Painel do dia | Painel do dia: os 8 links (Ir para a Triagem, Folhas e PDFs e os 6 passos) abrem a tela certa com Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/painel-passos-links.json |
| T-010 | Painel do dia | Painel do dia: preencher a Amarração por fornecedor de 3 produtos como no turno, conferir o que foi gravado, o Cx por pallet, o efeito na Triagem e que fechar/abrir o bloco e o F5 não perdem nada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-turno.json |
| T-011 | Painel do dia | Painel do dia: erros comuns de digitação na Amarração por fornecedor (vírgula, número absurdo, zero, letra no lugar do zero, 'cx' depois do número) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-erros.json |
| T-012 | Painel do dia | Painel do dia: teclado na Amarração por fornecedor — abrir e fechar o bloco, setas, Enter, Esc, 'Mostrar todas' e 'Abrir no Banco de tara' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-teclado.json |
| T-013 | Painel do dia | Painel do dia: F-006 — depois de editar um campo da Amarração e sair com Tab ou Shift+Tab, o cursor continua na tabela (também quando a linha completa sai da lista) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/painel-amarracao-f006.json |
| T-014 | Triagem | Triagem: começo do turno só com teclado — data do Turno, Responsável, importar e classificar o produto que falta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/triagem-classificar.json |
| T-015 | Triagem | Triagem: resolver pendência e não perder trabalho — F5 no meio e Novo dia por engano | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/triagem-nao-perder.json |
| T-016 | Triagem | Triagem: filtros e busca só com teclado — nome, código, GTIN, busca que não acha, duas palavras e acento | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/triagem-busca-filtros.json |
| T-017 | Triagem | Triagem: ações em lote só com teclado — marcar 3 produtos com Espaço e mandar para 'Não separar' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/triagem-lote.json |
| T-018 | Triagem | Triagem: classificar errado e corrigir só com teclado — foco depois do Enter, Enter de novo e Ctrl+Z | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/triagem-erro-ctrlz.json |
| T-019 | Triagem | Triagem: o que o clique no nome do produto faz (mouse, de propósito) e o jeito de fazer o mesmo pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/triagem-nome-produto-mouse.json |
| T-020 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: abrir o app do zero (banco vazio e com o pedido do dia) e chegar ao começo do trabalho só com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/geral-abertura.json |
| T-021 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: trocar de tela pelo menu só com Tab, Shift+Tab e Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/geral-menu.json |
| T-022 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: busca rápida (Ctrl+K) só com teclado: escolher com as setas, abrir com Enter e fechar com Esc | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/geral-busca-rapida.json |
| T-023 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: botões da barra de cima pelo teclado: menu (☰), Copiar cód., Ajuda (?) e tema | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/geral-barra-de-cima.json |
| T-024 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: Ctrl+Z desfaz a última mudança fora de um campo (mesmo em outra tela) e não atrapalha o desfazer dentro do campo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/geral-desfazer.json |
| T-025 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: recarregar (F5) no meio do turno não tira da tela nem perde o que foi digitado | passou | válido | C2-R01 | .tribunal/cenarios/C1-R01/geral-recarregar.json |
| T-026 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: 'Pular para a tela' leva do começo da página ao 1º Peso bruto da Pesagem em poucas teclas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-pular-para-a-tela.json |
| T-027 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: a busca rápida leva o cursor para a tela aberta e, fechada sem escolher, devolve o cursor ao campo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-leva-e-devolve-o-cursor.json |
| T-028 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: abrir a busca de novo logo depois de escolher uma tela não tira o cursor da caixa de busca | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-de-novo-logo-depois.json |
| T-029 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: Esc na busca rápida devolve o cursor ao campo com o número marcado (digitar troca o número, não emenda) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-esc-devolve-campo-marcado.json |
| T-030 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: com uma janela aberta, Ctrl+K não abre a busca por cima (o Tab e o Enter continuam na janela) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-busca-nao-abre-com-janela.json |
| T-031 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: a janela de Ajuda segura o Tab e, ao fechar, devolve o cursor ao botão '?' (também no treinamento) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-janela-segura-e-devolve-o-cursor.json |
| T-032 | App inteiro (menu, barra de cima, busca, login, tema) | Geral: menu 'só ícones' abre com o cursor do teclado e mostra o nome da tela (mouse fora do menu) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/geral-menu-so-icones-com-teclado.json |
| T-033 | Painel do dia | Painel do dia: Enter no título da Amarração e em 'Mostrar todas' deixa o cursor no lugar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/painel-amarracao-titulo-e-mostrar-todas.json |
| T-034 | Triagem | Triagem: Enter num tipo, num filtro ou em 'Abrir / fechar todos' deixa o cursor no lugar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-enter-deixa-o-cursor-no-lugar.json |
| T-035 | Triagem | Triagem: quando o cartão sai da aba depois do Enter ou do Tab, o cursor fica num lugar seguro da Triagem | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-cartao-sai-da-aba.json |
| T-036 | Triagem | Triagem: 'Importar PDFs' pelo teclado — o Tab chega no botão e o Enter abre a escolha de arquivo | passou | válido | - | .tribunal/cenarios/C1-R01-correcoes/triagem-importar-pdfs-pelo-teclado.json |
| T-037 | Triagem | Triagem: 'Novo dia' abre com o cursor no Cancelar — Enter duas vezes não zera o turno | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-novo-dia-comeca-no-cancelar.json |
| T-038 | Triagem | Triagem: digitar a data do Turno só muda o dia quando a pessoa termina — um dia fechado no caminho não é regravado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-data-do-turno-digitada.json |
| T-039 | Triagem | Triagem: data do Turno digitada pela metade não vale ao sair do campo (Ctrl+K, Tab) nem com F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01-correcoes/triagem-data-pela-metade-nao-vale.json |
| T-040 | Triagem | Triagem: o botão escondido 'Usar pedido de exemplo' (F-016) não pode estar no caminho do Tab — de 'Importar PDFs' o Tab vai para 'Novo dia', e Enter duas vezes não troca o dia pelo exemplo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/claude-triagem-exemplo-escondido-no-tab.json |
| T-041 | Painel do dia | Auditor: Painel do dia — preencher a amarração de outro fornecedor troca a tara do produto de hoje e muda o líquido do lote já pesado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-painel-amarracao-troca-tara.json |
| T-042 | Triagem | Auditor: Triagem — mudar só as Camadas (ou só as Cx por camada) de um produto que já tem amarração não vale | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-triagem-amarracao-meia.json |
| T-043 | Triagem | Auditor: Triagem — Novo dia, voltar o turno pelo Histórico de dias e fazer o Novo dia de novo conta a pesagem do mesmo dia duas vezes na média de caixa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-triagem-novodia-medias-duas-vezes.json |
| T-044 | Painel do dia | Auditor: Painel do dia e checklist do Novo dia — loja só com peso nunca conta e o peso com o TOBIAS marcado (padrão) aparece como pendente | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-painel-passo4-loja-so-peso.json |
| T-045 | Triagem | Auditor: Triagem — 'Caixas que desceram' digitado com ponto de milhar (1.130) vira 1 caixa; Peso da camada e kg médio com vírgula calculam certo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-triagem-caixas-milhar.json |
| T-046 | App inteiro (menu, barra de cima, busca, login, tema) | Auditor: Busca rápida — produto de hoje que está em 'Nunca separar' aparece na busca, mas o Enter abre a Triagem com 'Nada nesta aba' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-busca-nunca-separar.json |
| T-047 | Painel do dia | Auditor: Painel do dia — Resumo por grupo: a coluna Kg do Peso soma pacotes como se fossem kg quando o produto vem em pacote | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/auditor-painel-resumo-kg-pacote.json |
| T-048 | Painel do dia | Diabo: Painel do dia, Amarração — F5 logo depois de sair do campo com Tab perde os números (contra o 'F5 mantém o que já saiu do campo') | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R01/diabo-painel-f5-logo-depois.json |
| T-049 | Empilhador | Empilhador: turno completo só com teclado — quem desceu e Conferido nos 13 produtos, menu, Painel do dia e pontos | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-turno-completo.json |
| T-050 | Empilhador | Empilhador: erros comuns em 'Quem desceu' — nome errado, fora da equipe, espaço no lugar da vírgula, repetido, vírgulas, Enter duas vezes, nome cortado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-nomes-errados.json |
| T-051 | Empilhador | Empilhador: teclado na tabela — menu, setas, ↓ logo depois de digitar, End, Esc, → para o Conferido, Espaço, Enter na caixinha e passagem do Unitário para o Peso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-teclado-tabela.json |
| T-052 | Empilhador | Empilhador: visões Detalhado e Só pallets pelo teclado — cursor no botão, ordem, TOTAL igual ao Painel, preencher numa visão e ver na outra | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-visoes.json |
| T-053 | Empilhador | Empilhador: ressuprimento (+) pelo teclado — exemplo da decisão v0.22.5, ordem do Tab, 0, '5p', 30, × e Enter duas vezes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-ressuprimento.json |
| T-054 | Empilhador | Empilhador: F5 no meio do preenchimento — o que saiu do campo fica; nome ainda no campo; F5 logo depois do Tab | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-f5.json |
| T-055 | Empilhador | Empilhador: 'Copiar códigos' pelo teclado com o pedido de atacado (16 códigos), Enter e Espaço, cursor no botão | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/empilhador-copiar-codigos.json |
| T-056 | Pedidos de atacado | Pedidos de atacado: corrigir as caixas de várias lojas só com teclado e conferir na Triagem, na Separação e no Empilhador | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-turno-caixas.json |
| T-057 | Pedidos de atacado | Pedidos de atacado: erros comuns no campo Caixas ('12 cx', '1o', '-3', '7,5', '1.068') e 'Voltar tudo ao PDF' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-erros-caixas.json |
| T-058 | Pedidos de atacado | Pedidos de atacado: 'Adicionar loja' só com teclado — loja 0, meia caixa, loja fora da lista, Enter duas vezes e Enter no campo Caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-adicionar-loja.json |
| T-059 | Pedidos de atacado | Pedidos de atacado: tirar a Loja 3 da separação pela caixinha Separar (Espaço) e voltar, conferindo Separação e Expedição | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-separar.json |
| T-060 | Pedidos de atacado | Pedidos de atacado: trocar o Cód. interno só com teclado — código novo, código de outro produto do dia por engano e a correção | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-cod-interno.json |
| T-061 | Pedidos de atacado | Pedidos de atacado: 'Tirar este pedido do dia' pela janela, só com teclado — onde o cursor começa, Esc, Cancelar, confirmar e para onde o cursor vai | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-tirar-pedido.json |
| T-062 | Pedidos de atacado | Pedidos de atacado: F5 no meio da conferência — o que foi confirmado fica; o número ainda no campo se perde | passou | claude (falta o Juiz) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-f5.json |
| T-063 | Pedidos de atacado | Pedidos de atacado: importar o PDF pelo teclado (pelo menu), importar o mesmo PDF de novo e Enter duas vezes depois de importar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/atacado-importar-pdf.json |
| T-064 | Separação das lojas | Separação: chegar pela busca (Ctrl+K 'separacao'), passar pelos 4 'escolher ▾' sem o Tab prender e marcar quem separou com Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-navegacao.json |
| T-065 | Separação das lojas | Separação: anotar quem separou as 12 lojas do pedido de exemplo só com teclado e conferir Expedição, Folha de separação e o passo 4 do Painel (caminho do turno) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-quem-separou-12-lojas.json |
| T-066 | Separação das lojas | Separação: quem fez cada item — tirar um nome do item, marcar outra pessoa pela janela do '+', Esc, voltar ao padrão e item sem ninguém, só com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-quem-fez-o-item.json |
| T-067 | Separação das lojas | Separação: 'Não separou' num item de unidade e num de peso da Loja 1 e 'Voltar a separar' — Empilhador, Pesagem, folhas, Expedição e Pendentes acompanham | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-nao-separou-e-voltar.json |
| T-068 | Separação das lojas | Separação: NF com problema (SEFAZ) na Loja 3 — número da NF, quantidades com Enter e ↓, 'Tirar a NF' pelo teclado e a Folha de separação com NF em PDF | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-nf-sefaz.json |
| T-069 | Separação das lojas | Separação: erros comuns de digitação — letra e ponto de milhar nas quantidades, número quebrado, campo vazio, loja que já vinha preenchida, Enter duas vezes e o mesmo produto na pré e fora da pré | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-erros-comuns.json |
| T-070 | Separação das lojas | Separação: '+ Item fora da pré', '+ Item de peso' e '+ Adicionar loja' pelas janelas, só com teclado — preencher, Enter, salvar, editar, tirar, para onde o cursor volta e Enter duas vezes no 'Tirar' do peso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-itens-a-mao.json |
| T-071 | Separação das lojas | Separação: F5 no meio do preenchimento da Loja 1 — o que já foi anotado continua (equipe, Não separou, NF, quantidade, observação); número ainda no campo e nome marcado logo antes do F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/separacao-f5-no-meio.json |
| T-072 | Pedidos de atacado | Pedidos de atacado: a janela 'Tirar o pedido' abre no Cancelar (F-055) — dois Enter não tiram o pedido; tirar de propósito continua funcionando | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/atacado-tirar-pedido-comeca-no-cancelar.json |
| T-073 | Banco de tara e paletização | Cadastros: a janela 'Zerar cadastros?' abre no Cancelar (F-055) — dois Enter não apagam banco de tara, paletização e médias | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/cadastros-zerar-comeca-no-cancelar.json |
| T-074 | Empilhador | Empilhador: Enter e ↓ na última linha do Unitário seguem para a 1ª linha do Peso, e ↑ volta (F-060) — no Quem desceu e no Conferido | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/empilhador-enter-passa-do-unitario-para-o-peso.json |
| T-075 | Empilhador | Empilhador: no ressuprimento (+), o Tab do nome vai direto aos pallets (F-058) — "nome, Tab, 5, Enter" grava a divisão certa, e o × de uma linha preenchida pergunta antes, com o cursor no Cancelar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/empilhador-ressuprimento-tab-vai-aos-pallets.json |
| T-076 | Pesagem | Pesagem: a janela 'Não separou para a loja' abre no Cancelar (F-055) — dois Enter não tiram o produto da loja | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/peso-nao-separou-comeca-no-cancelar.json |
| T-077 | Separação das lojas | Separação das lojas: o 'escolher ▾' vem antes dos nomes da equipe — ao abrir, o Tab segue pelos nomes (KLEBER em 4 Tab) e Enter duas vezes só abre e fecha a lista (F-075) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/separacao-escolher-fica-antes-dos-nomes.json |
| T-078 | Separação das lojas | Separação das lojas: janelas '+ Item de peso' e '+ Adicionar loja' — a loja já preenchida chega marcada (digitar 3 não vira 33, F-070) e Enter num campo de número grava como o botão (F-078) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/separacao-janelas-de-lancar-enter-grava.json |
| T-079 | Separação das lojas | Separação das lojas, janela 'Quem fez este item': depois do Enter num nome o cursor continua nele e o Tab segue para o nome seguinte, não volta ao 1º da lista (F-077) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/separacao-quem-fez-cursor-fica-no-nome.json |
| T-080 | Separação das lojas | Separação das lojas: depois de tirar o item de peso (ou o item fora da pré) o cursor vai para '+ Item de peso' (ou '+ Item fora da pré'), não para o 'Palete fechado' — o Enter a mais só abre a janela de lançar, não marca nada (F-079) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/separacao-tirar-item-cursor-vai-ao-botao-de-lancar.json |
| T-081 | Separação das lojas | Separação das lojas: a janela 'Tirar <item> da loja' (item fora da pré) abre no Cancelar (F-055) — dois Enter não tiram o item | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/separacao-tirar-item-fora-comeca-no-cancelar.json |
| T-082 | Separação das lojas | Separação das lojas: a janela 'Tirar a NF' abre no Cancelar (F-055) — dois Enter não apagam a NF anotada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/separacao-tirar-nf-comeca-no-cancelar.json |
| T-083 | Triagem | Triagem: a janela 'Nunca separar' abre no Cancelar (F-055) — dois Enter não mandam o produto para a lista fixa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02-correcoes/triagem-nunca-separar-comeca-no-cancelar.json |
| T-084 | Separação das lojas | Diabo: Separação, Pendentes da semana — Enter duas vezes em 'Separado' dá baixa também no produto de baixo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/diabo-pendentes-enter-duas-vezes.json |
| T-085 | Separação das lojas | Diabo: Separação, 'Tirar loja' (loja adicionada) — Enter a mais depois de tirar não muda outra loja | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/diabo-tirar-loja-enter-duas-vezes.json |
| T-086 | Triagem | Auditor: Triagem — 'Dividir por loja' só com teclado: a soma das caixas das lojas fecha com as Caixas que desceram (Dividir todas, + / Limpar e todas as lojas fixas) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/auditor-triagem-dividir-por-loja-soma.json |
| T-087 | Pedidos de atacado | Auditor: Pedidos de atacado — tirar o pedido depois de desmarcar uma loja apaga o registro da loja desmarcada em 'Pedido que não foi separado' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/auditor-atacado-tirar-pedido-perde-loja-desmarcada.json |
| T-088 | Pedidos de atacado | Auditor: Pedidos de atacado — importar de novo um pedido que foi tirado do dia deixa as 8 linhas como 'pedido tirado do dia' na Expedição | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/auditor-atacado-reimportar-depois-de-tirar.json |
| T-089 | Separação das lojas | Auditor: Separação — o TOBIAS (conferente automático) não sai de 'Separaram o peso' quando está sozinho: Enter no nome não tira | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/auditor-separacao-tirar-tobias-do-peso.json |
| T-090 | Empilhador | Auditor: Empilhador — a coluna Pedido do 'Subtotal Unitário' soma unidades com as caixas do atacado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/auditor-empilhador-subtotal-mistura-unidades.json |
| T-091 | Banco de tara e paletização | Diabo: Cadastros, cópias do navegador — Enter duas vezes em 'Restaurar' troca o dia por uma cópia antiga (janela de trocar dados que o F-055 não cobriu) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/diabo-restaurar-copia-enter-duas-vezes.json |
| T-092 | Separação das lojas | Diabo: Separação, '+ Item de peso' de produto que a loja já tem no pedido — linha juntada sem 'Tirar' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/diabo-item-de-peso-produto-ja-na-loja.json |
| T-093 | Separação das lojas | Diabo: Separação com 'Todas' — tirar o item de peso da Loja 8 leva cursor e tela ao topo (F-079); voltar custa 200 Tab | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/diabo-tirar-peso-com-todas-as-lojas.json |
| T-094 | Empilhador | Diabo: Empilhador, ressuprimento — depois de tirar a linha, o que uma tecla a mais faz no 'Quem desceu' marcado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/diabo-ressuprimento-depois-de-tirar.json |
| T-095 | Pesagem | Pesagem: 12,5 e 1.130 em Qtd cxs avisam | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-caixas-quebradas.json |
| T-096 | Pesagem | Pesagem: com media de caixa cadastrada, peso errado fica fora da media | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-fora-da-media.json |
| T-097 | Pesagem | Pesagem: erros comuns no Peso bruto | passou | válido | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erros-peso.json |
| T-098 | Pesagem | Pesagem: F5 no meio do preenchimento | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-f5-no-meio.json |
| T-099 | Pesagem | Pesagem: filtro Loja pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-filtro-loja.json |
| T-100 | Pesagem | Pesagem: + fornecedor, caminho com as teclas que a janela exige | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-fornecedor-completo.json |
| T-101 | Pesagem | Pesagem: Nao separou pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-nao-separou.json |
| T-102 | Pesagem | Pesagem: Só o que falta pesar + Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-so-falta-enter.json |
| T-103 | Pesagem | Pesagem: letra na tara do conferente | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-tara-palete-letra.json |
| T-104 | Pesagem | Pesagem: tara do palete pela janela, so teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-tara-palete.json |
| T-105 | Pesagem | Pesagem: turno com duas lojas em sequencia, so teclado, liquidos conferidos a mao | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-turno-duas-lojas.json |
| T-106 | Pesagem | Pesagem: Enter no ultimo lote da ultima loja e continuar digitando | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-enter-ultimo-lote-do-dia.json |
| T-107 | Pesagem | Pesagem: letra em pecas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-letra-pecas.json |
| T-108 | Pesagem | Pesagem: letra em peso-da-cx | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-letra-peso-da-cx.json |
| T-109 | Pesagem | Pesagem: letra em peso-emb | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-letra-peso-emb.json |
| T-110 | Pesagem | Pesagem: virgula esquecida (31250 no lugar de 312,50) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-peso-absurdo.json |
| T-111 | Pesagem | Pesagem: peso com ponto de milhar sem virgula (1.068) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-erro-ponto-milhar.json |
| T-112 | Pesagem | Pesagem: F5 mantem a loja do filtro | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-filtro-loja-f5.json |
| T-113 | Pesagem | Pesagem: + fornecedor com letra nas Caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-fornecedor-caixas-com-letra.json |
| T-114 | Pesagem | Pesagem: + fornecedor, Enter no ultimo campo grava | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-fornecedor-enter.json |
| T-115 | Pesagem | Pesagem: + fornecedor, escolher Frigol e Tab para Caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-fornecedor-tab.json |
| T-116 | Pesagem | Pesagem: Só o que falta pesar + Tab depois do peso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-so-falta-tab.json |
| T-117 | Pesagem | Pesagem: Tab depois de corrigir pecas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-tab-depois-de-pecas.json |
| T-118 | Pesagem | Pesagem: Tab depois de corrigir peso-emb | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-tab-depois-de-peso-emb.json |
| T-119 | Pesagem | Pesagem: Tab depois de corrigir Peso da cx nao pode voltar para o Peso bruto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-tab-depois-de-peso-da-cx.json |
| T-120 | Pesagem | Pesagem: depois de + Az o cursor fica dentro da janela | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/pesagem-tara-janela-foco-apos-somar.json |
| T-121 | Memória de cálculo | Memoria: reimprimir a memória de um dia já fechado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/memoria-dia-anterior.json |
| T-122 | Memória de cálculo | Memoria: gerar pelo teclado e conferir contas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/memoria-gerar-conferir.json |
| T-123 | Memória de cálculo | Memoria: líquido negativo e lote sem tara | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/memoria-lote-errado.json |
| T-124 | Memória de cálculo | Memoria: pesagem corrigida depois de gerada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/memoria-mudou-depois.json |
| T-125 | Memória de cálculo | Memoria: sem peso e Enter duas vezes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/memoria-vazia-e-enter-duas-vezes.json |
| T-126 | Triagem | Dia fechado (F-045): mudar o Turno para um dia já fechado pede a senha do administrador | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/claude-dia-fechado-senha.json |
| T-127 | Pesagem | Pesagem (D-002): ↓ e Enter no último lote da loja vão para o 1º lote da próxima, com o título à vista e aviso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/claude-pesagem-entre-lojas.json |
| T-128 | Separação das lojas | Separação (D-003): PageDown vai para a próxima loja e PageUp volta, com o cursor no 'escolher ▾' e o título à vista | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R02/claude-separacao-pagedown.json |
| T-129 | Memória de cálculo | Diabo: 2ª leva na mesma data, a correção do peso não chega à memória | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-dia-fechado-memoria-congela.json |
| T-130 | Pesagem | Diabo: Enter no último campo e digitar sem pausa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-fim-tabela-enter.json |
| T-131 | Pesagem | Diabo: ArrowDown no último campo e digitar sem pausa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-fim-tabela-arrowdown.json |
| T-132 | Pesagem | Diabo: + fornecedor, 3 caixas e Enter grava as caixas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-fornecedor-enter-caixas.json |
| T-133 | Pesagem | Diabo: mudar as caixas do outro fornecedor de 3 para 8 e Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-fornecedor-enter-troca-caixas.json |
| T-134 | Pesagem | Diabo: Só falta, 3 pesos seguidos com Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-so-falta-3-lotes-enter.json |
| T-135 | Pesagem | Diabo: Só falta, 3 pesos seguidos com ArrowDown | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-so-falta-3-lotes-arrowdown.json |
| T-136 | Pesagem | Diabo: com Só o que falta pesar, loja 100% pesada não aparece | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-so-falta-loja-pesada.json |
| T-137 | Pesagem | Diabo: trocar a origem da tara com a seta e Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/diabo-tara-origem-setas.json |
| T-138 | Pesagem | Auditor: mudar as caixas pelo + fornecedor desfaz o aceito | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-aceito-depois-fornecedor.json |
| T-139 | Divergências | Auditor: memória de cálculo dentro da Divergência fecha com dois fornecedores | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-divergencia-memoria-dois-fornecedores.json |
| T-140 | Folhas e PDFs | Auditor: Folha Pesagem fecha a conta do lote com dois fornecedores | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-folha-pesagem-dois-fornecedores.json |
| T-141 | Pesagem | Auditor: texto de fora da média com dois fornecedores | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-fora-media-dois-fornecedores.json |
| T-142 | Pesagem | Auditor: + fornecedor, corrigir 2 para 5 caixas e Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-fornecedor-enter-corrigir.json |
| T-143 | Pesagem | Auditor: + fornecedor, Enter no campo Caixas grava o que acabou de ser digitado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-fornecedor-enter-perde-caixas.json |
| T-144 | Pesagem | Auditor: + fornecedor aceita meia caixa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-fornecedor-meia-caixa.json |
| T-145 | Memória de cálculo | Auditor: a partir de quantos lotes a loja passa de uma página no PDF da memória | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-memoria-muitos-lotes.json |
| T-146 | Pesagem | Auditor: Só o que falta pesar esconde a loja já toda pesada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-so-falta-loja-completa.json |
| T-147 | Pesagem | Auditor: Tirar pallet na janela da tara mantém o cursor na janela | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/auditor-tirar-pallet-foco.json |
| T-148 | Memória de cálculo | Juiz: dia fechado sem peso, o pedido que chega depois congela o 1º peso na memória | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/juiz-dia-fechado-sem-peso-2a-leva-congela.json |
| T-149 | Pesagem | Juiz: Enter duas vezes no Tirar pallet tira os dois | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R03/juiz-tirar-pallet-enter-duas-vezes.json |
| T-150 | Pallets 3D | Pallets 3D: chegar pela busca, escolher produto e alternar Produto/Dia inteiro | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/pallets-navegacao.json |
| T-151 | Pallets 3D | Pallets 3D: mudar a amarração na Triagem pelo teclado e ver o efeito, com F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/pallets-triagem-reflete.json |
| T-152 | Pallets 3D | Pallets 3D: amarração absurda digitada na Triagem | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/pallets-erros-amarracao.json |
| T-153 | Pallets 3D | Pallets 3D: produto sem amarração some sem aviso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/pallets-sem-amarracao-some.json |
| T-154 | Pallets 3D | Pallets 3D: girar e aproximar pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/pallets-rotacao-teclado.json |
| T-155 | Folhas e PDFs | Folhas: abrir pela busca e baixar separação, PDF do dia e identificação | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-caminho.json |
| T-156 | Folhas e PDFs | Folhas: baixar só a loja 3 e voltar à tela com o filtro | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-filtro-loja.json |
| T-157 | Folhas e PDFs | Folhas: baixar 12 folhas escolhidas com a seta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-todas.json |
| T-158 | Folhas e PDFs | Folhas: orientação retrato fica depois do F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-orientacao-f5.json |
| T-159 | Folhas e PDFs | Folhas: rolar a prévia só com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-rolar-previa.json |
| T-160 | Folhas e PDFs | Folhas: sem turno importado avisa e não gera folha vazia | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-vazia.json |
| T-161 | Folhas e PDFs | Folhas: baixar a memória de uma loja não marca a memória do dia | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-memoria-uma-loja.json |
| T-162 | Folhas e PDFs | Folhas: nome do PDF de Contagem e Inventário | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R04/folhas-nome-arquivo.json |
| T-163 | Inventário | Inventário: pallet sem peso bruto e pallet sem código | passou | válido | C2-R01 | .tribunal/cenarios/C1-R04/auditor-inventario-kgcx.json |
| T-164 | Folhas e PDFs | Folha Não separar com loja já tirada | passou | válido | C2-R01 | .tribunal/cenarios/C1-R04/auditor-nao-separar-loja-tirada.json |
| T-165 | Folhas e PDFs | Resumo do dia x loja desmarcada no atacado | passou | válido | C2-R01 | .tribunal/cenarios/C1-R04/auditor-resumo-atacado.json |
| T-166 | Folhas e PDFs | Folha de separação de loja com muitas linhas | passou | válido | C2-R01 | .tribunal/cenarios/C1-R04/auditor-sep-loja-comprida.json |
| T-167 | Expedição | expedicao-apaga-backspace | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-apaga-backspace.json |
| T-168 | Expedição | expedicao-apaga-botao | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-apaga-botao.json |
| T-169 | Expedição | expedicao-conferente-volta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-conferente-volta.json |
| T-170 | Expedição | Expedição: Ctrl+Z desfaz o lançamento sem levar o peso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-ctrlz.json |
| T-171 | Expedição | expedicao-enter-botoes-painel | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-enter-botoes-painel.json |
| T-172 | Expedição | expedicao-enter-pdf | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-enter-pdf.json |
| T-173 | Expedição | expedicao-enter-separado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-enter-separado.json |
| T-174 | Expedição | expedicao-grade-esc | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-grade-esc.json |
| T-175 | Expedição | Expedição: peso absurdo no KG | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-kg-absurdo.json |
| T-176 | Expedição | Expedição: KG digitado e F5 antes do Enter | inconclusivo | refazer | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-kg-f5.json |
| T-177 | Expedição | Expedição: letra no KG não apaga o peso em silêncio | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-kg-letra-silencio.json |
| T-178 | Expedição | Expedição: 1,5 nos itens não vira 15 em silêncio | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-qtd-virgula.json |
| T-179 | Expedição | Expedição: erros comuns no Lançar por colaborador | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-rapido-erros.json |
| T-180 | Expedição | Expedição: trocar de dia, repetir conferentes e F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-trocar-dia.json |
| T-181 | Expedição | Expedição: turno pelo Lançar por colaborador | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/expedicao-turno-completo.json |
| T-182 | Painel da expedição | Painel da expedição: soma o que se lança na Expedição | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-expedicao-muda.json |
| T-183 | Painel da expedição | Painel da expedição: PDF, planilha e Comunicado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-exportar.json |
| T-184 | Painel da expedição | Painel da expedição: Dia/Semana/Mês/Ano pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-filtros.json |
| T-185 | Painel da expedição | Painel da expedição: justificar falta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-justificar.json |
| T-186 | Painel da expedição | exppainel-mapa-calor | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-mapa-calor.json |
| T-187 | Painel da expedição | Painel da expedição: números do mês | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-numeros.json |
| T-188 | Painel da expedição | Painel da expedição: detalhe dos pontos e Esc | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-pontos-detalhe.json |
| T-189 | Painel da expedição | Painel da expedição: rótulo da semana no começo do mês | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/exppainel-semana-sabado.json |
| T-190 | Modo TV | Modo TV: abrir e sair pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-abrir-sair.json |
| T-191 | Modo TV | Modo TV: atalho #tv e F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-atalho-f5.json |
| T-192 | Modo TV | tv-busca-atras | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-busca-atras.json |
| T-193 | Modo TV | Modo TV: quadro atualiza quando a Expedição muda | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-expedicao-muda.json |
| T-194 | Modo TV | tv-foco-atras | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-foco-atras.json |
| T-195 | Modo TV | Modo TV: mês cheio em 1920x1080 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-mes-cheio-1080.json |
| T-196 | Modo TV | Modo TV: mês cheio em 1536x864 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-mes-cheio-864.json |
| T-197 | Modo TV | Modo TV: sem lançamento | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-sem-lancamento.json |
| T-198 | Modo TV | Modo TV: setas, espaço e troca sozinha | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/tv-teclas.json |
| T-199 | Modo TV | diabo-tv-ctrlz | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-tv-ctrlz.json |
| T-200 | Modo TV | diabo-tv-voltar-apaga | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-tv-voltar-apaga.json |
| T-201 | Modo TV | diabo-tv-voltar-delete | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-tv-voltar-delete.json |
| T-202 | Expedição | diabo-esc-pntxt | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-esc-pntxt.json |
| T-203 | Painel da expedição | diabo-mapa-ilha | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-mapa-ilha.json |
| T-204 | Painel da expedição | diabo-mapa-foco-alerta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-mapa-foco-alerta.json |
| T-205 | Modo TV | diabo-tv-janela-sair | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-tv-janela-sair.json |
| T-206 | Expedição | diabo-delete-outra-tela | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-delete-outra-tela.json |
| T-207 | Expedição | juiz-botao-depois-delete | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/juiz-botao-depois-delete.json |
| T-208 | Expedição | juiz-botao-depois-enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/juiz-botao-depois-enter.json |
| T-209 | Expedição | auditor-painel-grupo-misto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/auditor-painel-grupo-misto.json |
| T-210 | Expedição | auditor-puxar-outro-dia | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/auditor-puxar-outro-dia.json |
| T-211 | Expedição | auditor-importar-memoria-soma | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/auditor-importar-memoria-soma.json |
| T-212 | Expedição | auditor-conf-peso-sem-pesos | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/auditor-conf-peso-sem-pesos.json |
| T-213 | Expedição | auditor-planilha-mes-aberto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/auditor-planilha-mes-aberto.json |
| T-214 | Modo TV | diabo-tv-janela | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/diabo-tv-janela.json |
| T-215 | Expedição | auditor-equipe-tirar-nome | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R05/auditor-equipe-tirar-nome.json |
| T-216 | Divergências | Divergências: ctrlz | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-ctrlz.json |
| T-217 | Divergências | Divergências: enter-duplo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-enter-duplo.json |
| T-218 | Divergências | Divergências: erro-absurdo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-erro-absurdo.json |
| T-219 | Divergências | Divergências: erro-letra | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-erro-letra.json |
| T-220 | Divergências | Divergências: erro-milhar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-erro-milhar.json |
| T-221 | Divergências | Divergências: esc | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-esc.json |
| T-222 | Divergências | Divergências: f5-meio | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-f5-meio.json |
| T-223 | Divergências | Divergências: f5-salvo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-f5-salvo.json |
| T-224 | Divergências | Divergências: filtros | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-filtros.json |
| T-225 | Divergências | Divergências: lancar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-lancar.json |
| T-226 | Divergências | Divergências: painel-exportar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-painel-exportar.json |
| T-227 | Divergências | Divergências: tab-preso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-tab-preso.json |
| T-228 | Divergências | Divergências: ver-editar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/divergencias-ver-editar.json |
| T-229 | Controle de pedidos | Controle de pedidos: abas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-abas.json |
| T-230 | Controle de pedidos | Controle de pedidos: atendimento-parcial | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-atendimento-parcial.json |
| T-231 | Controle de pedidos | Controle de pedidos: busca | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-busca.json |
| T-232 | Controle de pedidos | Controle de pedidos: contas | passou | válido | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-contas.json |
| T-233 | Controle de pedidos | Controle de pedidos: desfazer | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-desfazer.json |
| T-234 | Controle de pedidos | Controle de pedidos: envio | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-envio.json |
| T-235 | Controle de pedidos | Controle de pedidos: f5 imediato | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-f5-imediato.json |
| T-236 | Controle de pedidos | Controle de pedidos: f5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-f5.json |
| T-237 | Controle de pedidos | Controle de pedidos: filtro-teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-filtro-teclado.json |
| T-238 | Controle de pedidos | Controle de pedidos: fora-do-padrao | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-fora-do-padrao.json |
| T-239 | Controle de pedidos | Controle de pedidos: hoje-depois-de-enviar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-hoje-depois-de-enviar.json |
| T-240 | Controle de pedidos | Controle de pedidos: importar-substitui | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-importar-substitui.json |
| T-241 | Controle de pedidos | Controle de pedidos: importar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-importar.json |
| T-242 | Controle de pedidos | Controle de pedidos: planilha | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C1-R06/cpedidos-planilha.json |
| T-243 | Divergências | Divergências: linha, Espaço, Esc e Salvar voltam à linha | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-linha-salvar-volta.json |
| T-244 | Divergências | Divergências: Enter duas vezes na linha não altera o registro | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-enter-duplo-linha.json |
| T-245 | Divergências | Divergências: excluir pela linha só com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-excluir-linha.json |
| T-246 | Divergências | Divergências: editar, Usar e digitar o Recebido troca o valor | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-usar-em-edicao.json |
| T-247 | Expedição | Expedição: Tab depois do KG da última loja não volta à anterior | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-expedicao-tab-ultimo.json |
| T-248 | Divergências | Divergências: Enter duplo em Salvar e lançar outro não grava duas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-salvar-e-outro-duplo.json |
| T-249 | Divergências | diabo tab ultimo divergencias | passou | válido | C2-R01 | .tribunal/cenarios/C1-R06/diabo-tab-divergencias.json |
| T-250 | Expedição | Tab no último campo: expedicao | passou | válido | C2-R01 | .tribunal/cenarios/C1-R06/diabo-tab-expedicao.json |
| T-251 | Relatórios | Tab no último campo: relatorios | invalido | refazer | C1-R06 | .tribunal/cenarios/C1-R06/diabo-tab-relatorios.json |
| T-252 | Separação das lojas | Tab no último campo: separacao | invalido | refazer | C1-R06 | .tribunal/cenarios/C1-R06/diabo-tab-separacao.json |
| T-253 | Contagem de paletes | Contagem: letra digitada por engano sobre um número já lançado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-apaga-letra.json |
| T-254 | Contagem de paletes | Contagem: contagem de 8 lojas e 2 caminhões só com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-caminho.json |
| T-255 | Contagem de paletes | Contagem: 'Conferido por' do crachá continua depois de lançar paletes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-conferido-por.json |
| T-256 | Contagem de paletes | Contagem: Ctrl+Z desfaz a última quantidade | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-ctrlz.json |
| T-257 | Contagem de paletes | Contagem: depois do Novo dia a tela mostra o turno novo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-dia-novo.json |
| T-258 | Contagem de paletes | Contagem: digitar o Dia do turno algarismo por algarismo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-dia.json |
| T-259 | Contagem de paletes | Contagem: letra, vírgula, negativo e absurdo em Paletes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-erros-paletes.json |
| T-260 | Contagem de paletes | Contagem: Esc desfaz o que está sendo digitado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-esc.json |
| T-261 | Contagem de paletes | Contagem: F5 com o segundo número digitado e sem Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-f5.json |
| T-262 | Contagem de paletes | Contagem: + Colaborador pelo teclado deve levar ao campo novo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-frig-botao.json |
| T-263 | Contagem de paletes | Contagem: Frigorífico, digitar nome, Tab, 4 pallets | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-frig-tab.json |
| T-264 | Contagem de paletes | Contagem: nome digitado errado ou ambíguo em Contou | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-nomes.json |
| T-265 | Contagem de paletes | Contagem: três PDFs pelo teclado | invalido | refazer | C1-R07 | .tribunal/cenarios/C1-R07/contagem-pdfs.json |
| T-266 | Contagem de paletes | Contagem: Quem contou (todas) escolhido digitando o nome | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-todos-digitando.json |
| T-267 | Contagem de paletes | Contagem: Quem contou (todas) escolhido com as setas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-todos-setas.json |
| T-268 | Contagem de paletes | Contagem: Tab a partir do cabeçalho depois de usar Quem contou (todas) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-todos-tab.json |
| T-269 | Contagem de paletes | Contagem: + Caminhão pelo teclado leva ao caminhão novo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-viagem-botao.json |
| T-270 | Contagem de paletes | Contagem: loja que não existe e loja repetida em dois caminhões | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/contagem-viagem-erros.json |
| T-271 | Inventário | Inventário: Ctrl+Z depois de trabalho na Pesagem | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-ctrlz.json |
| T-272 | Inventário | Inventário: erros de digitação | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-erros.json |
| T-273 | Inventário | Inventário: repetir, excluir e desfazer | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-excluir.json |
| T-274 | Inventário | Inventário: PDF, planilha, folha em branco, guardar e reabrir | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-exportar.json |
| T-275 | Inventário | Inventário: F5 logo depois de digitar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-f5-imediato.json |
| T-276 | Inventário | Inventário: trazer da planilha pelo teclado e F5 no meio da digitação | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-importar-f5.json |
| T-277 | Inventário | Inventário: lançar 3 pallets pelo teclado e conferir as contas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-lancar.json |
| T-278 | Inventário | Inventário: setas, Enter e Esc nas células | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/inventario-setas.json |
| T-279 | Rendimento carne | Rendimento: calcular um traseiro, salvar, PDF, F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-calculo.json |
| T-280 | Rendimento carne | Rendimento: Ctrl+Z depois de apagar um corte e de digitar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-ctrlz.json |
| T-281 | Rendimento carne | Rendimento: Enter duas vezes no × do corte | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-enter-duplo.json |
| T-282 | Rendimento carne | Rendimento: erros de digitação nos campos | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-erros.json |
| T-283 | Rendimento carne | Rendimento: corte sem Quem separou e loja que não existe | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-lancar-parcial.json |
| T-284 | Rendimento carne | Rendimento: lançar na Expedição, atualizar, tirar, excluir corte e desfazer | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-lancar.json |
| T-285 | Rendimento carne | Rendimento: ponto de milhar no peso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-milhar.json |
| T-286 | Rendimento carne | Rendimento: letra no preço de venda apaga o preço | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-preco-letra.json |
| T-287 | Rendimento carne | Rendimento: trocar de peça com cálculo digitado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/rendimento-trocar.json |
| T-288 | Contagem de paletes | Diabo: viagem-tab | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-viagem-tab.json |
| T-289 | Contagem de paletes | Diabo: grade-tab | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-grade-tab.json |
| T-290 | Contagem de paletes | Diabo: frig-tab | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-frig-tab.json |
| T-291 | Contagem de paletes | Diabo: todos-esc | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-todos-esc.json |
| T-292 | Contagem de paletes | Diabo: todos-mouse-celula | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-todos-mouse-celula.json |
| T-293 | Contagem de paletes | Diabo: todos-mouse-botao | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-todos-mouse-botao.json |
| T-294 | Contagem de paletes | Diabo: todos-tab-sai | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-todos-tab-sai.json |
| T-295 | Contagem de paletes | Diabo: todos-ctrlk | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-todos-ctrlk.json |
| T-296 | Rendimento carne | Diabo: rend-intacto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-rend-intacto.json |
| T-297 | Rendimento carne | Diabo: rend-sem-peso | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-rend-sem-peso.json |
| T-298 | Rendimento carne | Diabo: rend-trocar-enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R07/diabo-rend-trocar-enter.json |
| T-299 | Rendimento carne | Diabo: rend-enter-x | invalido | refazer | C1-R07 | .tribunal/cenarios/C1-R07/diabo-rend-enter-x.json |
| T-300 | Contagem de paletes | Diabo: data-tab-sai | invalido | refazer | C1-R07 | .tribunal/cenarios/C1-R07/diabo-data-tab-sai.json |
| T-301 | Divergências | diabo-nome-repetido | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R06/diabo-nome-repetido.json |
| T-302 | Banco de tara e paletização | Cadastros: adicionar tara só com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-adicionar.json |
| T-303 | Banco de tara e paletização | Cadastros: janela Adicionar tara, digitar direto e Enter duplo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-adicionar-enter.json |
| T-304 | Banco de tara e paletização | Cadastros: Apagar linha e Ctrl+Z | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-apagar-desfazer.json |
| T-305 | Banco de tara e paletização | Cadastros: desfazer o Apagar saindo do campo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-apagar-desfazer-fora-campo.json |
| T-306 | Banco de tara e paletização | Cadastros: baixar backup só com teclado | invalido | refazer | C1-R08 | .tribunal/cenarios/C1-R08/cadastros-backup-baixar.json |
| T-307 | Banco de tara e paletização | Cadastros: busca com duas palavras | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-busca.json |
| T-308 | Banco de tara e paletização | Cadastros: busca sem acento | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-busca-acento.json |
| T-309 | Banco de tara e paletização | Cadastros: erro de digitação no Banco de tara | invalido | refazer | C1-R08 | .tribunal/cenarios/C1-R08/cadastros-erro-edicao.json |
| T-310 | Banco de tara e paletização | Cadastros: F5 com número digitado e sem sair da célula | passou | válido | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-f5-no-campo.json |
| T-311 | Banco de tara e paletização | Cadastros: importar planilha com poucas linhas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-importar-planilha.json |
| T-312 | Banco de tara e paletização | Cadastros: importar planilha com a aba Banco de tara só com cabeçalho | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-importar-vazia.json |
| T-313 | Banco de tara e paletização | Cadastros: Memória de produtos, Esquecer e desfazer | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-memoria-esquecer.json |
| T-314 | Banco de tara e paletização | Cadastros: Carregar amarração do arquivo e Juntar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-paletizacao-arquivo.json |
| T-315 | Banco de tara e paletização | Cadastros: Paletização, erro de digitação e Ctrl+Z | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-paletizacao.json |
| T-316 | Banco de tara e paletização | Cadastros: Adicionar tara de código+fornecedor que já existe, com dados errados | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-repetido.json |
| T-317 | Banco de tara e paletização | Cadastros: restaurar o backup baixado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/cadastros-restaurar-backup.json |
| T-318 | Médias de caixa | Médias: atualizar a partir da pesagem, F5 e gráfico | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/medias-atualizar.json |
| T-319 | Médias de caixa | Médias: Ctrl+Z depois de atualizar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/medias-ctrlz.json |
| T-320 | Médias de caixa | Médias: Enter Enter de novo no mesmo dia | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/medias-duas-vezes.json |
| T-321 | Médias de caixa | Médias: botão sem nada pesado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/medias-sem-pesagem.json |
| T-322 | Sistema de pontuação | pontuacao-ctrlz | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-ctrlz.json |
| T-323 | Sistema de pontuação | pontuacao-ctrlz-real | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-ctrlz-real.json |
| T-324 | Sistema de pontuação | pontuacao-ctrlz-junto | invalido | refazer | C1-R08 | .tribunal/cenarios/C1-R08/pontuacao-ctrlz-junto.json |
| T-325 | Sistema de pontuação | pontuacao-erros | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-erros.json |
| T-326 | Sistema de pontuação | pontuacao-f5-imediato | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-f5-imediato.json |
| T-327 | Sistema de pontuação | pontuacao-funcoes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-funcoes.json |
| T-328 | Sistema de pontuação | pontuacao-historico | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-historico.json |
| T-329 | Sistema de pontuação | pontuacao-mudar-regra | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-mudar-regra.json |
| T-330 | Sistema de pontuação | pontuacao-padrao-antigo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-padrao-antigo.json |
| T-331 | Sistema de pontuação | pontuacao-padrao-janela | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/pontuacao-padrao-janela.json |
| T-332 | Colaboradores | colaboradores-busca-pessoa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/colaboradores-busca-pessoa.json |
| T-333 | Colaboradores | colaboradores-diaadia | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/colaboradores-diaadia.json |
| T-334 | Colaboradores | colaboradores-numeros | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/colaboradores-numeros.json |
| T-335 | Colaboradores | colaboradores-periodo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/colaboradores-periodo.json |
| T-336 | Colaboradores | colaboradores-pessoa-nova | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/colaboradores-pessoa-nova.json |
| T-337 | Relatórios | relatorios-exportar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/relatorios-exportar.json |
| T-338 | Relatórios | relatorios-secoes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/relatorios-secoes.json |
| T-339 | Relatórios | relatorios-semana | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/relatorios-semana.json |
| T-340 | Relatórios | relatorios-texto-f5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R08/relatorios-texto-f5.json |
| T-341 | Relatórios | relatorios-texto-velho | invalido | refazer | C1-R08 | .tribunal/cenarios/C1-R08/relatorios-texto-velho.json |
| T-342 | Banco de tara e paletização | Backup: baixar com turnos guardados | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/backup-baixar-meses.json |
| T-343 | Banco de tara e paletização | Backup: fazer copia agora | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/backup-copia-agora.json |
| T-344 | Banco de tara e paletização | Backup: desfazer um Novo dia pela copia Antes de | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/backup-desfazer-novodia.json |
| T-345 | Banco de tara e paletização | Backup: arquivo cortado ou de outro app nao muda nada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/backup-estragado.json |
| T-346 | Banco de tara e paletização | Backup: arquivo sem dados nao pode ser restaurado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/backup-incompleto.json |
| T-347 | Histórico de dias | Backup: Ctrl+Z depois de restaurar a copia | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/backup-restaurar-ctrlz.json |
| T-348 | Histórico de dias | Historico: abrir turno antigo, Ctrl+Z, F5 | passou | válido | - | .tribunal/cenarios/C1-R09/historico-abrir-antigo.json |
| T-349 | Histórico de dias | Historico: trocar o mes pelas setas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/historico-mes.json |
| T-350 | Histórico de dias | Historico: ver produtos e Descartar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/historico-ver-descartar.json |
| T-351 | Triagem | Novo dia completo so com teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/novodia-completo.json |
| T-352 | Segurança e login | Seguranca: abas e nivel de cargo pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-abas-cargos.json |
| T-353 | Segurança e login | Seguranca: ativar o login | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-ativar.json |
| T-354 | Segurança e login | Seguranca: novo codigo de recuperacao por Enter e Esc | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-codigo-novo.json |
| T-355 | Segurança e login | Seguranca: criar pessoa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-criar-usuario.json |
| T-356 | Segurança e login | Seguranca: Ctrl+Z no Painel como encarregado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-ctrlz-painel.json |
| T-357 | Segurança e login | Seguranca: destravar numa tela de so ver | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-destravar-so-ver.json |
| T-358 | Segurança e login | Seguranca: Esqueci a senha pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-esqueci.json |
| T-359 | Segurança e login | Seguranca: peso continua apos F5 e login | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-f5-pesagem.json |
| T-360 | Segurança e login | Seguranca: permissoes de uma pessoa e desligar o login | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-permissoes-desligar.json |
| T-361 | Segurança e login | Seguranca: botoes da tabela de pessoas | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-pessoas-botoes.json |
| T-362 | Segurança e login | Seguranca: trava automatica na Pesagem | passou | válido | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-trava-automatica.json |
| T-363 | Segurança e login | Seguranca: trava automatica com janela aberta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-trava-com-janela.json |
| T-364 | Segurança e login | Seguranca: trava com o treinamento aberto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-trava-durante-treino.json |
| T-365 | Segurança e login | Seguranca: travar, errar a senha e trocar de usuario | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-travar-entrar.json |
| T-366 | Segurança e login | Seguranca: encarregado troca a propria senha | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R09/seguranca-trocar-minha-senha.json |
| T-367 | App inteiro (menu, barra de cima, busca, login, tema) | Turno inteiro só com teclado | passou | válido | C2-R02 | .tribunal/cenarios/C1-R10/turno-completo.json |
| T-368 | Pesagem | Turno: letra no Peso bruto e Enter | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/turno-peso-letra.json |
| T-369 | Controle de pedidos | Turno: item fora da pré no Controle de pedidos | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/turno-cp-fora.json |
| T-370 | Expedição | Turno: escolher a Coluna do Lançar por colaborador digitando | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/turno-exp-coluna.json |
| T-371 | Contagem de paletes | Turno: Tabs da Contagem até o 1º caminhão | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/turno-contagem-caminho.json |
| T-372 | Expedição | Diabo: trocar a Coluna várias vezes e Lançar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/diabo-exp-troca.json |
| T-373 | Contagem de paletes | Diabo: PageDown logo depois de digitar os paletes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/diabo-pagedown-digitou.json |
| T-374 | Contagem de paletes | Diabo: PageDown depois de digitar troca o número de paletes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/diabo-pagedown-troca-numero.json |
| T-375 | Contagem de paletes | Diabo: PageUp logo depois de digitar as lojas do caminhão | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/diabo-pageup-digitou.json |
| T-376 | Pesagem | Diabo: seta para a direita depois do erro | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/diabo-peso-seta.json |
| T-377 | Pesagem | Diabo: Esc, Ctrl+Z, Ctrl+K e F5 com peso inválido | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R10/diabo-peso-saidas.json |
| T-378 | Pesagem | Diabo: letra no Peso da cx e Ctrl+K com peso inválido | invalido | refazer | C1-R10 | .tribunal/cenarios/C1-R10/diabo-peso-outras-colunas.json |
| T-379 | Empilhador | C1-R11 ajudante: dois nomes, repetido, negativo, enorme | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/diabo-ajudante.json |
| T-380 | Pallets 3D | C1-R11 estimativa de paletes sem 'desceram' e ajuda em dia fechado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/diabo-estimativa-e-dia-fechado.json |
| T-381 | Folhas e PDFs | C1-R11 folha do empilhador antes das caixas que desceram | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/diabo-folha-sem-divisao.json |
| T-382 | Modo TV | C1-R11 modo TV quadros | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/diabo-tv-quadros.json |
| T-383 | Empilhador | Empilhador: Enter no nome e no número do ajudante | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-enter.json |
| T-384 | Empilhador | Empilhador: erros no 'Pallets puxados' | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-erros.json |
| T-385 | Empilhador | Empilhador: F5 com o número ainda no campo | invalido | refazer | C1-R11 | .tribunal/cenarios/C1-R11/empilhador-ajudante-f5-no-meio.json |
| T-386 | Empilhador | Empilhador: ajudante com nome fora da equipe | invalido | refazer | C1-R11 | .tribunal/cenarios/C1-R11/empilhador-ajudante-nome-fora.json |
| T-387 | Empilhador | Novo dia limpa o quadro e guarda os pontos do ajudante | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-novo-dia.json |
| T-388 | Empilhador | Painel de Expedição: coluna 'Ajuda ao empilhador' e detalhe | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-placar.json |
| T-389 | Empilhador | Empilhador: quadro 'Quem ajudou' e pontos (1 por palete + 1 por organizar) | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-pontos.json |
| T-390 | Empilhador | Pontuação: valor do ponto do ajudante é editável | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-regra.json |
| T-391 | Empilhador | Empilhador: Enter, setas, apagar linha e Ctrl+Z no quadro de ajudantes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/empilhador-ajudante-teclas.json |
| T-392 | Folhas e PDFs | Folhas: páginas de continuação dizem a loja | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/folhas-continuacao-loja.json |
| T-393 | Folhas e PDFs | Ctrl+P na Memória com lote suspeito pede conferência antes | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/folhas-ctrl-p-memoria-confere.json |
| T-394 | Folhas e PDFs | Ctrl+P com uma loja escolhida imprime só a página dela; fora de Folhas o app não intercepta | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/folhas-ctrl-p-uma-loja.json |
| T-395 | Folhas e PDFs | Ctrl+P sem pedido avisa | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/folhas-ctrl-p-vazio.json |
| T-396 | Folhas e PDFs | Folhas e PDFs: Ctrl+P põe as páginas da folha em #impArea | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/folhas-ctrl-p.json |
| T-397 | Folhas e PDFs | Folha do Empilhador sai só com a quantidade dividida entre as lojas | passou | válido | - | .tribunal/cenarios/C1-R11/folhas-empilhador-dividido.json |
| T-398 | App inteiro (menu, barra de cima, busca, login, tema) | Alt+L trava a tela na hora, grava o que estava no campo e volta com a senha | passou | válido | C2-R01 | .tribunal/cenarios/C1-R11/geral-alt-l-com-senha.json |
| T-399 | App inteiro (menu, barra de cima, busca, login, tema) | Alt+L sem login avisa e não tira o foco | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/geral-alt-l-sem-senha.json |
| T-400 | Médias de caixa | medias-apagar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-apagar.json |
| T-401 | Médias de caixa | medias-corrigir | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-corrigir.json |
| T-402 | Médias de caixa | medias-enorme | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-enorme.json |
| T-403 | Médias de caixa | medias-geral | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-geral.json |
| T-404 | Médias de caixa | medias-liquido-maior | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-liquido-maior.json |
| T-405 | Médias de caixa | medias-ponto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-ponto.json |
| T-406 | Médias de caixa | medias-texto | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-texto.json |
| T-407 | Médias de caixa | medias-vazio | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-vazio.json |
| T-408 | Médias de caixa | medias-zero | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/medias-zero.json |
| T-409 | Memória de cálculo | memoria-mesma-data | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/memoria-mesma-data.json |
| T-410 | Memória de cálculo | memoria-reimprimir | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/memoria-reimprimir.json |
| T-411 | Memória de cálculo | memoria-responsavel | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/memoria-responsavel.json |
| T-412 | Pallets 3D | Pallets 3D: valor inválido em 'Paletes que cabem no caminhão' | invalido | refazer | C1-R11 | .tribunal/cenarios/C1-R11/pallets-caminhao-erros.json |
| T-413 | Pallets 3D | Pallets 3D: capacidade do caminhão fica depois do F5 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/pallets-caminhao-f5.json |
| T-414 | Pallets 3D | Pallets 3D: visão por loja, caminhão de 15 (editável), aviso de risco e Tab para sair do campo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/pallets-caminhao.json |
| T-415 | Pallets 3D | Pallets 3D: legenda ao lado sem tampar o desenho | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/pallets-legenda.json |
| T-416 | Pesagem | Memória: o atalho leva ao campo errado; digitar o certo substitui o valor | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/peso-atalho-do-lote-nao-seleciona.json |
| T-417 | Pesagem | Pesagem e Memória: lista para conferir e atalho até o campo | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/peso-lista-antes-da-memoria.json |
| T-418 | Pesagem | Pesagem: aceitar e desfazer o peso estranho pelo teclado | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/peso-sem-media-aceitar.json |
| T-419 | Pesagem | Pesagem sem média: metade e dobro do kg da caixa do cadastro | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/peso-sem-media-limites.json |
| T-420 | Relatórios | relatorios-aviso-velho | passou | - | C2-R02 | .tribunal/cenarios/C1-R11/relatorios-aviso-velho.json |
| T-421 | Relatórios | relatorios-sem-parenteses | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/relatorios-sem-parenteses.json |
| T-422 | Relatórios | relatorios-voltar-auto | passou | - | C2-R02 | .tribunal/cenarios/C1-R11/relatorios-voltar-auto.json |
| T-423 | Rendimento carne | rendimento-largura-1280 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/rendimento-largura-1280.json |
| T-424 | Rendimento carne | rendimento-largura-1536 | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/rendimento-largura-1536.json |
| T-425 | Segurança e login | travar-alt-l | passou | válido | C2-R01 | .tribunal/cenarios/C1-R11/travar-alt-l.json |
| T-426 | Segurança e login | travar-busca-ligada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/travar-busca-ligada.json |
| T-427 | Segurança e login | travar-desligada | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/travar-desligada.json |
| T-428 | Triagem | Triagem: Ctrl+Enter vai ao próximo pendente | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-ctrl-enter-basico.json |
| T-429 | Triagem | Triagem: Ctrl+Enter em produto com 'faltam N cx' põe o cursor nas Caixas que desceram | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-ctrl-enter-faltam-cx.json |
| T-430 | Triagem | Triagem: resolver pendentes só com Ctrl+Enter e Tab | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-ctrl-enter-turno.json |
| T-431 | Triagem | Triagem: quantos Tab do cursor do Ctrl+Enter até as Caixas que desceram | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-faltam-cx-quantos-tab.json |
| T-432 | Triagem | Triagem: Novo dia com mais de 6 sem classificar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-novo-dia-9-sem-classificar.json |
| T-433 | Triagem | Triagem: Novo dia avisa os produtos sem classificar | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-novo-dia-sem-classificar.json |
| T-434 | Triagem | Triagem: setas entre botões dos cartões | passou | robô (regressão) | C2-R01 | .tribunal/cenarios/C1-R11/triagem-setas.json |
| T-435 | Modo TV | tv-cheio-1366 | invalido | refazer | C1-R11 | .tribunal/cenarios/C1-R11/tv-cheio-1366.json |
| T-436 | Modo TV | tv-cheio-1920 | invalido | refazer | C1-R11 | .tribunal/cenarios/C1-R11/tv-cheio-1920.json |
| T-437 | Contagem de paletes | Contagem aberta desde o Novo dia: o primeiro número da noite seguinte vai para o dia certo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-contagem-tela-aberta.json |
| T-438 | Triagem | Atacado antes da pré: amarração do atacado não muda memória nem paletização do produto | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-atacado-antes-amarracao.json |
| T-439 | Triagem | Atacado com o código da linguiça (529433) num dia, com amarração preenchida; Novo dia; no dia seguinte a pré traz a… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-atacado-hoje-pre-amanha.json |
| T-440 | Triagem | Atacado antes da pré: Caixas que desceram, Quem desceu e Conferido ficam no atacado | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/tri-atacado-antes-caixas-desceram.json |
| T-441 | Triagem | Atacado importado antes da pré, com a loja 7 do atacado posta "fora hoje": quando a pré chega com o mesmo código… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-atacado-antes-loja-fora.json |
| T-442 | Triagem | Atacado com o código 801224 marcado "Não separar" na Triagem antes da pré; quando a pré chega, o atacado tem de… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-atacado-antes-nao-separar.json |
| T-443 | Separação das lojas | Item fora da pré sem Un. por caixa: digita 3 caixas, Tab, 20 unidades, Enter — as 3 caixas não podem sumir do campo… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-fora-caixas-e-unidades-sem-uncx.json |
| T-444 | Pedidos de atacado | Loja 7 posta "fora hoje" na Triagem: a linha dela em Pedidos de atacado continua inteira e a caixa digitada (6) grava | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-loja-fora-hoje-editar.json |
| T-445 | Separação das lojas | Item fora da pré lançado com 244 unidades e 8 por caixa; ao corrigir para 12 por caixa em Editar, as 244 unidades… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-fora-editar-un-por-caixa.json |
| T-446 | Triagem | Pré com o mesmo produto em duas linhas (120 + 30) importada duas vezes sem mudança nenhuma: não pode abrir "PDF com… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-linha-repetida-reimportar.json |
| T-447 | Triagem | Atacado: sem Unidades por caixa na Triagem, e 12 já gravado não muda as 7 caixas | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-un-por-caixa-12.json |
| T-448 | Triagem | Atacado: Caixas que desceram aceita 6,5 e 4,5 e recusa 6,3 | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-caixas-desceram-meia.json |
| T-449 | Pedidos de atacado | Folha de separação e folha do Empilhador em PDF com meia caixa: gerar pelo teclado; no papel tem de sair 2,5 e 0,5… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-folha-meia-caixa.json |
| T-450 | Pedidos de atacado | PDF com 2,5 + 7,25 + 0,5 = 10,25 cx: o total e a soma por loja têm de ser iguais no atacado, Triagem, Empilhador,… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-meia-caixa-contas.json |
| T-451 | Pedidos de atacado | Atacado de 6,5 cx com 6 que desceram: o alerta do Painel diz "Faltam 0,5 cx", com vírgula | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-painel-faltam-meia.json |
| T-452 | Triagem | Triagem, Dividir por loja do atacado com meia caixa: a coluna "Pelo pedido" + ajuste tem de dar a coluna "Caixas" | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-divisao-pelo-pedido.json |
| T-453 | Triagem | PDF revisado, "Manter as antigas" e depois Esc: o pedido fica como estava e a mensagem não pode ficar verde dizendo… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-revisado-manter.json |
| T-454 | Triagem | Depois de "Usar as quantidades novas", Ctrl+Z na Triagem não desfaz a importação (decisão do dono, F-023) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-revisado-ctrlz.json |
| T-455 | Triagem | Painel vazio → Importar PDFs: depois de importar o cursor tem de ficar na Triagem (no botão de importar ou no 1º… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-importar-pelo-painel-foco.json |
| T-456 | Painel do dia | Painel sem pedido: Importar PDFs e desistir da escolha de arquivo: onde fica o cursor e quantas teclas para tentar… | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/painel-importar-cancelar.json |
| T-457 | Painel do dia | Painel sem pedido: "Começar o turno" → Importar PDFs com Enter abre a escolha de arquivo e importa; com pedido o… | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/painel-comecar-turno.json |
| T-458 | Expedição | De madrugada (03:30), depois do Novo dia, entra o pedido da próxima noite; a pessoa responde "É o mesmo turno" por… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-dia-fechado.json |
| T-459 | Controle de pedidos | Corrigir a data do Turno depois de o dia já ter ido para o Controle de pedidos: o mesmo pedido não pode ficar nos… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-controle-pedidos.json |
| T-460 | Expedição | KG apagado à mão e trazido de volta com "Puxar do dia do app": depois disso, pesar mais um lote da loja tem que… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-apagado-puxar.json |
| T-461 | Expedição | KG digitado na loja errada (loja 2, ainda não pesada) e apagado na hora: quando a loja 2 é pesada depois, o KG dela… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-apagado-engano.json |
| T-462 | Divergências | A planilha de Divergências exportada pelo app volta num PC sem dados com as 5 reclamações iguais, inclusive as duas… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/div-ida-volta.json |
| T-463 | Divergências | Uma reclamação trazida da planilha sem GTIN é aberta e salva (o app completa o GTIN sozinho); trazer a mesma… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/div-repetir-editada.json |
| T-464 | Expedição | KG 24.925: a pergunta abre; Enter no 1º botão grava 24,925; Tab até o 2º botão grava 24.925; Esc não grava e mantém… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-ponto-botoes.json |
| T-465 | Rendimento carne | Rendimento: segunda peça na mesma noite pergunta se é outra e as duas ficam | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-segunda-peca.json |
| T-466 | Expedição | KG 24.925 e seta para baixo (o jeito de descer a coluna): a pergunta abre, a resposta grava na loja certa e o que se… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-ponto-seta.json |
| T-467 | Expedição | Depois de responder à pergunta do KG 24.925, quantas teclas para voltar ao KG da loja seguinte (medida do esforço) | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-ponto-voltar.json |
| T-468 | Inventário | Inventário: fornecedor FC digitado à mão e depois o código corrigido (111 → 222, que tem FC no banco): o fornecedor… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rel-inventario-fornecedor-digitado.json |
| T-469 | Expedição | Lote com peso líquido negativo: Painel, Controle, Relatórios e Expedição com a mesma conta | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/rel-negativo-telas.json |
| T-470 | Segurança e login | Tela de entrar: F5 com o cursor na senha mantém o turno e os cadastros | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-na-tela-de-entrar.json |
| T-471 | Pedidos de atacado | Adicionar loja com 7,3 cx: o campo Caixas da tabela recusa (só inteiro ou meia); o Adicionar loja tem de recusar também | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-adicionar-caixa-quebrada.json |
| T-472 | Pedidos de atacado | Adicionar loja 7 (desmarcada): Cancelar e Esc não mudam nada e o cursor volta para o campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-adicionar-desmarcada-cancelar.json |
| T-473 | Pedidos de atacado | Adicionar loja 7 (desmarcada, com 4 cx) com 3 cx: pergunta; "Ficar com 3" deixa 3 cx | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-adicionar-desmarcada-ficar.json |
| T-474 | Pedidos de atacado | Adicionar loja 7 (desmarcada, com 4 cx) com 3,5 cx: "Somar" dá 7,5 cx na Separação | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-adicionar-desmarcada-somar.json |
| T-475 | Pedidos de atacado | Loja 7 fora hoje na Triagem: Adicionar 3 cx para ela no atacado tem de avisar ou voltar a separar; não pode aceitar… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-adicionar-loja-fora-hoje.json |
| T-476 | Triagem | Atacado de 7 cx (2,5 + 4 + 0,5): desceram 6; a divisão entre as lojas soma 6, o Painel diz "Faltam 1 cx" e a tela, o… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-caixas-desceram-menos.json |
| T-477 | Pedidos de atacado | Pedidos de atacado: 2,5 digitado em Caixas e F5 na hora, sem sair do campo: o número continua depois de recarregar | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/atac-f5-no-campo.json |
| T-478 | Pedidos de atacado | Caixas por loja: 0,5 · 2,5 · 2.5 (ponto) entram; 7,3 e 2,25 são recusadas com aviso; o campo mostra o número com vírgula | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-meia-caixa-digitar.json |
| T-479 | Triagem | Atacado com meia caixa e uma caixa a menos (desceram 6 de 7): nenhuma loja pode receber mais do que pediu enquanto… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-meia-dividir-mais-que-pediu.json |
| T-480 | Pedidos de atacado | Produto do atacado marcado Não separar na Triagem: Pedidos de atacado não pode dizer "Vai separar: 7 cx" | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-nao-separar-hoje.json |
| T-481 | Expedição | KG apagado à mão na Expedição tem que continuar apagado depois de mexer na Pesagem de outra loja | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/apagado.json |
| T-482 | Triagem | Rodada às cegas: atacado antes da pre | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/atacado-antes-da-pre.json |
| T-483 | Pedidos de atacado | atacado-fora-da-loja | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/atacado-fora-da-loja.json |
| T-484 | Triagem | Rodada às cegas: caixa quebrada | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/caixa-quebrada.json |
| T-485 | Expedição | Corrigir a data do Turno depois de pesar não pode deixar o peso nos dois dias | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/data.json |
| T-486 | Contagem de paletes | Paletes, contou, conferiu, caminhao; folhas | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/cont-fluxo.json |
| T-487 | Divergências | A data em que foi resolvida tem que voltar da planilha | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/div-resolvido.json |
| T-488 | Divergências | A planilha com duas divergências volta com as duas num PC sem dados | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/div-importa.json |
| T-489 | Memória de cálculo | A memória tem que permitir refazer a conta à mão com embalagem de 12,5 g | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/embalagem.json |
| T-490 | Empilhador | Conferido vale para a quantidade conferida: se as caixas a descer mudam, desmarca | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/cego/emp-conferido-qtd.json |
| T-491 | Empilhador | A copia do Empilhador tem de ter os codigos validos de todos os produtos da tela, inclusive fora da pre | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/emp-copiar.json |
| T-492 | Empilhador | Quem desceu, ajudante e F5 | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/emp-fluxo.json |
| T-493 | Triagem | Rodada às cegas: f5 meio | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/f5-meio.json |
| T-494 | Folhas e PDFs | Numeros das folhas com 240 un e 120 cx fora da pre | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/folhas-resumo-fora.json |
| T-495 | Folhas e PDFs | Folha de separação e do empilhador com item fora da pré | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/folha-sep.json |
| T-496 | Expedição | Duas memórias (300 kg e 200 kg) da mesma loja importadas juntas têm que somar 500 kg (os arquivos entram pela função… | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/importar_substituir.json |
| T-497 | Inventário | Trocar o código errado tem que trocar fornecedor e tara automáticos | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/inv-codigo.json |
| T-498 | Expedição | KG 24.925 digitado na Expedição não pode virar 24925 sem pergunta | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/kgponto.json |
| T-499 | Pedidos de atacado | Rodada às cegas: meia caixa editar | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/meia-caixa-editar.json |
| T-500 | Pedidos de atacado | Rodada às cegas: meia caixa | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/meia-caixa.json |
| T-501 | Expedição | Peso líquido negativo (tara de palete digitada 300 em vez de 30) não pode ir como KG para a Expedição | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/negativo.json |
| T-502 | Expedição | Ctrl+Z desfaz lançamento rápido da Expedição; Modo TV mostra o total do dia e Esc sai | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/ok_ctrlz_tv.json |
| T-503 | Memória de cálculo | PDF, resumo e Word saem pelo teclado; F5 mantém o peso; resumo confere com 250-10,8-1,62 | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/ok_documentos.json |
| T-504 | Painel do dia | Rodada às cegas: painel falta unit | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/painel-falta-unit.json |
| T-505 | Pallets 3D | A estimativa de paletes da loja 2 tem de contar ou avisar os itens fora da pre | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/pallets-fora.json |
| T-506 | Pallets 3D | Escolher produto e capacidade do caminhao pelo teclado | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/pallets-teclado.json |
| T-507 | Triagem | Rodada às cegas: peso camada | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/peso-camada.json |
| T-508 | Sistema de pontuação | Tirar um nome da equipe pelo teclado não deve mudar os pontos de um dia já lançado | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/pontos-saiu.json |
| T-509 | Triagem | Rodada às cegas: pre antes do atacado | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/pre-antes-do-atacado.json |
| T-510 | Relatórios | O % atendido do mesmo turno tem que bater entre Controle de pedidos e Relatórios | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/rel-atendimento.json |
| T-511 | Relatórios | Um item forçado fora da pré não pode aumentar o % atendido do pedido | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/rel-forapre.json |
| T-512 | Rendimento carne | Abrir um cálculo salvo não pode jogar fora, sem perguntar, o que foi digitado e não salvo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/rend-abrir.json |
| T-513 | Rendimento carne | Apagar um cálculo salvo que foi lançado deve tirar da Expedição ou avisar | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/rend-apagar.json |
| T-514 | Rendimento carne | Voltar ao padrão e relançar o mesmo cálculo não pode contar a peça duas vezes na Expedição | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/rend-padrao.json |
| T-515 | Separação das lojas | Com o filtro na Loja 30 (so atacado) os codigos copiados tem de ser os dela | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/sep-copiar-loja-atacado.json |
| T-516 | Triagem | Rodada às cegas: revisada | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/revisada-v2.json |
| T-517 | Separação das lojas | Conferir a lista copiada da loja 1 contra o que a tela mostra | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/sep-copiar-loja1.json |
| T-518 | Separação das lojas | 244 un com 8 por caixa: Separacao e Empilhador tem de mostrar o mesmo numero de caixas | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/sep-fora-quebrado.json |
| T-519 | Separação das lojas | Item de peso sem codigo, lancado pelo teclado, nao pode virar codigo inventado na copia | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/sep-peso-manual-codigo.json |
| T-520 | Separação das lojas | Mesma equipe da loja anterior nao pode registrar conferencia de saida que nao aconteceu | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/sep-mesma-equipe.json |
| T-521 | Expedição | Conf. total em “todas” num dia sem nenhuma loja atendida não pode lançar nas 32 lojas | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/cego/todas.json |
| T-522 | Triagem | Rodada às cegas: total diverge | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/total-diverge.json |
| T-523 | Triagem | Rodada às cegas: virada atacado | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/cego/virada-atacado.json |
| T-524 | Divergências | Trazer a mesma planilha duas vezes seguidas não duplica as reclamações | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/div-repetir.json |
| T-525 | Empilhador | Atacado conferido com 7 cx no Empilhador; a loja 3 passa de 2,5 para 3 em Pedidos de atacado: o Conferido cai | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-atacado-meia-conferido.json |
| T-526 | Empilhador | Conferido com a amarração antiga; a amarração muda na Triagem e a montagem dos pallets na linha do Empilhador muda:… | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-conferido-amarracao.json |
| T-527 | Empilhador | Empilhador: Ctrl+Z desfaz o Conferido | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-conferido-ctrlz.json |
| T-528 | Empilhador | Quantidade dividida entre as lojas (desceram mais e menos caixas que o pedido): o Conferido aparece marcado, conta… | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-conferido-dividido.json |
| T-529 | Empilhador | Conferido em 2 produtos; tirar a loja 1 de um deles na Triagem desmarca só esse, e o menu, o Painel e a folha contam… | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-conferido-muda-na-triagem.json |
| T-530 | Empilhador | Conferido em 2 produtos: continua marcado depois do F5, de abrir o produto na Triagem e digitar o mesmo número, de… | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-conferido-nada-mudou.json |
| T-531 | App inteiro (menu, barra de cima, busca, login, tema) | Empilhador: total dividido e o que fica no CD | passou | válido | - | .tribunal/cenarios/C2-R01/emp-contas-entre-telas.json |
| T-532 | Empilhador | Marcou o Conferido errado com Espaço e aperta Ctrl+Z na hora, com o cursor ainda na caixinha: tem de desfazer ou… | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-ctrlz-na-caixinha.json |
| T-533 | Empilhador | Item fora da pré lançado pelo teclado (5 caixas): marcar Conferido, editar para 7 caixas desmarca; salvar sem mudar… | aposentado | - | C2-R02 | .tribunal/cenarios/C2-R01/emp-fora-da-pre-conferido.json |
| T-534 | Banco de tara e paletização | Aparelho novo, sem equipe: restaurar o backup de outro PC traz a equipe, quem saiu, o conferente automático e o… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/equipe-backup-restaurar.json |
| T-535 | Expedição | Equipe cadastrada e conferente automático desligado (vazio): "Puxar do dia do app" não pode pôr o 1º nome da lista… | passou | válido | - | .tribunal/cenarios/C2-R01/equipe-puxar-sem-conferente.json |
| T-536 | Sistema de pontuação | Tirar BRUNO da equipe pelo teclado: pontos, itens e conferências de 10/12 ficam iguais no Painel da expedição, em… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/equipe-saiu-mesmos-numeros.json |
| T-537 | Expedição | Aparelho novo, sem equipe: cadastrar 3 nomes em Equipe e lojas só com teclado e lançar um item em seguida | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/equipe-vazia-cadastrar.json |
| T-538 | Expedição | Aparelho novo, sem equipe: em Lançar por colaborador não há nome para escolher; digitar as lojas e apertar Enter não… | passou | válido | - | .tribunal/cenarios/C2-R01/equipe-vazia-lancar.json |
| T-539 | App inteiro (menu, barra de cima, busca, login, tema) | Aparelho novo, sem equipe: o PDF do dia da Expedição, a folha de separação e o PDF de Relatórios baixam | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/equipe-vazia-pdfs.json |
| T-540 | Separação das lojas | Aparelho novo, sem equipe: em Separação, "escolher" quem separou a loja tem que dizer o que fazer quando não há nome… | passou | válido | - | .tribunal/cenarios/C2-R01/equipe-vazia-separacao.json |
| T-541 | App inteiro (menu, barra de cima, busca, login, tema) | Aparelho novo, sem equipe e com pedido do dia: abrir todas as telas não pode dar erro | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/equipe-vazia-telas.json |
| T-542 | Expedição | Corrigir a data do Turno com lote pesado e com FIFO, Conf. total e KG digitados à mão na Expedição do dia errado: o… | passou | válido | - | .tribunal/cenarios/C2-R01/exp-data-digitado-a-mao.json |
| T-543 | Expedição | Trocar a data do Turno 3 vezes (18 → 17 → 16 → 18) com lote pesado: o peso fica em um dia só e o total da Expedição… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-ida-volta.json |
| T-544 | Expedição | Digitar na data do Turno um dia já fechado (18/12), sem login ligado: o app recusa, avisa e nada muda nos dois dias | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-para-dia-fechado.json |
| T-545 | Expedição | Depois do Novo dia, entra o pedido da próxima noite com uma loja que não estava no dia fechado, e a pessoa escolhe… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-turno-novo-loja-nova.json |
| T-546 | Expedição | F5 no meio de digitar o KG e o Lançar por colaborador: o que já tinha Tab continua; mostra o que acontece com o que… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-f5-no-meio.json |
| T-547 | Expedição | Depois do Novo dia, entra o pedido da próxima noite e a pessoa escolhe "Turno novo" na pergunta: o dia 18 fechado… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-turno-novo.json |
| T-548 | Expedição | Importar o mesmo arquivo de memória duas vezes com "Substituir": continua 300 kg, 1 lote | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-importar-mesmo-2x-substituir.json |
| T-549 | Expedição | Importar o mesmo arquivo de memória duas vezes com "Somar": a 2ª vez não soma de novo e o aviso não pode dizer que… | passou | válido | - | .tribunal/cenarios/C2-R01/exp-importar-mesmo-2x.json |
| T-550 | Expedição | Importar 2 memórias com "Somar" numa loja que já tem 50 kg: 50 + 300 + 200 = 550 kg | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-importar-somar.json |
| T-551 | Expedição | Importar 2 memórias da mesma loja de uma vez com "Substituir": os 50 kg antigos saem e a loja 20 fica com 300 + 200… | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-importar-substituir.json |
| T-552 | Expedição | Importar 2 memórias da mesma loja, que está sem KG, com "Lançar só nas lojas sem KG": 300 + 200 = 500 kg | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-importar-vazias-dupla.json |
| T-553 | Expedição | Importar 2 memórias com "Lançar só nas lojas sem KG": a loja 20, que já tem 50 kg, fica como está; a loja 21 recebe… | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-importar-vazias.json |
| T-554 | Expedição | KG automático apagado à mão, cursor fora do campo (num botão) e Ctrl+Z: o KG volta e continua acompanhando a Pesagem | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-apagado-ctrlz-fora.json |
| T-555 | Expedição | KG automático apagado à mão e depois a data do Turno corrigida: na data nova, o KG da loja volta sozinho ou continua… | passou | válido | - | .tribunal/cenarios/C2-R01/exp-kg-apagado-data.json |
| T-556 | Expedição | Digitar o KG de 4 lojas seguidas descendo a coluna com Enter: cada número fica na sua loja | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-coluna-enter.json |
| T-557 | Expedição | Digitar o KG de 4 lojas seguidas descendo a coluna com a seta para baixo: cada número fica na sua loja | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-coluna-seta.json |
| T-558 | Expedição | Digitar o KG de 4 lojas seguidas descendo a coluna com Tab: cada número fica na sua loja | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-coluna-tab.json |
| T-559 | Expedição | KG com conta e ponto de milhar (1.130+200): tem que dar 1.330 como o 1.130 sozinho dá 1.130 (D-015), ou perguntar | passou | válido | - | .tribunal/cenarios/C2-R01/exp-kg-conta-milhar.json |
| T-560 | Expedição | KG 24.925 e Enter (e Enter de novo, como quem tem pressa): o que fica gravado | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-ponto-enter.json |
| T-561 | Expedição | KG com dois pontos (1.024.925): nenhum botão da pergunta pode gravar um valor que não é número | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-ponto-milhao.json |
| T-562 | Expedição | KG na Expedição: 9.999 e 1.130 valem milhar (D-015), 24,925 vale vinte e quatro, 10.000 pergunta; digitados em… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-ponto-valores.json |
| T-563 | Expedição | KG automático trocado à mão por outro número e depois apagado para "voltar ao automático": existe caminho pelo campo? | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-redigitar.json |
| T-564 | Expedição | "todas" em Conf. total num dia sem loja atendida: não lança nada e avisa (F-328) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-todas-sem-atendida-conf.json |
| T-565 | Segurança e login | Primeira tela: continuar sem senha só com teclado | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/primeira-tela-sem-senha.json |
| T-566 | Expedição | "todas" em Separador num dia sem loja atendida: não pode lançar item nas 32 lojas (F-328, outras colunas) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-todas-sem-atendida-itens.json |
| T-567 | Relatórios | % de atendimento em Relatórios conferido com a conta feita linha a linha do Controle de pedidos: sem o item fora da… | passou | válido | - | .tribunal/cenarios/C2-R01/rel-atendimento-conta.json |
| T-568 | Inventário | Inventário: código 111 (PRODUTO A) corrigido para 333, que o app não conhece: o nome do produto antigo não pode… | passou | válido | - | .tribunal/cenarios/C2-R01/rel-inventario-codigo-desconhecido.json |
| T-569 | Rendimento carne | Dois cálculos lançados na Expedição (124,3 kg na loja 1 e 130 kg na loja 2): apagar um dos salvos tira só o dele da… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-apagar-um-de-dois.json |
| T-570 | Segurança e login | Ativar o login: senha vazia, curta e diferente são recusadas | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-ativar-erros.json |
| T-571 | Rendimento carne | Com peso digitado e não salvo, Abrir um cálculo salvo pergunta: Esc fica com o que foi digitado, "Abrir" troca;… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-abrir-pergunta.json |
| T-572 | Contagem de paletes | Contagem na noite seguinte a um Novo dia feito antes das 6h (F-338) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-contagem-noite-seguinte.json |
| T-573 | Contagem de paletes | F5 com os paletes ainda no campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-contagem.json |
| T-574 | Contagem de paletes | F5 com os paletes ainda no campo (login ligado) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-contagem-com-login.json |
| T-575 | Expedição | F5 com o lançamento ainda no campo da Expedição | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-expedicao.json |
| T-576 | Pesagem | F5 com o peso ainda no campo (login ligado) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-peso-com-login.json |
| T-577 | Separação das lojas | F5 com a NF ainda no campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-separacao.json |
| T-578 | Pesagem | F5 com o peso ainda no campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-peso.json |
| T-579 | Pesagem | F5 com valor inválido no campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-valor-invalido.json |
| T-580 | Segurança e login | Primeira tela em 390 px, tema escuro | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-portao-390.json |
| T-581 | Triagem | F5 com as caixas que desceram ainda no campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-f5-triagem.json |
| T-582 | Segurança e login | Primeira tela: Criar senha até o login ligado, só com teclado | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-portao-criar-senha.json |
| T-583 | Segurança e login | Primeira tela: Trazer de outro PC leva ao nome da nuvem | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-portao-outro-pc.json |
| T-584 | Segurança e login | Primeira tela: Restaurar backup até o turno voltar, só com teclado | passou | válido | - | .tribunal/cenarios/C2-R01/seg-portao-restaurar.json |
| T-585 | Segurança e login | Primeira tela: Esc, Shift+Tab, Ctrl+K, Alt+L, F5 com ela aberta | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-portao-teclas.json |
| T-586 | Separação das lojas | Loja em que todos os itens foram marcados "Não separou": a barra mostra a loja, os dois botões com (0) e desligados,… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-copiar-loja-toda-nao-separou.json |
| T-587 | Separação das lojas | Atacado sem PLU no PDF (só Ref. Fornecedor 55021): "só código do sistema" — a referência do fornecedor não pode ir… | passou | válido com ressalva | - | .tribunal/cenarios/C2-R01/sep-copiar-ref-fornecedor.json |
| T-588 | Separação das lojas | Filtro em Todas: escolher a loja na própria barra, trocar com a seta e copiar; depois tirar o fora da pré da loja… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-copiar-todas-escolher-loja.json |
| T-589 | Separação das lojas | Item fora da pré, 8 por caixa: digita 50 caixas por engano, apaga o campo Caixas e salva sem mais nada: não pode… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-fora-apagar-caixas.json |
| T-590 | Separação das lojas | Item fora da pré, 8 por caixa: 244 digitado sem pausa dá 31 caixas; apagar e digitar 16 dá 2; apagar as unidades… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-fora-digitar-rapido-apagar.json |
| T-591 | Separação das lojas | Item fora da pré: 12x nas caixas e 2,5 nas unidades são recusados com aviso; 1.200 unidades valem mil e duzentas | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-fora-letra-e-quebrado.json |
| T-592 | Separação das lojas | Item fora da pré, 8 por caixa: depois de digitar 16 unidades (2 caixas certas), a mensagem da janela não pode… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-fora-mensagem-velha.json |
| T-593 | Separação das lojas | Copiar códigos da loja: filtro em loja só com atacado, só com fora da pré e com tudo, trocando o filtro e copiando… | passou | válido | - | .tribunal/cenarios/C2-R01/sep-copiar-trocando-filtro.json |
| T-594 | Separação das lojas | Mesma equipe da loja anterior só com teclado: a loja 2 recebe quem separou (unidades e peso) e não recebe Conf.… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/sep-mesma-equipe-teclado.json |
| T-595 | Triagem | Atacado e pré escolhidos na mesma janela de arquivo (ordem alfabética, atacado primeiro): a linguiça entra como… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-atacado-e-pre-juntos.json |
| T-596 | Triagem | Comparação: a mesma importação pelo botão da Triagem deixa o cursor no próprio botão | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-importar-pela-triagem-foco.json |
| T-597 | Painel do dia | Produto Unitário de peso fixo com menos caixas do que o pedido: a Triagem diz "FALTAM" e o Painel tem de alertar… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-painel-faltam-peso-fixo.json |
| T-598 | Triagem | Caixas que desceram: 12,2 vira 13 no Peso com aviso; -3,5 e "12a" são recusados e o número de antes continua;… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-caixa-quebrada-erros.json |
| T-599 | Triagem | PDF revisado em que a linguiça da loja 7 saiu da pré 5012002: o app tem de avisar que o produto não está mais no… | passou | válido | - | .tribunal/cenarios/C2-R01/tri-revisado-linha-sumiu.json |
| T-600 | Triagem | Linguiça da loja 7 já pesada (98,5 kg) e o PDF revisado muda o pedido de 140 para 90 kg: o peso digitado continua e… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-revisado-lote-pesado.json |
| T-601 | Triagem | PDF revisado (120→240 e 96→48) com 27 Caixas que desceram já digitadas e Conferido marcado: Usar as novas troca as… | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/tri-revisado-usar-novas.json |
| T-602 | Rendimento carne | Rendimento: botão Nova peça, duas peças sem pergunta | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-nova-peca.json |
| T-603 | Expedição | Dia fechado e enviado ao Controle: turno seguinte entra nele por engano e a data é corrigida | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-dia-fechado-controle.json |
| T-604 | Triagem | Data do Turno: ida, Ctrl+Z, ida e volta, com o dia já enviado ao Controle | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-ida-e-volta.json |
| T-605 | Pedidos de atacado | Atacado com meia caixa: nenhuma tela nem folha escreve 2.5 com ponto | passou | válido com ressalva | C2-R01 | .tribunal/cenarios/C2-R01/atac-meia-caixa-sem-ponto.json |
| T-606 | Painel do dia | aud-contagem-some-ao-corrigir-data | passou | válido | - | .tribunal/cenarios/C2-R01/auditor/contagem-some-ao-corrigir-data.json |
| T-607 | Painel do dia | aud-controle-soma-caixa-com-unidade | passou | válido | - | .tribunal/cenarios/C2-R01/auditor/controle-soma-caixa-com-unidade.json |
| T-608 | Painel do dia | aud-divergencia-email-nf-ponto | passou | válido | - | .tribunal/cenarios/C2-R01/auditor/divergencia-email-nf-ponto.json |
| T-609 | Painel do dia | aud-relatorio-100-com-falta | passou | válido | - | .tribunal/cenarios/C2-R01/auditor/relatorio-100-com-falta.json |
| T-610 | Painel do dia | aud-relatorio-arquivos-sem-pesar | passou | válido | - | .tribunal/cenarios/C2-R01/auditor/relatorio-arquivos-sem-pesar.json |
| T-611 | Triagem | aud-rendimento-corrigir-data-turno | passou | válido | - | .tribunal/cenarios/C2-R01/auditor/rendimento-corrigir-data-turno.json |
| T-612 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: nenhuma tela mostra o código com -AT | passou | válido | - | .tribunal/cenarios/C2-R01/diabo/atac-codigo-at-nas-telas.json |
| T-613 | Triagem | Diabo: Ctrl+Z depois de escolher Turno novo | passou | válido | - | .tribunal/cenarios/C2-R01/diabo/turno-novo-ctrlz-volta-ao-dia-fechado.json |
| T-614 | Triagem | Diabo: a pergunta 'Que turno é este?' depois do F5 | passou | válido | - | .tribunal/cenarios/C2-R01/diabo/turno-novo-f5-pergunta-volta.json |
| T-615 | Painel do dia | aud-divergencia-email | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/divergencia-email.json |
| T-616 | Painel do dia | aud-divergencia-meia-caixa | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/divergencia-meia-caixa.json |
| T-617 | Painel do dia | aud-inventario-negativo-no-total | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/inventario-negativo-no-total.json |
| T-618 | Painel do dia | aud-novo-dia-diz-pesagem-completa | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/novo-dia-diz-pesagem-completa.json |
| T-619 | Painel do dia | aud-paletizacao-juntar-dia-atacado | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/paletizacao-juntar-dia-atacado.json |
| T-620 | Painel do dia | aud-pesagem-atacado-chega-depois | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/pesagem-atacado-chega-depois.json |
| T-621 | Painel do dia | aud-pesagem-atacado-mesmo-codigo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/pesagem-atacado-mesmo-codigo.json |
| T-622 | Painel do dia | aud-rendimento-noite-seguinte | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/rendimento-noite-seguinte.json |
| T-623 | Painel do dia | aud-rendimento-tirar-da-expedicao | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/rendimento-tirar-da-expedicao.json |
| T-624 | Painel do dia | aud-resumo-nota-negativo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/auditor/resumo-nota-negativo.json |
| T-625 | Painel do dia | Diabo: quem separou o atacado, quando a pré chega depois | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/atac-antes-quem-separou.json |
| T-626 | Painel do dia | Diabo: o código interno -AT aparece para a pessoa | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/atac-codigo-at-aparece.json |
| T-627 | Painel do dia | Diabo: atacado só com caixas inteiras e uma caixa a menos | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/atac-inteiras-falta-uma.json |
| T-628 | Contagem de paletes | Diabo: contagem em andamento quando o relógio passa das 6h | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/contagem-virada-6h.json |
| T-629 | Painel do dia | Diabo: turno fechado com a data errada, reaberto e corrigido (sem apertar Enviar) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/cp-reaberto-corrige-data.json |
| T-630 | Painel do dia | Diabo: turno fechado com a data errada, reaberto e corrigido (apertando Enviar no Controle antes de corrigir) | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/cp-reaberto-envia-corrige-data.json |
| T-631 | Triagem | Diabo: data corrigida para um dia fechado (com a senha) e corrigida de volta | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/data-dia-fechado-com-senha-volta.json |
| T-632 | Triagem | Diabo: turno enviado, data mudada e Ctrl+Z | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/data-enviado-ctrlz.json |
| T-633 | Triagem | Diabo: data mudada e F5 logo em seguida | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/data-mudada-f5-na-hora.json |
| T-634 | Divergências | Diabo: tipo da reclamação corrigido no app e a mesma planilha trazida de novo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/div-tipo-corrigido-e-planilha-de-novo.json |
| T-635 | Pesagem | Diabo: KG digitado na loja errada, que já tinha peso, e apagado | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/kg-engano-loja-ja-pesada.json |
| T-636 | Pesagem | Diabo: lote com líquido negativo entra na média da caixa | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/negativo-na-media-da-caixa.json |
| T-637 | Pesagem | Diabo: lote com líquido negativo no Resumo para nota e na média de caixa | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/negativo-resumo-nota-e-media.json |
| T-638 | Rendimento carne | Diabo: Rendimento, Nova peça com lojas por corte e Abrir outro cálculo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/rend-abrir-perde-cortes.json |
| T-639 | Rendimento carne | Diabo: Rendimento, Lançar, Ctrl+Z e Lançar de novo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/rend-lancar-ctrlz-lancar.json |
| T-640 | Rendimento carne | Diabo: Nova peça, F5 e Ctrl+Z | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/rend-nova-peca-f5-ctrlz.json |
| T-641 | Rendimento carne | Diabo: Rendimento, segunda peça da mesma loja sem apertar Nova peça | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/rend-segunda-peca-mesma-loja.json |
| T-642 | Triagem | Diabo: senha do dia fechado com Enter repetido, errada e depois certa | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/diabo/senha-enter-repetido-errada-certa.json |
| T-643 | Triagem | Diabo: F5 com a pergunta do turno aberta | passou | válido | - | .tribunal/cenarios/C2-R01/diabo/turno-novo-f5-sem-responder.json |
| T-644 | Painel do dia | rend-noite-seguinte-mesma-loja | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-noite-seguinte-mesma-loja.json |
| T-645 | Rendimento carne | rend-corrigir-so-o-peso | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-corrigir-so-o-peso.json |
| T-646 | Triagem | atac-item-de-peso-mesmo-codigo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/atac-item-de-peso-mesmo-codigo.json |
| T-647 | Painel do dia | peso-liquido-do-dia-negativo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/peso-liquido-do-dia-negativo.json |
| T-648 | Painel do dia | exp-data-fechado-ctrlz-corrige-de-novo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-data-fechado-ctrlz-corrige-de-novo.json |
| T-649 | Expedição | Expedição: Esc no KG desfaz e o cursor continua na célula | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/exp-kg-esc-cursor.json |
| T-650 | Segurança e login | seg-senha-devolve-o-campo | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/seg-senha-devolve-o-campo.json |
| T-651 | Rendimento carne | rend-ano-com-dois-numeros | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/rend-ano-com-dois-numeros.json |
| T-652 | Divergências | div-puxar-dia-digitado | passou | válido | C2-R01 | .tribunal/cenarios/C2-R01/div-puxar-dia-digitado.json |
| T-653 | Banco de tara e paletização | Backup: turno sumiu, Enter recupera | passou | válido | - | .tribunal/cenarios/C2-R01/backup-turno-sumiu-recupera.json |
| T-654 | Banco de tara e paletização | Backup: turno sumiu, Começar sem recuperar | passou | válido | - | .tribunal/cenarios/C2-R01/backup-turno-sumiu-comecar-sem.json |
| T-655 | Banco de tara e paletização | Backup: recuperar vem antes de "Que turno é este?" | passou | válido | - | .tribunal/cenarios/C2-R01/backup-turno-sumiu-pergunta-do-turno.json |
| T-656 | Triagem | Data do Turno corrigida leva tudo e o Ctrl+Z traz de volta | passou | válido | - | .tribunal/cenarios/C2-R01/data-leva-tudo-e-ctrlz.json |
| T-657 | Triagem | Data do Turno: o dia certo já tem lançamento | passou | válido | - | .tribunal/cenarios/C2-R01/data-dia-novo-ocupado-pergunta.json |
| T-658 | Triagem | Data do Turno: Esc não muda, Deixar não leva | passou | válido | - | .tribunal/cenarios/C2-R01/data-deixar-e-cancelar.json |
| T-659 | Divergências | Divergências: seta na lista Turno mantém o cursor | passou | válido | - | .tribunal/cenarios/C2-R01/div-puxar-lista-turno-seta.json |
| T-660 | Segurança e login | Ativar o login apertando Enter várias vezes | passou | válido | - | .tribunal/cenarios/C2-R01/seg-ativar-enter-repetido.json |
| T-661 | Banco de tara e paletização | Backup com senha de outro PC: cancelar não liga o login | passou | válido | - | .tribunal/cenarios/C2-R01/seg-backup-outro-pc-cancelar.json |
| T-662 | Banco de tara e paletização | Backup com senha de outro PC: restaurar liga o login | passou | válido | - | .tribunal/cenarios/C2-R01/seg-backup-outro-pc-restaurar.json |
| T-663 | Segurança e login | Primeira tela no tema escuro e aviso do Alt+L | passou | válido | - | .tribunal/cenarios/C2-R01/seg-portao-escuro-alt-l.json |
| T-664 | Triagem | PDF revisado sem um produto: Manter no dia | passou | válido | - | .tribunal/cenarios/C2-R01/tri-revisado-manter-no-dia.json |
| T-665 | Triagem | PDF revisado sem um produto já pesado: Tirar do dia | passou | válido | - | .tribunal/cenarios/C2-R01/tri-revisado-tirar-do-dia.json |
| T-666 | Triagem | PDF revisado: um produto mudou e outro saiu | passou | válido | - | .tribunal/cenarios/C2-R01/tri-revisado-troca-e-saiu.json |
| T-667 | Triagem | "Que turno é este?" não fecha com Esc e volta no F5 | passou | válido | - | .tribunal/cenarios/C2-R01/turno-pergunta-esc-e-f5.json |
| T-668 | Banco de tara e paletização | Backup: Novo dia na mesma data não pergunta nada | passou | válido | - | .tribunal/cenarios/C2-R01/backup-novo-dia-nao-pergunta.json |
| T-669 | Triagem | Data do Turno: Levar, Ctrl+Z e outra data | passou | válido | - | .tribunal/cenarios/C2-R01/data-levar-ctrlz-outra-data.json |
| T-670 | Triagem | Data do Turno: Deixar, Ctrl+Z e outra data | passou | válido | - | .tribunal/cenarios/C2-R01/data-deixar-ctrlz-outra-data.json |
| T-671 | Triagem | Data do Turno: volta digitada e outra data | passou | válido | - | .tribunal/cenarios/C2-R01/data-volta-digitada-outra-data.json |
| T-672 | Banco de tara e paletização | Backup: tirar pedidos de propósito não pergunta | passou | válido | - | .tribunal/cenarios/C2-R01/backup-tirar-pedidos-nao-pergunta.json |
| T-673 | Banco de tara e paletização | Backup: o banco voltou a um estado mais velho | passou | válido | - | .tribunal/cenarios/C2-R01/backup-banco-voltou-atras.json |
| T-674 | Banco de tara e paletização | Backup: F5 com a pergunta de recuperar na tela | passou | válido | - | .tribunal/cenarios/C2-R01/backup-turno-sumiu-f5-sem-responder.json |
| T-675 | Separação das lojas | Separação: copiar com um item sem Cód. interno na loja | passou | válido | - | .tribunal/cenarios/C2-R01/sep-copiar-ref-com-codigo-valido.json |
| T-676 | Banco de tara e paletização | Backup: banco voltou atrás, F5 com a pergunta na tela | passou | válido | - | .tribunal/cenarios/C2-R01/backup-banco-voltou-atras-f5.json |
| T-677 | Triagem | Data do Turno: Deixar, voltar e Ctrl+Z | passou | válido | - | .tribunal/cenarios/C2-R01/data-deixar-volta-ctrlz.json |
| T-678 | Triagem | Data do Turno: o terceiro dia lembra o que ficou | passou | válido | - | .tribunal/cenarios/C2-R01/data-terceiro-dia-lembra-o-que-ficou.json |
| T-679 | Triagem | Data do Turno: Ctrl+Z devolve o número digitado por cima | passou | válido | - | .tribunal/cenarios/C2-R01/data-por-cima-ctrlz.json |
| T-680 | Triagem | Data do Turno: voltar digitando devolve o número digitado por cima | passou | válido | - | .tribunal/cenarios/C2-R01/data-por-cima-volta-digitada.json |
| T-681 | Pesagem | Pesagem: Ctrl+Z depois de digitar depressa | passou | válido | - | .tribunal/cenarios/C2-R01/peso-ctrlz-digitacao-rapida.json |
| T-682 | Triagem | Data do Turno: mesmo número no dia do meio, segunda correção leva o número do turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-mesmo-numero-terceiro-dia.json |
| T-683 | Triagem | Data do Turno: mesmo número nos dois dias, Ctrl+Z devolve o número do turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-mesmo-numero-ctrlz.json |
| T-684 | Triagem | Data do Turno: linha do Frigorífico de outro turno não vai junto | passou | válido | - | .tribunal/cenarios/C2-R01/u-frigorifico-de-outro.json |
| T-685 | Contagem de paletes | Contagem: três Ctrl+Z seguidos voltam um por vez, com o cursor no campo | passou | válido | - | .tribunal/cenarios/C2-R01/contagem-ctrlz-seguido.json |
| T-686 | Separação das lojas | Separação: marcar e recarregar na hora não perde a marca | passou | válido | - | .tribunal/cenarios/C2-R01/sep-marca-f5-na-hora.json |
| T-687 | Triagem | Data do Turno: o Conferido por que não coube fica no dia antigo | passou | válido | - | .tribunal/cenarios/C2-R01/u-conferido-por-fica.json |
| T-688 | Triagem | Data do Turno: ✕ na linha de cima do Frigorífico não faz sumir a linha do turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-x-linha-de-cima.json |
| T-689 | Triagem | Data do Turno: ✕ na linha igual não leva a de baixo, que é de outro turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-x-linha-igual.json |
| T-690 | Triagem | Data do Turno: linha igual nos dois turnos, trocada pelo turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-igual-em-outra-linha.json |
| T-691 | Triagem | Data do Turno: Frigorífico sem linha vazia em cima | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-sem-linha-vazia.json |
| T-692 | Triagem | Data do Turno: número corrigido para o mesmo do outro turno fica e o aviso conta | passou | válido | - | .tribunal/cenarios/C2-R01/u-corrige-para-o-mesmo.json |
| T-693 | Triagem | Data do Turno: ✕ na linha dos dois turnos devolve a do outro quando a data muda | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-x-linha-dos-dois.json |
| T-694 | Triagem | Data do Turno: loja e caminhão de outro turno apagados com a data errada voltam; Ctrl+Z da data deixa apagado | passou | válido | - | .tribunal/cenarios/C2-R01/u-apaga-loja-e-caminhao-do-outro.json |
| T-695 | Triagem | Data do Turno: Ctrl+Z devolve a linha mesmo quando a pessoa já tem outra no dia | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-ctrlz-mesma-pessoa.json |
| T-696 | Triagem | Data do Turno: Ctrl+Z devolve as duas linhas da mesma pessoa | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-ctrlz-duas-linhas.json |
| T-697 | Contagem de paletes | Data do Turno: o aviso de valor igual não aparece depois do Ctrl+Z na Contagem | passou | válido | - | .tribunal/cenarios/C2-R01/u-aviso-igual-depois-do-ctrlz.json |
| T-698 | Contagem de paletes | Contagem: Ctrl+Z desfaz a edição em linha gravada por versão antiga, depois de trocar e desfazer a data | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-linha-antiga-ctrlz.json |
| T-699 | Triagem | Data do Turno: linha igual corrigida em outro dia não troca a do outro turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-igual-corrigida-em-outro-dia.json |
| T-700 | Triagem | Data do Turno: o aviso diz que voltou a linha de outro turno apagada com a data errada | passou | válido | - | .tribunal/cenarios/C2-R01/u-aviso-voltou-o-apagado.json |
| T-701 | Contagem de paletes | Contagem: Ctrl+Z devolve a única linha do Frigorífico depois de trocar e desfazer a data | passou | válido | - | .tribunal/cenarios/C2-R01/u-ctrlz-contagem-linha-unica.json |
| T-702 | Contagem de paletes | Contagem: Ctrl+Z devolve o Conferido por depois de trocar e desfazer a data | passou | válido | - | .tribunal/cenarios/C2-R01/u-ctrlz-contagem-conferido-por.json |
| T-703 | Contagem de paletes | Contagem: Tirar viagem não empurra o caminhão de outro turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-tirar-viagem-com-caminhao-do-outro.json |
| T-704 | Triagem | Data do Turno: linha que trocou de nome em outro dia é comparada com as do dia, com aviso | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-troca-nome-em-outro-dia.json |
| T-705 | Triagem | Data do Turno: Ctrl+Z separa duas linhas iguais do próprio turno | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-ctrlz-separa-iguais.json |
| T-706 | Contagem de paletes | Contagem: Ctrl+Z seguido volta um por vez mesmo com o app devolvendo o cursor ao campo | passou | válido com ressalva | - | .tribunal/cenarios/C2-R01/contagem-ctrlz-cursor-no-campo.json |
| T-707 | Triagem | Data do Turno: apagar só o número da loja de outro turno: volta, com aviso, e o nome não vai junto | passou | válido | - | .tribunal/cenarios/C2-R01/u-aviso-voltou-numero-da-loja.json |
| T-708 | Triagem | Data do Turno: duas linhas iguais juntadas, uma corrigida, e o Ctrl+Z da data devolve as duas | passou | válido | - | .tribunal/cenarios/C2-R01/u-frig-iguais-muda-e-desfaz-data.json |
| T-709 | Triagem | Aviso comprido fica na tela tempo bastante para ler | passou | válido | - | .tribunal/cenarios/C2-R01/u-aviso-comprido-fica-mais.json |
| T-710 | Contagem de paletes | Contagem: apagar de vez pelo Dia do turno, como o aviso ensina | passou | válido | - | .tribunal/cenarios/C2-R01/u-apagar-de-vez-pelo-dia-do-turno.json |
| T-711 | Contagem de paletes | Trocar por 0 os paletes de outro turno e mudar a data: o número volta e o aviso diz | passou | válido | - | .tribunal/cenarios/C2-R01/u-aviso-voltou-zero-na-loja.json |
| T-712 | Contagem de paletes | Trocar 9 por 8 e mudar a data: o 8 vai junto e o 9 volta | passou | válido | - | .tribunal/cenarios/C2-R01/u-troca-numero-da-loja-vai-junto.json |
| T-713 | Inventário | Nome digitado à mão fica ao trocar para código desconhecido; o automático sai | passou | válido | - | .tribunal/cenarios/C2-R01/rel-inventario-nome-digitado-fica.json |
| T-714 | Inventário | Pallet copiado com Enter e código trocado por outro desconhecido: o nome do anterior não fica | passou | válido | - | .tribunal/cenarios/C2-R01/rel-inventario-copia-nome-desconhecido.json |
| T-715 | Expedição | Importar de novo dois arquivos já somados: o KG não muda e o aviso diz cada loja uma vez só | passou | válido | - | .tribunal/cenarios/C2-R01/exp-importar-dois-ja-somados.json |
| T-716 | Pesagem | Pesagem: 20,5 kg num lote de 200 kg pedidos avisa; aceitar, desfazer e corrigir com o teclado | passou | válido | - | .tribunal/cenarios/C2-R01/peso-longe-do-pedido-virgula.json |
| T-717 | Pesagem | Pesagem: limites do aviso de peso longe do pedido e a lista do Painel | passou | válido | - | .tribunal/cenarios/C2-R01/peso-longe-do-pedido-limites.json |
| T-718 | Relatórios | Relatório: balança e peso fixo separados no texto, com a soma do Controle de pedidos | passou | válido | - | .tribunal/cenarios/C2-R01/rel-peso-fixo-separado.json |
| T-719 | Folhas e PDFs | Folhas: quadro Ficou de fora segue a loja, leva à Triagem com Enter e some no Resumo | passou | válido | - | .tribunal/cenarios/C2-R01/folhas-ficou-de-fora.json |
| T-720 | Folhas e PDFs | Folhas: sem nada de fora o quadro não aparece; na Memória ele mostra o que falta pesar | passou | válido | - | .tribunal/cenarios/C2-R01/folhas-nada-de-fora.json |
| T-721 | Pallets 3D | Pallets 3D: um quadro só, com o motivo de cada item, e Enter leva à Triagem | passou | válido | - | .tribunal/cenarios/C2-R01/pallets-ficou-de-fora.json |
| T-722 | Folhas e PDFs | Folhas: o PDF do dia baixa e o aviso diz o que ficou de fora | passou | válido | - | .tribunal/cenarios/C2-R01/folhas-pdf-do-dia-avisa-fora.json |
| T-723 | Pesagem | Pesagem: bruto certo antes da tara do palete não avisa; peso longe na última linha avisa e lembra do Kg por pacote | passou | válido | - | .tribunal/cenarios/C2-R01/peso-longe-sem-tara-do-palete.json |
| T-724 | Folhas e PDFs | Folhas: quem não tem Triagem vê o quadro Ficou de fora sem o botão | passou | válido | - | .tribunal/cenarios/C2-R01/folhas-fora-sem-acesso-triagem.json |
| T-725 | Pallets 3D | Pallets 3D: unitário sem Un/cx aparece com o nome do campo que falta | passou | válido | - | .tribunal/cenarios/C2-R01/pallets-fora-sem-uncx.json |
| T-726 | Triagem | Triagem: unitário com dois fornecedores, só no teclado | passou | - | C2-R02 | .tribunal/cenarios/C2-R03/dois-fornecedores-unitario.json |
| T-727 | Pesagem | Triagem e Pesagem: peso com dois fornecedores, só no teclado | passou | - | C2-R02 | .tribunal/cenarios/C2-R03/dois-fornecedores-peso.json |
| T-728 | Pesagem | Pesagem: caixa branca só no teclado | passou | - | C2-R02 | .tribunal/cenarios/mudancas-31-12/caixa-branca-teclado.json |
| T-729 | Pesagem | Pesagem: caixa branca em todas as lojas | passou | - | C2-R02 | .tribunal/cenarios/mudancas-31-12/caixa-branca-todas.json |
| T-730 | Pesagem | Pesagem: caixa branca com o mouse | passou | - | C2-R02 | .tribunal/cenarios/mudancas-31-12/caixa-branca-mouse.json |
| T-731 | App inteiro (menu, barra de cima, busca, login, tema) | Clique no botão logo depois de digitar | passou | - | C2-R02 | .tribunal/cenarios/mudancas-31-12/clique-depois-de-digitar.json |
| T-732 | Contagem de paletes | Contagem: crachá já impresso sai da lista | passou | - | C2-R02 | .tribunal/cenarios/mudancas-31-12/cracha-ja-impresso.json |
| T-733 | Painel da expedição | Pontuação por item: números do turno de exemplo | passou | válido | C2-R02 | .tribunal/cenarios/pontos-item/amostra-numeros.json |
| T-734 | Separação das lojas | Separação: tirar um item pede o motivo | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/motivo-na-separacao.json |
| T-735 | Pesagem | Pesagem: Não separou pede o motivo e Esc desiste | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/motivo-na-pesagem.json |
| T-736 | Empilhador | Empilhador: com o nome o produto está feito; pedido maior volta a pedir | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/empilhador-nome-vale-feito.json |
| T-737 | Contagem de paletes | Contagem de paletes conversa com os pontos | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/contagem-vira-ponto.json |
| T-738 | Sistema de pontuação | Sistema de pontuação: valores e data da regra por item | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/regra-data-e-valores.json |
| T-739 | Segurança e login | Doca: travar, errar a senha e entrar | passou | - | C2-R02 | .tribunal/cenarios/doca/travar-errar-entrar.json |
| T-740 | Empilhador | Empilhador: quem já desceu não some nem conta errado (F5, outra tela, tirar loja, amarração, Ctrl+Z) | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/empilhador-feito-nao-some.json |
| T-741 | Empilhador | Empilhador: item fora da pré que aumenta depois de descer volta a ficar pendente | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/empilhador-fora-da-pre-aumentou.json |
| T-742 | Empilhador | Empilhador: atacado que aumenta meia caixa depois de descer volta a ficar pendente | passou | - | C2-R02 | .tribunal/cenarios/pontos-item/empilhador-atacado-meia-aumentou.json |
| T-743 | Separação das lojas | Lista Loja: digitar, Tab logo depois, seta e Enter | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/lista-loja-digitando.json |
| T-744 | Pesagem | SEVERO confere os pontos: loja sem separador anotado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-conferente-peso-4-pontos.json |
| T-745 | Pesagem | SEVERO conta as teclas: lote normal, caixa branca, vírgula esquecida e Não separou | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-conferente-peso-5-teclas.json |
| T-746 | Separação das lojas | RAMIRO 1: loja dividida, quatro motivos e motivo trocado depois | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-separador-1-loja-dividida-e-motivos.json |
| T-747 | Separação das lojas | RAMIRO 2: no Empilhador, nome errado, dois nomes, pedido que muda depois e ressuprimento | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-separador-2-empilhador.json |
| T-748 | Separação das lojas | RAMIRO 3: dá para ganhar mais sem trabalhar mais? | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-separador-3-burlar-os-pontos.json |
| T-749 | Separação das lojas | RAMIRO 5: nome em três grupos da mesma loja conta em dobro nos pallets | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-separador-5-nome-em-varios-grupos.json |
| T-750 | Separação das lojas | RAMIRO 6: a noite inteira, comparada com os colegas | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-separador-6-noite-inteira-comparada.json |
| T-751 | Separação das lojas | RAMIRO 7: digitar a loja no filtro da Separação | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-separador-7-filtro-da-loja.json |
| T-752 | App inteiro (menu, barra de cima, busca, login, tema) | NEUSA volta da folga: abre com internet no app velho, lança, e o app atualiza com um peso ainda no campo | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-1-com-internet.json |
| T-753 | App inteiro (menu, barra de cima, busca, login, tema) | NEUSA volta da folga sem internet, no app velho, lança e a internet volta | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-2-sem-internet.json |
| T-754 | App inteiro (menu, barra de cima, busca, login, tema) | NEUSA volta da folga no app velho, a internet está lenta, vê o turno 15 aberto e clica em Novo dia | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-3-novo-dia-no-app-velho.json |
| T-755 | App inteiro (menu, barra de cima, busca, login, tema) | O PC da NEUSA já recebeu o app novo antes da folga, abre sem internet e ela é a primeira a lançar no dia 21 | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-4-app-novo-sem-internet.json |
| T-756 | App inteiro (menu, barra de cima, busca, login, tema) | O PC da NEUSA já tem o app novo, abre sem internet com o turno 15, ela clica em Novo dia e a internet volta com a equipe no meio do turno 21 | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-5-novo-dia-no-app-novo.json |
| T-757 | App inteiro (menu, barra de cima, busca, login, tema) | Caminho curto: Novo dia no PC velho com internet lenta e o turno 21 da equipe some do Histórico | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-6-novo-dia-app-velho-perde-o-turno.json |
| T-758 | App inteiro (menu, barra de cima, busca, login, tema) | PC da NEUSA com o relógio 6 dias atrás; depois um PC adiantado 3 dias; depois o backup velho restaurado | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-7-relogio-errado-e-backup-velho.json |
| T-759 | App inteiro (menu, barra de cima, busca, login, tema) | O ODAIR abre o turno 21 no PC da NEUSA, parado há 6 dias; depois um PC ainda no app velho marca Conferido no Empilhador | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pessoa-volta-da-folga-8-regra-dos-pontos-e-empilhador.json |
| T-760 | App inteiro (menu, barra de cima, busca, login, tema) | PC no app novo abre uma vez a cópia velha e volta para o novo | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/pc-abre-copia-velha-e-volta.json |
| T-761 | App inteiro (menu, barra de cima, busca, login, tema) | Peso digitado e a janela recarregada com o mouse antes de gravar | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/peso-no-campo-fecha-no-mouse.json |
| T-762 | App inteiro (menu, barra de cima, busca, login, tema) | O encarregado fecha o turno às 4h num PC já atualizado; o outro PC, ainda no app velho, atualiza depois | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/fecha-antes-das-6-e-outro-pc-atualiza.json |
| T-763 | App inteiro (menu, barra de cima, busca, login, tema) | Lançou sem internet no app velho e atualizou ANTES de digitar a senha: nada pode sumir | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/atualiza-antes-da-senha.json |
| T-764 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: no dia da atualização, um PC ainda no app velho desfaz a correção de peso feita no app novo, e ninguém é avisado | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo-app-velho-desfaz-correcao.json |
| T-765 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: atualizou, corrigiu um peso antes da primeira troca com a nuvem, e o peso volta sozinho ao valor velho | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo-corrige-logo-depois-de-atualizar.json |
| T-766 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: número no campo some ao fechar no X quando o outro PC tinha acabado de mandar alguma coisa | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo-fecha-no-x-depois-de-chegar-da-nuvem.json |
| T-767 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: Novo dia sem internet e um nome anotado tira da tela o turno cheio da equipe | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo-novo-dia-sem-internet-com-um-nome.json |
| T-768 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: PC parado na sexta, a chefe corrige no sábado, e o PC é o primeiro a lançar na segunda, sem internet | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo-parado-sexta-corrigido-sabado.json |
| T-769 | App inteiro (menu, barra de cima, busca, login, tema) | Diabo: turno vazio aberto sem internet, a internet volta depois das 6h e o turno da equipe sai da tela | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo-turno-vazio-passa-das-6h.json |
| T-770 | Expedição | Expedição aberta no turno de ontem: quando a nuvem traz o de hoje, a tela vai para o dia de hoje e o KG não cai no dia velho | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/expedicao-acompanha-o-turno.json |
| T-771 | Sistema de pontuação | Juiz: primeira noite, PC sem internet abre o turno 16 antes dos outros e mexe no começo da pontuação | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-primeira-noite-comeco-dos-pontos.json |
| T-772 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: primeira noite no app novo, PC desligado só desde ontem e sem internet lança antes dos outros | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-primeira-noite-sem-internet.json |
| T-773 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: Novo dia sem internet num PC parado, com a data do turno seguinte ao da equipe | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-novo-dia-sem-internet-data-adiante.json |
| T-774 | Expedição | Juiz: roteiro 1 da volta da folga com a conferência do peso da loja 14 de volta | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-folga-1-peso-da-loja-14.json |
| T-775 | Expedição | Turno de hoje chega da nuvem com o número ainda no campo da Expedição de ontem: o app diz em que dia o número ficou | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/expedicao-numero-no-campo-na-troca.json |
| T-776 | Controle de pedidos | Juiz: turno 9 com a linha do Controle conferida de verdade | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-turno-9-linha-do-controle.json |
| T-777 | Inventário | Juiz: turno 6 com os pesos dos pallets e dos cálculos conferidos | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-turno-6-pesos-somados.json |
| T-778 | Sistema de pontuação | Juiz: nome em três grupos da mesma loja, com a divisão dos pallets conferida | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-nome-em-varios-grupos-pallets.json |
| T-779 | Empilhador | Juiz: pedido que aumenta depois de descer não soma ponto antes do Já desceu | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pedido-aumenta-depois-de-descer.json |
| T-780 | Separação das lojas | Juiz: motivo do item com a célula da Expedição digitada à mão | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-motivo-com-celula-digitada.json |
| T-781 | Pesagem | Juiz: depois do Não separou, o cursor tem de estar no PESO do lote seguinte | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-cursor-depois-do-nao-separou.json |
| T-782 | Pesagem | Juiz: lote de 23 caixas contadas com 2º fornecedor lançado depois, líquido conferido | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-segundo-fornecedor-depois-de-pesar.json |
| T-783 | Separação das lojas | Juiz: dois PCs dão motivos diferentes para o mesmo item | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-motivo-em-disputa.json |
| T-784 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: relógio do PC acertado 30 minutos para trás e a nuvem continua mandando e recebendo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-relogio-para-tras.json |
| T-785 | Expedição | Juiz: no app publicado, digitar a senha depois que a internet volta apaga o que foi lançado sem internet | falhou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-senha-no-app-velho-perde.json |
| T-786 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: travar e voltar em menos de 15 segundos, em tempo real | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-travar-e-voltar-tempo-real.json |
| T-787 | Expedição | Virada do mês sem abrir o mês novo: a Expedição fica no dia do turno, e o KG não cai no último dia do mês velho | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/expedicao-virada-do-mes.json |
| T-788 | Contagem de paletes | Contagem: Novo dia em outro PC não leva o palete de ontem para hoje; a faixa volta ao dia | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/contagem-pula-de-dia.json |
| T-789 | Expedição | Novo dia no próprio PC: Expedição e Contagem abrem no dia novo, sem a faixa | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/novo-dia-sem-faixa.json |
| T-790 | nuvem | Diabo 2: PC que atualiza no meio do turno não apaga o que a equipe lançou (tempo real) | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo2-atualiza-e-apaga-o-da-equipe.json |
| T-791 | nuvem | Diabo 2: PC que atualizou depois da correção também segura o valor novo (tempo real) | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo2-mesa-atualiza-depois-da-correcao.json |
| T-792 | Expedição | Diabo 2: o KG de ontem não cai em hoje quando o turno troca em outro PC | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/diabo2-expedicao-pula-de-dia.json |
| T-793 | nuvem | Diabo 2: volta ao valor antigo pelo app velho aparece em Conferir | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo2-volta-ao-antigo-pelo-app-velho.json |
| T-794 | nuvem | Diabo 2: dois PCs novos e um antigo, a correção fica e não há vai e volta | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/diabo2-dois-novos-e-um-antigo.json |
| T-795 | nuvem | Backup de ontem restaurado no app velho sem internet não troca o turno aberto da equipe | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/backup-de-ontem-no-app-velho.json |
| T-796 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca atualiza com lançamento próprio não enviado, um apagado de propósito e um mexido nos dois PCs | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-velha-com-obra-propria.json |
| T-797 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: PC com o relógio 30 horas atrasado faz Novo dia no app velho, lança e atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-relogio-atrasado-novo-dia.json |
| T-798 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: backup de HOJE mais cedo, restaurado no app velho sem internet, com lançamentos novos por cima | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-backup-de-hoje-cedo-com-lancamento-novo.json |
| T-799 | Contagem de paletes | Juiz: Contagem na loja 28, a chefe faz Novo dia em outro PC: a faixa tem de aparecer onde a pessoa está | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-contagem-rolada-sem-faixa.json |
| T-800 | Expedição | Juiz: Expedição no celular, a chefe faz Novo dia em outro PC: a faixa tem de aparecer onde a pessoa está | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-celular-expedicao-sem-faixa.json |
| T-801 | Expedição | Juiz: duas trocas de turno seguidas: a faixa leva ao dia em que a pessoa estava | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-duas-trocas-de-turno.json |
| T-802 | Empilhador | Juiz: Empilhador, a chefe faz Novo dia em outro PC: o nome de quem desceu ontem não pode entrar em hoje | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-empilhador-pula-de-dia.json |
| T-803 | Expedição | A data do turno é corrigida na Triagem de 14 para 15 com a pessoa na Expedição: os KG vão junto e nenhuma faixa convida a voltar ao dia 14, que ficou vazio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/data-corrigida-sem-faixa.json |
| T-804 | Expedição | O turno troca em outro PC e a pessoa da Expedição aperta F5 antes de responder: a faixa com o dia em que ela estava continua | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/faixa-continua-no-f5.json |
| T-805 | App inteiro (menu, barra de cima, busca, login, tema) | Com internet: a doca, no app velho, restaura um backup de hoje cedo e lança 3 pesos; os 5 da equipe não podem sumir da sala, que está no app novo | passou | - | C2-R02 | .tribunal/cenarios/C2-R02/backup-de-hoje-cedo-com-internet.json |
| T-806 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: backup de hoje cedo restaurado pela tela do app velho, sem internet, com só 2 pesos faltando e 1 correção | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-restaura-na-tela-faltam-dois.json |
| T-807 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: o mesmo backup restaurado pela tela, com o relógio da doca 40 minutos atrasado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-restaura-com-relogio-atrasado.json |
| T-808 | Pesagem | Juiz: Pesagem com o peso no meio da digitação quando outro PC faz Novo dia | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pesagem-no-meio-da-digitacao.json |
| T-809 | Expedição | Juiz: Novo dia e data corrigida antes do pedido | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-novo-dia-e-data-corrigida.json |
| T-810 | Triagem | Juiz: cursor parado na Triagem não segura a nuvem | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-cursor-na-triagem-segura-a-nuvem.json |
| T-811 | Expedição | Juiz: a faixa de uma pessoa não aparece para outra no mesmo PC | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-faixa-de-outra-pessoa.json |
| T-812 | Expedição | Com a faixa da troca de dia na tela, subir pelas lojas com a seta não deixa o campo do cursor embaixo dela | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/faixa-nao-cobre-o-campo.json |
| T-813 | Expedição | Com a faixa da troca de dia na tela, subir pelas lojas com a seta não deixa o campo do cursor embaixo dela (celular) | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/faixa-nao-cobre-o-campo-celular.json |
| T-814 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: backup restaurado com a data do PC 2 dias atrás, e acertada antes de atualizar | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-restaura-com-data-errada.json |
| T-815 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: backup restaurado com a data adiantada, acertada antes de atualizar | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-restaura-com-relogio-adiantado.json |
| T-816 | Expedição | Juiz: Ctrl+Z no app velho leva junto o que a sala lançou, e o PC atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-ctrlz-no-app-velho-e-atualiza.json |
| T-817 | App inteiro (menu, barra de cima, busca, login, tema) | Noite normal: cada PC atualiza com tudo já enviado, e Conferir continua vazio nos três | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/atualiza-noite-normal-sem-conferir.json |
| T-818 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca corrige um peso sem internet, outro PC velho grava na nuvem, e a doca atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-corrigiu-sem-retrato-igual.json |
| T-819 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca corrige um peso sem internet, a sala (app novo) manda mais de 80 mudanças, e a doca atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-corrigiu-depois-de-80-mudancas.json |
| T-820 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a equipe corrige um peso, outro PC velho grava na nuvem, e a doca atualiza com mais lançamentos | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-equipe-corrigiu-sem-retrato-igual.json |
| T-821 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a data do turno é corrigida no app velho sem internet, e o PC atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-corrigida-no-app-velho.json |
| T-822 | Triagem | Juiz: PDF revisado importado no app velho sem internet (5 linhas tiradas e 2 quantidades trocadas), e o PC atualiza | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pedido-revisado-no-app-velho.json |
| T-823 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: sem versão em comum e sem ninguém discordar, Conferir continua vazio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-sem-versao-ninguem-discorda.json |
| T-824 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a data é corrigida no app velho para um dia que já tinha valor, e o PC atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-corrigida-para-dia-com-valor.json |
| T-825 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: os dois no app novo, a doca lança sem internet no dia antigo e a sala corrige a data | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-corrigida-dois-pcs-novos.json |
| T-826 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca corrige a data sem internet no app velho, a sala lança mais no dia antigo, e a doca atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-corrigida-e-equipe-lanca-depois.json |
| T-827 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a sala corrige a data, a doca sem internet no app velho lança no dia antigo, e a doca atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-sala-corrige-data-e-doca-velha-lanca.json |
| T-828 | Expedição | Juiz: KG de um dia anterior corrigido sem internet no app velho, outro PC velho grava, e a doca atualiza | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-dia-anterior-corrigido-sem-retrato-igual.json |
| T-829 | Triagem | Juiz: PDF revisado importado no app velho sem internet, outro PC velho grava na nuvem, e a doca atualiza | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pedido-revisado-sem-retrato-igual.json |
| T-830 | App inteiro (menu, barra de cima, busca, login, tema) | Ao vivo: a sala corrige a data do turno e, no mesmo instante, a doca e a mesa lançam no dia antigo; tudo vai para o dia certo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/data-corrigida-ao-vivo.json |
| T-831 | Triagem | Pedido velho voltou depois da atualização: importar o PDF novo outra vez acerta o pedido em todos os PCs, com um deles ainda no app velho | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/pedido-importar-de-novo-resolve.json |
| T-832 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a sala, com internet lenta, corrige a data logo depois de a doca e a mesa lançarem no dia antigo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-corrigida-internet-lenta.json |
| T-833 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a data vai de 14 para 15 e volta para 14, com dois PCs lançando no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-vai-e-volta.json |
| T-834 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: dois PCs no app velho gravando um por cima do outro, com dois atualizados no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-dois-velhos-um-por-cima-do-outro.json |
| T-835 | App inteiro (menu, barra de cima, busca, login, tema) | Equipe: data corrigida com a internet lenta e o Controle de pedidos já enviado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-lenta-com-controle-enviado.json |
| T-836 | App inteiro (menu, barra de cima, busca, login, tema) | Equipe: data corrigida com a internet normal e o Controle de pedidos já enviado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-data-corrigida-controle-internet-normal.json |
| T-837 | App inteiro (menu, barra de cima, busca, login, tema) | Equipe: turno aberto por engano num dia já fechado e data corrigida com a internet lenta | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-dia-fechado-data-corrigida-lenta.json |
| T-838 | App inteiro (menu, barra de cima, busca, login, tema) | Equipe: app publicado corrige a data com a internet lenta (cadastros por último) e os novos lançam no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-app-velho-corrige-data-cadastros-lentos.json |
| T-839 | App inteiro (menu, barra de cima, busca, login, tema) | Equipe: app publicado corrige a data com a internet lenta (turno por último) e os novos lançam no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-app-velho-corrige-data-turno-lento.json |
| T-840 | App inteiro (menu, barra de cima, busca, login, tema) | Separador apagado no app novo não volta quando o PC no app publicado, que estava sem internet, manda tudo de novo (sorteio 1305/18) | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/apagado-nao-volta-com-pc-velho.json |
| T-841 | App inteiro (menu, barra de cima, busca, login, tema) | Tara corrigida no app novo continua corrigida quando o PC no app publicado manda a antiga de novo (sorteio 1305/3) | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/tara-corrigida-com-pc-velho.json |
| T-842 | App inteiro (menu, barra de cima, busca, login, tema) | Peso digitado no instante em que o turno novo está chegando: vai para o turno certo no Histórico, com aviso | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/peso-no-instante-do-turno-novo.json |
| T-843 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca no app publicado corrige a data com a internet lenta (dos cadastros por último), e os novos lançam no meio, com o Controle de pedidos já enviado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-app-velho-data-com-controle-cadastros-lentos.json |
| T-844 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca no app publicado corrige a data com a internet lenta (do turno por último), e os novos lançam no meio, com o Controle de pedidos já enviado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-app-velho-data-com-controle-turno-lento.json |
| T-845 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: peso apagado no PC novo, “Já conferi”, e o mesmo peso lançado de verdade no app publicado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-apagado-relancado-no-app-velho.json |
| T-846 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: quantidade separada com NF limpa no PC novo e lançada de verdade, de novo, no app publicado | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-nf-relancada-no-app-velho.json |
| T-847 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a sala apaga e põe de volta o mesmo peso enquanto a mesa está sem internet, e a doca no app publicado manda tudo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-apaga-e-poe-de-volta-com-pc-velho.json |
| T-848 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a sala apaga um peso e desfaz com Ctrl+Z enquanto a mesa está sem internet, e a doca no app publicado manda tudo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-ctrlz-com-pc-velho.json |
| T-849 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: pedido com 5 linhas a menos no PC novo, e o pedido completo importado de novo no app publicado | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pedido-de-novo-no-app-velho.json |
| T-850 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: noite normal com a doca no app publicado, e sala e mesa apagando e trocando valores | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-noite-normal-com-pc-velho.json |
| T-851 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a mesa fica fora, a sala apaga um peso, a doca no app publicado grava, a sala recarrega (F5) e a mesa volta mais de 30 minutos depois | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-apagado-volta-calado-depois-de-30-min.json |
| T-852 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: caminhão lançado num PC novo, reenviado pela doca no app publicado, e um PC que já tem o dia seguinte | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-caminhao-reenviado-com-dia-novo.json |
| T-853 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: KG corrigido num PC novo, reenviado pela doca no app publicado, e um PC que já tem o dia seguinte | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-kg-corrigido-com-dia-novo.json |
| T-854 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: app publicado, peso digitado enquanto o turno novo de outro PC está descendo | falhou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-peso-no-turno-novo-app-publicado.json |
| T-855 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: peso apagado e relançado com o mesmo valor em PCs novos, com a doca no app publicado gravando no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-relancado-no-app-novo-com-pc-velho.json |
| T-856 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: peso trocado três vezes (104,5, 140,5 e 104,5 de novo) com todos ligados e a doca no app publicado gravando no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trocado-tres-vezes-com-pc-velho.json |
| T-857 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: noite só com PCs no app novo, apagando e relançando o mesmo peso | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-noite-so-app-novo.json |
| T-858 | App inteiro (menu, barra de cima, busca, login, tema) | Um PC limpa o caminhão da viagem e o outro troca as lojas dele ao mesmo tempo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/caminhao-limpo-e-mexido-ao-mesmo-tempo.json |
| T-859 | App inteiro (menu, barra de cima, busca, login, tema) | Caminhões e frigorífico da Contagem com um PC no app publicado mandando tudo no meio | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/caminhoes-com-pc-velho.json |
| T-860 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: doca parada no app publicado manda valores velhos e a mesa, que acabou de entrar, recebe | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-parada-e-mesa-recem-entrada.json |
| T-861 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: dia da atualização, a sala já corrigiu e atualizou, e a doca parada no app publicado manda os valores velhos | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-parada-no-dia-da-atualizacao.json |
| T-862 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: doca parada no app publicado manda 40 KG velhos, a mesa recém-entrada recebe | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-parada-40-lojas.json |
| T-863 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: doca parada no app publicado manda valores velhos, a mesa recém-entrada recebe e a sala volta depois | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-parada-e-sala-volta-depois.json |
| T-864 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca atualiza sem ter visto a última versão da nuvem, e o apagado dela volta com uma frase em Conferir | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-atualiza-sem-versao-em-comum.json |
| T-865 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: 12 KG corrigidos num PC novo, reenviados pela doca no app publicado, e um PC que já tem o dia seguinte | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doze-corrigidos-com-dia-novo.json |
| T-866 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: peso apagado, e a mesa recém-entrada, única ligada, recebe o turno da doca parada com o peso de volta | falhou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-apagado-volta-na-mesa-recem-entrada.json |
| T-867 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: doca parada no mesmo turno manda 40 KG velhos, sem faltar dia, e a mesa recém-entrada recebe | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-parada-mesmo-turno-40-lojas.json |
| T-868 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca, no app publicado, tira um caminhão da viagem | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-caminhao-tirado-no-app-velho.json |
| T-869 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca, no app publicado, apaga um peso | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-peso-apagado-no-app-velho.json |
| T-870 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a sala tira um caminhão no app novo, a doca no app publicado manda tudo, e a mesa estava fora | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-caminhao-tirado-no-app-novo-mesa-fora.json |
| T-871 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a doca, no app publicado, fica sem internet enquanto a equipe lança, e ninguém apaga nada | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-doca-sem-internet-nao-apagou-nada.json |
| T-872 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: os PCs novos recarregam (F5) e logo depois a doca, no app publicado, apaga um KG | falhou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-f5-e-apagado-no-app-velho.json |
| T-873 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a mesa entra pela nuvem, a sala encerra, e a doca, no app publicado, apaga um KG | falhou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-mesa-recem-entrada-e-apagado-no-app-velho.json |
| T-874 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: dois PCs pesam o mesmo item, e Conferir diz a loja certa | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-conferir-diz-a-loja-do-peso.json |
| T-875 | App inteiro (menu, barra de cima, busca, login, tema) | Janela esquecida aberta enquanto outro PC lança: o que se salva depois não pode sumir | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/janela-esquecida-aberta-salva-depois.json |
| T-876 | App inteiro (menu, barra de cima, busca, login, tema) | Janela de apagar aberta enquanto outro PC apaga a linha de cima, e janela do turno que foi fechado em outro PC | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/janela-aberta-linha-de-cima-e-turno-trocado.json |
| T-877 | App inteiro (menu, barra de cima, busca, login, tema) | Pergunta 'Que turno é este?' aberta em dois PCs: a nuvem continua trocando, e a resposta num PC fecha a do outro | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/pergunta-do-turno-em-dois-pcs.json |
| T-878 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: pergunta do turno respondida diferente em dois PCs, um deles sem internet | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pergunta-do-turno-respondida-diferente-em-dois-pcs.json |
| T-879 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: senha, permissões e Novo dia com a janela aberta enquanto outro PC mexe | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-senha-permissao-e-novo-dia-com-janela-aberta.json |
| T-880 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: o que se salva na janela não some quando o outro PC apagou aquilo, nem quando o produto trocou de código | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-janela-aberta-e-outro-pc-apaga-o-que-ela-edita.json |
| T-881 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: o pallet que outro PC marcou no mesmo lote não some quando a janela dos pallets ficou aberta | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pallets-com-janela-aberta-e-outro-pc-no-mesmo-lote.json |
| T-882 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: janela aberta com a cópia antiga não pode apagar o que o outro PC lançou no mesmo lugar | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-janela-aberta-apaga-o-que-outro-pc-mudou.json |
| T-883 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: pallets do lote com a janela aberta enquanto outro PC importa outra transferência do mesmo produto | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pallets-com-janela-aberta-e-outra-transferencia.json |
| T-884 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: caixa branca em todas as lojas não mexe no lote que outro PC pesou com a janela aberta | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-caixa-branca-com-janela-aberta-e-lote-pesado-em-outro-pc.json |
| T-885 | App inteiro (menu, barra de cima, busca, login, tema) | Janela “Usar este PC” não fica presa esperando a nuvem | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/janela-da-nuvem-nao-espera-por-ela-mesma.json |
| T-886 | App inteiro (menu, barra de cima, busca, login, tema) | A tela trava com uma janela esquecida aberta, e nada se perde | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/tela-trava-com-janela-esquecida.json |
| T-887 | Pesagem | Lote muda de chave num PC enquanto o outro muda os pallets | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/lote-muda-de-chave-e-outro-pc-muda-os-pallets.json |
| T-888 | Pesagem | Lote muda de chave num PC enquanto o outro corrige o peso | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/lote-muda-de-chave-e-outro-pc-corrige-o-peso.json |
| T-889 | Triagem | Novo dia avisa as lojas sem quem separou e leva para anotar | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/novo-dia-avisa-loja-sem-separador.json |
| T-890 | Memória de cálculo | Lembrete da tara do palete ao gerar a memória, sem travar | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/lembrete-da-tara-do-palete.json |
| T-891 | Expedição | Conf. peso de quem pesou fica nos outros PCs | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/conf-peso-de-quem-pesou-em-tres-pcs.json |
| T-892 | Pesagem | Juiz: peso digitado logo depois de fechar uma janela que ficou aberta 95 s | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-peso-digitado-depois-de-fechar-janela-demorada.json |
| T-893 | Pesagem | Juiz: peso apagado volta quando outro PC importa outra transferência do lote | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-peso-apagado-volta-quando-outro-pc-importa.json |
| T-894 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: o que a sala lançou antes de abrir a janela chega na mesa quando ela fecha | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-lancado-antes-da-janela-chega-nos-outros.json |
| T-895 | Separação das lojas | Juiz: um item anotado não faz a loja contar como anotada | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-item-anotado-nao-vale-a-loja-toda.json |
| T-896 | Pesagem | Juiz: três PCs, três transferências no mesmo lote | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-tres-pcs-tres-transferencias-no-mesmo-lote.json |
| T-897 | Triagem | Juiz: pergunta do Novo dia aberta nos dois PCs | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-pergunta-do-novo-dia-aberta-nos-dois-pcs.json |
| T-898 | Separação das lojas | Juiz: conta do desconto do conferente de peso | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-desconto-do-conferente-de-peso.json |
| T-899 | Separação das lojas | Loja toda anotada não vira meio anotada, nem com item tirado (F-595, lado contrário) | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/loja-anotada-nao-vira-meio-anotada.json |
| T-900 | Pesagem | Juiz: um PC apaga o peso e outro importa e pesa de novo: fica o peso novo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-apaga-num-pc-e-outro-importa-e-pesa-de-novo.json |
| T-901 | Pesagem | Juiz: a faixa de espera não pode cobrir o Salvar no celular | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-faixa-cobre-o-salvar-no-celular.json |
| T-902 | Expedição | Juiz: número da Expedição menor que o de itens, loja só de atacado e loja só de item fora da pré | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-celula-menor-atacado-e-fora-da-pre.json |
| T-903 | Pesagem | Número digitado bem na hora em que a nuvem junta ou redesenha | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/numero-digitado-enquanto-a-nuvem-junta.json |
| T-904 | Pesagem | Juiz: número digitado pela metade, com mudança de outro PC esperando | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-numero-pela-metade-por-mais-de-90-s.json |
| T-905 | Pesagem | Parou no "98," por mais de 90 s, na Pesagem | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/numero-parado-na-virgula.json |
| T-906 | Expedição | Parou no meio do KG da Expedição por mais de 90 s | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/numero-parado-na-expedicao.json |
| T-907 | Contagem de paletes | Parou no "1" dos paletes por mais de 90 s e terminou 12 | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/numero-parado-na-contagem.json |
| T-908 | Pesagem | Juiz: número pela metade e a data do turno corrigida em outro PC | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-numero-pela-metade-e-data-corrigida.json |
| T-909 | Expedição | Juiz: nome novo na lista da equipe, parado mais de 90 s antes de Salvar | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-nome-na-equipe-parado-antes-de-salvar.json |
| T-910 | App inteiro (menu, barra de cima, busca, login, tema) | Turno 1: abertura com 4 pessoas em 4 PCs, um deles desatualizado e atualizado no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/turno-1-abertura.json |
| T-911 | App inteiro (menu, barra de cima, busca, login, tema) | Turno 2: a noite inteira com 5 pessoas em 5 aparelhos, a chefe fechando pelo celular com a balança ainda pesando | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/turno-2-noite-inteira.json |
| T-912 | App inteiro (menu, barra de cima, busca, login, tema) | Turno 3: fecha na sala com o celular guardado e a balança sem internet; dois PCs abrem o turno seguinte na mesma hora; a divergência do turno anterior tira ponto | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/turno-3-passagem-para-o-turno-seguinte.json |
| T-913 | App inteiro (menu, barra de cima, busca, login, tema) | Turno 7: troca de pessoa no mesmo PC sem internet, cargo mudado com a tela aberta e regra de pontos trocada no meio | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/turno-7-troca-de-pessoa-cargo-e-regra.json |
| T-914 | Expedição | Número pela metade na Expedição e na Contagem, e a data do turno corrigida em outro PC | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/numero-pela-metade-data-corrigida-expedicao-contagem.json |
| T-915 | Expedição | Número pela metade na Expedição e Novo dia em outro PC | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/numero-pela-metade-e-novo-dia-em-outro-pc.json |
| T-916 | Expedição | Equipe digitada enquanto outro PC muda a equipe | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/equipe-digitada-e-outro-pc-muda-a-equipe.json |
| T-917 | App inteiro (menu, barra de cima, busca, login, tema) | Lançar por colaborador e pessoa nova pela metade, com mudança de outro PC chegando | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/formulario-pela-metade-e-a-nuvem-chega.json |
| T-918 | Expedição | Juiz: texto pela metade em Lançar por colaborador e outro PC muda a equipe | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-lancar-por-colaborador-e-a-equipe-muda.json |
| T-919 | Expedição | Juiz: a lista da equipe mexida nos dois PCs, com nome repetido e linha em branco | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-equipe-os-dois-pcs-mexem-nos-mesmos-nomes.json |
| T-920 | Triagem | Triagem: dois ajustes em lote seguidos na mesma loja | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/triagem-ajuste-em-lote-so-na-loja.json |
| T-921 | Contagem de paletes | Loja do crachá e dia da memória escolhidos, com mudança de outro PC chegando | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/escolha-lida-no-botao-e-a-nuvem-chega.json |
| T-922 | Triagem | Juiz: ajuste em lote com uma loja escolhida, no meio de outras ações | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-ajuste-em-lote-a-loja-continua-escolhida.json |
| T-923 | Pesagem | Sai versão nova com a pessoa no meio de um número | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/versao-nova-com-numero-pela-metade.json |
| T-924 | Pesagem | Sai versão nova com uma janela aberta | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/versao-nova-com-janela-aberta.json |
| T-925 | App inteiro (menu, barra de cima, busca, login, tema) | Sai versão nova com um PC sem internet | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/versao-nova-e-um-pc-sem-internet.json |
| T-926 | Segurança e login | Sai versão nova com um PC na tela de senha e outro sem senha | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/versao-nova-na-tela-de-senha-e-sem-login.json |
| T-927 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a internet cai com o Wi-Fi ligado logo depois do aviso de versão nova | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-internet-cai-com-o-wifi-ligado.json |
| T-928 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a internet volta sem o navegador avisar, e o PC está na versão velha | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-wifi-sem-internet-que-volta.json |
| T-929 | Expedição | Juiz: versão nova sai com um nome escrito na lista da equipe e ainda não salvo | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-e-a-lista-da-equipe-sem-salvar.json |
| T-930 | Segurança e login | Juiz: versão nova sai com a pessoa digitando o código de recuperação | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-no-meio-do-codigo-de-recuperacao.json |
| T-931 | Pesagem | Juiz: depois de atualizar, o cursor volta ao campo em que a pessoa estava | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-cursor-volta-ao-campo.json |
| T-932 | Segurança e login | Juiz: versão nova sai com a senha pela metade | passou | válido | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-senha-pela-metade.json |
| T-933 | App inteiro (menu, barra de cima, busca, login, tema) | Juiz: a versão nova não chega, os dois PCs lançam sem nuvem e depois atualizam | passou | válido com ressalva | C2-R02 | .tribunal/cenarios/C2-R02/juiz-trava-versao-que-nao-chega.json |
| T-934 | - | Backup de ontem pelo botão Restaurar, com internet: o turno da equipe não volta | passou | - | - | .tribunal/cenarios/v0.29.47/backup-de-ontem-restaurar-com-internet.json |
| T-935 | - | Backup de ontem pelo botão Restaurar, sem internet: o turno da equipe não volta | passou | - | - | .tribunal/cenarios/v0.29.47/backup-de-ontem-restaurar-sem-internet.json |
| T-936 | Separação das lojas | Item fora da pré que a loja já tem: pergunta antes de contar duas vezes | passou | válido | - | .tribunal/cenarios/v0.29.47/fora-da-pre-repetido.json |
| T-937 | meuspontos | Meus pontos: o separador vê só os dele; o administrador liga o login ao nome da equipe | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/meus-pontos-so-os-dele.json |
| T-938 | Pesagem | Pesagem: A soma um pallet azul e M um marrom, no peso e na tara | passou | válido | - | .tribunal/cenarios/v0.29.47/pesagem-teclas-a-e-m.json |
| T-939 | Empilhador | Empilhador: 60 pallets num produto que tem menos pergunta antes | passou | válido | - | .tribunal/cenarios/v0.29.47/empilhador-60-pallets.json |
| T-940 | Expedição | Expedição: 50 itens numa loja que pediu 13 pergunta antes de lançar | passou | válido | - | .tribunal/cenarios/v0.29.47/expedicao-mais-que-o-pedido.json |
| T-941 | Colaboradores | Colaboradores para quem só vê: o período e a pessoa se escolhem | passou | válido | - | .tribunal/cenarios/v0.29.47/colaboradores-so-ve.json |
| T-942 | Painel do dia | PC que abre sem internet com um turno de 6 dias atrás avisa antes do Novo dia | passou | válido | - | .tribunal/cenarios/v0.29.47/turno-de-dias-atras-avisa.json |
| T-943 | Separação das lojas | RAMIRO 4: a CHEFE na sala e o ODAIR na doca lançam sobre o RAMIRO ao mesmo tempo | passou | válido | - | .tribunal/cenarios/C2-R02/pessoa-separador-4-dois-pcs-ao-mesmo-tempo.json |
| T-944 | Expedição | Juiz: 50 digitado na célula, e a pessoa sai da pergunta com Esc ou F5 | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-esc-na-pergunta-dos-itens.json |
| T-945 | Separação das lojas | Juiz: três PCs acrescentam nomes na loja, um troca enquanto outro acrescenta, e um estava sem internet | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-tres-pcs-na-mesma-loja-e-um-troca.json |
| T-946 | Expedição | Juiz: no Separado (+) a soma passa do pedido, e Ctrl+Z desfaz o lançamento num passo | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-separado-acima-do-pedido-e-ctrlz.json |
| T-947 | Pesagem | Juiz: tecla A em lote aceito, em caixa branca, três vezes seguidas e com tara maior que o bruto | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-tecla-a-em-lote-aceito-e-caixa-branca.json |
| T-948 | Sistema de pontuação | Juiz: contas do item que sai por motivo justo, do produto de dois fornecedores e do conferente de unidades | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-contas-item-justo-dois-fornecedores-conferente.json |
| T-949 | meuspontos | Juiz: nome ou número de outra pessoa em Meus pontos | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-meus-pontos-nome-dos-outros.json |
| T-950 | Colaboradores | Juiz: quem só vê Colaboradores e Pesagem não muda nada | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-so-ve-nao-muda-nada.json |
| T-951 | Painel do dia | Juiz: o PC ficou ligado 6 dias sem internet | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-turno-antigo-em-pc-que-ficou-ligado.json |
| T-952 | Expedição | Juiz: a tela trava (sozinha e com Alt+L) com 50 digitado na célula | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-trava-com-a-pergunta-dos-itens-aberta.json |
| T-953 | Expedição | Juiz: outro PC muda a mesma célula enquanto aqui há número acima do pedido | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-colega-muda-a-celula-acima-do-pedido.json |
| T-954 | Expedição | Juiz: 90 s parado no campo com a nuvem entrando, e o 5 de 50 que já tinha subido | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-parado-no-campo-e-o-5-que-ja-subiu.json |
| T-955 | Separação das lojas | Juiz: clicar fora das três perguntas novas vale como Cancelar | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-clique-fora-vale-como-cancelar.json |
| T-956 | Empilhador | Juiz: as outras janelas continuam iguais com Esc e clique fora | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-outras-janelas-iguais-com-esc-e-clique-fora.json |
| T-957 | Segurança e login | Juiz: login com nome igual ao da equipe marcado como ninguém | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-login-com-nome-igual-marcado-ninguem.json |
| T-958 | Separação das lojas | Item fora da pré: Esc com o cursor no campo que acabou de ser digitado | passou | válido | - | .tribunal/cenarios/v0.29.47/fora-da-pre-esc-no-campo.json |
| T-959 | Sistema de pontuação | A data em que a regra por item começou só muda quando uma pessoa muda | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/regra-dos-pontos-data-marcada-sozinha.json |
| T-960 | Sistema de pontuação | PC que estava desligado no app velho atualiza dias depois: a data em que a regra por item começou não muda | passou | válido | - | .tribunal/cenarios/v0.29.47/regra-dos-pontos-nao-muda-de-data.json |
| T-961 | Sistema de pontuação | Juiz: PC que estava desligado no turno de ontem atualiza, e a regra por item não pode começar antes | falhou | válido | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-pc-desligado-no-turno-de-ontem.json |
| T-962 | Sistema de pontuação | Juiz: a data mudada num PC com o relógio adiantado é corrigida em outro | falhou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-data-com-relogio-adiantado.json |
| T-963 | Sistema de pontuação | Juiz: restaurar na mesma noite um backup de antes da regra por item | falhou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-backup-de-antes-na-mesma-noite.json |
| T-964 | Sistema de pontuação | Juiz: restaurar seis dias depois um backup de antes da regra por item | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-backup-de-antes-seis-dias-depois.json |
| T-965 | Sistema de pontuação | Juiz: data e valor mudados na tela com um PC sem internet e outro saindo do app antigo | passou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-tres-pcs-sem-internet-e-app-antigo.json |
| T-966 | Sistema de pontuação | Juiz: um administrador volta um valor ao padrão enquanto outro, sem internet, muda outro valor | falhou | válido com ressalva | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-volta-ao-padrao-e-outro-administrador.json |
| T-967 | Sistema de pontuação | Juiz: digitar o dia em Vale a partir de não pode gravar a data pela metade | falhou | válido | - | .tribunal/cenarios/v0.29.47/juiz-regra-pontos-data-digitada-pela-metade.json |
| T-968 | Separação das lojas | Juiz: Esc em cada campo do item fora da pré, no item novo e no já lançado | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-esc-em-cada-campo-do-item-fora-da-pre.json |
| T-969 | Separação das lojas | Juiz: Enter repetido nas três perguntas novas não responde, e ninguém fica preso no teclado | passou | válido | - | .tribunal/cenarios/v0.29.47/juiz-enter-repetido-nas-tres-perguntas.json |
| T-970 | Sistema de pontuação | Regra dos pontos: a data digitada só vale no Enter ou ao sair do campo | passou | pendente | - | .tribunal/cenarios/v0.29.47/regra-dos-pontos-data-digitada.json |
| T-971 | Banco de tara e paletização | Backup de hoje cedo restaurado pelo botão, com internet, num PC na v0.29.46 | passou | pendente | - | .tribunal/cenarios/v0.29.47/backup-de-hoje-cedo-pelo-botao-com-internet.json |
| T-972 | Banco de tara e paletização | Backup de hoje cedo restaurado pelo botão, sem internet, num PC na v0.29.46 | passou | pendente | - | .tribunal/cenarios/v0.29.47/backup-de-hoje-cedo-pelo-botao-sem-internet.json |

## Teclado por tela (nota 0 a 5)

| Tela | Nota | Observação | Rodada |
|---|---|---|---|
| Pedidos de atacado | 2 | não reavaliada com o mapa | C2-R01 |
| backup | 3 | Copiar, baixar e restaurar pelo teclado; Ctrl+Z depois de restaurar apaga histórico (F-254) | C1-R09 |
| Banco de tara e paletização | 3 | Adicionar, Apagar e Esquecer pelo teclado sem apagar em série; falta recusar letra (F-233) e busca com espaço (F-236) | C1-R08 |
| Colaboradores | 3 | Períodos, busca e relatório por pessoa pelo teclado | C1-R08 |
| Contagem de paletes | 3 | tabela 9/9; aguenta F5 na virada | C2-R01 |
| Controle de pedidos | 3 | Abas, listas e botões pelo teclado; 31 Tab até o primeiro botão | C1-R06 |
| Divergências | 3 | Puxar do turno: data e lista funcionam pelo teclado (F-442, F-443) | C2-R01 |
| Empilhador | 3 | tabela 9/9; falta Ctrl+Z no Conferido (F-371) | C2-R01 |
| Expedição | 3 | Esc devolve o cursor; falta conta com milhar (F-389) | C2-R01 |
| Painel da expedição | 3 | Filtros, exportações, justificar e mapa de calor pelo teclado; são 31 Tab até o primeiro controle | C1-R05 |
| Folhas e PDFs | 4 | 31 Tabs até Folha sem a busca | C1-R04 |
| App inteiro (menu, barra de cima, busca, login, tema) | 2 | v0.29.8: 'Pular para a tela' no 1º Tab, a busca leva à tela e devolve o cursor, janelas seguram o Tab e devolvem o cursor, Importar PDFs no Tab, menu só ícones abre com o teclado. Para o 3: escolher a tela no menu deixa o cursor no link (~30 Tabs até o 1º item da tela) e botões escondidos aparecem no Tab (F-016). Para o 4: Esc desfaz o campo (F-005). Para o 5: Copiar cód. pelo teclado (F-024) e lista de atalhos (Ctrl+/). | C1-R01 |
| Histórico de dias | 3 | Mês, descartar e abrir pelo teclado; 30+ Tab até o primeiro campo | C1-R09 |
| Inventário | 3 | Setas e Enter em toda a grade; Ctrl+Z apaga o inventário (F-214); 35 Shift+Tab até o Resumo | C1-R07 |
| Médias de caixa | 4 | Um botão; não conta o dia duas vezes por Enter repetido | C1-R08 |
| Memória de cálculo | 3 | 31 Tabs até o 1º botão; marca de cursor ao chegar pela busca | C1-R03 |
| Painel do dia | 2 | não reavaliada nesta rodada | C2-R01 |
| Pallets 3D | 3 | Lista só anda com Tab | C1-R04 |
| Pesagem | 3 | tabela 9/9; 6 teclas até o 1º campo | C2-R01 |
| Sistema de pontuação | 3 | Valores e funções pelo teclado; regra fora do Ctrl+Z (F-243) | C1-R08 |
| Relatórios | 3 | Seções, PDF, copiar e planilha pelo teclado; texto automático sem confirmação (F-249) | C1-R08 |
| Rendimento carne | 3 | tabela 9/9; data digitável | C2-R01 |
| Segurança e login | 3 | cursor volta depois da senha; falta Enter no Restaurar backup (F-347, F-376) | C2-R01 |
| Separação das lojas | 3 | falta dizer onde cadastrar nomes (F-392) | C2-R01 |
| Triagem | 2 | 17 Tabs do Turno até o 1º produto | C2-R01 |
| Modo TV | 4 | Entra, sai e não deixa nada agir atrás; mês cheio corta lojas (F-155) | C1-R05 |

## Rodadas

| Rodada | Tipo | Foco | Testes (válidos / refeitos) | Achados | Fechada | Relatório |
|---|---|---|---|---|---|---|
| C1-R01 | tribunal | Abertura e navegação geral + Painel do dia + Triagem | 33 (18 / 0) | F-003, F-004, F-005, F-006, F-007, F-008, F-009, F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018, F-019, F-020, F-021, F-022, F-023, F-024, F-025, F-026, F-027, F-028, F-029, F-030, F-031, F-032, F-033, F-034, F-035, F-036, F-037, F-038, F-039, F-040, F-041, F-042, F-043, F-044, F-045, F-046, F-047, F-048, F-049, F-050, F-051, F-052, F-053, F-054, F-055, S-001 | 18/12/2026, 18:34 | [C1-R01](rodadas/C1-R01.md) |
| C1-R02 | tribunal | Pedidos de atacado + Empilhador + Separação das lojas | 23 (23 / 0) | F-056, F-057, F-058, F-059, F-060, F-061, F-062, F-063, F-064, F-065, F-066, F-067, F-068, F-069, F-070, F-071, F-072, F-073, F-074, F-075, F-076, F-077, F-078, F-079, F-080, F-081, F-082, F-083, F-084, F-085, F-086, F-087, F-088, F-089, F-090, F-091, F-092, F-093, F-094, F-095 | 20/12/2026, 01:23 | [C1-R02](rodadas/C1-R02.md) |
| C1-R03 | tribunal | Pesagem + Memória de cálculo | 55 (0 / 0) | F-096, F-097, F-100, F-101, F-108, F-114, F-116, F-120, F-121, F-123, F-124, F-098, F-099, F-102, F-103, F-104, F-105, F-106, F-107, F-109, F-110, F-111, F-112, F-113, F-115, F-117, F-118, F-119, F-122, F-125, F-126, F-127, F-128, F-129 | 24/12/2026, 18:04 | [C1-R03](rodadas/C1-R03.md) |
| C1-R04 | tribunal | Pallets 3D + Folhas e PDFs | 17 (0 / 0) | F-130, F-132, F-136, F-140, F-141, F-142, F-153, F-154, F-131, F-133, F-134, F-135, F-137, F-138, F-139, F-143, F-144, F-145, F-146, F-147, F-148, F-149, F-150, F-151, F-152 | 24/12/2026, 18:51 | [C1-R04](rodadas/C1-R04.md) |
| C1-R05 | tribunal | Expedição (grade) + Painel da expedição + Modo TV | - | F-155, F-156, F-157, F-158, F-159, F-160, F-161, F-162, F-163, F-164, F-165, F-166, F-167, F-168, F-169, F-170, F-171, F-172, F-173, F-174, F-175, F-176, F-177, F-178, F-179, F-180, F-181, S-002, F-182 | 24/12/2026, 19:49 | [C1-R05](rodadas/C1-R05.md) |
| C1-R06 | tribunal | Divergências + Controle de pedidos | - | F-183, F-184, F-185, F-186, F-187, F-188, F-189, F-190, F-191, F-192, F-193, F-194, F-195, F-196, F-197, F-198, F-199, F-200 | 24/12/2026, 20:50 | [C1-R06](rodadas/C1-R06.md) |
| C1-R07 | tribunal | Contagem de paletes + Inventário + Rendimento carne | - | F-201, F-202, F-203, F-204, F-205, F-206, F-207, F-208, F-209, F-210, F-211, F-212, F-213, F-214, F-215, F-216, F-217, F-218, F-219, F-220, F-221, F-222, F-223, F-224, F-225, F-226, F-227, F-228, F-229, F-230, F-231 | 24/12/2026, 22:11 | [C1-R07](rodadas/C1-R07.md) |
| C1-R08 | tribunal | Cadastros + Médias + Sistema de pontuação + Colaboradores + Relatórios | - | F-232, F-233, F-234, F-235, F-236, F-237, F-238, F-239, F-240, F-241, F-242, F-243, F-244, F-245, F-246, F-247, F-248, F-249, F-250, F-251, F-252, F-253 | 24/12/2026, 23:15 | [C1-R08](rodadas/C1-R08.md) |
| C1-R09 | tribunal | Segurança e login + Histórico de dias + Backup + Novo dia | - | F-254, F-255, F-256, F-257, F-258, F-259, F-260, F-261, F-262, F-263, F-264, F-265, S-003, S-004, F-266 | 25/12/2026, 00:48 | [C1-R09](rodadas/C1-R09.md) |
| C1-R10 | tribunal | Turno inteiro de ponta a ponta só com teclado + re-teste do que foi corrigido ou contestado | - | F-267, F-268, F-269, F-270, F-271, F-272, F-273, F-274 | 25/12/2026, 02:36 | [C1-R10](rodadas/C1-R10.md) |
| C1-RT1 | redteam |  | - | S-005, S-006, S-007, S-008, S-009, F-275, F-276 | 25/12/2026, 03:07 | [C1-RT1](rodadas/C1-RT1.md) |
| C1-REL1 | relatorio |  | - |  | 25/12/2026, 03:09 | - |
| C1-R11 | tribunal | Verificar as mudanças v0.29.29 e v0.29.30 pedidas pelo dono; criticar o Modo TV; procurar erros novos | - | F-277, F-278, F-279, F-280, F-281, F-282, F-283, F-284, F-285, F-286, F-287, F-288, F-289, F-290, F-291, F-292, F-293, F-294, F-295, F-296, F-297, F-298, F-299, F-300 | 26/12/2026, 07:49 | - |
| C2-R01 | tribunal | Re-teste do que mudou na v0.29.41 (rodada às cegas) e primeira tela, senha, Separação, Empilhador, atacado, Expedição e F5; procurar o que as correções quebraram | 216 (215 / 1) | F-301, F-302, F-303, F-304, F-305, F-306, F-307, F-308, F-309, F-310, F-311, F-312, F-313, F-314, F-315, F-316, F-317, F-318, F-319, F-320, F-321, F-322, F-323, F-324, F-325, F-326, F-327, F-328, F-329, F-330, F-331, F-332, F-333, F-334, F-335, F-336, F-337, F-338, F-339, F-340, F-341, F-342, F-343, S-010, S-011, S-012, S-013, S-014, S-015, F-344, F-345, S-016, F-346, F-347, F-348, F-349, F-350, F-351, F-352, F-353, F-354, F-355, F-356, F-357, F-358, F-359, F-360, F-361, F-362, F-363, F-364, F-365, F-366, F-367, F-368, F-369, F-370, F-371, F-372, F-373, F-374, F-375, F-376, F-377, F-378, S-017, S-018, F-379, F-380, F-381, F-382, F-383, F-384, F-385, F-386, F-387, F-388, F-389, F-390, F-391, F-392, F-393, F-394, F-395, F-396, F-397, F-398, F-399, F-400, F-401, F-402, F-403, F-404, F-405, F-406, F-407, F-408, F-409, F-410, F-411, F-412, F-413, F-414, F-415, F-416, F-417, F-418, F-419, F-420, F-421, F-422, F-423, F-424, F-425, F-426, F-427, F-428, F-429, F-430, F-431, F-432, F-433, F-434, F-435, F-436, F-437, F-438, F-439, F-440, F-441, F-442, F-443, F-444 | 26/12/2026, 12:23 | [C2-R01](rodadas/C2-R01.md) |
| C2-R02 | tribunal | turno com a equipe: vários computadores, nuvem, Drive, app desatualizado e pontuação | 220 (159 / 0) | F-492, F-493, S-020, S-021, S-022, S-023, F-494, F-495, F-496, F-497, F-498, F-499, F-500, F-501, F-502, F-503, F-504, F-505, F-506, F-507, F-508, F-509, F-510, F-511, F-512, F-513, F-514, F-515, F-516, F-517, F-518, F-519, F-520, F-521, F-522, F-523, F-524, F-525, F-526, F-527, F-528, F-529, F-530, F-531, F-532, F-533, F-534, F-535, F-536, F-537, F-538, F-539, F-540, F-541, F-542, F-543, F-544, F-545, F-546, F-547, F-548, F-549, F-550, S-024, F-551, F-552, F-553, F-554, F-555, F-556, F-557, F-558, F-559, F-560, F-561, F-562, F-563, F-564, F-565, F-566, F-567, F-568, F-569, F-570, F-571, F-572, F-573, F-574, F-575, F-576, F-577, F-578, F-579, F-580, F-581, F-582, F-583, F-584, F-585, F-586, F-587, F-588, F-589, F-590, F-591, F-592, F-593, F-594, F-595, F-596, F-597, F-598, F-599, F-600, F-601, F-602, S-025, F-603, F-604, F-605, F-606, F-607, F-608, F-609, F-610, F-611, F-612, F-613, F-614, F-615, F-616, F-617, F-618 | 01/01/2027, 20:51 | [C2-R02](rodadas/C2-R02.md) |

## Plano do ciclo 2

- ✅ R01: Abertura e navegação geral + Painel do dia + Triagem
- ✅ R02: Pedidos de atacado + Empilhador + Separação das lojas
- ⬜ R03: Pesagem + Memória de cálculo
- ⬜ R04: Pallets 3D + Folhas e PDFs
- ⬜ R05: Expedição (grade) + Painel da expedição + Modo TV
- ⬜ R06: Divergências + Controle de pedidos
- ⬜ R07: Contagem de paletes + Inventário + Rendimento carne
- ⬜ R08: Cadastros + Médias + Sistema de pontuação + Colaboradores + Relatórios
- ⬜ R09: Segurança e login + Histórico de dias + Backup + Novo dia
- ⬜ R10: Turno inteiro de ponta a ponta só com teclado + re-teste do que foi corrigido ou contestado
- ⬜ Red Team (segurança) · ⬜ Relatório final revisado
