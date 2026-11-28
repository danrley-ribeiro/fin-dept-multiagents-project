# Parte 3 — Jiliard: agentes, testes e demonstrações

**Tempo:** 15:50 a 22:35 (cerca de 6 minutos e 45 segundos) · **Slides:** 12 a 16 · **Telas:** slides, editor e
terminal. Índice e preparação: [roteiro.md](roteiro.md).

**Antes de gravar:** apresentação no slide 12; no editor, abas nesta ordem: `src/fin_mas/agents/orc.py` (Ctrl+G 545),
`src/fin_mas/core/inferencia.py` (Ctrl+G 165), `src/fin_mas/agents/orq.py` (Ctrl+G 241), `models/tests.yaml`,
`tests/e2e/test_protocolos_invalidos.py`; terminal na raiz com o ambiente ativado; o fim de uma execução da suíte
inteira já salvo num arquivo ou num terminal à parte.

A fala é o texto entre aspas. Pode ajustar uma palavra para soar natural, sem mudar o conteúdo.

---

### Cena 1 · Abertura da Parte 3 (15:50 a 15:55)

**Na tela:** slide 12 (divisor "3 · Agentes, testes e demonstrações").

**Fala:** "Voltando: agora os agentes, os testes e as demonstrações."

### Cena 2 · Hipótese não é crença (15:55 a 17:25)

**Na tela:** slide 13 por 15 segundos; depois o editor em `src/fin_mas/agents/orc.py`, `concluir_hipotese` (l. 545); em
seguida `src/fin_mas/core/inferencia.py`, `validar_proposta` (l. 165).

**Fala:** "O AG-ORC, de orçamento, é um agente BDI. Quando ele vê um desvio, ele forma uma hipótese sobre a causa, por
uma regra local ou, opcionalmente, por um LLM. Mas hipótese não é crença. Antes, a proposta passa pelo
`validar_proposta`, que aplica regras determinísticas: um LLM não consegue empurrar uma conclusão que as regras não
sustentam. E aqui no `concluir_hipotese` a hipótese vira uma ação epistêmica: o agente pergunta ao AG-CIN. Só a
resposta dele, que é evidência, confirma ou refuta, e a decisão cita a norma NORM-11."

### Cena 3 · Negociação de prazo (17:25 a 17:55)

**Na tela:** editor em `src/fin_mas/agents/orq.py`, `_negociar_prazo` (l. 241), descendo até o `accept-proposal`.

**Fala:** "A negociação de prazo segue o mesmo espírito. O especialista que precisa de mais tempo manda um `propose`. O
Orquestrador não concede por gentileza: aceita ou recusa por regra, com um limite de extensões por tarefa."

### Cena 4 · Organização e rastreabilidade (17:55 a 18:55)

**Na tela:** slide 14 por 15 segundos; depois o editor em `models/tests.yaml`; depois o terminal.

```bash
python tools/trace.py --check
```

**Fala:** "Os testes ficam em cinco lugares: unitários e da TUI, ponta a ponta, integração pela API, e o Playwright
no navegador. São setecentos e trinta e cinco testes em Python e quarenta e um roteiros no navegador. E os próprios
testes estão modelados: no `tests.yaml`, cada um tem um identificador, o requisito que verifica e o elemento do modelo
de onde vem. O `trace.py --check` fecha essa cadeia, do requisito ao teste: zero erros."

### Cena 5 · Testes negativos de protocolo e ataques (18:55 a 19:55)

**Na tela:** slide 15 por 10 segundos; depois o editor em `tests/e2e/test_protocolos_invalidos.py`; depois o terminal.

```bash
python -m fin_mas invariantes
```

**Fala:** "Os testes que sustentam as nossas afirmações estão neste slide. Nos protocolos, este arquivo tenta cada
transição fora da máquina de estados e confere que o barramento recusa. Os cenários de ataque que mostrei na primeira
parte também são testes. E o comando `invariantes` confere dez propriedades do sistema só lendo o trace, sem confiar
no que os agentes dizem de si mesmos."

### Cena 6 · A suíte inteira e a partir do ZIP (19:55 a 20:40)

**Na tela:** o fim de uma execução gravada da suíte inteira; depois o terminal.

```bash
python -m fin_mas cenarios --verificar
```

**Fala:** "Aqui está o fim de uma execução da suíte inteira: no Linux, setecentos e trinta e dois passaram e três foram
pulados, dois que só rodam no Windows e um que só roda dentro do ZIP. E o professor pediu na DSM3 que a suíte rodasse
a partir do ZIP: extraído fora do repositório, sem Git, só com o projeto e o pytest, nenhum teste falha, e os pulados
dizem o motivo. Por fim, o catálogo de cenários: cada um roda duas vezes e dá o mesmo hash. Sessenta e quatro de
sessenta e quatro."

### Cena 7 · Demos 1 a 4 (20:40 a 22:35)

**Na tela:** slide 16 por 10 segundos; depois o terminal, um comando por demo. No PowerShell, troque
`| grep -E "..."` por `| Select-String -Pattern "..."`.

**Demo 1 · Negociação de prazo (0:40)**

```bash
python -m fin_mas run --scenario negociacao_prazo | grep -E "P-NEGOCIAR-PRAZO adotada|propose|accept-proposal|confirmada \(|resposta final"
```

**Fala:** "Primeira demonstração: a negociação de prazo. O especialista adota a intenção de negociar e manda o
`propose`, e a conversa passa de em execução para negociando. O Orquestrador responde com `accept-proposal`, e a
hipótese é confirmada dentro do prazo novo."

**Demo 2 · Hipótese confirmada por outro agente (0:30)**

```bash
python -m fin_mas run --scenario orc_hipotese_local | grep -E "HIPOTESE|QRY-002  AG-ORC|NORM-11|resposta final"
```

**Fala:** "Segunda: a hipótese confirmada. O AG-ORC aceita a hipótese, consulta o AG-CIN na QRY-002, e o AG-CIN contesta
vinte e um mil e cinco reais: a hipótese é confirmada pela evidência de outro agente."

**Demo 3 · Hipótese refutada (0:20)**

```bash
python -m fin_mas run --scenario hipotese_refutada | grep -E "HIPOTESE|resposta final"
```

**Fala:** "Terceira: no mesmo mecanismo, quando o AG-CIN não contesta, a hipótese é refutada."

**Demo 4 · Fechamento bloqueado (0:30)**

```bash
python -m fin_mas run --scenario veto_bloqueio | grep -E "parecer veto|POLITICA|BLOQUEADO|resposta final"
```

**Fala:** "E a quarta: o fechamento bloqueado. O AG-CIN veta pela NORM-04, o ticket é aberto, ninguém decide no prazo,
a POL-08 vence, e o pedido vai de vetado para bloqueado. Sem decisão humana, o fechamento não sai por omissão. Na
demonstração do Danrley, o bloqueio foi uma decisão humana. Agora o Danrley fecha com o experimento."
