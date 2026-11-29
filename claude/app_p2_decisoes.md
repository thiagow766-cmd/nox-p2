# App unificado NOX P2 — decisões (26/11 a 28/11/2026)

Início da construção: fim de semana de 27–28/11/2026. Ordem original: Triagem → Controle de Pedidos → Divergências → Inventário → Expedição. Em 27/11 o Thiago pulou para a Expedição; Divergências entrou em 28/11; Inventário entrou em 28/11 (v0.9.5).

## Expedição no app — decisões de 28/11
- Começa em dezembro/2026 (oficial). Novembro entrou só para teste em 29/11: trazido da planilha CONTROLE_DE_EXPEDIÇÃO_NOVEMBRO e o dia 30/11 é lançado no app como teste.
- O app substitui a planilha CONTROLE DE EXPEDIÇÃO; a planilha vira só cópia/relatório.
- Só o Thiago lança (os colaboradores passam para ele) → não precisa sincronizar entre aparelhos.
- Lançamento precisa ser mecanicamente fácil: sem digitar "NOME n"; o app monta o texto da regra (vírgula/+) sozinho.
- Regra do crédito (igual à planilha): dentro do grupo (vírgula) vale o maior número; "+" separa grupos e soma. Loja feita = linha com nome em SEPARADOR. CONF. PESO automático com o nome de CONFIG (THIAGO) quando ele aparece em PESOS.
- Trazer para o app os relatórios, gráficos e controle de separação do PAINEL da planilha (ranking, conferências, evolução diária, por loja, semana, mês, ano).
- "Abrir mês" (a planilha mestre no app): criar dias úteis (seg–sex, com feriados e dias extras), gerar a planilha do mês como cópia para o Drive, resumo do ano.
- Visual: mais profissional (estilo sistema corporativo, sóbrio), tema claro e escuro com botão. Prévia aprovada em 28/11: https://claude.ai/artifact/FKrCpqeDjYfWfXisYknKBX
- "Puxar do dia do app" também preenche PESOS com "THIAGO + nº de lotes" da memória de cálculo, como em todos os dias de novembro (confirmado em 28/11; feito na v0.9.3). O nome é o do conferente automático de PESOS (Equipe e lojas). Só preenche se PESOS estiver vazio ou ainda tiver o valor automático anterior; PESOS digitado à mão não é trocado. CONF. PESO entra sozinho.
- Manter todos os alertas da planilha na Expedição (loja sem separador, KG sem PESOS, PESOS sem KG, pesos × lotes, nome fora da equipe, nome sem número, nome repetido no grupo) (confirmado em 28/11; os 7 já estão no app — novembro deu 94 pendências). Ajuste de 29/11: "loja sem separador" não é pendência na planilha (lojas que só receberam peso/FIFO); no app virou aviso informativo (ⓘ "não entra no total de lojas"), não conta como pendência.

## Divergências — regras (vindas do Divergencias.gs v21.2 e das conversas de 23/11 e 28/11)
- Uma linha por NF × produto. Começa a valer em dezembro/2026.
- Tipos: Peso / Não recebido / Quantidade / Avaria.
- Prazo: a loja recebe no dia seguinte ao turno (entrega = turno + 1 dia) e tem 48 h para reclamar por e-mail; o prazo não vale para "Não recebido". O turno vira de um dia para o outro; a data é sempre a do pedido.
- Tolerância de 5 kg de quebra por produto de peso, por loja.
- No CD o produto é sempre pesado na balança de chão; algumas lojas têm só balança de pescoço (campo Balança da loja: Chão/Pescoço; Loja pesou certo: Sim/Não/Pedi para repesar).
- Aviso quando o mesmo produto e fornecedor foi mandado à mesma loja nos 10 dias anteriores (a loja pode ter estoque e repesar o lote errado).
- Registrar link do e-mail/foto da reclamação.
- A loja informa o produto pelo GTIN (código de barras), não pelo código interno (decisão de 28/11).
- Nos e-mails entre lojas, "Loja 5" é o CD.
- Campos de lista (tipo, balança, pesou, status): digitados à mão, opções só como sugestão (confirmado em 28/11; feito na v0.9.3). Campo de texto com lista de sugestões + botões que preenchem o campo. Se o texto for uma das opções (sem ligar para acento, maiúscula ou pontuação), grava na forma padrão ("resolvida procedente" → "Resolvida — procedente"); senão grava como foi digitado. Status vazio = Aberta. Tipos novos aparecem no filtro.

## Processo de construção
- Primeiro tudo é testado num artefato (preview); depois passa para o GitHub.
- Preview: https://claude.ai/artifact/9ZBCfn1KNDMVT2jSxKrUTm
- v0.1 (27/11): Triagem básica, Pallets 3D, Folhas/PDF com download.
- v0.2 (27/11): "Dividir todas as caixas" + ajustes por loja (− / +, passo, fixar cx, mandar só o pedido); ± caixas no Unitário; PDF retrato/paisagem.
- v0.3 (27/11): Triagem completa portada da planilha v23 — Painel do dia, Triagem, Empilhador, Separação das lojas, Pesagem, Memória de cálculo + Resumo para nota (PDF e Word), Médias de caixa, Banco de tara, Paletização, Memória de produtos, Histórico de dias, backup .json e importação dos cadastros da planilha (.xlsx).
- v0.4 (27/11): memória de cálculo sem logo e sem NOX P2; folha da balança com todas as lojas seguidas (tela e PDF); nenhuma loja cortada entre páginas; conferência de fornecedor/tara com o banco (parecido, diferente, igual a outro fornecedor); tara só entra no banco no Novo dia ou pelo botão.
- v0.5 (27/11): Pedidos de atacado — PDF "Pedido de Compra" por caixa com as lojas definidas (grade "LJ xx"); importação reconhece Bluesoft ou atacado; tela para conferir/corrigir caixas por loja, marcar/desmarcar loja, adicionar loja, voltar ao PDF, trocar cód. interno (vem o PLU). Entram na Triagem como Unitário com Un/cx = 1 (unidade "cx").
  - Decisão do Thiago: CD 960 e outras lojas entram normais; ele mesmo desmarca o que não for separar.
  - Folha de separação: anexo embaixo "Pedido do atacado — separação por caixa" (como o anexo de peso).
- v0.5.2 (27/11), separação das lojas: saíram Separação estoquista, Qtde conferida e Conferido; entrou "Colaboradores que separaram" por loja; botão "Não separou" por item; anexo de peso mostra as caixas a descer; Painel etapa 4 = lojas com colaborador anotado.
- Importar no meio do turno SOMA ao que já existe (pré-transferência + código repetido é ignorado); triagem, pesagem e anotações ficam. Pedido de atacado reimportado substitui só aquele pedido.
- v0.6 (27/11): Controle de pedidos (pedido × enviado) portado do ControlePedidos.gs v23.1 — envio do dia (botão, ao baixar a memória de cálculo e no Novo dia; reenviar o mesmo turno substitui), fora do padrão (≥150% ou ≤50% da média das últimas 4 vezes, mínimo 3), abas Pedido × Enviado, Ranking de lojas, Dia da semana, Atendimento, Fora do padrão, Previsão, Curva ABC, Tendência; trazer histórico da planilha CONTROLE DE PEDIDOS (.xlsx) e baixar a planilha (.xlsx). Atacado entra como tipo "Atacado (caixa)", unidade cx.
- v0.7 (27/11): Triagem com a caixa "CAIXAS QUE DESCERAM" (Peso, Unitário e Atacado): número grande, "Pedido pede X cx", aviso (faltam / sobram / exatas), pallets e "Dividir por loja" recolhível; no Unitário/Atacado, se descer outra quantidade, divide entre as lojas (falta: proporcional; sobra: fica no CD, ou "Dividir todas as caixas"). Primeira versão da Expedição (portada do v2c, conferida com novembro: DIA 26 = 190 itens, 44.498,711 kg, 31 lojas).
- v0.8 (28/11):
  - Visual novo no app inteiro: barra lateral escura com ícones (Turno / Controle / Cadastros), barra superior com caminho, botão Claro/Escuro e usuário; indicadores numa faixa; tabelas densas; tema claro como padrão.
  - Expedição refeita: aba Dia (células com as etiquetas de quem fez; clique abre o painel com a equipe — marcar, quantidade, "mesmo grupo"/"grupos separados", texto editável; conferentes com "aplicar em todas as lojas atendidas"; setas/Delete/Esc no teclado), "Lançar por colaborador" (loja:itens, itens padrão, junto/separado; conferentes por números ou "todas"), "Repetir conferentes do dia anterior", Puxar do dia do app, Importar memória .docx (somar / substituir / só vazias; o mesmo arquivo não soma duas vezes), PDF do dia, alertas no painel lateral.
  - Abrir mês: calendário com seg–sex = útil, feriados nacionais automáticos (inclui Carnaval, Sexta-feira Santa, Corpus Christi), clique muda útil↔feriado/folga e sábado/domingo↔extra; planilha do mês (.xlsx: abas por dia, por semana, mês e CONFIG) para subir no Drive. Dezembro/2026 = 22 dias úteis (25/12 Natal).
  - Painel da expedição (menu próprio): Dia / Semana / Mês / Ano com comparação ao período anterior, evolução (itens + toneladas), ranking de separação, conferências por colaborador (unidades/peso/total), por semana ou por mês, lojas que mais recebem, por colaborador, por loja, PDF, planilha e comunicado formal do mês (assinatura "Atenciosamente, Thiago").
  - Equipe e lojas: equipe (16 nomes), 32 lojas, conferente automático de PESOS; "Trazer planilha mensal antiga (.xlsx)" ficou aqui.
- v0.9 (28/11): Divergências (regras acima): produto, turno, fornecedor, enviado e unidade puxados do Controle de pedidos; quem separou/conferiu puxado da Expedição do turno (Peso → PESOS e CONF. PESO; resto → SEPARADOR/ATACADO e CONF. UNIDADES); campo mexido à mão não é sobrescrito; status (Aberta, Em análise, Aguardando loja, Resolvida — procedente/improcedente), link e observação. Lista com filtros (abertas/todas/resolvidas, tipo, loja, mês, busca), "Salvar e lançar outro produto desta NF", painel (por tipo, status, loja, produto, fornecedor, balança, quem separou e quem conferiu contados por pessoa), PDF, planilha .xlsx e "Trazer da planilha" (aba DIVERGÊNCIAS do teste de dezembro). Contador de abertas no menu.
- v0.9.1 (28/11):
  - Divergências pelo GTIN: campo "GTIN (código de barras)" no lugar do cód. interno; o app acha o código interno (mapa GTIN → código guardado de todo turno importado na Triagem, em M.gtin) e puxa o resto; código interno vira campo automático; GTIN aparece na lista, busca, PDF e planilha (coluna GTIN + Cód. interno no fim). Se o GTIN não for de um dia que passou pelo app, avisa para digitar.
  - Importar e-mail da loja (.eml), por botão ou arrastando: lê loja (pelo remetente "ljNN@", ignora loja 5 = CD), NF, GTIN, tipo (avaria / não recebido / peso / quantidade pelas palavras do e-mail), data do e-mail = data da reclamação; assunto e texto vão para Link e Observação. Testado com o e-mail real "DIVERGÊNCIA CAMINHÃO DA CASA 632104" (loja 29, arroz Empório São João 2 kg, GTIN 7896086420350, Avaria).
  - Download funciona fora do preview (baixa direto para a pasta Downloads).
- Publicado no GitHub em 28/11: repositório thiagow766-cmd/nox-p2 (branch main, 18 arquivos na raiz), Claude com acesso de envio (app do Claude instalado no GitHub), GitHub Pages ligado em main / (raiz). Endereço no ar: https://thiagow766-cmd.github.io/nox-p2 (título "NOX P2", rodapé "v0.9.1 · dados só neste PC").
- v0.9.2 (28/11, Claude Code), modo offline (PWA):
  - `manifest.webmanifest` + ícones em `icons/` (lua âmbar com pallet, fundo #0F1B33; versão "maskable" para o Windows) → o Chrome mostra "Instalar app" e o NOX P2 abre em janela própria.
  - `sw.js` (service worker): arquivos do app = busca na rede com limite de 3,5 s e, se a internet cair ou demorar, usa a cópia guardada; com internet sempre pega a versão nova do GitHub (não precisa mexer no sw.js a cada versão). Bibliotecas do cdnjs (pdf.js, three.js, jsPDF, autotable, JSZip, SheetJS) guardadas na primeira abertura e usadas da cópia. Fonte Inter guardada e atualizada por trás.
  - Só funciona no endereço do GitHub Pages (ou localhost); no preview do artefato é ignorado.
  - Rodapé mostra "· funciona sem internet" quando o modo offline está pronto; barra de cima mostra "Sem internet" quando a conexão cai.
  - Pede ao navegador armazenamento persistente (os dados do localStorage não são apagados quando falta espaço).
  - Testado no Chrome em 127.0.0.1: com o servidor desligado o app abriu, carregou as 5 bibliotecas e a fonte e montou o pedido de exemplo.
  - Para funcionar sem internet, o app precisa ter sido aberto uma vez com internet depois da publicação.
- v0.9.3 (28/11, Claude Code):
  - Pendências confirmadas: PESOS no "Puxar do dia do app", alertas da Expedição, campos de lista digitáveis nas Divergências (detalhes nas seções acima).
  - Backup automático (backup.js), sem internet e sem instalar nada: (1) cópia dentro do navegador (IndexedDB) uma por dia, atualizada a cada 10 min de uso, guarda 30 dias; (2) cópia "Antes de…" em Novo dia, restaurar backup e zerar cadastros (guarda 15); (3) opcional: pasta escolhida em Cadastros → Backup e importação (ex.: Documentos ou OneDrive) recebe NOX-P2_backup_AAAA-MM-DD.json a cada 10 min e ao trocar de janela. O Chrome pede para liberar a pasta de novo depois de fechar: aparece o botão "Liberar pasta de backup" na barra de cima. Lista de cópias com Restaurar e Baixar (restaurar também guarda uma cópia do estado atual antes).
  - Uso no PC do trabalho: basta abrir o endereço numa aba comum do Chrome (instalar é opcional). Cada PC tem seus próprios dados; para levar de um para o outro, Backup (.json). Não usar aba anônima nem limpar os dados do site.
- v0.9.4 (28/11, Claude Code), Pallets 3D com amarração:
  - Pesquisa: PBR = 1,20 × 1,00 m (padrão nacional). Amarrar = alternar o arranjo das camadas para as emendas não ficarem alinhadas (cada caixa apoia em duas de baixo, a carga trava); colunar = caixa sobre caixa, todas as camadas iguais.
  - A planilha só tem Cx por camada e Camadas (sem medida da caixa). amarracao.js procura o arranjo de caixas iguais que ocupa o PBR: em blocos (um bloco de caixas de comprido + um de atravessadas; nas camadas pares os blocos trocam de lado = amarrada) ou em grade (colunar, quando não dá para cruzar sem sobrar ou passar da borda). Validado de 1 a 60 cx/camada: nenhuma caixa sobreposta ou fora da borda; 54 amarradas, 6 colunares (ex.: 4, 8, 9). Exemplos: 5/camada = caixa 60×40 amarrada; 10/camada = 40×30 amarrada.
  - Altura da caixa estimada para a pilha ficar entre ~1,1 e 1,6 m (a planilha não tem).
  - 3D: pallet PBR de madeira (blocos, travessas, tábuas), camadas pares em tom mais escuro, contorno de cada caixa (a amarração aparece de lado), pallet incompleto com a camada de cima pela metade (enche de trás para a frente).
  - Modo Produto: mostra 1 pallet cheio + o incompleto (os outros são iguais) e um quadro com a vista de cima das camadas ímpares e pares. Modo Dia inteiro: todos os pallets.
  - A testar fisicamente com o Thiago: se o desenho bate com a amarração real de cada produto. Se não bater, dá para guardar o arranjo real por produto.
- v0.9.5 (28/11, Claude Code), Inventário do açougue (portado das abas Inventário, Inventário — resumo e Folha de inventário da planilha de Triagem; "mesma configuração da planilha, vamos ajustando"):
  - Uma linha por pallet: digita Cód., Fornecedor, Peso bruto, Caixas e Tara do palete. Produto, Tara caixa, Peças/cx e Tara emb (g/peça) vêm dos cadastros/Banco de tara (código + fornecedor; se o produto só tem um fornecedor no banco, ele entra sozinho). Campos automáticos em cinza tracejado; mexido à mão não é trocado; apagar devolve para o automático.
  - Peso líquido = bruto − caixas × tara caixa − caixas × peças/cx × tara emb ÷ 1000 − tara do palete. Kg líquido/cx = líquido ÷ caixas. Números aceitam "1.068,5".
  - Enter desce para o próximo pallet; na última linha cria um pallet novo já com o mesmo produto, fornecedor e taras. Botão "Repetir" por linha.
  - Resumo por código + fornecedor (pallets, caixas, bruto, tara caixas+emb, tara paletes, líquido, kg/cx, falta pesar) e TOTAL.
  - Folha em branco em PDF (escolhe nº de folhas e linhas; pallets numerados seguidos), PDF do inventário + resumo, planilha .xlsx (abas Inventário e Inventário — resumo), "Trazer da planilha" (lê a aba Inventário). As 3 folhas também aparecem em Folhas e PDFs.
  - "Guardar e começar outro" → Inventários guardados (abrir, PDF, planilha, excluir).
  - Conferido com o inventário de 23/11 da planilha: 78 pallets, 2.810 cx, 71.020,8 kg bruto, 2.933,747 kg tara cx+emb, 480 kg paletes, 67.607,053 kg líquido — igual à aba Inventário — resumo.
- v0.9.6 (29/11, Claude Code), teste com novembro:
  - CONTROLE_DE_EXPEDIÇÃO_NOVEMBRO.xlsx trazido pelo "Trazer planilha mensal antiga" (Expedição → Equipe e lojas): 21 abas DIA (02 a 30), equipe de 16 e conferente automático THIAGO. Conferido com a planilha: itens, kg e lojas iguais nos 21 dias; mês = 4.968 itens, 347.749,997 kg, 20 dias com expedição, 537 lojas, 600 conferidas; números de cada colaborador iguais à aba MÊS.
  - Ajuste: "sem separador" virou aviso informativo (igual à planilha: dias 03, 06, 09, 16, 20 e 24 voltam a ficar sem pendências).
  - Ajuste: trazer a planilha do mês abre o mês no app com cada aba DIA como dia de trabalho, para o dia ainda vazio (30/11) aparecer para lançar.
- v0.9.7 (29/11, Claude Code), ajustes do primeiro uso no PC:
  - Folhas e PDFs: sem turno importado a folha ficava em branco com um aviso minúsculo (parecia travada). Agora mostra um aviso grande ("Esta folha sai do turno do dia…") com botão para a Triagem; o campo "Loja na tela" some quando não tem loja.
  - Botão "Trazer mês da planilha (.xlsx)" visível na aba Dia da Expedição, em Abrir mês e no Painel da expedição vazio (antes só em Equipe e lojas). Depois de trazer, o app abre a Expedição no primeiro dia ainda sem lançamento (ex.: 30/11) e avisa que os relatórios estão no Painel da expedição.
- v0.9.8 (29/11): nada cortado na tela (pedido do Thiago: "não quero que o painel apareça cortado"). Tabela Lojas da Expedição (aba Dia) cabe na largura: etiquetas de nome quebram linha dentro da célula. Quadros pequenos do Painel (Por semana / Por dia) com títulos que quebram linha e dia curto ("Seg 23/11"). Conferido sem rolagem lateral em 1366, 1536 e 1920 de largura (escala do Windows 125% ≈ 1536).
- v0.9.9 (29/11), telas conversando entre si + Relatórios:
  - Separação das lojas: em vez do texto livre, toca nos nomes da equipe para marcar quem separou a loja — "Separaram (unidades e atacado)" e "Separaram o peso" (o conferente automático de PESOS, THIAGO, já vem marcado no peso; toca para tirar). Coluna "Quem separou" em cada item: todos começam marcados (separaram juntos); desmarca quem não fez aquele item.
  - Regra para a Expedição: itens feitos pelo mesmo grupo = vírgula (vale o maior); grupos diferentes = "+" (soma). Ex.: Kelvin e Jorge juntos em 6 itens e Kelvin sozinho em 3 → "KELVIN 3 + KELVIN 6, JORGE 6" (Kelvin 9, Jorge 6, loja 9 itens).
  - Ligação automática: qualquer mudança no turno (Triagem, Separação, Pesagem) atualiza a Expedição do dia do turno (S.turno): Separador, Atacado, Pesos e KG/lotes. Só troca célula vazia ou que ainda tem o valor automático (guardado em dia.auto); o que for digitado à mão na Expedição fica; apagar devolve para o automático. Células ligadas têm borda azul tracejada; aviso no topo do dia. CONF. PESO automático continua. "Puxar do dia do app" continua para outros dias.
  - Divergências, Painel e Relatórios leem da Expedição, então acompanham. Testado: Separação → Expedição (texto e créditos por pessoa) → Pesagem (KG 1.974,9 e 4 lotes entraram sozinhos, alerta sumiu) → valor manual preservado → Divergências (quem separou unidade = KELVIN, JORGE; peso = THIAGO, ENZO; conferiu THIAGO) → Painel do dia.
  - Folha de separação mostra as duas equipes (ou linhas em branco para escrever).
  - Nova aba Relatórios (Controle): Dia / Semana / Mês; versão Gerência (resumo com comparação ao período anterior, destaques, divergências, atendimento dos pedidos) ou Encarregados (+ por colaborador, por dia e lojas que mais receberam); escolhe as seções. Sai em PDF (A4 retrato), texto pronto para copiar (WhatsApp/e-mail, assinatura "Atenciosamente, Thiago") e planilha .xlsx (RESUMO, COLABORADORES, POR DIA, POR LOJA).
- v0.10.0 (29/11): Relatórios com divergências detalhadas (pedido do Thiago: "relatório bem extenso", vale a partir de dezembro, quando começa o controle de divergências):
  - Resumo: registradas (e NFs), respondidas (saíram de "Aberta"), abertas, resolvidas e média de dias até resolver, aceitas (procedentes, % das resolvidas), recusadas (improcedentes), reclamadas fora das 48 h, kg reclamados, kg aceitos de quebra (peso procedente, falta = loja − CD < 0), kg dentro da tolerância (falta até 5 kg), peso fora da tolerância, unidades aceitas (quantidade, avaria, não recebido).
  - Quadros com as mesmas colunas por tipo, loja, produto (Gerência: 15 mais), fornecedor, balança/repesagem; Encarregados também por quem separou, por quem conferiu e a lista de cada divergência.
  - Divergência entra no período pela data do turno (sem turno, pela data da reclamação).
  - Texto para copiar com o resumo, lojas (kg aceitos), produtos e fornecedores; planilha ganhou as abas DIVERGÊNCIAS e LISTA DE DIVERGÊNCIAS.
  - Conferido à mão com 8 divergências de teste (28 kg reclamados, 25 aceitos, 7 na tolerância, 1,8 dia médio).
- v0.10.1 (29/11), teste fictício do dia 30/11 de ponta a ponta (cadastros e novembro pelos botões, pedido de exemplo, Separação com equipes, Pesagem de 43 lotes, Memória, envio ao Controle de pedidos, conferentes, divergência pelo GTIN, Painel, Relatórios, as 13 folhas, Novo dia). Correções:
  - Data automática do turno usava UTC: das 21 h à meia-noite dava o dia seguinte. Agora usa a hora local (antes das 6 h = turno da noite anterior).
  - "Usar pedido de exemplo" trocava o turno escolhido à mão; agora mantém (importar PDFs já respeitava).
  - "Repetir conferentes do dia anterior" escolhia um dia que só tinha o Conf. peso automático e não copiava nada. Agora busca o último dia com conferente de unidades ou total.
  - Nome do backup .json com a data local.
  - Resultado do dia 30 fictício: 157 itens, 16,1 t, 12 lojas separadas e conferidas, 0 pendências; divergência puxou produto, turno, fornecedor, enviado, quem separou (equipe de peso) e conferiu; Novo dia manteve a Expedição do dia 30, não duplicou o Controle de pedidos e fez a cópia "Antes de: Novo dia".
- Cópia de teste (29/11): artefato privado https://claude.ai/artifact/L1VXLrh8QhCCm6JgNodmhp — o app inteiro com faixa "CÓPIA DE TESTE", dados separados do app real. Na primeira abertura lê os cadastros da planilha de Triagem e o CONTROLE DE EXPEDIÇÃO de novembro (publicados junto em base64 .txt, porque artefato não serve .xlsx) e gera um turno falso em 30/11/2026 (teste/teste.js): produtos sorteados da Paletização com amarração, 18–25 lojas, quantidades que às vezes não fecham caixa, um produto repetido na loja e um produto novo para classificar. Botões "Gerar outro turno falso" e "Recomeçar a cópia de teste". Para atualizar a cópia: montar a pasta no scratchpad (arquivos do app + teste.js + página sem doctype) e publicar no mesmo URL.
- v0.11.0 (29/11), bugs do teste na cópia de teste:
  - Pesagem: linha "fora da média" (kg por caixa passou 10% da média da caixa cheia) tinha quase a mesma cor do "falta pesar" nos dois temas e parecia não ter sido pesada. Agora: amarelo = falta pesar, laranja forte = fora da média, vermelho = líquido negativo, com faixa na borda, legenda e coluna Situação com o motivo ("13,6 kg/cx × média 24,9"). Botão "Não separou" no fim da linha (tira o produto da loja; volta pela Separação). Tabela mais estreita.
  - Menu lateral recolhível (botão ☰ na barra de cima): só ícones; passando o mouse ele abre por cima; lembrado no navegador.
  - Expedição: linhas de loja com alerta ficavam "desmontadas" — a classe .al da tabela batia com o estilo da lista "Alertas do dia" (display:flex). Estilo agora só em div.al.
  - Folhas e PDFs: a prévia agora é o próprio PDF desenhado página por página (pdf.js), com "Página n de N" — mostra onde quebra; cada loja fica inteira (se não cabe, vai para a próxima página), igual ao download.
  - Divergências: quadro "Puxar do turno" ao digitar a loja — escolhe o turno (só os que mandaram para a loja antes da reclamação), lista o que foi para a loja (Controle de pedidos: produto, GTIN, fornecedor, enviado) com busca; "Usar" preenche produto, códigos, fornecedor, enviado, unidade, turno e tipo; mostra quem separou (Separador/Atacado/Pesos) e conferiu (unidades/peso/total) da Expedição daquele dia, clique põe/tira no campo; se for o turno de hoje, mostra quem separou aquele item pela Separação.
  - Relatórios: uma versão só (completa; a de gerência saiu — o PDF vai para a gerência). PDF colorido A4: faixa azul-escura com nome, período e comparação; quadros com números (itens, peso, lojas, conferências, divergências, atendimento) e variação verde/vermelha; seções com marcador âmbar; tabelas com cabeçalho azul e linhas alternadas; rodapé com página n de N. A prévia na tela é o próprio PDF. Sem período anterior, some a coluna de comparação.
  - Controle de pedidos e Cadastros: títulos das colunas quebram linha para caber sem rolagem lateral (1536 px com o menu aberto).
- v0.11.0 (cont., 29/11): Pesagem — clicar na etiqueta "fora da média · aceitar" marca a linha como aceita (autorizada pelo responsável; guarda quem e quando em S.peso[k].ok), linha com faixa verde e etiqueta "aceito · desfazer"; sai da contagem e dos alertas de fora da média (KPI mostra "n aceito(s)"). Mudar peso bruto, caixas ou tara do palete da linha desfaz a aceitação. Líquido negativo não pode ser aceito.
- v0.12.0 (29/11), sugestões 1 e 3 da revisão:
  - Dados no IndexedDB do navegador (banco "noxp2-dados", chaves "dia" = S e "cad" = M), com o localStorage (≈5 MB) só como reserva se o IndexedDB falhar. Na primeira abertura, migra sozinho do localStorage e só então apaga as chaves antigas. Grava com 250 ms de espera e na hora ao fechar/trocar de aba. Se a gravação falhar, tenta a reserva e avisa para baixar backup. O início do app espera os dados carregarem (window.NOX_PRONTO). Cadastros → Backup mostra o espaço usado e onde os dados estão. Motivo: o Controle de pedidos cresce ~0,6 MB/mês e o Histórico guarda o pedido de cada dia; no localStorage encheria em menos de um ano e o app pararia de salvar.
  - window.NOX_NS separa os dados (a página de testes usa "noxp2-dados-testes").
  - Testes automáticos: teste/testes.html (abrir no navegador; no site: …/nox-p2/teste/testes.html). Monta o app escondido a partir do index.html, com dados separados, e confere 17 casos com valores conferidos à mão: regra vírgula/+, alertas, digitação padronizada, totais do dia, PESOS × lotes, Separação → texto da Expedição, peso automático THIAGO, Pesagem (líquido 145,8, fora da média → aceito → ok), Inventário (1026 kg e 25,65 kg/cx), números brasileiros, opções digitadas, relatório de divergências (28/25/7 kg, 1,8 dia), amarração 1–60, turno local, ligação com valor manual preservado, PDF do relatório e gravação no IndexedDB. Só exemplos inventados (repositório público). Rodar depois de cada versão.
- v0.12.1 (29/11): segurança da página de testes — o banco de backup também é separado nos testes ("noxp2-backup-testes"), e na página de testes não há backup automático nem gravação na pasta de backup (antes, abrir os testes podia pôr uma cópia de teste na lista de backups e sobrescrever o arquivo do dia na pasta). Novo teste confere isso (18 testes).
- Folhas em PDF: separação, balança, tara, empilhador, empilhador pallets, resumo do dia, pesagem, não separar, memória de cálculo, resumo para nota, PDF do dia; expedição do dia e resumo do período; divergências.
- Nome da empresa (5M) retirado da memória de cálculo e do Word (pedido do Thiago: nenhuma referência à 5M).
- Próximos passos: planilhas direto no Google Drive (login Google na versão do GitHub). Teste da Expedição com novembro (dia 30 no app) antes de dezembro, que é o oficial. Para depois (29/11, Thiago adiou): login no app com dados criptografados — contas locais com o Thiago como administrador (cria/bloqueia logins, troca senhas, define tempo de inatividade), níveis de acesso, dados e backups criptografados com a senha (WebCrypto), chave de recuperação guardada fora do PC; um login só de tela não protege (F12 lê o navegador). Em aberto: quem terá login, o que cada um pode fazer e o tempo de inatividade padrão.
- Dados do preview não vão sozinhos para o site do GitHub: levar por Cadastros → Backup (.json) e restaurar.
- Código: repositório thiagow766-cmd/nox-p2 (index.html, app.css, seeds.js, parser.js, core.js, ui.js, triagem.js, atacado.js, operacao.js, memoria.js, cadastros.js, folhas.js, pallet3d.js, cpedidos.js, expedicao.js, divergencias.js, inicio.js, README.md; desde a v0.9.2 também sw.js, backup.js (v0.9.3), amarracao.js (v0.9.4), inventario.js (v0.9.5), manifest.webmanifest, icons/ e claude/app_p2_decisoes.md). Ordem dos scripts: seeds, parser, core, ui, triagem, atacado, operacao, memoria, cadastros, folhas, amarracao, pallet3d, cpedidos, expedicao, divergencias, inventario, backup, inicio.
- Dados no navegador: desde a v0.12.0 no IndexedDB "noxp2-dados" (dia = S, o turno; cad = M: cadastros, cp, exp, div, gtin, inv…); localStorage só como reserva e para preferências (noxp2-tema, noxp2-menu). Cópias de backup no IndexedDB "noxp2-backup" (copias, cfg com a pasta escolhida).

## Nome e marca (escolhido em 26/11)
- Nome: **NOX P2** (Nox = noite em latim). Assinatura: "EXPEDIÇÃO NOTURNA · CDP".
- Símbolo: lua crescente âmbar com um pallet de três camadas dentro.
- Cores do app (v0.8): lateral #0F1B33, azul de ação #1F4E8C (escuro: #5B8FD6), âmbar #D9952A/#E0A030 só para marca, pallets e toneladas; fundo claro #F5F6F8 / escuro #0E1116. Fonte: Inter.
- Canvas com o logotipo: https://claude.ai/artifact/AjPbAzFVjXkNxdHJ5xUfoz

## Formato
- App que roda no navegador e funciona offline (PWA), instalado pelo Chrome ("Instalar app"), sem instalar programa e sem servidor próprio.
- Hospedagem estática grátis no GitHub Pages.
- GitHub: usuário **thiagow766-cmd**. Repositório `nox-p2` (público). Endereço: https://thiagow766-cmd.github.io/nox-p2
- Usuário: só o Thiago, no PC do trabalho (monitor grande). Conta Google: thiagow766@gmail.com.
- Daqui para frente o trabalho no código pode seguir no Claude Code, direto no repositório.

## Dados
- O app é o principal; as planilhas do Drive viram cópia/relatório, sincronizadas quando há internet.
- Nenhum dado vai para o GitHub (só o código); dados ficam no PC e no Drive.
- Internet cai às vezes, por horas → tudo precisa funcionar offline.
- Pedidos chegam como PDF do Bluesoft (Downloads) e PDF de pedido de compra de atacado.

## Folhas e PDFs (A4, preto e branco)
- Cabeçalho: logo NOX P2 + só o nome do Thiago (memória de cálculo sem logo e sem NOX P2).
- Nenhuma loja cortada entre páginas.
