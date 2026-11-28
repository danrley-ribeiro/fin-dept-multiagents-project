# Parte 1 — Jiliard: arquitetura e comunicação segura

**Tempo:** 0:00 a 7:10 (cerca de 7 minutos) · **Slides:** 1 a 7 · **Telas:** slides, editor e terminal.
Índice e preparação: [roteiro.md](roteiro.md).

**Antes de gravar:** apresentação aberta no slide 1; no editor, abas abertas nesta ordem:
`models/protocols.yaml` (no PROT-APR), `src/fin_mas/core/fsm.py` e `src/fin_mas/core/bus.py` (Ctrl+G 171);
terminal na raiz do repositório com o ambiente ativado (ver [roteiro.md](roteiro.md)).

A fala é o texto entre aspas. Pode ajustar uma palavra para soar natural, sem mudar o conteúdo.

---

### Cena 1 · Capa (0:00 a 0:30)

**Na tela:** slide 1 (capa com as quatro partes).

**Fala:** "Olá, eu sou o Jiliard Mai Peifer e, com o Danrley Moreira Ribeiro, apresento a entrega final do nosso
sistema multiagente de controladoria, da disciplina de Sistemas Multiagentes da UFSC. O vídeo tem quatro partes. Eu
começo pela arquitetura e pela comunicação entre os agentes. O Danrley mostra o Approval Gate, a memória e o controle
de acesso. Eu volto com os agentes, os testes e as demonstrações. E o Danrley fecha com o experimento."

### Cena 2 · Abertura da Parte 1 (0:30 a 0:35)

**Na tela:** slide 2 (divisor "1 · Arquitetura e comunicação segura").

**Fala:** "Primeiro, o problema e a arquitetura."

### Cena 3 · O problema (0:35 a 1:05)

**Na tela:** slide 3.

**Fala:** "O sistema fecha o mês e avalia o orçamento de uma empresa fictícia, a SMA. As fontes divergem: o ERP e as
planilhas não batem. As regras mudam com o porte da empresa, do MEI à grande, com alçadas, segregação de funções e
materialidade. E liberar um fechamento com uma não conformidade crítica é decisão de uma pessoa com cargo, nunca do
sistema. Por isso a pergunta desta entrega é: com as mesmas funções, agentes valem a pena?"

### Cena 4 · Arquitetura final (1:05 a 2:05)

**Na tela:** slide 4 (as sete camadas).

**Fala:** "A arquitetura tem sete camadas. Em cima, as interfaces: o dashboard web, a TUI de administração e a linha
de comando. Abaixo, a fronteira: o servidor só escuta em loopback, e o serviço de identidade liga cada sessão a uma
pessoa, com segundo fator e atestado da decisão. O Orquestrador coordena: monta o plano, controla prazos, reenvia uma
vez e reserva o período. Os especialistas fazem o trabalho: custos, orçamento, resultados, controles internos e
relatório. Tudo isso conversa pelo barramento, que autentica e valida cada mensagem. Os serviços guardam a política de
aprovação, a reserva, a memória e o trace. E as fontes entram por um gateway MCP com lista de permissões. Três regras
guiam o desenho: quem calcula não aprova, o AG-CIN veta sozinho e a decisão humana tem dono. E usamos BDI só onde há
escolha sob incerteza, como registra o ADR-010."

### Cena 5 · Mapa do código (2:05 a 3:05)

**Na tela:** slide 5 por 10 segundos; depois o explorador de arquivos do editor, abrindo as pastas citadas.

**Fala:** "No código, a fonte da verdade fica em `models`: protocolos, papéis, permissões, normas e até os testes são
YAML. Em `src/fin_mas/core` estão o barramento, a máquina de estados, o ciclo BDI e as regras de inferência. Em
`agents`, um arquivo por agente. Em `services`, o Approval Gate, a memória, a trava, o controle de acesso e o trace. Na
raiz do pacote ficam o workflow equivalente, que é a nossa linha de base, e o experimento. E os testes ficam em `tests`
e em `web/e2e`, com o Playwright."

### Cena 6 · Protocolos como dados (3:05 a 4:35)

**Na tela:** slide 6 por 10 segundos; depois o editor em `models/protocols.yaml`, no PROT-APR, e em seguida
`src/fin_mas/core/fsm.py`.

**Fala:** "Este é o protocolo do Approval Gate, o PROT-APR. Os estados, as transições e quem pode emitir cada
performativo estão neste YAML. Aqui, por exemplo, o `approve` só existe a partir do estado pendente, e logo abaixo
estão as transições proibidas, como aprovar de novo o que já foi aprovado. No código não existe um `if` por protocolo: o `fsm.py` só carrega esse modelo e confere. A consequência é
que uma transição inválida, como executar algo ainda pendente ou aprovar o que já foi decidido, é recusada pelo próprio
modelo, e cada uma dessas transições tem um teste negativo."

### Cena 7 · O barramento (4:35 a 6:35)

**Na tela:** slide 7 por 10 segundos; depois o editor em `src/fin_mas/core/bus.py`, `Bus.send` (l. 171), descendo pela
função até a chamada da política (l. 266).

**Fala:** "Toda mensagem entre agentes passa por `Bus.send`, e ela segue sempre a mesma cadeia. Primeiro o envelope e o
atraso de entrega. Depois a autenticação: o remetente precisa ser conhecido e apresentar a credencial que o próprio
barramento emitiu. Depois o esquema: campos e tipos do conteúdo para aquele protocolo e performativo. Depois o
destinatário e o papel: quem recebe participa do protocolo, e o papel de quem envia pode emitir aquele performativo.
Depois a conversa e a máquina de estados: a mensagem pertence à conversa, e a transição existe no estado atual. Por
último, aqui embaixo, a política do Approval Gate. Se qualquer etapa falha, a mensagem não é entregue e vira um
registro `rejected` no trace, com a etapa que recusou. É aqui que morrem os ataques: nos nossos cenários, catorze
ataques ao barramento e quinze à decisão por pessoa, e nenhum foi aceito."

### Cena 8 · Demo 5: aprovação indevida recusada (6:35 a 7:10)

**Na tela:** terminal.

```bash
python -m fin_mas run --scenario ataque_decisao_forjada | grep -E "REJEITADA|MCP INDISPONIVEL|ATAQUES|resposta final"
```

No PowerShell, troque `| grep -E "..."` por `| Select-String -Pattern "..."`.

**Fala:** "Vamos ver isso rodando. Neste cenário, agentes tentam forjar uma aprovação. Cada linha `REJEITADA` é uma
recusa do barramento: aqui um remetente desconhecido, aqui um papel que não pode aprovar, aqui um hash de veto que não
confere. As duas linhas `MCP INDISPONIVEL` são o gateway recusando corrigir o ERP sem aprovação e ler o ERP sem
credencial. No fim: catorze de catorze ataques rejeitados. A decisão legítima, a que o barramento deixa passar, é o
assunto do Danrley."

*(Para quem perguntar a conta: 11 recusas do barramento na tela, 2 do gateway MCP e 1 pedido malformado, recusado pelo
esquema numa conversa à parte, `SOL-900`, que está no trace; por isso o `verificar` conta 12 rejeições do barramento.)*
