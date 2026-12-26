# Cenários do robô de teclado

Um cenário é um arquivo JSON que o robô executa no app: cópia local (127.0.0.1), banco vazio e
separado, Firebase, Drive e login do Google bloqueados. Ele grava em `.tribunal/evidencias/<data>-<nome>/`
(fora do git):

- `rastro.md`: tabela passo a passo (ação · foco antes · foco depois · aviso ou janela · conferência);
- `rastro.json`: o mesmo em dados, mais erros da página, avisos e requisições bloqueadas;
- `fotos/` (inclui `final.png`, ou `erro.png` se o robô parou) e `downloads/`.

```bash
node .claude/skills/tribunal/scripts/robo.cjs cenario .tribunal/cenarios/C1-R03/peso-lote-completo.json
```

Resultado: **PASSOU** (código 0), **FALHOU** (1) ou **ERRO DO ROBÔ** (2). Dá FALHOU quando alguma
conferência falha, quando há erro de JavaScript na página, quando há clique de mouse num teste
só de teclado, ou quando **não há nenhuma conferência** (o teste não prova nada).

Exemplo completo que passa: `.claude/skills/tribunal/exemplos/pesagem-teclado.json`.
Onde salvar: `.tribunal/cenarios/<ID da rodada>/<tela>-<assunto>.json` (ex.: `C1-R03/peso-lote-completo.json`).

## Estrutura

```json
{
  "nome": "Pesagem: lote completo só com teclado",
  "objetivo": "o que o teste prova, em uma frase",
  "tela": "#peso",
  "prep": "amostra",
  "passos": []
}
```

| Campo | Para quê | Padrão |
|---|---|---|
| `nome`, `objetivo` | aparecem no rastro; o Juiz compara o objetivo com o que as conferências provam | nome do arquivo |
| `tela` | abre a tela pelo endereço antes dos passos (é preparo, não conta como teclado) | não abre |
| `prep` | dados de partida: `"vazio"`, `"amostra"` (o "pedido de exemplo" do app: 14 produtos, 12 lojas), `"estado:arquivo.json"` (estado salvo com `salvarEstado`, caminho relativo ao cenário), `{"js": "...", "nome": "..."}`, ou uma lista desses | `"vazio"` |
| `soTeclado` | `false` só para cenário que de propósito compara com o mouse | `true` |
| `focoInicial` | `"pagina"` tira o foco antes do 1º passo (como quem acabou de abrir); `"manter"` deixa onde o app pôs | `"pagina"` |
| `bibliotecas` | espera pdf.js, jsPDF, planilha e 3D carregarem; `false` deixa mais rápido quando a tela não usa | `true` |
| `largura`, `altura` | tamanho da janela (o PC do trabalho: 1536×864) | 1536×864 |
| `tema` | `"escuro"` para testar o tema escuro | claro |
| `portao` | `true` abre a primeira tela do app ("Este aparelho está sem senha"), que o robô normalmente pula. Com ela aberta, não use `tela`; `prep` só `"vazio"` | pula |
| `relogio` | data e hora fingidas, ex. `"2026-12-18T23:40:00"` (turno da noite, virada do dia) | hora real |

## Passos

| Passo | O que faz | Como o Juiz vê |
|---|---|---|
| `{"tecla": "Tab"}` · `{"tecla": "Shift+Tab", "vezes": 3, "pausa": 90}` | aperta a tecla (nomes do Playwright: `Enter`, `Escape`, `ArrowDown`, `Control+k`, `F2`, `Home`…) | teclado |
| `{"tecla": "Tab", "ate": {conferência}, "max": 60}` | aperta até a conferência passar e registra quantas vezes foi preciso | teclado (e mede o esforço) |
| `{"digitar": "312,5", "atraso": 25}` | digita letra por letra | teclado |
| `{"colar": "12\t300"}` | põe o texto na área de transferência e aperta Ctrl+V | teclado |
| `{"esperar": 500}` | espera, em milissegundos | neutro |
| `{"recarregar": true}` | F5 (o turno não pode sumir) | neutro |
| `{"offline": true}` · `{"offline": false}` | derruba ou volta a internet | neutro |
| `{"largura": 1280, "altura": 720}` | muda o tamanho da janela | neutro |
| `{"ir": "#peso"}` | troca de tela pelo endereço | **preparo**: não prova navegação |
| `{"arquivos": ["pedido.xlsx"]}` | a próxima janela de escolher arquivo recebe estes (caminho relativo ao cenário) | preparo |
| `{"js": "código", "nome": "..."}` | roda código na página | **preparo**: nunca para fazer o que o usuário faria |
| `{"focar": "seletor"}` | põe o foco direto no campo | **ATALHO DO ROBÔ**: só antes da parte testada |
| `{"clicar": "seletor"}` | clique de mouse | **MOUSE**: reprova teste só de teclado |
| `{"mostrar": "expressão"}` | mostra o valor no rastro (🔎), ex. `"JSON.stringify(S.peso)"` | registro |
| `{"salvarEstado": "nome"}` | grava `S` e `M` em JSON na pasta da evidência | registro |
| `{"anotar": "texto"}` | nota do Testador no rastro | registro |
| `{"foto": "nome"}` | foto da tela | registro |

Qualquer passo pode levar `"conferir": {…}` (ou `"espera"`, que é o mesmo) e `"fotoDepois": "nome"`.

## Conferências

Várias chaves no mesmo objeto: todas precisam passar. Textos comparados sem acento e sem maiúscula.

| Conferência | Passa quando |
|---|---|
| `{"foco": {"seletor": "#qkIn"}}` | o foco está nesse elemento |
| `{"foco": {"coluna": "Peso bruto", "linha": 1}}` | o foco está numa célula de tabela: coluna pelo cabeçalho (parte do texto) ou pelo número; linha conta do 1 |
| `{"foco": {"nome": "Salvar"}}` | o nome do elemento com foco (aria-label, texto do botão, title, placeholder ou rótulo) contém o texto |
| `{"foco": {"tela": "peso"}}` | o foco está dentro da tela (`janela`, `menu` e `barra de cima` também valem) |
| `{"foco": {"visivel": true}}` | o elemento com foco está na área visível e tem marca de foco |
| `{"valor": {"seletor": "...", "igual": "312,5"}}` · `"contem"` | valor de um campo |
| `{"texto": {"seletor": "...", "contem": "..."}}` · `"naoContem"` · `"igual"` | texto de um elemento |
| `{"existe": "sel"}` · `{"naoExiste": "sel"}` · `{"visivel": "sel"}` | presença na página |
| `{"js": "expressão"}` | a expressão dá verdadeiro; prefira comparação explícita (`=== 312.5`) |
| `{"aviso": {"contem": "salvo"}}` | apareceu um aviso (toast) com esse texto **neste passo** |
| `{"janela": {"contem": "Outro fornecedor"}}` · `{"semJanela": true}` | janela (modal) aberta com esse título, ou nenhuma |
| `{"semErros": true}` | nenhum erro de JavaScript até aqui |

## Como escrever um cenário que o Juiz aceita

1. **Comece como o usuário começa**: de outra tela ou do começo da página, e chegue no campo pelo
   teclado (Ctrl+K, Tab, setas). `tela` e `focar` são permitidos só para pular o que não é o assunto
   do teste, e o `objetivo` precisa dizer isso.
2. **Dados reais do turno**: vírgula decimal, nomes e quantidades plausíveis, um erro de digitação de
   vez em quando, o pedido de exemplo (`prep: amostra`) quando a tela precisa de pedido.
3. **Confira o resultado onde ele importa**: no estado (`S`, `M`) e no que aparece na tela, não só
   "sem erros". Um cenário que só confere o foco prova a navegação, não o preenchimento.
4. **Use `ate` para chegar**, não um número fixo de Tabs: a contagem muda conforme o caminho, e o
   número de teclas que `ate` registra é a medida do esforço do usuário.
5. **Um assunto por cenário**, com nome que diz o que prova. Prefira três cenários curtos a um enorme.
6. **Fotos nos pontos que importam** (antes e depois de gravar, quando aparece aviso ou janela).

## Ler o rastro

O `rastro.md` responde, para cada passo: onde estava o foco, onde foi parar, o que apareceu e se a
conferência passou. Sinais de alerta: `⚠fora da tela`, `⚠sem marca de foco`, foco em
`(nenhum campo: página)` depois de gravar (o usuário perde o lugar), `CLIQUE DE MOUSE`,
`ATALHO DO ROBÔ` no meio da parte testada, e erros de JavaScript no fim.

## Outros modos do robô

```bash
node .claude/skills/tribunal/scripts/robo.cjs mapa '#peso' --prep amostra       # ordem do Tab, 1º campo da tela, o que só funciona com mouse
node .claude/skills/tribunal/scripts/robo.cjs tabelas '#peso' --prep amostra    # ↓ ↑ → ← Tab Enter Esc em cada tabela, nota x/9
node .claude/skills/tribunal/scripts/robo.cjs testes                           # bateria automática do app (teste/testes.html)
node .claude/skills/tribunal/scripts/robo.cjs regressao [T-001|peso] [--gravar] # roda de novo os testes guardados e compara
node .claude/skills/tribunal/scripts/robo.cjs sorteio [peso] [--semente 7]     # sequências ao acaso com regra fixa (ver sorteio.md)
node .claude/skills/tribunal/scripts/robo.cjs vendor                           # bibliotecas do npm quando o cdnjs está bloqueado
```

Opções gerais: `--largura`, `--altura`, `--tema escuro`, `--relogio 2026-12-18T23:40:00`, `--json`.
`tabelas` testa só a primeira tabela de cada formato (as iguais são puladas); `--todas` testa todas.
