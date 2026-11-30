# Parte 3 — Jiliard: agentes, testes e demonstrações

**Tempo:** cerca de 8 minutos e meio (10:32 a 19:00) · **Slides:** 17 a 27 · **Tudo dentro da apresentação:** o
código, a saída do terminal e o vídeo da demo 7 estão nos slides. Índice: [roteiro.md](roteiro.md).

Esta parte inclui a **demo 7** (POL-06 com dois fechamentos), que ficou de fora da gravação do Danrley.

**Antes de gravar:** `DSM4-apresentacao.pptx` no modo de apresentação (F5), a partir do slide 17. No slide 27 o vídeo
toca com um clique (ou já ao entrar no slide); deixe-o rodar até o fim antes de avançar.

---

### Slide 17 · Abertura da Parte 3 (0:05)

**Fale:** "Voltando: agora os agentes, os testes e as demonstrações."

### Slide 18 · Agentes: hipótese não é crença (0:50)

**Fale:** "O AG-ORC, de orçamento, é um agente BDI. Quando vê um desvio, ele forma uma hipótese sobre a causa, por uma
regra local ou, opcionalmente, por um LLM. Mas hipótese não é crença. A proposta passa por regras determinísticas, que
impedem um LLM de empurrar uma conclusão sem sustentação. Depois vira uma ação epistêmica: o agente pergunta ao AG-CIN,
e só a evidência dele confirma ou refuta. A negociação de prazo segue o mesmo espírito. E a regra de que um waiver não
se repete não está escrita em nenhum agente: ela emerge da memória, da crença do AG-CIN e da política."

### Slide 19 · O código: hipótese e negociação de prazo (1:00)

**Na tela:** à esquerda `src/fin_mas/agents/orc.py`, `concluir_hipotese` (l. 545); à direita
`src/fin_mas/agents/orq.py`, `_negociar_prazo` (l. 241).

**Fale:** "No código, o `concluir_hipotese` só marca a hipótese como confirmada ou refutada com a fonte da evidência,
e a decisão registrada cita a NORM-11: hipótese só muda a avaliação depois de evidência determinística. À direita, o
Orquestrador decide a proposta de prazo por regra: só o prazo é negociável, não há extensão com o período reservado,
cada subtarefa tem uma extensão só e existe um teto. Se alguma regra falha, ele responde `reject-proposal`; senão,
`accept-proposal` com o prazo novo."

### Slide 20 · Testes: organização e rastreabilidade (0:45)

**Fale:** "Os testes ficam em cinco lugares: unitários e da TUI, ponta a ponta, integração pela API e o Playwright no
navegador. São setecentos e trinta e cinco testes em Python e quarenta e dois roteiros no navegador. E os próprios testes
estão modelados: cada um tem um identificador, o requisito que verifica e o elemento do modelo de onde vem. O
`trace.py --check` fecha essa cadeia do requisito ao teste, com zero erros."

### Slide 21 · Os testes que sustentam as afirmações (0:45)

**Fale:** "Cada afirmação tem o seu teste. A POL-06, que o Danrley mostrou, tem quatro. Os protocolos têm testes
negativos para cada transição fora da máquina de estados, e o comando `invariantes` confere dez propriedades só pelo
trace. A equivalência com o workflow tem teste. O experimento se repete com o mesmo CSV byte a byte. E, como o
professor pediu na DSM3, a suíte roda a partir do ZIP, sem Git e sem as dependências opcionais, sem nenhuma falha."

### Slide 22 · Demonstrações no terminal (0:10)

**Fale:** "Agora as demonstrações. Nos próximos slides, a saída real de cada cenário, filtrada para mostrar só o que
importa."

### Slide 23 · Demo 1: negociação de prazo (0:35)

**Na tela:** a saída real de `python -m fin_mas run --scenario negociacao_prazo`, filtrada.

**Fale:** "Primeira: a negociação de prazo. O AG-ORC adota a intenção de negociar e manda o `propose`: a conversa vai
de em execução para negociando. O Orquestrador responde com `accept-proposal`, a intenção é retomada e a hipótese é
confirmada dentro do prazo novo."

### Slide 24 · Demo 2: hipótese confirmada por outro agente (0:30)

**Fale:** "Segunda: a hipótese é aceita pela regra local, vira a consulta QRY-002 ao AG-CIN e é confirmada porque o
AG-CIN contesta vinte e um mil e cinco reais em Marketing. A decisão cita a NORM-11."

### Slide 25 · Demo 3: hipótese refutada (0:20)

**Fale:** "Terceira: o mesmo mecanismo, mas o AG-CIN não contesta os lançamentos de Pessoal, e a hipótese é
refutada."

### Slide 26 · Demo 4: fechamento bloqueado (0:30)

**Fale:** "Quarta: o fechamento bloqueado. O AG-CIN veta pela NORM-04, a política emite o ticket com as opções,
ninguém decide no prazo, a POL-08 expira o ticket e o pedido vai de vetado para bloqueado. Sem decisão humana, o
fechamento não sai por omissão."

### Slide 27 · Demo 7: POL-06 com dois fechamentos, ao vivo (1:30, com o vídeo)

**Na tela:** o vídeo da demo no dashboard (as legendas aparecem no próprio vídeo).

**Fale (enquanto o vídeo roda):** "O Danrley mostrou a demo 6 no dashboard; esta é a demo 7, o caso que o professor
apontou na DSM3. Agosto e setembro
têm a mesma irregularidade, e os dois tickets estão abertos ao mesmo tempo. O controller dá waiver em agosto, com
justificativa. Em setembro o waiver ainda aparece, porque os dois foram emitidos juntos. Mas, na hora da decisão, a
política relê a memória sob a trava e recusa: reincidência. A opção some do ticket, e o controller bloqueia setembro.
Um waiver só por padrão, mesmo com fechamentos simultâneos, que é exatamente o que o teste com dois processos garante.
Agora o Danrley apresenta o experimento."
