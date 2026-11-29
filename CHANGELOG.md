# Changelog

Registro por entrega.

## DSM4 v1.1.0 — integração do PR #10

- O bloco D tem um aprovador próprio no cadastro experimental. A conta da demonstração continua com papéis separados.
- O dashboard exige operação e solicitação para oferecer reinício. A edição de vínculo com o ERP rejeita texto que
  fica vazio após a normalização. O roteiro indica um cadastro de demonstração vazio para carregar os papéis atuais.
- O tempo de parede do bloco E foi medido novamente. Nos dois braços, a janela começa após preparar os dados e
  termina antes de coletar as métricas.

## DSM4 v1.1.0 — revisão final (26/11/2026)

Revisão do commit `1e03ee5` e resposta ao feedback da DSM3 (branch `dsm4-revisao`).

- POL-06: a oferta (na emissão) e a decisão do waiver usam a mesma regra (waiver do mesmo padrão em outra
  competência, antes ou depois, dentro da retenção). Antes, a oferta olhava só meses anteriores e a decisão
  recusava o que tinha sido oferecido. O ticket recusado perde a opção de waiver, com a negação em `negadas`
  e na trilha de acesso; no lote, a recusa vira bloqueio explícito. Gravação interrompida não deixa entrada
  fantasma na memória; a trava do Windows é liberada explicitamente (TEST-460 a 464).
- Operar × aprovar: quem reinicia um cenário pelo dashboard é o solicitante dos pedidos (POL-13); sem empresa
  cadastrada, o porte micro escolhido no reinício não dispensa a POL-13 (TEST-453, TEST-465).
- Servidor: a dica da conta de demonstração aparece na tela de entrada só com `--demo` (TEST-466); o login com
  corpo grande demais drena o corpo antes do 413 (TEST-118 intermitente).
- Suíte a partir do ZIP: o teste do wheel é pulado sem setuptools, wheel ou ensurepip; um teste confere que todo
  link relativo dos `.md` da entrega abre dentro do ZIP.
- Experimento: bloco E exploratório (`python -m fin_mas.estudo_e`), com pedidos concorrentes, frequência de
  irregularidades por tipo e volume com tempo de parede; 660 execuções, 30 seeds, desvio-padrão e IC por
  bootstrap (TEST-467 a 469).
- Correção simulada da entrega (avaliador independente, só com o ZIP): a trava da memória passou para o lado do
  arquivo de dados (com pastas de chaves diferentes, dois processos liberavam os dois waivers; TEST-470); a memória
  do dashboard de demonstração fica em arquivo e o reinício do cenário não a apaga (TEST-471, TEST-472); limpar é o
  comando `limpar_memoria`, com a permissão nova `PERM-MEM-LIMPAR`, só do administrador. As tabelas do experimento
  principal mostram o desvio-padrão entre seeds, como o pré-registro prometia. Na segunda rodada, a POL-13 passou a
  conferir também a pessoa do ERP: duas contas da mesma pessoa não pedem e aprovam (TEST-473).
- Quinta correção simulada: o vínculo da conta com o ERP é validado (identificador ASCII do ERP; homóglifos como o
  "е" cirílico são recusados, caracteres invisíveis removidos; TEST-483); reiniciar um cenário dispara pedidos e
  passa a exigir PERM-SOL-CRIAR (a conta de demonstração `operador` ganhou ROLE-SOL; TEST-482); um aprovador sem
  cargo no porte vira achado de alçada explícito, no AG-CIN e no workflow (antes, KeyError e timeout; TEST-484); o
  bloco E cruza a concorrência com um especialista fora do ar (1.140 execuções; TEST-485).
- Quarta correção simulada: a pessoa do ERP passa a ser comparada pela forma canônica completa (Unicode NFKC, sem
  acentos, espaços e maiúsculas: "Élisa" e a grafia em largura total não contornam mais a POL-13, nem "Cárla" a
  POL-03; TEST-473, TEST-479); o nome dos arquivos de estado usa o caminho com `normcase`, com migração do nome
  antigo e leitura dos dois no backup (TEST-480, TEST-481); o teste de links ignora `build/` (a suíte do ZIP pode
  rodar duas vezes); um teste confere toda referência de linha do roteiro do vídeo; o diagrama da arquitetura
  mostra a ligação SVC-POL → SVC-MEM.
- Windows: o gerador de números do relatório e o teste do wheel liam a saída dos subprocessos na página de código
  local; agora leem em UTF-8.
- Experimento (terceira correção simulada): o workflow equivalente passou a usar a mesma memória da POL-06 (SVC-MEM,
  com a chave de reincidência do AG-CIN) e a recusar mês já atendido na fila, o equivalente à reserva de período
  (TEST-474 a 476). O bloco E ganhou o fator porte, o aprovador sorteado e a concorrência sob perda de mensagens
  (1.020 execuções; TEST-478) e com um especialista fora do ar (1.140 execuções): publicações, recusas,
  waivers e críticas sem tratamento são iguais nos dois braços; sobram o paralelismo e o custo em mensagens. O
  experimento principal não muda (mesmo CSV, `b324fc61…`).
- Operar × aprovar: a conta de demonstração `avaliador` deixou de aprovar (opera, pede e audita; quem decide é o
  `controller`, a `elisa`, o `diego`...), e o ajuste de modelos e cotas (`PERM-MOD-CONFIG`) passou do ROLE-APR para o
  ROLE-OPE: quem decide vetos não liga o LLM. Testes de navegador decidem como `controller` (TEST-115, 153, 453).
- Dashboard: com dois tickets abertos ao mesmo tempo, depois que a POL-06 recusa o segundo waiver, o painel deixa de
  oferecê-lo (o reducer aplica o evento `reavaliado` da política às opções do ticket; antes a janela de decisão seguia
  oferecendo o waiver negado até o fim). Teste de unidade no reducer e roteiro Playwright novo do caso da DSM3 (42).
- Apresentação: 40 slides em cinco partes, com o código real em painéis, a saída real das demos de terminal
  (`deck/capturar_terminal.py`) e as demos 6 e 7 do dashboard em vídeo, gravadas pelo Playwright (`web/demos/`);
  cópia em PDF. Roteiro slide a slide para as partes do Jiliard (1, 3 e 5).
- Experimento: replicação confirmatória do bloco E. As oito conclusões do exploratório viraram hipóteses com
  critério de decisão, pré-registradas em `docs/dsm4/experimento-bloco-e.md` (commit `95e7923`, antes de rodar),
  e foram testadas com as seeds 31 a 60 (`--primeira-seed 31`; 1.140 execuções, CSV `052615d2…`, idêntico em
  duas execuções). `tools/confirmar_bloco_e.py` aplica os critérios: 8 de 8 confirmadas (TEST-486, TEST-487).
- Pacote: o ZIP leva o dashboard já construído (`codigo/web/dist/`), então `serve --demo` abre no navegador sem bun
  nem Node; o empacotador recusa build ausente ou mais velha que as fontes da interface. Antes, quem seguia o README
  a partir do ZIP recebia um 404 pedindo `npm run build`.
- Apresentação em vídeo de 15 a 30 minutos, com foco no código-fonte e nos testes (aviso do professor): roteiro em
  cinco partes, com arquivo e função de cada trecho, as evidências pedidas (negociação, hipótese confirmada e
  refutada, fechamento bloqueado, aprovação indevida recusada, POL-06 ao vivo) e os dois autores em arquitetura e
  segurança; 20 slides.

## DSM4 — revisão de entrega (25/11/2026)

- A POL-06 relê e registra todos os padrões na mesma transação. O ticket perdedor permanece pendente, inclusive entre processos; a restauração de backup preserva o contador monotônico.
- O teste do wheel instala e exercita o pacote sem Git ou rede após instalar as dependências de desenvolvimento. A política de destino do Anthropic é verificada antes de carregar o SDK opcional.
- Duas rodadas de 9.360 execuções reproduziram as métricas históricas; o ensaio adicional contém 480 execuções pareadas por semente, porte, volume e probabilidade de irregularidade. O slide 13 apresenta os quatro casos do feedback.

## DSM4 v1.0.1 (16/11/2026)

Leva para a versão final as correções da DSM3 v0.5.1 (rodadas 5 e 6 da correção simulada, PR #5), que a v1.0.0
não tinha. Nenhum resultado do experimento muda: o experimento inteiro, rodado com as correções, deu o mesmo
`execucoes.csv` (`9d5126a6…`).

- Acesso: promover o cargo não apaga mais o vínculo com a pessoa do ERP (a POL-03 deixava de valer); campo
  omitido fica como está, remover exige `--sem-pessoa`/`--sem-cargo`, pessoa vazia é recusada (IAM-05).
- Barramento: ids de conversa já abertos são pulados; atraso de entrega validado antes do jitter do caos.
- Orquestrador: erro ao tratar uma mensagem vira `failure` para quem pediu e libera o período.
- Dashboard: reinício sem pedidos em nome de outra pessoa; decisão vencida avisada e gravada como
  `decisao_nao_enviada`; pendência vencida sai da lista.
- Memória: a retenção é filtro da consulta e não apaga (um pedido de `2099-12` apagava o waiver e desligava a
  POL-06); a consulta relê o arquivo dentro da trava, sem gravar, para ver o que outro processo gravou (antes
  isso vinha do `expirar` chamado na consulta); ids nunca reaproveitados, com o contador relido dentro da trava.
- TUI com o foco inicial na tabela da aba ativa (`AUTO_FOCUS`), como na v0.5.1.
- Arquivos selados no Windows, com processos simultâneos (`test_concurrent_writers_do_not_lose_updates` falhava
  em cerca de 1 de 20 execuções): além da espera de até 2 s na troca atômica (v0.5.1), ler ou consultar o
  arquivo no instante da troca não o marca mais como ilegível (o cadastro ficava "comprometido"), e a trava de
  outro processo sendo apagada conta como ocupada, em vez de derrubar o comando. Achado depois da entrega da
  v0.5.1; vale a partir desta versão.
- Windows: `tem_terminal()` também na senha do `cli_avancado` e na pergunta do segmento do `instalar`;
  stderr da CLI e `trace.py` em UTF-8. Quatro testes que só passavam em POSIX passam no Windows: modo 0600
  conferido só fora do Windows (lá protege a ACL da pasta), link simbólico opcional sem o privilégio, e o
  cenário `conector_fora_do_ar` com `tempo_limite` de 5 s (no Windows a recusa leva cerca de 2 s e virava
  "tempo esgotado").
- CI em Linux, macOS e Windows com Python 3.11 e 3.13, e gatilho manual. Para isso: os testes da DSM4 que leem
  a saída da CLI passam a decodificá-la em UTF-8 (22 chamadas; no Windows sem `PYTHONUTF8` os acentos chegavam
  trocados) e o roteiro Playwright das fontes sobe o ERP de demonstração numa porta livre, com a saída do processo
  no erro se ele não responder. No macOS da CI o ERP ficava calado por mais de 20 s antes de escutar: o
  `http.server` faz uma consulta DNS reversa (`socket.getfqdn`) só para preencher `server_name`, que o projeto
  não usa; o ERP de demonstração e o servidor do dashboard passam a usar `fin_mas.http_local.ServidorLocal`, sem ela.
- Testes TEST-450 a TEST-458 (os TEST-157 a TEST-165 da DSM3); limitações que continuam em
  `docs/dsm4/limitacoes.md`. `build/` saiu do controle de versão (tinha entrado por engano no merge da v0.5.0).

## DSM4 v1.0.0 (14/11/2026)

- Especialistas BDI (ADR-010, REQ-F20): variantes BDI de AG-RES, AG-CUS e AG-REL nos níveis `local` e `llm`; as classes
  reativas seguem como nível `basico` e braço de comparação. Aprendizado local auditável das regras de hipótese
  (registro selado, só evidência de fonte determinística), estratégias de compromisso (cego, obstinado, aberto) e
  leitura da memória aprovada por tipo. Base normativa com proveniência (REQ-F21, CP8): `normas.buscar` devolve
  documento, trecho e versão, ou "sem evidência".
- Experimento redesenhado (CP12): pré-registro versionado antes do código, modelo de falhas por seed (`caos.py`),
  parâmetros injetáveis, workflow centralizado funcionalmente equivalente com teste de equivalência, estatística só com
  a biblioteca padrão (bootstrap, Wilcoxon exato, Mann-Whitney por seed, Holm, delta de Cliff), ablação; 9.360 execuções
  em 30 seeds, reproduzíveis byte a byte. Resultado: com funções iguais o SMA empata em qualidade e perde em custo e em
  robustez sob perda de mensagens; a cognição local não mostrou ganho significativo (`docs/dsm4/resultados.md`).
- Defeito achado pelo próprio experimento e corrigido: mensagem perdida depois da abertura da conversa deixava o
  solicitante sem resposta; o barramento avisa o iniciador (posição da mensagem na conversa) e reentrega os avisos de
  decisão humana ao AG-CIN.
- Acesso avançado (ADR-012, REQ-S06): segundo fator TOTP com códigos de recuperação e contador por conta; alçada por
  pessoa (POL-10), delegação (POL-11), dupla aprovação por pessoas distintas (POL-12), escalonamento (POL-14); cofre
  selado sem cifra própria; várias empresas com dados, fontes, memória e simulação isolados; SVC-MEM sobre o arquivo
  selado com `memoria adotar`.
- Conectores e entendimento automático de fontes (ADR-011, REQ-F30, REQ-S20): interface `Conector` (ERP simulado,
  planilhas, REST JSON genérico, cliente MCP), ERP de demonstração em loopback, entendimento determinístico (tipos,
  sinônimos, qualidade) com confirmação humana e impressão digital da fonte; aba Fontes de dados no dashboard.
- Portes e segmentos: MEI e Média empresa II (BNDES), segmentos comércio, serviços e indústria com rateio próprio.
- Implantação: wheel com modelos e dashboard embutidos, Dockerfile e compose, `backup`, `restaurar` (validado antes de
  gravar; o cofre viaja no pacote de chaves) e `migrar`.
- Dashboard: entrada em dois passos, meu segundo fator, empresa ativa, chave de LLM no cofre e demonstração guiada
  opcional.
- Correção simulada independente da DSM4 (nota 7,2 antes das correções, sem reavaliação): cinco achados críticos e os
  moderados de acesso, fontes e backup corrigidos, cada um com teste (TEST-420 a 449).
- Relatório técnico (`entregas/dsm4/documentacao/relatorio.pdf`), apresentação, roteiro de demonstração, páginas de
  arquitetura final, limitações e reprodução; `make pdf-dsm4`, `make entrega-dsm4`.
- Ajustes finais do coautor (PR #4, teste exploratório no Windows e no dashboard): `iniciar.ps1` no PowerShell 5.1,
  dependências da documentação só no modo `docs`, waiver negado pela política que não vira bloqueio no dashboard, aviso
  de erro correto. A limitação anotada naquele PR foi fechada: a POL-06 é conferida também na decisão do waiver, para
  dois vetos do mesmo padrão pendentes ao mesmo tempo (TEST-424).
- Testes: 669 no pytest (unit 95, e2e 428, integração 123, TUI 23), 41 roteiros Playwright, 12 vitest; 64 cenários com
  10 invariantes; rastreabilidade com 513 objetos, 26 requisitos, 292 testes modelados e 29 métricas, 0 erros. As 280
  linhas da comparação da DSM3 seguem idênticas fora do hash do trace (que leva a versão do pacote).

## DSM3 v0.5.1 (16/11/2026)

Correções da 5ª e da 6ª rodadas da correção simulada, rodando a v0.5.0 no Windows (PR #5). Nenhuma regra de
negócio nova; cada achado tem teste (TEST-157 a TEST-165).

- Acesso: `usuario vinculo --cargo` não apaga mais o vínculo com a pessoa do ERP (a POL-03 deixava de valer);
  campo omitido fica como está, remover exige `--sem-pessoa`/`--sem-cargo`, e pessoa vazia é recusada (IAM-05).
- Barramento: o gerador de ids pula ids já abertos (um participante que ocupasse `APR-001` deixava o pedido sem
  resposta); o atraso de entrega é validado (inteiro de 1 tick ou mais) e a recusa é auditada.
- Orquestrador: qualquer erro ao tratar uma mensagem vira `failure` para quem pediu e libera o período.
- Dashboard: o reinício não cria pedidos em nome de outra pessoa e o trace registra quem reiniciou; decisão
  depois do prazo é avisada e gravada como `decisao_nao_enviada`; pendência vencida sai da lista.
- Memória: a retenção é filtro da consulta e não apaga mais (um pedido de `2099-12` apagava o waiver e
  desligava a POL-06); a remoção física é `Memoria.expirar`; ids de memória nunca se repetem.
- Windows: `fin-mas instalar` sem terminal pede `FIN_MAS_SENHA_NOVA` em vez de quebrar com `EOFError` (o `NUL`
  respondia `isatty()`); `trace.py` e o stderr da CLI em UTF-8; testes da CLI leem a saída em UTF-8.
- TUI: ao abrir o console, o foco vai para a tabela da aba ativa (`AUTO_FOCUS`), não para a barra de abas;
  no Windows isso falhava em parte das execuções. Arquivos selados: no Windows, a troca atômica espera até
  cerca de 2 s por um leitor que segure o arquivo (antes 0,25 s).
- CI em Linux, macOS e Windows com Python 3.11 e 3.13, e gatilho manual.
- `build/` (diretório do `make wheel`) saiu do controle de versão: tinha entrado por engano no merge da v0.5.0.
- Limitações novas declaradas em `docs/dsm3/limitacoes.md`. Fora a versão no registro `meta` e os hashes que
  dependem dela (a âncora do `ataque_decisao_forjada` passa a `0708373769e1…`), traces e comparação em 10 seeds
  iguais aos da v0.5.0.

## DSM3 v0.5.0 (12/11/2026)

- Cognição assistida (ADR-008, NORM-11, REQ-F08): proposta → validação (cinco regras) → hipótese → ação
  epistêmica → evidência → crença no AG-ORC; motor local offline (`cognicao/regras.py`) e LLM opcional como
  proponente; desejo `verificar_hipotese` com os planos P-CONFERIR-EVIDENCIA, P-VERIFICAR-COM-CIN,
  P-NEGOCIAR-PRAZO, P-VERIFICAR-NO-HISTORICO e P-ARQUIVAR-HIPOTESE; tools `planilhas.observacoes` e
  `erp.historico`; níveis `basico | local | llm` (`--cognicao`). Os 17 cenários revisados ficam em `basico`, com as
  mesmas métricas (o hash dos traces muda só pela versão do pacote no registro `meta`).
- Negociação de prazo no PROT-DEL: `propose`, `accept-proposal`, `reject-proposal`, estado `NEGOCIANDO`; regras do
  Orquestrador (só prazo, sem extensão com período reservado, uma por subtarefa, até 20 ticks); prazo vigente por
  conversa no barramento.
- Identidade e acesso por pessoa (ADR-009, SVC-IAM, REQ-S05, NORM-12, NORM-13): contas com scrypt, sessões com
  prazo e revogação, papéis ROLE-OPE, ROLE-AUD e ROLE-ADM, permissões em `models/permissions.yaml`, regras IAM-01 a
  IAM-07; cadastro em arquivo selado com contador e trava entre processos; trilha de acesso encadeada.
- Approval Gate pela pessoa: atestado de sessão (POL-09) no `approve`/`reject` (campo `atestado` no esquema), POL-02
  e POL-03 contra a pessoa real, POL-13 (quem solicita não aprova; controle compensatório na micro); prazo do ticket
  pelo instante previsto de entrega da decisão (TEST-134). Cenários `decisao_por_pessoa`, `solicitante_nao_aprova`,
  `waiver_exige_cargo`, `micro_controle_compensatorio` e `ataque_acesso` (15 ataques, 0 aceitos).
- Servidor e dashboard: login com cookie `HttpOnly; SameSite=Strict`, CSRF por sessão, permissão por rota e por
  comando, cabeçalhos de segurança; áreas Solicitações, Aprovações, Logs, Agentes e LLM e Porte; aba Hipóteses e
  origem das crenças na mente do agente. TEST-19 executado.
- LLM multiprovedor (SVC-MOD): mock, Claude (SDK opcional), GPT, Gemini e servidores compatíveis com a API da OpenAI;
  usos por agente (síntese, hipóteses, narrativa, comentário); consentimento para envio externo, pseudônimos,
  disjuntor, preço por modelo, conferência de números por rótulo; bancada `fin-mas llm avaliar`; `.env.example`.
  AG-ORQ, AG-CUS e AG-CIN seguem sem LLM (NORM-07).
- CLI: `acesso`, `auditoria`, `explicar`, `sequencia`, `invariantes` (INV-01 a INV-08), `cenarios [--verificar]`,
  `llm provedores | avaliar`, `instalar`, `doctor`, `serve --demo | --acesso | --instalacao | --cognicao`; comando
  `fin-mas`. Console de administração e auditoria no terminal (Textual, extra `tui`).
- Ficha do porte em `models/portes.yaml` (regime, obrigações, estrutura, calendário, papéis de acesso); as regras lidas
  pelos agentes não mudaram (normas-v2).
- Rastreabilidade: REQ-S05, REQ-F08, NORM-11 a NORM-13, SVC-IAM, componentes novos, MET-17 e MET-18, TEST-19 e
  TEST-91 a TEST-156 executados (315 objetos, 21 requisitos, 156 testes modelados, 0 erros).
- Correção simulada da v0.5.0 (4ª rodada): registro do barramento fechado depois da montagem; validação do texto
  de LLM endurecida e texto de modelo rotulado como não verificado; chave de API só para destinos confiáveis
  (`FIN_MAS_LLM_URLS_CONFIAVEIS`); prazo só pelo iniciador da conversa; falha explícita para resposta malformada de
  especialista; 400 para corpo HTTP inválido; bloqueio por tentativas sem derrubar sessões; SVC-LCK com credencial;
  invariantes INV-01, 02 e 03 corrigidos (TEST-141 a 153).
- Mensagem perdida depois da abertura da conversa (resposta final de especialista, parecer, correção): o barramento
  avisa o iniciador, que reenvia uma vez ou falha de forma explícita (achado do experimento da DSM4; TEST-154).
- Testes: 437 no pytest (eram 249 na tag `dsm3-base`), todos e2e, de integração ou de interface (TUI pelo Pilot do
  Textual); nenhum unitário novo. Playwright: 30 roteiros (9 de acesso e 6 das áreas de trabalho, novos). `make
  cenarios`, `make diagramas`, `make cobertura`, `make verificar-tudo`; `requirements-lock.txt`.
- Diagramas novos em `entregas/dsm3/`: login e sessão, decisão atestada, ciclo de hipóteses, PROT-DEL com
  negociação. Âncora nova do cenário `ataque_decisao_forjada`.
- Documentação: `docs/dsm3/` ganhou cognição, acesso, dashboard, implantação, catálogo de cenários de teste, ADR-008 e
  ADR-009; protocolos, coordenação, segurança (modelo de ameaças e invariantes), LLM, testes, revisão e limitações
  atualizados.

## DSM3 — Comunicação, coordenação e protótipo funcional (10/11/2026)

- Feedback da DSM2 (segurança das interações): o barramento autentica o remetente (credencial por
  identidade), confere papel por performativo, destinatário como contraparte, esquema do conteúdo e
  transição da FSM antes de mudar estado; `advance` só por participante autenticado com papel autorizado;
  conteúdo copiado e conferido por hash; erro de agente isolado (`erro_agente` + resposta explícita).
  Fim do canal livre `protocol=None`. Campos `emissores`, `eventos_locais` e `esquemas` em `models/protocols.yaml`.
- Approval Gate (PROT-APR) e SVC-POL: ticket vinculado a solicitação, veto (hash), aprovador e prazo;
  política POL-01 a POL-08; `erp.corrigir` como único efeito externo, só com aprovação.
- SVC-MEM: memória persistente só de decisões humanas, com proveniência, retenção e pseudônimos; reincidência
  após waiver nega novo waiver (POL-06).
- Proteção de informações: redaction fail-closed em todo registro; JSONL com hash encadeado e `fin_mas verificar`.
- LLM opcional do AG-REL (SVC-MOD) com mocks offline, validação numérica, logs de prompt e custo, cota.
- Cenários `ataque_decisao_forjada` (14 ataques, 0 aceitos) e `reincidencia_waiver`; 75 testes novos (232 no total).
- Revisão do PR pelo coautor (12/11/2026): decisão humana recusada não consome mais a pendência; waiver sem
  justificativa humana é recusado (sem texto padrão); `replay --ancora`; redação de CPF/CNPJ não altera hashes
  hexadecimais; NORM-05 compara números pelo valor; pseudônimo da memória com HMAC; regra de competência única.
  15 testes de regressão (247 no total). Botão de waiver do dashboard
  com a regra da POL-04 (12 testes vitest e 14 Playwright passando).
- Issue #2: arquivo do SVC-MEM em outra versão do formato (ex.: v3, pseudônimo sem chave) deixa a memória
  comprometida ao carregar (falha fechada), em vez de carregar chaves de reincidência que não casam e
  desativar a POL-06. 2 casos novos no teste de falha fechada (249 no total).
- Teste exploratório: `iniciar.ps1` funciona sem Python 3.13 no PowerShell 5.1; dependências da documentação
  (Python 3.12+) só no modo `docs`; waiver negado pela política não aparece nem vira bloqueio no dashboard;
  aviso de erro só diz "pausada" quando pausou; MET-01 e `docs/dsm2/revisao.md` atribuídas ao feedback da
  DSM1. 250 testes Python e 15 de uso real. Limitação registrada: POL-06 conferida só na emissão do
  ticket (dois vetos do mesmo padrão pendentes juntos podem receber waiver), correção na DSM4.
- Rastreabilidade: REQ-S04, NORM-09, NORM-10, MET-15, MET-16, TEST-46 a TEST-71; COMP-MEM, COMP-POL, COMP-MOD,
  COMP-RED e COMP-SCH implementados. Resultados da DSM3 em `docs/dsm3/resultados/` (os da DSM2 preservados).
- Dashboard: pendências humanas pelo PROT-APR, rejeições no feed, decisão recusada vira aviso; API só aceita
  `Host`/`Origin` de loopback e exige token de sessão nos POST.
- Revisão interna: competência validada como `AAAA-MM`, entidade desconhecida recusada, scripts aceitam Python 3.11.
- Correção simulada por avaliador independente: gateway MCP e memória autenticados; barramento guarda só hashes de
  credenciais; envio atômico e prazo em `APROVADA`; reserva do período renovada durante a aprovação; memória assinada
  (HMAC) e sem nomes; selo HMAC no fim do trace; comandos do dashboard validados; redaction ampliada; POL-04 mais forte.
- Recorreção (nota simulada 7,3 → 8,1): memória com selo do arquivo inteiro, contador e chave fora da pasta de dados e
  falha fechada; ids únicos; decisão no último tick recusada; servidor autentica antes de ler o corpo; CPF/CNPJ sem
  máscara; âncora pública para verificar o trace sem a chave (`verificar --ancora`).
- Documentação `docs/dsm3/` (revisão pós-feedback, protocolos, coordenação, segurança, memória, LLM, testes,
  limitações, ADR-007) e pacote `entregas/dsm3/` (`make entrega-dsm3`).

## DSM2 revisada e início da DSM3 (29/10/2026)

- Feedback da DSM2: núcleo BDI (`core/bdi.py`); AG-ORC reescrito como BDI (fonte confiável, explicação de
  desvio por consulta direta ao AG-CIN, reconsideração e replanejamento); AG-CIN com seleção explícita entre
  aprovar, apontar, vetar com correção e vetar, e reconsideração após correção, waiver ou prazo.
- Decisões distribuídas: PROT-QRY ampliado (ORC↔CIN), ciclo `correcao` do PROT-CMP, Orquestrador só roteia.
- Baseline centralizado, MET-01 corrigida, MET-13 e MET-14, `python -m fin_mas comparar` (10 seeds).
- Empresa fictícia SMA com logo; dados mock de três competências (`expediente_sma`).
- Regras base e pesos BDI por porte (`models/portes.yaml`, normas-v2): micro, pequena, média e grande.
- Empresas sem ERP: modelos Excel, leitura validada, correções gravadas na planilha, servidor MCP de Excel.
- Execução ao vivo + servidor SSE + dashboard Vite/React/MUI (escritório, mente BDI, badges, decisão humana,
  desligar agentes, dados da empresa, replay offline, comparação).
- Testes novos só e2e, de integração e de uso real (Playwright no Chrome); `tools/trace.py` liga também os testes do Playwright.
- Comando único (`iniciar.ps1` / `iniciar.sh` / `tools/iniciar.py`): verifica ou instala Python e bun, cria o
  `.venv`, instala dependências, builda o dashboard, exporta traces e roda os modos ao-vivo, replay, dev,
  testes, docs e cli. Dashboard com bun (`web/bun.lock`).
- Documentação: cognição, coordenação, comparação, portes, planilhas, dashboard, ADR-005, ADR-006,
  checkpoints CP1–CP13, revisão pós-feedback, DSM3. DSM1 v2 (`main-v2.pdf`).

## DSM1 — v1.1 (19/10/2026)

- Nome do projeto: Sistema Multiagente de Controladoria (sem "terceirização").
- Nomes padronizados em português + ID: Orquestrador (`AG-ORQ`), Agente de Custos (`AG-CUS`),
  Agente de Orçamento (`AG-ORC`), Agente de Resultados (`AG-RES`), Agente de Controles Internos
  (`AG-CIN`) e Agente de Relatórios (`AG-REL`); serviços de plataforma também em português.
- Diagramas renomeados pela página da documentação onde aparecem (`ambiente_*`, `roles_*`,
  `protocols_*`, `traceability_*`).
- Novos diagramas de sequência: "avaliar o orçamento do trimestre" (Mermaid e TikZ) e "veto e waiver" (Mermaid, na documentação).
- Tratamento de falhas de especialista (um reenvio, depois `failure`) em `ROLE-ORQ`, `REQ-F01` e `TEST-26`.
- Linha de base do cenário sintético em `PROB-01`, `PROB-03`, `PROB-04` e `PROB-05`.

## DSM1 — v1.0 (06/10/2026)

- Modelos AOSE em `models/*.yaml`: 8 problemas, 7 stakeholders, 10 objetivos, 18 requisitos,
  8 papéis, 6 agentes, 6 protocolos (FSM), 8 normas, 8 recursos do ambiente, 7 serviços de
  plataforma, 25 testes especificados e 12 métricas.
- Validador e gerador de rastreabilidade (`tools/trace.py`): cobertura de 100% dos requisitos.
- Documentação Sphinx + sphinx-needs (`docs/`), pronta para o Read the Docs.
- PDF da entrega (`entregas/dsm1/documentacao/main.pdf`) com figuras TikZ.
- ADR-002 (LLM opcional por flag).

## DSM2 — Arquitetura e protótipo inicial (23/10/2026)

- Protótipo em Python 3.12 (`src/fin_mas/`): bus A2A em processo com relógio lógico, FSMs carregadas de
  `models/protocols.yaml`, Orquestrador e cinco agentes (`AG-CUS`, `AG-ORC`, `AG-RES`, `AG-CIN`, `AG-REL`),
  MCP mock somente leitura, dataset sintético com seed e gabarito, auditoria JSONL e reserva de período.
- ADR-003 (runtime Python determinístico) e ADR-004 (bus A2A e MCP mock); diagrama de arquitetura em
  `entregas/dsm2/`.
- CLI: `python -m fin_mas list | run | replay`; seis cenários, entre eles `depuracao` (seed 1337).
- 118 testes (`python -m pytest`), offline. `TEST-01` a `TEST-10`, `TEST-14`, `TEST-16`, `TEST-24` e
  `TEST-26` passam a `executado`; dez `COMP-*` passam a `implementado` com caminho real.
- `tools/trace.py` verifica que cada teste `executado` tem função pytest homônima e que cada componente
  `implementado` tem o caminho existente; a cobertura conta os testes executados.
- Fora do escopo, planejado para DSM3/DSM4: LLM, registro de modelos, memória, Approval Gate, redaction,
  métricas e dashboard (12 testes seguem `planejado`).

