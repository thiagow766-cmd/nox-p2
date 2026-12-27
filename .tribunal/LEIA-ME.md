# .tribunal: memória das skills Pandora e Diabo

(27/12/2026: o Tribunal e a Pandora viraram uma skill só, a **Pandora**. A pasta manteve o nome.)

Esta pasta guarda, entre uma rodada e outra, o que já foi testado, achado, corrigido e decidido no NOX P2.

- `MEMORIA.md`: resumo legível, refeito sozinho a cada mudança. Comece por ele.
- `memoria.json`: a fonte da memória. Só se mexe pelo script `.claude/skills/pandora/scripts/memoria.cjs`.
- `rodadas/`: o relatório de cada rodada (o que cada agente disse e o que o Juiz decidiu).
- `cenarios/`: os testes de teclado que dá para rodar de novo com o robô (regressão).
- `relatorios/`: relatório final de cada ciclo, versão pública (segurança só em resumo).
- `privado/` e `evidencias/`: **fora do git** (o repositório é público). Detalhes de segurança, fotos e rastros brutos.

Nada aqui é usado pelo app: o GitHub Pages ignora pastas que começam com ponto e o service worker não as guarda.
