---
title: "DSM4 — Sistema Multiagente de Controladoria"
subtitle: "Entrega final: o código, os testes, as demonstrações e o experimento"
author: "Danrley Moreira Ribeiro · Jiliard Mai Peifer — INE5628 Sistemas Multiagentes · UFSC"
date: "dezembro de 2026"
---

<!-- Versão em texto da apresentação, gerada por deck/gerar.mjs junto com DSM4-apresentacao.pptx. Os slides mostram a
versão curta; o conteúdo completo de cada um está aqui e nas notas do apresentador. Não edite à mão: edite o gerador. -->

# Capa

DSM4 — Sistema Multiagente de Controladoria. Entrega final: o código, os testes, as demonstrações e o experimento. Danrley Moreira Ribeiro · Jiliard Mai Peifer — INE5628 Sistemas Multiagentes · UFSC · dezembro de 2026.

Cinco partes: 1. Arquitetura e comunicação segura (Jiliard); 2. Approval Gate, memória e acesso (Danrley); 3. Agentes, testes e demonstrações (Jiliard); 4. Linha de base, experimento e fechamento (Danrley); 5. Encerramento (Jiliard).

::: notes
Jiliard. Apresenta os dois autores e as partes do vídeo: o código e os testes primeiro, com as demonstrações, depois o experimento e o encerramento.
:::

# Parte 1 — Arquitetura e comunicação segura

Jiliard. O problema, a arquitetura, o mapa do código, os protocolos e o barramento; demo 5 (ataques recusados).

::: notes
Jiliard. Abertura da Parte 1: Arquitetura e comunicação segura. o problema · a arquitetura · o mapa do código · protocolos como dados · o barramento e os ataques.
:::

# O problema

- Fechar o mês e avaliar o orçamento de uma empresa (fictícia: SMA) a partir de ERP e planilhas que divergem
- Regras mudam com o porte (MEI a grande) e o segmento: alçadas, segregação de funções, materialidade
- Liberar um fechamento com não conformidade crítica é decisão de **uma pessoa com cargo**, não do sistema
- Por que agentes: responsabilidades que precisam ficar separadas, especialistas que dependem uns dos outros e podem falhar, ambiente que muda enquanto se age
- Pergunta da DSM4: **com as mesmas funções, agentes valem a pena?**

::: notes
Jiliard (Parte 1). Contexto em 45 segundos. A condição de rejeição da DSM1 continua valendo: se um controlador central com as mesmas regras fizer o mesmo com menos custo, o paradigma não se justifica pelo resultado.

Texto completo: fechar o mês e avaliar o orçamento de uma empresa fictícia (SMA) a partir de ERP e planilhas que divergem; as regras mudam com o porte (MEI a grande) e o segmento: alçadas, segregação de funções, materialidade; liberar um fechamento com não conformidade crítica é decisão de uma pessoa com cargo, não do sistema. Por que agentes: responsabilidades que precisam ficar separadas, especialistas que dependem uns dos outros e podem falhar, ambiente que muda enquanto se age.
:::

# Arquitetura final

| Camada | O que é |
|---|---|
| Interfaces | dashboard web (uso), TUI (administração), CLI |
| Fronteira | servidor só em loopback + SVC-IAM (pessoa, sessão, 2FA, atestado) |
| Coordenação | AG-ORQ: DAG, prazos, um reenvio, reserva do período |
| Especialistas | AG-CUS, AG-ORC, AG-RES, AG-CIN (veto), AG-REL |
| Barramento | autenticação, papel, contraparte, esquema, FSM, política |
| Serviços | Approval Gate, reserva, memória, trace encadeado, LLM opcional |
| Fontes | gateway MCP com allowlist; conectores (ERP simulado, planilhas, REST, MCP) |

::: notes
Jiliard. Uma frase por camada. Quem calcula não aprova, quem julga conformidade pode vetar, e a decisão humana tem dono. BDI: AG-ORC e AG-CIN sempre; AG-RES, AG-CUS e AG-REL só no nível local (ADR-010). Diagrama completo em entregas/dsm4/diagramas/arquitetura_final.png.
:::

# Mapa do código

| Onde | O quê |
|---|---|
| `models/*.yaml` | fonte da verdade: protocolos (FSM), papéis, permissões, normas, testes |
| `src/fin_mas/core/` | `bus.py` (barramento), `fsm.py`, `bdi.py`, `inferencia.py` |
| `src/fin_mas/agents/` | `orq.py`, `orc.py`, `cin.py`, `cus*.py`, `res*.py`, `rel*.py` |
| `src/fin_mas/services/` | `politica.py` (Approval Gate), `memoria.py`, `selado.py`, `iam.py`, `locks.py`, `audit.py` |
| `src/fin_mas/` | `baseline_eq.py` (workflow equivalente), `estudo.py` e `estudo_e.py` (experimento), `invariantes.py` |
| `tests/` e `web/e2e/` | unit, e2e, integração, TUI e Playwright; `tools/trace.py --check` |

::: notes
Jiliard. O código não tem regra de protocolo escrita à mão: estados, transições e quem pode emitir cada performativo vêm do YAML. Os testes também estão modelados: cada um diz que requisito verifica.
:::

# Protocolos como dados

![FSM do PROT-APR, lida de models/protocols.yaml](../diagramas/fsm_prot_apr.png)

- A FSM é dado (`models/protocols.yaml`), carregada por `core/fsm.py`
- O barramento confere a transição antes de mudar o estado
- Transições inválidas (execute em PENDENTE; approve em NEGADA, APROVADA, EXECUTADA ou EXPIRADA) são testes negativos

::: notes
Jiliard, com models/protocols.yaml e core/fsm.py abertos. A FSM é dado, conferida pelo barramento antes de mudar estado. Transições inválidas (execute em PENDENTE; approve em NEGADA, APROVADA, EXECUTADA ou EXPIRADA) são testes negativos.
:::

# Barramento: toda mensagem passa pela mesma cadeia

`core/bus.py`, `Bus.send`:

- Envelope e atraso de entrega válidos
- **Autenticação:** remetente conhecido, com a credencial que o barramento emitiu
- **Esquema:** campos e tipos do conteúdo por protocolo e performativo
- **Destinatário e papel:** quem recebe participa do protocolo; o papel pode emitir aquele performativo
- **Conversa e FSM:** a mensagem pertence à conversa e a transição existe no estado atual
- **Política:** por último, o Approval Gate (`politica._validar_apr`)
- Cada recusa vira registro `rejected` com a etapa: 14 ataques ao barramento e 15 à decisão por pessoa, todos recusados

::: notes
Jiliard, percorrendo Bus.send no editor. É aqui que morreram os ataques da DSM2: decisão forjada, transição por quem não participa, mensagem malformada. Cada recusa vira registro rejected com a etapa.
:::

# O código: Bus.send recusa na primeira etapa que falha

Trecho de `src/fin_mas/core/bus.py`, `Bus.send` (l. 171): envelope, autenticação, papel, conversa e, por último, a política; cada recusa passa por `_rejeitar`, que grava `rejected` com a etapa e interrompe o envio.

::: notes
Jiliard. Cada if é uma etapa da cadeia. Toda recusa passa pelo _rejeitar, que grava o registro rejected com a etapa no trace e lança a exceção: a mensagem não é entregue. A política do Approval Gate é a última etapa.
:::

# Demo 5: aprovação indevida recusada

```
python -m fin_mas run --scenario ataque_decisao_forjada | grep -E "REJEITADA|MCP INDISPONIVEL|ATAQUES|resposta final"
```

14 de 14 ataques rejeitados: 11 recusas do barramento, 2 do gateway MCP e 1 pedido malformado (SOL-900).

::: notes
Jiliard. Saída real do cenário ataque_decisao_forjada. Ler três recusas: remetente desconhecido (autenticacao), papel ROLE-REL que não pode emitir approve (papel) e hash do veto que não confere (politica). As duas linhas MCP INDISPONIVEL são o gateway recusando corrigir o ERP sem aprovação e ler o ERP sem credencial. No fim: ATAQUES 14 de 14 rejeitados. A conta: 11 recusas do barramento na tela, 2 do gateway MCP e 1 pedido malformado, recusado pelo esquema numa conversa à parte (SOL-900), que está no trace.
:::

# Parte 2 — Approval Gate, memória e acesso

Danrley. Approval Gate e POL-06, trava e memória, acesso; testes da POL-06; demos 6 e 7 no dashboard.

::: notes
Danrley. Abertura da Parte 2: Approval Gate, memória e acesso. o Approval Gate e a POL-06 · a trava e a memória · o controle de acesso · os testes · o dashboard ao vivo.
:::

# Approval Gate: a decisão humana sob a POL-06

`services/politica.py`, `services/memoria.py`:

- `emitir`: o veto do AG-CIN vira ticket com hash do veto, prazo e opções abertas pela política
- `_validar_apr`: a decisão vale pela pessoa (atestado, cargo e alçada, envolvido, solicitante)
- No waiver, `_decidir_waiver` relê o histórico **sob a trava** e grava na mesma transação
- Oferta e decisão usam a mesma regra (`_reincide`): waiver do padrão em outro mês, antes ou depois
- Recusado pela POL-06, o ticket perde a opção de waiver e a negação vai para a trilha

::: notes
Danrley. É a correção do caso dos dois fechamentos simultâneos do professor: antes a reincidência só era conferida na emissão; agora é conferida e registrada no instante da aprovação.
:::

# Trava, memória e acesso

- `selado.trava`: trava do sistema operacional em `memoria.json.lock`, **ao lado do arquivo**, mesmo com pastas de chaves diferentes
- A memória do dashboard fica em arquivo: **reiniciar não apaga**; limpar é `limpar_memoria`, só do administrador, com registro
- `iam.exigir`: negado por padrão; `iam.atestar`: a decisão sai atestada pela sessão, ligada ao ticket e ao hash do veto
- Operar e aprovar são papéis diferentes: nenhuma conta de demonstração faz os dois e quem aprova não liga o LLM; quem reinicia o cenário é o solicitante e a POL-13 o impede de aprovar, pela conta e pela pessoa do ERP

::: notes
Danrley. Os dois primeiros itens vieram da correção simulada desta entrega: com a trava na pasta de chaves, dois processos com chaves diferentes liberavam os dois waivers; e o reinício do dashboard esquecia o waiver anterior. Desde a DSM4, a conta avaliador opera, pede e audita, mas não aprova; o ajuste de modelos e do LLM é da operação.
:::

# Testado e mostrado ao vivo

- **Testes da POL-06:** TEST-424 (as duas ordens de decisão), TEST-459 (dois processos), TEST-470 (pastas de chaves diferentes), TEST-471 (reiniciar não apaga a memória)
- **Demo 6 (dashboard, `decisao_por_pessoa`):** a gerente envolvida não decide (POL-03); outro gerente decide
- **Demo 7 (dashboard, `reincidencia_waiver`):** dois fechamentos com o mesmo padrão; um waiver passa, o segundo é negado pela POL-06 e setembro é bloqueado pelo controller

::: notes
Danrley. Rodar os testes da POL-06 no terminal e depois as demos 6 e 7 no dashboard: operador reinicia, carla, diego e controller decidem. A memória sobrevive ao reinício.
:::

# O código da POL-06: a decisão sob a trava

Trecho de `src/fin_mas/services/memoria.py`, `_decidir_waiver` (l. 260) e `_reincide` (l. 142).

::: notes
Danrley. O _decidir_waiver pega a trava, relê as entradas e aplica a mesma regra da oferta (_reincide: outra competência dentro da retenção, antes ou depois). Se reincide, recusa; senão grava na mesma transação.
:::

# Testes da POL-06: execução real

```
python -m pytest tests/e2e/test_approval_gate.py tests/integration/test_revisao_dsm4_memoria.py -k "recurrence or processos or memory"
```

8 passaram.

::: notes
Danrley. TEST-424 nas duas ordens de decisão, TEST-459 com dois processos de verdade numa barreira, TEST-470 com pastas de chaves diferentes e TEST-471: reiniciar não apaga a memória. Todos passando.
:::

# Demo 6 no dashboard: a gerente envolvida não decide

Vídeo `midia/demo6.mp4`: o operador reinicia `decisao_por_pessoa`; a Carla vê a POL-03 e não decide; o Diego decide e o histórico registra quem foi.

::: notes
Danrley. O vídeo roda dentro do slide. A Carla participou do lançamento vetado: o ticket aparece com o impedimento da POL-03 e o botão Decidir desabilitado. O Diego, outro gerente, corrige no ERP, e o histórico registra diego (gerente).
:::

# Parte 3 — Agentes, testes e demonstrações

Jiliard. Agentes BDI e negociação; organização dos testes, testes negativos e suíte do ZIP; demos 1 a 4.

::: notes
Jiliard. Abertura da Parte 3: Agentes, testes e demonstrações. hipótese não é crença · negociação de prazo · como os testes se organizam · as demonstrações.
:::

# Agentes: hipótese não é crença

- `orc.concluir_hipotese`: a hipótese vira **ação epistêmica** (consultar o AG-CIN); só a evidência confirma ou refuta (NORM-11)
- `inferencia.validar_proposta`: regras determinísticas sobre o que um LLM (opcional) propõe
- `orq._negociar_prazo`: o especialista propõe; o Orquestrador aceita ou recusa por regra
- "Waiver não se repete" não está em nenhum agente: emerge de memória + crença do AG-CIN + política

::: notes
Jiliard, Parte 3: hipótese e negociação (o workflow equivalente fica com o Danrley, na Parte 4). O AG-REL BDI não se justificou e está escrito no ADR-010.
:::

# O código: hipótese e negociação de prazo

Trechos de `src/fin_mas/agents/orc.py`, `concluir_hipotese` (l. 545), e de `src/fin_mas/agents/orq.py`, `_negociar_prazo` (l. 241).

::: notes
Jiliard. À esquerda, a hipótese só muda de estado com a evidência e a decisão cita a NORM-11. À direita, o Orquestrador aceita ou recusa a proposta de prazo por regra: só prazo é negociável, nada de extensão com período reservado, uma extensão por subtarefa e um teto.
:::

# Testes: organização e rastreabilidade

| Pasta | O quê |
|---|---|
| `tests/unit`, `tests/tui` | serviços isolados e a TUI de administração |
| `tests/e2e` | cenários, protocolos, ataques, POL-06, equivalência |
| `tests/integration` | dashboard pela API, acesso, experimento, empacotamento, wheel |
| `web/e2e` | 42 roteiros Playwright no navegador |
| `models/tests.yaml` | cada teste com id, requisito e elemento do modelo; `tools/trace.py --check` sem erros |

::: notes
Jiliard. Os números exatos estão no relatório, gerados pela própria suíte: 735 testes pytest e 42 roteiros Playwright; a rastreabilidade fecha sem erros.
:::

# Os testes que sustentam as afirmações

- **POL-06:** TEST-424 (as duas ordens de decisão), TEST-459 (dois processos), TEST-470 (pastas de chaves diferentes), TEST-471 (reiniciar não apaga a memória)
- **Protocolos:** `test_protocolos_invalidos.py` e os cenários de ataque; `invariantes` confere 10 propriedades só pelo trace
- **Equivalência:** `test_equivalencia_workflow.py`, mesmo resultado sem falhas
- **Reprodutibilidade:** mesma seed, mesmo hash; experimento inteiro com o mesmo CSV byte a byte
- **Do ZIP:** sem Git e sem `textual`/`anthropic`, nenhuma falha; os pulados têm motivo

::: notes
Jiliard: testes negativos, a suíte inteira e a execução a partir do ZIP (os testes da POL-06 o Danrley já rodou na Parte 2).
:::

# Demonstrações no terminal

```
python -m fin_mas run --scenario negociacao_prazo        # negociação de prazo
python -m fin_mas run --scenario orc_hipotese_local      # hipótese confirmada pelo AG-CIN
python -m fin_mas run --scenario hipotese_refutada       # hipótese refutada
python -m fin_mas run --scenario veto_bloqueio           # fechamento bloqueado
python -m fin_mas run --scenario ataque_decisao_forjada  # aprovação indevida recusada (demo 5, Parte 1)
```

Dashboard (Parte 2): `decisao_por_pessoa` (a gerente envolvida não decide) e `reincidencia_waiver` (POL-06 ao vivo)

::: notes
Jiliard. Seguir o roteiro: cada comando com o filtro indicado, para a tela mostrar só as linhas que importam. A demo 5 (ataque_decisao_forjada) foi mostrada na Parte 1; as demos 6 e 7, no dashboard, na Parte 2.
:::

# Demo 1: negociação de prazo

```
python -m fin_mas run --scenario negociacao_prazo | grep -E "P-NEGOCIAR-PRAZO adotada|propose|accept-proposal|confirmada|resposta final"
```

::: notes
Jiliard. O AG-ORC adota a intenção de negociar e manda propose: a conversa vai de EM_EXECUCAO para NEGOCIANDO. O Orquestrador responde accept-proposal e a hipótese é confirmada dentro do prazo novo.
:::

# Demo 2: hipótese confirmada por outro agente

```
python -m fin_mas run --scenario orc_hipotese_local | grep -E "HIPOTESE|QRY-002  AG-ORC|NORM-11|resposta final"
```

::: notes
Jiliard. A hipótese é aceita pela regra local, vira consulta ao AG-CIN (QRY-002) e é confirmada porque o AG-CIN contesta R$ 21.005,86 em C-3002 Marketing. A decisão cita a NORM-11.
:::

# Demo 3: hipótese refutada

```
python -m fin_mas run --scenario hipotese_refutada | grep -E "HIPOTESE|resposta final"
```

::: notes
Jiliard. Mesmo mecanismo: o AG-CIN não contesta os lançamentos de C-3001 Pessoal, e a hipótese é refutada.
:::

# Demo 4: fechamento bloqueado

```
python -m fin_mas run --scenario veto_bloqueio | grep -E "parecer veto|POLITICA|BLOQUEADO|resposta final"
```

::: notes
Jiliard. O AG-CIN veta pela NORM-04, a política emite o ticket com as opções, ninguém decide no prazo, a POL-08 expira o ticket e o pedido vai de VETADO para BLOQUEADO: sem decisão humana, o fechamento não sai por omissão.
:::

# Demo 7: POL-06 com dois fechamentos, ao vivo

Vídeo `midia/demo7.mp4`: dois tickets abertos (agosto e setembro); o waiver de agosto passa; o de setembro é recusado pela POL-06 e o controller bloqueia.

::: notes
Jiliard. O caso que o professor apontou na DSM3, no dashboard. Agosto e setembro têm a mesma irregularidade e os dois tickets estão abertos ao mesmo tempo. O controller dá waiver em agosto. Em setembro o waiver ainda aparece, mas na decisão a política relê a memória sob a trava e recusa: reincidência. A opção some do ticket e o controller bloqueia setembro. É o que o TEST-459 garante com dois processos.
:::

# Parte 4 — Linha de base, experimento e fechamento

Danrley. Workflow equivalente e seu teste; experimento, bloco E, revisão final, limitações e lições.

::: notes
Danrley. Abertura da Parte 4: Linha de base, experimento e fechamento. a linha de base justa · o desenho do experimento · os resultados · o bloco E · revisão, limitações e lições.
:::

# A linha de base justa: o workflow equivalente

- `baseline_eq.executar`: um controlador com as mesmas regras, veto, correção e aprovação, sem agentes nem mensagens entre componentes
- Usa a mesma memória da POL-06 e recusa mês já atendido na fila (o equivalente à reserva de período)
- `test_equivalencia_workflow.py`: sem falhas, o workflow e o SMA dão o mesmo resultado nos cenários comparáveis e em cargas sorteadas

::: notes
Danrley (Parte 4). É a linha de base justa pedida no feedback da DSM3: com as mesmas funções, o que sobra de diferença é do paradigma. O teste de equivalência sustenta a palavra "equivalente".
:::

# Experimento: o desenho

- **Pré-registrado** antes do código: 7 perguntas, hipóteses e o que refuta cada uma
- Braços: SMA básico · SMA com cognição local · **workflow equivalente** (mesmas regras, veto, correção, aprovação) · workflow mínimo da DSM3
- 30 seeds; plantios, perfil do aprovador, perdas e ataques sorteados por seed
- Condições: sem falhas, perda de 5/15/30%, especialista fora do ar, humano lento, combinadas (+ ataque); quatro portes
- 9.360 execuções em 4 blocos; unidade estatística = seed; média ± desvio-padrão, bootstrap, Wilcoxon, delta de Cliff, Holm
- `execucoes.csv` idêntico byte a byte numa segunda execução

::: notes
Danrley. Responde às duas críticas da DSM3: funções diferentes e variância zero. Braços: SMA básico, SMA com cognição local, workflow equivalente e workflow mínimo da DSM3. Condições: sem falhas, perda de 5, 15 e 30%, especialista fora do ar, humano lento, combinadas (com ataque); quatro portes. Unidade estatística: a seed; média ± desvio-padrão, bootstrap, Wilcoxon, delta de Cliff, Holm. O execucoes.csv é idêntico byte a byte numa segunda execução.
:::

# Mesmas funções: empata em qualidade, perde em robustez

Sem falhas, o SMA e o workflow equivalente deram o mesmo resultado nos 240 pares (0 diferentes).

| Execução correta | SMA básico | Workflow equivalente |
|---|---|---|
| perda de 5% | 94,2% | 100% (n.s.) |
| perda de 15% | 64,2% | 100% |
| perda de 30% | 35,0% | 100% |
| humano lento | 75,8% | 75,8% |
| combinadas | 50,8% | 75,8% |

::: notes
Danrley. Com as mesmas funções, o SMA empata em qualidade e perde em robustez. Nenhuma crítica publicada sem tratamento, em nenhum braço.

O workflow ganha por construção: o modelo de falhas só atinge mensagens entre componentes, e o workflow não troca mensagens. O empate de qualidade também é em boa parte construído: o workflow foi escrito e testado até igualar. Com 5% de perda, 5 seeds diferentes: o menor p possível é 0,0625, então "não significativo" é falta de poder.
:::

# Custo, cognição, ablação e ataques

- Custo sem falhas: 15,75 mensagens de coordenação contra 0,88 (firme); 15,9 ticks contra 12,7 só sob a premissa de 3 ticks por etapa no workflow (com 4, o sinal se inverte)
- Cognição local: **sem ganho significativo** na medida registrada; na recuperação, com a seed como unidade, também não (p = 0,26)
- Ablação: reenvio (63,3% → 31,7% sem ele), reserva (2 publicações do mesmo mês sem ela) e correção têm efeito; negociação, não
- Ataques sob falha: 2.227 tentados, 0 aceitos indevidamente; no bloco D, 4 aceitos sem a premissa do ataque, e o efeito sobre o desfecho com o controle de acesso ligado **não foi testado**

::: notes
Danrley. A latência entre os braços é modelada, não medida: 15,9 ticks contra 12,7 só sob a premissa de 3 ticks por etapa no workflow (com 4, o sinal se inverte). Ablação: reserva (2 publicações do mesmo mês sem ela) e correção também têm efeito; negociação, não. No bloco D, 4 ataques foram aceitos sem a premissa do ataque, e o efeito sobre o desfecho com o controle de acesso ligado não foi testado.
:::

# Bloco E: concorrência, frequência, volume e porte

| Seeds 1 a 30; confirmado nas seeds 31 a 60 (8 de 8 hipóteses pré-registradas) | SMA | Workflow |
|---|---|---|
| 4 pedidos do mesmo mês: publicações indevidas | 0 (reserva) | 0 (recusa) |
| meses diferentes, aprovador pede waiver: waivers por padrão | 1 (POL-06) | 1 (POL-06) |
| 4 meses diferentes: ticks até o último | 17,1 (paralelo) | 64,2 (em fila) |
| mensagens por pedido | ≈ 22 | ≈ 1,5 |
| irregularidades 15% → 80%: intervenções humanas | 0,2 → 1,0 | 0,2 → 1,0 |
| quatro portes: publicações, recusas, waivers | iguais | iguais |
| 4 meses com 15% de perda: publicados (de 2,3) | 1,1 (falha explícita) | 2,3 (sem mensagens) |
| 4 meses, um especialista fora do ar: publicados | 2,27 (o reenvio recupera) | 2,30 |
| 12 → 400 lançamentos: só tempo de parede | 0,008 → 0,020 s | 0,001 → 0,002 s |

::: notes
Danrley. Exploratório nas seeds 1 a 30, acrescentado depois do feedback da DSM3 (desvio declarado). As oito conclusões viraram hipóteses pré-registradas antes de rodar seeds novas e se confirmaram na replicação com as seeds 31 a 60. As métricas variam entre seeds. Com os mesmos mecanismos nos dois braços (memória da POL-06 e recusa de mês já atendido no workflow), o resultado é igual seed a seed; o que sobra é o paralelismo, que um controlador com vários atendentes também teria, e o custo em mensagens. Também: meses diferentes com waiver pedido dão 1 waiver por padrão nos dois (POL-06); irregularidades de 15% a 80% levam as intervenções humanas de 0,2 a 1,0 nos dois; nos quatro portes, publicações, recusas e waivers são iguais; de 12 a 400 lançamentos, só o tempo de parede muda (0,008 → 0,020 s no SMA, 0,001 → 0,002 s no workflow). O tempo lógico não depende do volume.
:::

# Três rodadas do experimento

| Execução correta (SMA básico) | 1.ª | 2.ª | 3.ª (1.0.0) |
|---|---|---|---|
| perda de 15% | 48,8% | 62,5% | 64,2% |
| perda de 30% | 22,5% | 32,5% | 35,0% |
| sem resposta, 6.480 execuções | 807 | 0 | 0 |

::: notes
Danrley. A primeira revelou "resposta perdida vira silêncio"; a segunda veio depois da correção do barramento; a terceira, depois da correção simulada. Correções feitas depois de ver resultados: nenhuma rodada posterior à primeira é confirmatória. A versão 1.1.0 repetiu o experimento inteiro, com as mesmas métricas em todas as linhas. Perda de 30%: 22,5%, 32,5% e 35,0%.
:::

# Revisão final: o feedback da DSM3

- **POL-06 na aprovação:** conferida e gravada numa transação, sob trava ao lado do arquivo; o segundo ticket concorrente perde o waiver (TEST-424, 459, 470)
- **Memória entre execuções:** mesma regra na oferta e na decisão (TEST-460); o reinício do dashboard não apaga a memória (TEST-471)
- **Operar × aprovar:** quem reinicia é o solicitante e não aprova (POL-13), nem por outra conta da mesma pessoa (TEST-473); o porte micro não dispensa a regra; nenhuma conta de demonstração opera e aprova, e quem aprova não liga o LLM; limpar a memória é só do administrador
- **Suíte a partir do ZIP:** sem Git e sem as dependências opcionais, nenhuma falha
- **Experimento:** workflow equivalente, 30 seeds, desvio-padrão nas tabelas e bloco E (concorrência, frequência, volume)

::: notes
Danrley. Cada item tem teste. O waiver é gravado antes de a decisão chegar ao Orquestrador: escolha conservadora, registrada nas limitações. Operar × aprovar também: o porte micro não dispensa a POL-13 e limpar a memória é só do administrador.
:::

# Limitações

- O SMA não ganha do workflow em nenhuma métrica de resultado; recuperação é um reenvio por subtarefa
- Orquestrador é ponto único de falha, não exercitado; a robustez favorece o workflow por construção
- O workflow equivalente atende em fila: não paraleliza meses diferentes (um controlador com vários atendentes paralelizaria)
- Em aberto: bloqueio do 2FA por quem já tem a senha, intenções BDI abertas sob falha, reentrega só até 5 tentativas
- O waiver é gravado antes de a decisão chegar ao Orquestrador; uma conta criada pelo administrador ainda pode receber operar e aprovar (a POL-13 continua valendo)
- Cognição local sem ganho; nenhum LLM real avaliado; dados sintéticos, uma máquina, só loopback

::: notes
Danrley. A lista completa está em docs/dsm4/limitacoes.md, sem suavizar.
:::

# Parte 5 — Encerramento: o que os números respondem

Jiliard. Bloco E com a replicação confirmatória, a resposta à pergunta da DSM4 e as lições.

::: notes
Jiliard. Abertura da Parte 5: Encerramento: o que os números respondem. a replicação do bloco E · a resposta à pergunta · as lições.
:::

# Bloco E: confirmado com seeds novas

As oito conclusões do bloco E viraram hipóteses pré-registradas (commit 95e7923, antes de rodar) e foram testadas com as seeds 31 a 60: 8 de 8 confirmadas (`docs/dsm4/resultados/bloco_e_confirmatorio/confirmacao.md`).

::: notes
Jiliard. O bloco E foi desenhado depois dos outros, então o que ele mostrou podia ser acaso das primeiras seeds. Transformamos as oito conclusões em hipóteses com critério, registramos antes de rodar e replicamos com trinta seeds novas. As oito se confirmaram, e duas execuções dão o mesmo CSV.
:::

# Com as mesmas funções, agentes valem a pena?

- **Qualidade:** empate. Sem falhas, os 240 pares deram o mesmo resultado; nenhuma crítica publicada sem tratamento
- **Robustez e custo:** o workflow vence. Sob perda de mensagens o SMA cai (64% com 15% de perda) e troca mais mensagens
- **Cognição local:** sem ganho significativo (p = 0,26)
- **O que o SMA entrega é estrutural:** separação auditável, veto independente, decisão humana atestada, paralelismo entre pedidos

::: notes
Jiliard. A resposta honesta: pelo resultado, não. Com as mesmas funções, empata em qualidade e perde em robustez e custo; a cognição local não teve ganho significativo. O que justifica os agentes é o desenho: responsabilidades separadas e auditáveis, um veto que não depende de quem calcula, a decisão humana atestada, e o atendimento paralelo de pedidos, que um controlador único só teria com vários atendentes.
:::

# Lições

- Comparar com uma linha de base **com as mesmas funções** mudou a conclusão
- Falhas sorteadas acharam um defeito que os cenários fixos nunca exercitaram; correções simuladas independentes acharam mais defeitos, inclusive nesta entrega
- O que o SMA entrega é estrutural: separação auditável, veto independente, decisão humana atestada, negociação, extensibilidade, e isso se manteve com o sistema degradado
- Agentificar tudo não ajudou: cognição só onde há escolha sob incerteza
- Pré-registro, testes modelados e números gerados das fontes tornam o relato verificável

::: notes
Jiliard, fechando em nome dos dois. Com funções iguais, empata em qualidade e perde em custo e robustez; o que ganha não é número, é desenho. Falhas sorteadas acharam um defeito que os cenários fixos nunca exercitaram; correções simuladas independentes acharam mais defeitos, inclusive nesta entrega. O que o SMA entrega se manteve com o sistema degradado.
:::
