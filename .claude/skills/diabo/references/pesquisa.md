# Pesquisa com fonte

## Quando pesquisar

- Antes de dizer "o padrão é", "o mercado faz", "a boa prática manda".
- Quando o dono pede comparação com concorrentes ou soluções prontas.
- Quando a resposta depende de regra de fora: acessibilidade (WCAG), segurança (OWASP), uma lei, a
  documentação de uma biblioteca ou serviço (Firebase, Google Drive, Chrome).
- Quando um número sustenta a recomendação (tempo, custo, limite).

Não precisa pesquisar o que se prova no próprio app: aí a fonte é o código (arquivo e linha), um
teste do robô ou a memória (ID).

## Onde procurar (nesta ordem)

1. **Fonte primária**: a norma (W3C/WCAG, OWASP), a documentação oficial do produto ou da biblioteca,
   a página do fabricante.
2. **Estudo ou referência reconhecida** (livro, artigo técnico, pesquisa com método).
3. **Blog e fórum** só como pista para achar a fonte primária; se for usar, diga que é blog.

Concorrente: só afirme o que uma página dele mostra (site oficial, documentação, vídeo oficial).
"Deve ter" não é recurso de concorrente. Ponto de partida para o NOX P2: sistemas de gestão de armazém
(WMS) e de expedição; o dono já usa o Bluesoft para coletor de código (ver "Ideias recusadas por agora"
em `claude/app_p2_decisoes.md`).

## Como citar

Uma linha por fonte, com o que ela diz que interessa aqui:

> Enter desce e Tab vai para a direita, igual na planilha. Fonte: atalhos do Excel,
> https://support.microsoft.com/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f

- Resuma sem mudar o sentido. Citação literal: curta e entre aspas.
- Se só leu o resumo da busca e não a página, e a recomendação depende do detalhe, abra a página.
- Fonte que diz outra coisa do que você afirmou é **erro** (−3 na régua), não chute.

## Ferramentas

- `WebSearch` no modo padrão primeiro; o modo estendido só quando o padrão vier fraco ou o assunto for
  difícil ou muito recente. Várias buscas independentes podem ir juntas.
- Para ler a página: `WebFetch`, ou o agente `web-fetch` quando não houver WebFetch na sessão.
- Rede bloqueada ou busca fora do ar: diga "não consegui pesquisar agora; isto é o que sei, sem fonte"
  e conte como chute sem fonte na auto-análise.

## Fontes já conferidas (dez/2026), para não pesquisar de novo

- Teclado e acessibilidade: ver a lista em `.claude/skills/tribunal/references/teclado.md`.
- Segurança: ver a lista em `.claude/skills/tribunal/references/seguranca.md`.
- Atalhos do Google Planilhas (Ctrl+/ mostra a lista): https://support.google.com/docs/answer/181110
