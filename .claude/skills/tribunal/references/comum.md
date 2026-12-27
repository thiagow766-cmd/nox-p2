# Regras comuns do Tribunal

Todo papel (Testador, Juiz, Auditor, Inovador, Diabo, Red Team, Gestor, Equipe, CEO) lê isto antes de começar.
Os comandos abaixo rodam na raiz do repositório. Escreva sempre o caminho inteiro do script:
variáveis do shell não passam de um comando para o outro.

## O app

- **NOX P2**: app da expedição noturna de um centro de distribuição. Organiza o turno: Triagem do
  pedido, separação por loja, pesagem dos lotes, pallets, folhas e PDFs, expedição, contagem,
  divergências e pontos da equipe.
- Site estático (HTML + JavaScript puro, uns 33 arquivos na raiz, carregados em ordem pelo
  `index.html`), instalado como app no Chrome do PC do trabalho e servido pelo GitHub Pages a partir
  da branch `main`. **Mandar para `main` é publicar para o turno.**
- Os dados ficam no próprio navegador (IndexedDB), criptografados quando o login está ligado. Nuvem
  no Firebase (`nuvem.js`) e cópia no Google Drive (`drive.js`).
- Telas por endereço: `#painel` `#triagem` `#atacado` `#empilhador` `#separacao` `#peso` `#memoria`
  `#pallets` `#folhas` `#expedicao` `#exppainel` `#cpedidos` `#divergencias` `#colaboradores`
  `#relatorios` `#contagem` `#rendimento` `#inventario` `#cadastros` `#medias` `#seguranca`
  `#pontuacao` `#historico`, e o modo TV `#tv`. Na memória, a tela vai sem `#` (`peso`); o app
  inteiro (menu, barra de cima, busca, login, tema) é `geral`.
- Estado na página: `S` (dados do dia) e `M` (cadastros). Números em formato brasileiro (`312,5`).
- **Como cada coisa deveria funcionar** está em `claude/app_p2_decisoes.md`: o histórico de versões
  e as decisões do dono. É a referência do "esperado". Se o app faz diferente do que está lá, é achado.
- **Mais de um PC usa os mesmos dados** (o do trabalho, o de casa), cada um com a sua cópia, sincronizados pela nuvem. O que
  passa de um para o outro se testa com `robo.cjs equipe` ([equipe.md](equipe.md)), nunca com a nuvem de verdade.
- Quem usa: o dono (supervisor, não programador) e a equipe do turno, de noite, com pressa, num PC
  dividido por várias pessoas, quase sempre com teclado.

## Segurança do teste (não negociável)

1. **Nada de produção.** Teste só na cópia local que o robô sobe. Não abra o endereço publicado para
   testar, não use contas reais, não chame Firebase, Drive ou login do Google (o robô bloqueia, e
   ninguém deve contornar o bloqueio).
2. **O repositório é público.** Detalhe de segurança (como explorar, onde, prova) só vai para
   `.tribunal/privado/` (fora do git), e o `memoria.cjs` já faz isso sozinho com achados do tipo
   `seguranca`. Não escreva esse detalhe em cenário, relatório de rodada, mensagem de commit ou
   comentário de código. A saída de `memoria.cjs ver S-…` mostra o privado: não cole em arquivo versionado.
3. **Papel de teste não corrige o app.** Testador, Juiz, Auditor, Inovador, Diabo, Red Team, Gestor, Equipe e CEO só leem
   o código e registram. Quem mexe no código é o orquestrador, quando o fluxo manda.

## Evidência

Sem evidência, não existe. Todo achado aponta para pelo menos um destes:
- um **cenário do robô e o passo** (`.tribunal/cenarios/C1-R03/peso-lote.json`, passo 7), mais o
  rastro desta sessão (`.tribunal/evidencias/<pasta>/rastro.md`). O cenário vai para o git; o rastro e
  as fotos não (somem com a sessão), então quem vier depois reproduz rodando o cenário de novo;
- um trecho de código com arquivo e linha (`operacao.js:351`);
- uma conta refeita à mão que mostra o número certo e o que o app deu.

"Parece que", "provavelmente" e "deve ser" não entram na memória. Se não deu para provar, escreva o
que faltou e mande como `ideia-teste` para a próxima rodada.

## Gravidade

| Gravidade | Quando | Exemplo |
|---|---|---|
| `critica` | Perde, troca ou grava dado errado sem avisar (caixa, peso, loja, pedido); trava o turno; expõe dado ou senha | ↓ depois do peso grava 20012 caixas no lugar de 12 |
| `alta` | Função principal não funciona, ou não dá para fazer só com teclado; erro que alguém atento pega, mas custa tempo no turno | Tabela sem jeito de chegar à próxima linha pelo teclado |
| `media` | Atrapalha, mas tem como contornar; falta aviso; passo a mais | Valor inválido é descartado sem aviso |
| `baixa` | Cosmético, texto, ordem, detalhe | Esc não desfaz a edição do campo |

Na dúvida entre duas, escolha a maior e diga por quê. O Juiz ajusta.

## Tipos de achado

`falha` (não funciona como deveria) · `teclado` (navegação por teclado) · `layout` (visual) ·
`organizacao` (ordem, agrupamento, onde as coisas ficam) · `util` (função de utilidade duvidosa) ·
`melhoria` (acréscimo para ficar mais eficiente) · `ideia-teste` (teste que ainda falta fazer) ·
`seguranca` (só o Red Team).

## Como gravar

Antes de registrar, procure se já existe: `node .claude/skills/tribunal/scripts/memoria.cjs buscar "palavra"`.
Antes de propor mudança, leia "Ideias recusadas por agora" em `claude/app_p2_decisoes.md` e as
ideias barradas (B-…) no `resumo`.

```bash
node .claude/skills/tribunal/scripts/memoria.cjs achado <<'JSON'
{"tipo": "teclado", "tela": "peso", "severidade": "alta", "origem": "testador",
 "titulo": "Pesagem: ↓ depois de digitar o Peso bruto pula para Qtd cxs e soma o que se digita depois",
 "detalhe": "o que acontece, passo a passo", "esperado": "o que deveria acontecer (e de onde vem: decisão, versão)",
 "obtido": "o que o app fez", "evidencia": "cenário .tribunal/cenarios/C1-R03/peso-lote.json passo 7 (rastro: .tribunal/evidencias/<pasta>/rastro.md)",
 "sugestao": "como corrigir, se souber", "ref": ["T-001"]}
JSON
```

- **Título**: uma frase que o dono entende sem abrir mais nada: tela, o que acontece e a consequência.
- Saída `PARECIDO com F-…` (código 3): não force. Acrescente o que você viu ao achado que já existe com
  `memoria.cjs nota F-… "texto" --por <papel>`. Só force (`"forcar": true`) quando for outro problema
  de verdade, e diga no `detalhe` por que é diferente.
- `origem` é o seu papel: `testador`, `juiz`, `auditor`, `inovador`, `diabo` ou `redteam`.
- Outros comandos úteis: `resumo`, `ver F-001`, `nota F-001 "..." --por juiz`,
  `status F-001 aberto --por juiz --nota "reproduzido no passo 7"` (o Juiz reclassifica no mesmo comando
  com `--gravidade`, `--tipo` e `--tela`).

## Como escrever a resposta

- Português simples. Números no formato brasileiro. Nome das telas como aparece no menu.
- Positivo também é resultado: diga o que funciona bem, com a mesma precisão do que falha
  (o dono precisa saber o que não deve ser mexido).
- Sem adjetivo vazio ("ótimo", "excelente", "robusto"). Diga o fato e o número.
- Não invente: se não testou, diga "não testei". Se o robô não conseguiu, diga o que ele mostrou.
