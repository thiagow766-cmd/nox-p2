# Revisão dos testes que continuavam falhando (25/12, v0.29.37)

## Erros de verdade (consertados)
- T-046: aba "Nunca separar" da Triagem sempre vazia (também está no app publicado, v0.29.6).
- T-230: "Não separado (decisão)" entrava no % atendido, contra a escolha do dono.
- T-356: quem só consulta apertava Ctrl+Z sem resposta.
- Rendimento 1280 (T-423/424): consertado na v0.29.36.

## Testes velhos (o app faz o que foi decidido ou corrigido)
- F5 logo depois de digitar, ou com o número ainda no campo (decisão do dono, D-007): T-015, T-025, T-054, T-062, T-071, T-180, T-222, T-235, T-261, T-275, T-310, T-326.
- Tela ou ordem mudou: T-008 (Empilhador mostra o dividido: 3.740 de 3.742), T-010 e T-048 (ordem da lista de amarração), T-052 e T-055 (botão de ajudante e tabela nova).
- Aviso ou confirmação nova: T-024 (Ctrl+Z só na tela atual), T-113 (letra é recusada ao sair do campo), T-124 e T-161 (conferir antes de gerar), T-221 (Esc pede confirmação), T-270 (aviso aparece no rodapé), T-420 (botão "Já conferi").
- Só o texto ou o formato mudou: T-141, T-282, T-325.
- Comportamento novo aceito: T-335 (a tela volta para todos e o PDF sai com os lançamentos do dia; ganhou aviso caso o período não tenha nenhum), T-058 (meia caixa, D-007), T-145 (2ª página diz a loja), T-152 (amarração absurda é recusada), T-264 (avisa nome fora da equipe), T-333 (explica o bônus na soma).

Os 33 cenários foram reescritos em 25/12 para conferir o comportamento atual; os do F5 passaram a registrar o que a decisão D-007 aceita.
