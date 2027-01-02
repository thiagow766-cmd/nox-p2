# Modelos: relatório da rodada e relatório final

## Relatório da rodada: `.tribunal/rodadas/<ID>.md`

Vai para o git (repositório público): **sem detalhe de segurança**. Curto: quem ler a rodada seguinte
precisa saber o que aconteceu em 2 minutos. Os detalhes estão na memória (IDs) e nos rastros.

```markdown
# C1-R03 · Pesagem + Memória de cálculo

- 18/12/2026 · app v0.29.6 · telas: Pesagem, Memória de cálculo
- Bateria do app: 64 de 64 · Regressão: 4 testes, 0 piorou, 1 melhorou (T-001)
- Testes: 9 (6 válidos, 2 com ressalva, 1 refeito, 0 inconclusivos)

## Testador
### Pesagem
- Positivos: … (o que funciona bem, com o teste que mostra)
- Negativos: … (F-…, com o rastro)
- Cenários: `cenarios/C1-R03/peso-lote-completo.json` → passou

## Juiz
| Teste | Veredito | Por quê |
|---|---|---|
| T-004 Pesagem: lote completo | VÁLIDO | … |
Pendências julgadas: F-002 a-validar → aberto (reproduzido no passo 5) · F-005 → rejeitado (…)

## Auditor
- F-… (o que passou batido e por que os testes não pegaram)

## Diabo
- Contestou: … (ID, argumento, evidência)
- Tentou furar: T-004 com 0, vazio, "1.068,5", colar com tabulação → resistiu / caiu em F-…
- Pior cenário da rodada: …

## Inovador
- … (ideias de teste e melhorias, com ID)

## Teclado
| Tela | Nota | O que falta para a próxima nota |
|---|---|---|

## Implementado nesta rodada
- F-001 corrigido na v0.29.7 (commit abc123), aguardando o Juiz e a aprovação do dono

## Para o dono decidir
- …

## Próxima rodada
- …
```

## Relatório final: um só, revisado

Junta o ciclo inteiro (10 rodadas e Red Team) no que o dono pediu: cada ponto de melhoria;
organização e layout de cada página; preenchimento e funcionalidade de cada item; se cada função
funciona como deveria; se é útil; o que acrescentar para ficar mais eficiente; navegação por teclado;
e achados de segurança com correção.

Duas versões, mesmo conteúdo menos a segurança:
- **completa**: `.tribunal/privado/C<ciclo>-relatorio-completo.md` (fora do git), entregue ao dono
  como arquivo. Não publicar em lugar aberto.
- **pública**: `.tribunal/relatorios/C<ciclo>-relatorio.md` (vai para o git), com a seção de segurança
  só com ID, área, gravidade e status.

Fonte de cada afirmação: a memória (`memoria.cjs resumo --completo`, `ver <ID>`), os relatórios de
rodada e os rastros. Nada entra sem ID ou evidência. Ponto sem teste é dito como "não testado".

```markdown
# NOX P2 · Relatório do Tribunal · ciclo 1 · app v0.29.x · dd/mm/aaaa

## 1. O que importa primeiro
- Números: rodadas, testes (válidos), achados por gravidade e status, corrigidos e verificados,
  nota média de teclado (antes → depois), segurança por gravidade.
- Os 5 problemas mais graves que continuam abertos (uma linha cada, com ID).
- O que já foi corrigido na branch e espera aprovação para publicar.

## 2. Pontos de melhoria (lista única, do mais urgente ao menos)
| # | Gravidade | Tela | O que fazer | Por quê (evidência) | Esforço | ID |
|---|---|---|---|---|---|---|

## 3. Página por página
### Pesagem (`#peso`) · teclado 4/5
- **É útil?** sim / em parte / não, e por quê (uso no turno, decisão que a criou, teste que mostra)
- **Organização e layout:** o que está bem, o que confunde, o que mudar (com foto quando ajudar)
- **Preenchimento e funcionalidade de cada item:**
  | Item (campo, botão, tabela) | Como se preenche | Funciona como deveria? | Evidência |
  |---|---|---|---|
- **Funciona como deveria?** resumo, com os achados (F-…)
- **O que acrescentar para ficar mais eficiente:** …
- **Teclado:** o que funciona, o que falta, atalhos recomendados

## 4. Navegação por teclado no app inteiro
- Padrão adotado (Enter, setas, Tab, Esc, F2, Ctrl+K…), o que foi implementado e em que versão,
  nota por tela antes e depois, o que falta.

## 5. Segurança
(completa) cada achado: risco, como foi provado na cópia local, correção sugerida, como conferir.
(pública) | ID | Área | Gravidade | Status |

## 6. Decisões que dependem do dono

## 7. Como foi feito e limites
- Método (robô só com teclado, Juiz, Diabo, regressão), o que **não** foi testado e por quê
  (ex.: Drive, nuvem e login do Google não se testam fora do endereço oficial).

## Anexo: índice de IDs (achados, testes, decisões, ideias barradas)
```

### Revisão antes de entregar

1. **Juiz**: cada afirmação tem ID ou evidência; todo "funciona" tem teste válido; todo crítico e
   alto tem reprodução; gravidade coerente com a régua.
2. **Diabo**: procura suavização ("pequeno detalhe" para algo que grava número errado), elogio sem
   prova, tela sem teste apresentada como boa, pior cenário que ficou de fora, contradição entre seções.
3. Corrija o que os dois apontarem e registre a revisão no fechamento da rodada do relatório.
