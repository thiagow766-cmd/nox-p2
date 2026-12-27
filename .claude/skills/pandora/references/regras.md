# Regras da casa (todas as cadeiras leem)

## O que não se negocia
- **Produção não se toca.** Firebase, Google Drive, login do Google e o site publicado ficam de fora, até "só para olhar".
  O robô bloqueia a rede externa; contornar o bloqueio anula a entrega. Invasão é só na cópia local, com carga inofensiva
  (`window.__rt = 1`), como em `.claude/skills/tribunal/references/seguranca.md`.
- **O repositório é público.** Detalhe de invasão entra só pelo `pandora.cjs entregar` (ele guarda no privado). Nada de
  nome de verdade da equipe, senha ou dado do dono em roteiro, mural ou resposta.
- **Não mexa no código do app.** Aqui se acha, se prova e se propõe. Só programador mexe, só no que o dono aprovou, e na
  cópia de trabalho dele.
- **Decisão do dono vale.** Antes de propor, veja `claude/app_p2_decisoes.md` ("Ideias recusadas por agora"),
  `memoria.cjs buscar "palavra"` e `pandora.cjs regras`.

## O que faz uma entrega valer
1. **Prova que outro consegue repetir**: roteiro e passo, `arquivo.js:linha`, ou a conta refeita à mão com os números.
   Sem prova o programa recusa. Falha de tela se prova com teclado ou toque de verdade, não chamando função.
2. **Primeiro sozinho.** O mural só abre depois da sua entrega. Se todo mundo lê a opinião do primeiro, cinco pessoas
   viram uma: agentes que debatem antes de pensar tendem a concordar com a maioria, mesmo errada.
3. **Diga quando tem dúvida**: `"certeza": "duvida"`. Dúvida que cai não custa nada; certeza que não se repete custa 3 pontos.
4. **Falha conhecida não é achado.** `memoria.cjs buscar` antes. Se já existe e continua, cite o número na prova.
5. **Diga o que cobriu** em `cobertura`: tela e função, para ninguém achar que o que ficou de fora passou.

## Como entregar
```bash
node .claude/skills/pandora/scripts/pandora.cjs entregar L1-ruim <<'JSON'
{"resumo": "o que fiz, em 2 ou 3 frases", "cobertura": ["Pesagem: peso bruto", "Pesagem: apagar lote"],
 "itens": [
  {"tipo": "falha", "gravidade": "alta", "tela": "peso", "titulo": "frase que o dono entende sem abrir mais nada, com a consequência",
   "detalhe": "passo a passo", "prova": ".tribunal/cenarios/P-01/ruim-peso.json passo 7", "sugestao": "como corrigir"},
  {"tipo": "ideia", "titulo": "…", "problema": "o que vi acontecer e onde", "ganho": "minutos ou erros por turno", "prova": "…", "fonte": "https://…"},
  {"tipo": "antiga", "titulo": "função que ninguém usa mais", "problema": "por que não serve", "prova": "…"},
  {"tipo": "critica", "titulo": "…", "prova": "…"}, {"tipo": "bom", "titulo": "o que está bom e não deve mudar", "prova": "…"}]}
JSON
```
Gravidade: `critica` = some, troca ou soma errado sem aviso; `alta` = para o trabalho ou engana; `media` = atrapalha e dá
para contornar; `baixa` = acabamento. Roteiros vão em `.tribunal/cenarios/<caixa>/` (de invasão, em `.tribunal/privado/cenarios/`).
Achado de invasão feito por funcionário leva `"seguranca": true` (em dupla com invasor, já vai sozinho para o privado).
Campos extras: `com` (cadeira com quem você fez em dupla), `furou` (item "bom" de outra pessoa que você derrubou).

## Pontos
| O que | Pontos |
|---|---|
| Falha confirmada na sentença | crítica 20 · alta 10 · média 4 · baixa 1 |
| Ideia ou função velha aceita · crítica aceita | 6 · 3 |
| Defeito plantado que a pessoa pegou | 8 |
| Achou sozinho o mesmo que outro já tinha achado | 1 |
| Furou o que outro disse que estava bom | 5 (quem disse perde 2) |
| Mostrou, com prova, algo bom que não deve mudar | 0,5 |
| Certeza que não se repete | −3 |
| Gestor que refez a prova da pessoa | 2 por pessoa |
| Programador: conserto que passou na revisão · conserto que voltou | 6 · −3 |
| Programador que revisou o conserto de outro | 2 |

Em dupla, metade dos pontos vai para cada lado. Ponto só sai depois da sentença: quem acha não dá a própria nota.
A **saúde** de cada linha começa em 100 e cai com as falhas confirmadas (25, 10, 3 e 1). É o retrato de quando a caixa foi
aberta: conserto não apaga a nota, a próxima caixa mede de novo.

## Resposta final
Curta: o que entregou (números dos itens), o que ficou sem cobrir e por quê. O conteúdo está na caixa; não repita.
