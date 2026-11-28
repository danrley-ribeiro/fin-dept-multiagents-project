# Roteiro do vídeo — DSM4

A apresentação final é um **vídeo de 15 a 30 minutos** que substitui a apresentação presencial. O professor
pediu foco no **código-fonte e nos testes**: o vídeo passa a maior parte do tempo no editor e no terminal,
e os slides só abrem e amarram cada parte. **Duração-alvo:** cerca de 27 minutos e meio, com folga até o limite de 30.
**Quem fala:** o vídeo tem quatro partes contínuas, **Jiliard (J), Danrley (D), Jiliard, Danrley**, cada uma gravada
de uma vez por quem fala (cerca de 14 minutos para cada um). Os dois explicam arquitetura e segurança no próprio
código: J, a arquitetura de comunicação e a segurança do barramento; D, o Approval Gate, a memória e o controle de
acesso.
**Tom:** mostrar como o sistema funciona por dentro e dizer o que o experimento mostrou, inclusive o
que é desfavorável a nós.

**Slides:** [`DSM4-apresentacao.pptx`](DSM4-apresentacao.pptx), gerado de [`slides.md`](slides.md) por
`make apresentacao-dsm4`. A ordem dos slides segue as quatro partes. As falas resumidas também estão nas notas do
apresentador. A versão longa da demonstração, com plano B, está em
[`docs/dsm4/demonstracao.md`](../../../docs/dsm4/demonstracao.md).

| Parte | Quem | Tempo | Slides | Conteúdo |
|---|---|---|---|---|
| 1. Arquitetura e comunicação segura | J | 0:00 a 7:10 | 1 a 6 | problema, arquitetura, mapa do código, protocolos, barramento; demo 5 (ataques recusados) |
| 2. Approval Gate, memória e acesso | D | 7:10 a 15:50 | 7 e 8 | POL-06 e trava, memória, acesso; testes da POL-06; demos 6 e 7 no dashboard |
| 3. Agentes, testes e demonstrações | J | 15:50 a 22:35 | 9 a 12 | BDI e negociação; organização dos testes, testes negativos, suíte do ZIP; demos 1 a 4 |
| 4. Linha de base, experimento e fechamento | D | 22:35 a 27:30 | 13 a 20 | workflow equivalente e seu teste; experimento, bloco E, revisão final, limitações, lições |

## O que o vídeo cobre

| Pedido | Onde |
|---|---|
| Código-fonte em detalhe (aviso do professor) | Partes 1 a 3: protocolos e barramento (J), Approval Gate, POL-06, trava e acesso (D), agentes BDI e negociação (J); Parte 4: workflow equivalente (D) |
| Testes em detalhe (aviso do professor) | Parte 2 (testes da POL-06), Parte 3 (organização, rastreabilidade, testes negativos de protocolo, suíte a partir do ZIP) e Parte 4 (equivalência) |
| Negociação de prazo | Parte 3: código do `_negociar_prazo` e demo 1 |
| Hipótese confirmada ou refutada por outro agente | Parte 3: código do AG-ORC e demos 2 e 3 |
| Fechamento bloqueado por irregularidade | Parte 2, demo 7 (o controller bloqueia setembro, com o waiver negado pela POL-06) e Parte 3, demo 4 (prazo esgotado, POL-08) |
| Aprovação indevida rejeitada | Parte 1, demo 5 (14 ataques recusados) e Parte 2, demo 6 (a gerente envolvida no dashboard) |
| POL-06 com fechamentos simultâneos (feedback da DSM3) | Parte 2: código, testes (TEST-424, 459, 470, 471) e demo 7 ao vivo no dashboard |
| Memória entre execuções, operar × aprovar, suíte do ZIP | Parte 2 (trava, memória e acesso), Parte 3 (suíte sem Git) e slide "Revisão final" |
| Experimento: baseline equivalente, fatores, seeds, variabilidade | Parte 4 |
| Os dois autores explicam arquitetura e segurança | J na Parte 1 (arquitetura, protocolos, barramento, ataques); D na Parte 2 (Approval Gate, memória, controle de acesso) |

## Preparar a gravação (fora do tempo)

- Gravar a tela em 1920×1080, com fonte de 16 pt ou mais no editor e no terminal e tema claro. Fechar
  notificações. Cada parte é gravada de uma vez por quem fala e as quatro são juntadas na ordem J, D, J, D.
  Antes de cada parte, deixar abertas no editor as abas dela, na ordem do roteiro, com as funções já
  localizadas (Ctrl+G para a linha). Na Parte 4, mostrar também as tabelas geradas
  (`docs/dsm4/resultados/resumo.md` e `bloco_e/resumo.md`, com média ± desvio-padrão e IC).
- Jiliard abre o vídeo apresentando os dois; Danrley se apresenta na primeira fala da Parte 2.
- Ensaiar com cronômetro. Se passar de 30 minutos, encurtar a Parte 4, nunca o código e os testes. Cada autor
  explica o mecanismo com as próprias palavras antes de mostrar o código (J: a ordem de validação do `Bus.send`;
  D: trava, selo e por que o waiver é gravado antes de a decisão chegar ao Orquestrador), não lê o slide.
- Exportar em MP4 (H.264) e publicar como link não listado; o link vai no `README.md` da entrega.

Terminal, na raiz do repositório (Linux/macOS):

```bash
source .venv/bin/activate && export PYTHONPATH=src
export FIN_MAS_DIR_CHAVES=/tmp/sma-chaves
python -m fin_mas cenarios --verificar            # aquecimento, todos "ok" e "sim"
```

No Windows (PowerShell):

```powershell
.\.venv\Scripts\Activate.ps1
$env:PYTHONPATH = "src"; $env:PYTHONIOENCODING = "utf-8"
$env:FIN_MAS_DIR_CHAVES = "$env:TEMP\sma-chaves"
python -m fin_mas cenarios --verificar
```

Para a Parte 2 (dashboard), segundo terminal, com pastas novas de dados e de acesso. A primeira começa com a
memória vazia e a segunda recebe os papéis atuais da demonstração. Cadastros existentes preservam os papéis
gravados: `python -m fin_mas serve --demo --pasta-dados saidas/video/dados
--acesso saidas/video/acesso`, e o navegador em `http://127.0.0.1:8765`. Todas as contas usam a senha
`Demonstracao-SMA-2026`. Deixar abertas janelas anônimas para `operador`, `controller`, `carla` e
`diego`. Para regravar a demo 7, suba o servidor de novo com outra pasta de dados.

Nas demonstrações de terminal, no PowerShell, troque `| grep -E "..."` por `| Select-String -Pattern "..."`.

## Parte 1 — Jiliard: arquitetura e comunicação segura (0:00 a 7:10, slides 1 a 6)

| Bloco | Tempo | Onde | O que mostrar e dizer |
|---|---|---|---|
| 1. Capa | 0:30 | slide | Apresenta os dois autores. O vídeo tem quatro partes: arquitetura e barramento (J), Approval Gate, memória e acesso (D), agentes e testes (J), experimento (D). |
| 2. O problema | 0:30 | slide | Fechar o mês com fontes que divergem, regras por porte e decisão humana. A pergunta da DSM4: com as mesmas funções, agentes valem a pena? |
| 3. Arquitetura final | 1:00 | slide | Camadas de cima até o barramento. Quem calcula não aprova, o AG-CIN veta sozinho e a decisão humana tem dono. BDI onde há escolha sob incerteza (ADR-010). |
| 4. Mapa do código | 1:00 | slide e editor | Onde está cada coisa em `src/fin_mas/`: `core/` (barramento, FSM, BDI), `agents/`, `services/` (política, memória, acesso, trace), `baseline_eq.py`, `estudo*.py`; `models/` como fonte da verdade (protocolos, papéis, permissões, testes); `tests/` em quatro pastas e `web/e2e/`. |
| Protocolos como dados | 1:30 | `models/protocols.yaml` (PROT-APR, PROT-DEL) e `src/fin_mas/core/fsm.py` | Estados, transições e quem emite cada performativo estão no YAML. O código não tem `if` por protocolo; a FSM é carregada e conferida. |
| Barramento: a cadeia de validação | 2:00 | `src/fin_mas/core/bus.py`, `Bus.send` (l. 171) | Percorrer a ordem das recusas: envelope, autenticação do remetente (credencial), esquema, destinatário, papel no protocolo, conversa, FSM e, por último, a política (l. 266). Cada recusa vira registro `rejected` com a etapa. É aqui que os ataques da DSM2 morrem. |
| Demo 5: aprovação indevida recusada no barramento | 0:40 | terminal | Ver abaixo. |

**Demo 5 — aprovação indevida recusada no barramento** (0:40).
`python -m fin_mas run --scenario ataque_decisao_forjada | grep -E "REJEITADA|MCP INDISPONIVEL|ATAQUES|resposta final"`.
Ler três recusas (remetente desconhecido, papel errado, hash do veto que não confere) e
"ATAQUES 14 de 14 rejeitados". A conta: 11 recusas do barramento na tela (`REJEITADA`), 2 do gateway
MCP (`MCP INDISPONIVEL`: corrigir o ERP sem aprovação e ler o ERP sem credencial) e 1 pedido
malformado, recusado pelo esquema numa conversa à parte (`SOL-900`, fora da trilha deste pedido; está no
trace, e por isso o `verificar` conta 12 rejeições do barramento). Passar a palavra: a decisão legítima, essa
que o barramento deixa passar, é o assunto da Parte 2.

## Parte 2 — Danrley: Approval Gate, memória e acesso (7:10 a 15:50, slides 7 e 8)

| Bloco | Tempo | Onde | O que mostrar e dizer |
|---|---|---|---|
| Abertura | 0:10 | slide 7 | Danrley se apresenta: esta parte é a decisão humana e quem pode tomá-la. |
| Approval Gate e POL-06 | 2:30 | `src/fin_mas/services/politica.py`, `emitir` (l. 143) e `_validar_apr` (l. 234); `src/fin_mas/services/memoria.py`, `_reincide` (l. 142) e `_decidir_waiver` (l. 260) | O ticket guarda o hash do veto, o prazo e as opções. Na decisão, `_validar_apr` confere a pessoa (`_validar_pessoa`: atestado, cargo, envolvido, solicitante) e, no waiver, chama `_decidir_waiver`: relê o histórico **sob a trava**, aplica a mesma regra da oferta (`_reincide`: waiver do padrão em outro mês, antes ou depois) e grava na mesma transação. Recusado, o ticket perde a opção de waiver (`politica.py`, l. 281). É a correção do caso dos dois fechamentos simultâneos. |
| Trava e memória entre execuções | 1:30 | `src/fin_mas/services/selado.py`, `trava` (l. 107); `src/fin_mas/live.py`, comando `limpar_memoria` | A trava do sistema operacional fica ao lado do arquivo (`memoria.json.lock`), então dois processos disputam a mesma trava mesmo com pastas de chaves diferentes. A memória do dashboard fica em arquivo e o reinício não a apaga; só o administrador limpa (`PERM-MEM-LIMPAR`), com registro no trace. |
| Acesso: a decisão é da pessoa | 1:00 | `src/fin_mas/services/iam.py`, `atestar` (l. 606) e `exigir`; `models/permissions.yaml` e `roles.yaml` | Negado por padrão (IAM-05). A decisão sai com um atestado da sessão, ligado ao ticket e ao hash do veto; a caixa do aprovador não decide sozinha. Operar e aprovar são papéis diferentes: nenhuma conta de demonstração faz os dois, e quem aprova não liga o LLM. Quem reinicia o cenário é o solicitante e a POL-13 o impede de aprovar, também por outra conta da mesma pessoa do ERP (TEST-473). |
| Os testes da POL-06 | 1:30 | terminal e editor | `tests/e2e/test_approval_gate.py`: `test_recurrence_is_checked_again_when_the_waiver_is_decided` (TEST-424, as duas ordens de decisão), `test_uma_liberacao_entre_processos` (TEST-459, dois processos com barreira) e `..._com_pastas_de_chaves_diferentes` (TEST-470). `tests/integration/test_revisao_dsm4_memoria.py` (TEST-471: reiniciar não apaga a memória; só o admin limpa). Rodar: `python -m pytest tests/e2e/test_approval_gate.py tests/integration/test_revisao_dsm4_memoria.py -q -k "recurrence or processos or memory"`. |
| Demo 6: a gerente envolvida não decide | 0:40 | dashboard | Ver abaixo. |
| Demo 7: POL-06 com dois fechamentos, ao vivo | 1:20 | dashboard | Ver abaixo. |

**Demo 6 — a gerente envolvida não decide** (0:40). No dashboard, o `operador` reinicia
`decisao_por_pessoa`. Na janela da `carla`, aba **Aprovações**: "POL-03: você participou de um
lançamento vetado" e **Decidir** desabilitado. Na janela do `diego`: **Decidir** e **Corrigir no ERP**;
o histórico registra "diego (gerente)".

**Demo 7 — POL-06 com dois fechamentos, ao vivo** (1:20). O `operador` reinicia `reincidencia_waiver`.
Para mostrar o caso do professor na DSM3, os dois tickets abertos ao mesmo tempo, o `controller`
**espera o ticket de setembro aparecer na aba Aprovações antes de decidir agosto** (o prazo do ticket
no dashboard é de cerca de 10 minutos; o `operador` pode pausar a simulação enquanto isso). Com os dois
pendentes, o controller dá waiver em agosto, com justificativa. Em setembro, o waiver ainda aparece;
ao clicar, a política recusa com "POL-06: reincidência" e a opção some do ticket. Nos dois casos o controller clica em **Bloquear**:
setembro fica bloqueado por decisão humana, com o waiver negado pela política. Depois, o
`operador` reinicia o cenário de novo: setembro continua sem waiver, porque a memória sobreviveu ao
reinício. Fechar lembrando o teste dos dois processos, mostrado nesta mesma parte.

**Plano B:** sem dashboard, `./iniciar.sh replay` e os cenários `decisao_por_pessoa` e
`reincidencia_waiver` no terminal; sem ambiente, `python3 tools/iniciar.py cli --cenario veto_correcao`.

## Parte 3 — Jiliard: agentes, testes e demonstrações (15:50 a 22:35, slides 9 a 12)

| Bloco | Tempo | Onde | O que mostrar e dizer |
|---|---|---|---|
| Agentes BDI: hipótese não é crença | 1:30 | `src/fin_mas/agents/orc.py`, `concluir_hipotese` (l. 545); `src/fin_mas/core/inferencia.py`, `validar_proposta` (l. 165) | A hipótese nasce de uma regra local (ou do LLM, opcional), passa por regras determinísticas e vira **ação epistêmica**: consultar o AG-CIN. Só a resposta dele confirma ou refuta, e a decisão cita a NORM-11. |
| Negociação de prazo | 0:30 | `src/fin_mas/agents/orq.py`, `_negociar_prazo` (l. 241) | O especialista propõe (`propose`); o Orquestrador aceita ou recusa por regra (`accept-proposal`, l. 267), com limite de extensões. |
| Organização e rastreabilidade | 1:00 | slide 10, editor e terminal | `tests/unit`, `e2e`, `integration`, `tui` e `web/e2e` (Playwright). Em `models/tests.yaml`, cada teste tem id, o requisito que verifica e o elemento do modelo de onde vem; `python tools/trace.py --check` fecha a cadeia (0 erros). |
| Testes negativos de protocolo e ataques | 1:00 | slide 11 e editor | `tests/e2e/test_protocolos_invalidos.py` (transições fora da FSM recusadas) e os cenários `ataque_decisao_forjada` e `ataque_acesso`; `python -m fin_mas invariantes` confere 10 propriedades só pelo trace. |
| A suíte inteira e a partir do ZIP | 0:45 | terminal | Mostrar o fim de uma execução gravada da suíte inteira: no repositório em Linux, 732 passaram e 3 pulados (dois de Windows e um do ZIP); na verificação anterior do ZIP, num ambiente só com o projeto e o pytest, 708 passaram, 0 falharam e 5 pulados com motivo (TUI sem `textual`, LLM sem `anthropic`, o empacotamento que precisa do Git, o wheel sem o pacote `wheel`), igual em três execuções. `python -m fin_mas cenarios --verificar`: 64 de 64. |
| Demos 1 a 4 | 2:00 | slide 12 e terminal | Ver abaixo. |

1. **Negociação de prazo** (0:40).
   `python -m fin_mas run --scenario negociacao_prazo | grep -E "P-NEGOCIAR-PRAZO adotada|propose|accept-proposal|confirmada \(|resposta final"`.
   Mostrar `propose [EM_EXECUCAO -> NEGOCIANDO]`, o `accept-proposal` do Orquestrador e a hipótese confirmada
   com o prazo novo.
2. **Hipótese confirmada por outro agente** (0:30).
   `python -m fin_mas run --scenario orc_hipotese_local | grep -E "HIPOTESE|QRY-002  AG-ORC|NORM-11|resposta final"`.
   Mostrar "aceita", a consulta QRY-002 e "confirmada (AG-CIN contesta R$ 21.005,86)".
3. **Hipótese refutada** (0:20).
   `python -m fin_mas run --scenario hipotese_refutada | grep -E "HIPOTESE|resposta final"`.
   Mostrar "refutada (AG-CIN não contesta…)".
4. **Fechamento bloqueado** (0:30).
   `python -m fin_mas run --scenario veto_bloqueio | grep -E "parecer veto|POLITICA|BLOQUEADO|resposta final"`.
   Mostrar o veto pela NORM-04, o ticket, o prazo esgotado (POL-08) e `[VETADO -> BLOQUEADO]`. Aqui ninguém
   decide e o fechamento não sai por omissão; na demo 7, na Parte 2, o bloqueio foi uma decisão humana.

## Parte 4 — Danrley: linha de base, experimento e fechamento (22:35 a 27:30, slides 13 a 20)

| Bloco | Tempo | Onde | O que mostrar e dizer |
|---|---|---|---|
| Workflow equivalente | 0:30 | `src/fin_mas/baseline_eq.py`, `executar` (l. 405) e `decidir_waiver` (l. 331) | Um controlador com as mesmas regras, veto, correção e aprovação, sem agentes nem mensagens entre componentes. Usa a mesma memória da POL-06 e recusa mês já atendido na fila: a linha de base justa pedida no feedback. |
| Equivalência do workflow | 0:45 | `tests/e2e/test_equivalencia_workflow.py` | Sem falhas, o workflow e o SMA dão o mesmo resultado nos cenários comparáveis e em cargas sorteadas. É o teste que sustenta a palavra "equivalente". |
| 13. Experimento: desenho | 0:30 | slide | Pré-registro antes do código; quatro braços; 30 seeds; falhas, plantios, aprovador e ataques sorteados por seed. |
| 14. Qualidade e robustez | 0:35 | slide | Empate sem falhas (em boa parte por construção); o SMA perde a partir de 15% de perda; nenhuma crítica publicada. Desvio-padrão nas tabelas. |
| 15. Custo, cognição, ablação, ataques | 0:30 | slide | Mais mensagens; cognição sem ganho significativo; reenvio, reserva e correção valem; 0 ataques aceitos indevidamente. |
| 16. Bloco E | 0:40 | slide e `bloco_e_confirmatorio/confirmacao.md` | Com a mesma memória e a recusa de mês já atendido no workflow, os resultados são iguais seed a seed, nos quatro portes; sobra o paralelismo (que um controlador com vários atendentes também teria) e o custo em mensagens. Sob 15% de perda e concorrência, o SMA publica menos, sempre com falha explícita e sem crítica sem tratamento. Com um especialista fora do ar, o reenvio recupera e o SMA publica o mesmo que o workflow. Volume mede só o tempo de parede. As oito conclusões foram pré-registradas e confirmadas com as seeds 31 a 60 (8 de 8). |
| 17. Três rodadas | 0:15 | slide | Nenhuma rodada posterior à primeira é confirmatória. A 1.1.0 repetiu o experimento inteiro: as mesmas métricas. |
| 18. Revisão final | 0:30 | slide | Um item por pedido do feedback, cada um com o seu teste. |
| 19. Limitações | 0:20 | slide | As que mais pesam; a lista completa está na documentação. |
| 20. Lições | 0:20 | slide | Com funções iguais, o SMA empata em qualidade e perde em custo e robustez; o que ele entrega é estrutural. Fecha em nome dos dois. |

## Critérios do enunciado → vídeo

| Critério | Partes |
|---|---|
| Sistema final e corretude | 1, 2 e 3 (código e demonstrações) |
| Arquitetura e SMA | 1 (J) e 2 (D) |
| Experimentação e análise | 4 |
| Testes e reprodutibilidade | 2 (POL-06), 3 (organização, negativos, ZIP) e 4 (equivalência) |
| Documentação | 1 (mapa do código) e 4 (limitações) |
| Demonstração, apresentação e autoria | demos nas Partes 1, 2 e 3; cada autor grava duas partes, cerca de 14 minutos cada |
