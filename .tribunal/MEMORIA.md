# Memória do Tribunal e do Diabo · NOX P2

> Refeito sozinho por `.claude/skills/tribunal/scripts/memoria.cjs`. **Não edite à mão**: a fonte é `memoria.json`.

Atualizada em 18/12/2026, 02:12 · app v0.29.6 · ciclo 1 · 5 achado(s), 0 decisão(ões), 1 teste(s) salvos

## Onde paramos

- **Rodadas do Tribunal no ciclo:** 0 de 10 · próxima: R01 (Abertura e navegação geral + Painel do dia + Triagem)

## A validar pelo Juiz (5)

| ID | Gravidade | Tela | Tipo | Achado | Status | Rodada |
|---|---|---|---|---|---|---|
| F-001 | crítica | Pesagem | navegação por teclado | Pesagem: ↓ ou Enter depois de digitar o Peso bruto pula para Qtd cxs da mesma linha e o que se digita em seguida é somado às caixas (200 virou 20012 caixas gravadas) | a-validar | - |
| F-003 | alta | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Falta 'Pular para o conteúdo': na Pesagem o primeiro campo só chega no 35º Tab (antes passam 23 itens do menu e 6 botões da barra de cima) | a-validar | - |
| F-002 | média | Pesagem | não funciona como deveria | Pesagem: número inválido em Qtd cxs é descartado em silêncio (sem aviso) e o app volta ao valor da Triagem | a-validar | - |
| F-004 | média | App inteiro (menu, barra de cima, busca, login, tema) | navegação por teclado | Depois de abrir uma tela pela busca rápida (Ctrl+K → Enter) o foco volta para o começo da página; o Tab seguinte cai no menu e um Enter ali abre outra tela | a-validar | - |
| F-005 | baixa | Pesagem | navegação por teclado | Esc não desfaz o que foi digitado no campo (Pesagem) | a-validar | - |

## Testes salvos (último resultado)

| ID | Tela | Teste | Resultado | Juiz | Rodada | Cenário |
|---|---|---|---|---|---|---|
| T-001 | Pesagem | Pesagem: ↓ depois de digitar o Peso bruto desce para o próximo lote e não mexe nas caixas | falhou | - | - | .tribunal/cenarios/T-001-pesagem-seta-depois-de-digitar.json |

## Teclado por tela (nota 0 a 5)

| Tela | Nota | Observação | Rodada |
|---|---|---|---|
| Pesagem | 1 | Provisória (preparação, régua de references/teclado.md): ↓ ou Enter logo depois de digitar o Peso bruto podem gravar caixas erradas (F-001, a validar). Setas, Tab e marca de foco funcionam; o 1º campo fica a ~35 Tabs (F-003); Esc não desfaz (F-005). | - |

## Plano do ciclo 1

- ⬜ R01: Abertura e navegação geral + Painel do dia + Triagem
- ⬜ R02: Pedidos de atacado + Empilhador + Separação das lojas
- ⬜ R03: Pesagem + Memória de cálculo
- ⬜ R04: Pallets 3D + Folhas e PDFs
- ⬜ R05: Expedição (grade) + Painel da expedição + Modo TV
- ⬜ R06: Divergências + Controle de pedidos
- ⬜ R07: Contagem de paletes + Inventário + Rendimento carne
- ⬜ R08: Cadastros + Médias + Sistema de pontuação + Colaboradores + Relatórios
- ⬜ R09: Segurança e login + Histórico de dias + Backup + Novo dia
- ⬜ R10: Turno inteiro de ponta a ponta só com teclado + re-teste do que foi corrigido ou contestado
- ⬜ Red Team (segurança) · ⬜ Relatório final revisado
