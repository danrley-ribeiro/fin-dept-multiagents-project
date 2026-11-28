# Parte 4 — Danrley: linha de base, experimento e fechamento

**Tempo:** 22:35 a 27:30 (cerca de 5 minutos) · **Slides:** 17 a 26 · **Telas:** slides, editor e as tabelas do
experimento. Índice e preparação: [roteiro.md](roteiro.md).

**Antes de gravar:** apresentação no slide 17; no editor, abas nesta ordem: `src/fin_mas/baseline_eq.py`
(Ctrl+G 405), `tests/e2e/test_equivalencia_workflow.py`, `docs/dsm4/resultados/resumo.md` e
`docs/dsm4/resultados/bloco_e_confirmatorio/confirmacao.md`.

A fala é o texto entre aspas. Pode ajustar uma palavra para soar natural, sem mudar o conteúdo.

---

### Cena 1 · Abertura da Parte 4 (22:35 a 22:40)

**Na tela:** slide 17 (divisor "4 · Linha de base, experimento e fechamento").

**Fala:** "Para responder à pergunta do começo, precisamos de uma comparação justa."

### Cena 2 · O workflow equivalente (22:40 a 23:10)

**Na tela:** slide 18 por 10 segundos; depois o editor em `src/fin_mas/baseline_eq.py`, `executar` (l. 405) e
`decidir_waiver` (l. 331).

**Fala:** "O feedback da DSM3 apontou que o nosso workflow de comparação tinha menos funções que o SMA. Por isso
construímos um workflow equivalente: um controlador único com as mesmas regras, o mesmo veto, a mesma correção e a
mesma aprovação, mas sem agentes e sem mensagens entre componentes. Ele usa até a mesma memória da POL-06, e recusa um
mês já atendido, que é o equivalente da reserva de período."

### Cena 3 · O teste de equivalência (23:10 a 23:55)

**Na tela:** editor em `tests/e2e/test_equivalencia_workflow.py`.

**Fala:** "E a palavra equivalente tem teste. Sem falhas, o workflow e o SMA têm de dar o mesmo resultado em todos os
cenários comparáveis e em cargas sorteadas. Se divergirem, o teste quebra. Só assim a diferença que sobra no
experimento é do paradigma, não das funções."

### Cena 4 · O desenho do experimento (23:55 a 24:25)

**Na tela:** slide 19.

**Fala:** "O experimento foi pré-registrado antes do código: sete perguntas, as hipóteses e o que refuta cada uma. São
quatro braços, trinta seeds e nove mil trezentas e sessenta execuções, com falhas, perdas, aprovadores e ataques
sorteados por seed. A seed é a unidade estatística, e as tabelas trazem média, desvio-padrão e intervalo de
confiança."

### Cena 5 · Qualidade e robustez (24:25 a 25:00)

**Na tela:** slide 20; ao final, por 5 segundos, `docs/dsm4/resultados/resumo.md` no editor.

**Fala:** "O resultado principal: sem falhas, o SMA e o workflow equivalente deram o mesmo resultado nos duzentos e
quarenta pares. Com perda de mensagens, o SMA cai: sessenta e quatro por cento de execução correta com quinze por
cento de perda, trinta e cinco com trinta, enquanto o workflow fica em cem, porque não troca mensagens. E, em nenhum
braço, nenhuma crítica foi publicada sem tratamento."

### Cena 6 · Custo, cognição, ablação e ataques (25:00 a 25:30)

**Na tela:** slide 21.

**Fala:** "O SMA também custa mais: quinze mensagens de coordenação por fechamento, contra menos de uma. A cognição
local não teve ganho significativo. Na ablação, o reenvio é o mecanismo que mais pesa: sem ele, a execução correta cai
pela metade. E, de dois mil duzentos e vinte e sete ataques sob falha, nenhum foi aceito indevidamente."

### Cena 7 · Bloco E (25:30 a 26:10)

**Na tela:** slide 22; depois, por 10 segundos, `docs/dsm4/resultados/bloco_e_confirmatorio/confirmacao.md`.

**Fala:** "O bloco E veio do feedback: pedidos concorrentes, frequência de irregularidades, volume e porte. Com os
mesmos mecanismos, os dois braços chegam ao mesmo resultado, seed a seed. O SMA atende meses diferentes em paralelo, o
workflow em fila, e o SMA paga em mensagens. Como esse bloco foi desenhado depois dos outros, transformamos as oito
conclusões em hipóteses, registramos antes de rodar, e replicamos com trinta seeds novas: as oito se confirmaram."

### Cena 8 · Três rodadas (26:10 a 26:25)

**Na tela:** slide 23.

**Fala:** "O experimento rodou três vezes. A primeira revelou que uma resposta perdida virava silêncio; corrigimos.
Como as correções vieram depois de ver os resultados, nenhuma rodada posterior à primeira é confirmatória, e dizemos
isso."

### Cena 9 · Revisão final (26:25 a 26:55)

**Na tela:** slide 24.

**Fala:** "Cada pedido do feedback da DSM3 virou uma correção com teste: a POL-06 conferida na aprovação, a memória
entre execuções, a separação entre operar e aprovar, a suíte rodando a partir do ZIP e o experimento com a linha de
base equivalente."

### Cena 10 · Limitações (26:55 a 27:15)

**Na tela:** slide 25.

**Fala:** "E as limitações, sem suavizar: o SMA não ganha do workflow em nenhuma métrica de resultado, o Orquestrador
é um ponto único de falha, nenhum LLM real foi avaliado e os dados são sintéticos. A lista completa está na
documentação."

### Cena 11 · Lições (27:15 a 27:30)

**Na tela:** slide 26.

**Fala:** "A nossa lição: com as mesmas funções, o SMA empata em qualidade e perde em custo e robustez. O que ele
entrega é estrutural: separação auditável, veto independente e decisão humana atestada. O que o SMA ganha não é
número, é desenho. Obrigado."
