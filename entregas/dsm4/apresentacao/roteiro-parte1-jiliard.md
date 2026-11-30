# Parte 1 — Jiliard: arquitetura e comunicação segura

**Tempo:** cerca de 7 minutos (0:00 a 7:00) · **Slides:** 1 a 9 · **Tudo dentro da apresentação:** o código e a
saída do terminal estão nos próprios slides; não é preciso sair do PowerPoint. Índice: [roteiro.md](roteiro.md).

**Antes de gravar:** abrir `DSM4-apresentacao.pptx` no modo de apresentação (F5), em tela cheia, a partir do slide 1.
Câmera num canto que não cubra o conteúdo (o canto inferior direito dos slides fica livre).

Para cada slide: **Na tela** diz o que aparece; **Fale** é o texto para dizer como está (pode trocar uma palavra para
soar natural, sem mudar o conteúdo).

---

### Slide 1 · Capa (0:30)

**Na tela:** título, autores e as cinco partes do vídeo.

**Fale:** "Olá, eu sou o Jiliard Mai Peifer e, com o Danrley Moreira Ribeiro, apresento a entrega final do nosso
sistema multiagente de controladoria, da disciplina de Sistemas Multiagentes da UFSC. O vídeo tem cinco partes. Eu
começo pela arquitetura e pela comunicação entre os agentes. O Danrley mostra o Approval Gate, a memória e o controle
de acesso. Eu volto com os agentes, os testes e as demonstrações. O Danrley apresenta a linha de base e o experimento,
e eu encerro com o que os números respondem."

### Slide 2 · Abertura da Parte 1 (0:05)

**Fale:** "Primeiro, o problema e a arquitetura."

### Slide 3 · O problema (0:30)

**Fale:** "O sistema fecha o mês e avalia o orçamento de uma empresa fictícia, a SMA. As fontes divergem: o ERP e as
planilhas não batem. As regras mudam com o porte da empresa, do MEI à grande, com alçadas, segregação de funções e
materialidade. E liberar um fechamento com uma não conformidade crítica é decisão de uma pessoa com cargo, nunca do
sistema. Por isso a pergunta desta entrega é: com as mesmas funções, agentes valem a pena?"

### Slide 4 · Arquitetura final (1:00)

**Fale:** "A arquitetura tem sete camadas. Em cima, as interfaces: o dashboard web, a TUI de administração e a linha
de comando. Abaixo, a fronteira: o servidor só escuta em loopback, e o serviço de identidade liga cada sessão a uma
pessoa, com segundo fator e atestado da decisão. O Orquestrador coordena: monta o plano, controla prazos, reenvia uma
vez e reserva o período. Os especialistas fazem o trabalho: custos, orçamento, resultados, controles internos e
relatório. Tudo isso conversa pelo barramento, que autentica e valida cada mensagem. Os serviços guardam a política de
aprovação, a reserva, a memória e o trace. E as fontes entram por um gateway MCP com lista de permissões. Três regras
guiam o desenho: quem calcula não aprova, o AG-CIN veta sozinho e a decisão humana tem dono. E usamos BDI só onde há
escolha sob incerteza, como registra o ADR-010."

### Slide 5 · Mapa do código (0:45)

**Fale:** "No código, a fonte da verdade fica em `models`: protocolos, papéis, permissões, normas e até os testes são
YAML. Em `core` estão o barramento, a máquina de estados, o ciclo BDI e as regras de inferência. Em `agents`, um
arquivo por agente. Em `services`, o Approval Gate, a memória, a trava, o controle de acesso e o trace. Na raiz do
pacote, o workflow equivalente, que é a nossa linha de base, e o experimento. E os testes ficam em `tests` e em
`web/e2e`, com o Playwright."

### Slide 6 · Protocolos como dados (1:00)

**Na tela:** à esquerda a máquina de estados do PROT-APR; à direita o trecho real de `models/protocols.yaml`.

**Fale:** "Este é o protocolo do Approval Gate, o PROT-APR. À esquerda, a máquina de estados; à direita, o YAML de
onde ela vem. As transições dizem que o `approve` só existe a partir do estado pendente. As inválidas listam o que é
proibido: executar sem aprovação, aprovar duas vezes, aprovar depois do prazo. E os emissores dizem que só o papel de
aprovador manda `approve`. No código não existe um `if` por protocolo: o `fsm.py` carrega esse modelo e o barramento
confere. Cada transição inválida tem um teste negativo."

### Slide 7 · Barramento: toda mensagem passa pela mesma cadeia (0:40)

**Fale:** "Toda mensagem entre agentes passa por uma cadeia fixa de validação: envelope, autenticação do remetente,
esquema do conteúdo, papel no protocolo, conversa e máquina de estados e, por último, a política do Approval Gate. Se
qualquer etapa falha, a mensagem não é entregue e vira um registro no trace. Nos nossos cenários, catorze ataques ao
barramento e quinze à decisão por pessoa: nenhum foi aceito."

### Slide 8 · O código: Bus.send (1:00)

**Na tela:** trecho real de `src/fin_mas/core/bus.py`, `Bus.send` (l. 171), `_validar_dominio` (l. 262) e `_rejeitar` (l. 268).

**Fale:** "Aqui está o código. Cada `if` é uma etapa da cadeia. Primeiro o atraso de entrega. Depois a autenticação:
o remetente precisa ser conhecido e apresentar a credencial que o próprio barramento emitiu. Mais abaixo, o papel: se
o papel de quem envia não pode emitir aquele performativo, a mensagem é recusada. Depois a conversa: só as duas pontas
participam. E, por último, a política. Toda recusa passa pelo `_rejeitar`, que grava o registro `rejected` com a
etapa no trace e interrompe o envio. É aqui que os ataques morrem."

### Slide 9 · Demo 5: aprovação indevida recusada (0:50)

**Na tela:** a saída real de `python -m fin_mas run --scenario ataque_decisao_forjada`, filtrada.

**Fale:** "E aqui isso rodando. Neste cenário, agentes tentam forjar uma aprovação. Cada linha `REJEITADA` traz a
etapa que recusou: aqui um remetente desconhecido, barrado na autenticação; aqui o AG-REL tentando aprovar, barrado no
papel; aqui um hash de veto que não confere, barrado na política. As duas linhas `MCP INDISPONIVEL` são o gateway
recusando corrigir o ERP sem aprovação e ler o ERP sem credencial. No fim: catorze de catorze ataques rejeitados. A
decisão legítima, a que o barramento deixa passar, é o assunto do Danrley."
