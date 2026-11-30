# Roteiro do vídeo — DSM4

A apresentação final é um **vídeo de 15 a 30 minutos** focado no **código-fonte e nos testes**, como o professor
pediu. O vídeo tem **cinco partes contínuas**, gravadas cada uma de uma vez por quem fala e juntadas na ordem
**Jiliard, Danrley, Jiliard, Danrley, Jiliard**. Os dois explicam arquitetura e segurança. **Duração:** cerca de
24 minutos e meio.

Tudo é apresentado **dentro dos slides**: o código aparece em painéis com o trecho real do arquivo (com arquivo,
função e linha), as demonstrações de terminal mostram a saída real de cada cenário e as demonstrações do dashboard são
vídeos embutidos. Não é preciso sair do PowerPoint durante a gravação.

| Parte | Quem | Tempo | Slides | Roteiro | Situação |
|---|---|---|---|---|---|
| 1. Arquitetura e comunicação segura | Jiliard | 0:00 a 7:00 | 1 a 9 | [roteiro-parte1-jiliard.md](roteiro-parte1-jiliard.md) | a gravar |
| 2. Approval Gate, memória e acesso | Danrley | 7:00 a 10:32 | 10 a 16 | [roteiro-parte2-danrley.md](roteiro-parte2-danrley.md) | gravada |
| 3. Agentes, testes e demonstrações | Jiliard | 10:32 a 19:00 | 17 a 27 | [roteiro-parte3-jiliard.md](roteiro-parte3-jiliard.md) | a gravar |
| 4. Linha de base, experimento e fechamento | Danrley | 19:00 a 22:05 | 28 a 36 | [roteiro-parte4-danrley.md](roteiro-parte4-danrley.md) | gravada e editada |
| 5. Encerramento | Jiliard | 22:05 a 24:35 | 37 a 40 | [roteiro-parte5-jiliard.md](roteiro-parte5-jiliard.md) | a gravar |

Arquitetura e segurança: Jiliard cobre a arquitetura de comunicação e a segurança do barramento (Parte 1); Danrley
cobre o Approval Gate, a memória e o controle de acesso (Parte 2). A demo 7 (POL-06 com dois fechamentos) e o
fechamento (bloco E confirmado, a resposta à pergunta e as lições) ficaram com o Jiliard, nas Partes 3 e 5.

Os vídeos gravados ficam em `videos/` na raiz do repositório e **não vão para o Git**.

**Emenda com as partes do Danrley:** ele gravou com a versão anterior dos slides (27 slides, mesmo visual e mesmas
etiquetas "PARTE 2 · DANRLEY" e "PARTE 4 · DANRLEY"). Por isso o deck atual não traz número no rodapé (a numeração das
duas versões não bate) e a Parte 4 mantém o nome do divisor que aparece no vídeo dele ("Linha de base, experimento e
fechamento"). Os números de slide citados nos roteiros servem só para localizar o slide no arquivo. As frases de
passagem estão nos roteiros: o fim da Parte 1 chama o Danrley; o da Parte 3 chama o experimento; a Parte 5 começa
depois das limitações, que é onde a Parte 4 editada termina; e no slide 27 o Jiliard diz que a demo 6 foi do Danrley.

**Slides:** [`DSM4-apresentacao.pptx`](DSM4-apresentacao.pptx), 40 slides, com o conteúdo completo de cada um nas
notas do apresentador. A versão em texto é o [`slides.md`](slides.md) e há uma cópia em PDF
([`DSM4-apresentacao.pdf`](DSM4-apresentacao.pdf), sem os vídeos). Tudo é gerado pelo mesmo script:
`make apresentacao-dsm4` (ou `cd deck && npm install && npm run gerar`). As saídas de terminal vêm de
`deck/capturar_terminal.py` e os vídeos das demos 6 e 7 são gravados pelo Playwright (`web/demos.config.ts`) e
convertidos por `deck/videos_demos.sh`. A versão longa da demonstração, com plano B, está em
[`docs/dsm4/demonstracao.md`](../../../docs/dsm4/demonstracao.md).

## Preparar a gravação (fora do tempo)

- Abrir o `DSM4-apresentacao.pptx` no **modo de apresentação** (F5), em tela cheia. Gravar a tela em 1920×1080.
  Fechar notificações.
- Câmera pequena num canto, sem cobrir o conteúdo do slide.
- Nos slides com vídeo (16 e 27), deixar o vídeo rodar até o fim antes de avançar.
- A fala de cada slide está escrita no roteiro da parte; pode trocar uma palavra para soar natural, sem mudar o
  conteúdo. Ensaiar com cronômetro.
- Exportar em MP4 (H.264) e publicar como link não listado; o link vai no `README.md` da entrega.

**Vídeo final (30/11/2026):** 18 min 16 s, as cinco partes gravadas e juntadas na ordem acima, com os silêncios do
começo, do meio e do fim encurtados, três tropeços de fala cortados e, na demo 7, o último quadro congelado no lugar
da tela preta do fim do vídeo. Link no [`README.md`](../README.md) da entrega.

## O que o vídeo cobre

| Pedido | Onde |
|---|---|
| Código-fonte em detalhe (aviso do professor) | Parte 1: protocolo e `Bus.send` (slides 6 e 8); Parte 2: Approval Gate e `_decidir_waiver` (slide 14); Parte 3: `concluir_hipotese` e `_negociar_prazo` (slide 19); Parte 4: workflow equivalente |
| Testes em detalhe (aviso do professor) | Parte 2 (testes da POL-06 e execução real, slides 13 a 15), Parte 3 (organização, rastreabilidade, testes negativos, suíte a partir do ZIP) e Parte 4 (equivalência) |
| Negociação de prazo | Parte 3: código do `_negociar_prazo` e demo 1 |
| Hipótese confirmada ou refutada por outro agente | Parte 3: código do AG-ORC e demos 2 e 3 |
| Fechamento bloqueado por irregularidade | Parte 3: demo 4 (prazo esgotado, POL-08) e demo 7 (o controller bloqueia setembro, com o waiver negado pela POL-06) |
| Aprovação indevida rejeitada | Parte 1, demo 5 (14 ataques recusados) e Parte 2, demo 6 (a gerente envolvida no dashboard) |
| POL-06 com fechamentos simultâneos (feedback da DSM3) | Parte 2 (código e testes) e Parte 3 (demo 7 no dashboard) |
| Memória entre execuções, operar × aprovar, suíte do ZIP | Parte 2 (trava, memória e acesso), Parte 3 (suíte sem Git) e slide "Revisão final" |
| Experimento: baseline equivalente, fatores, seeds, variabilidade | Parte 4, com a replicação do bloco E na Parte 5 |
| Os dois autores explicam arquitetura e segurança | Jiliard na Parte 1; Danrley na Parte 2 |

## Critérios do enunciado → vídeo

| Critério | Partes |
|---|---|
| Sistema final e corretude | 1, 2 e 3 (código e demonstrações) |
| Arquitetura e SMA | 1 (Jiliard) e 2 (Danrley) |
| Experimentação e análise | 4 e 5 |
| Testes e reprodutibilidade | 2 (POL-06), 3 (organização, negativos, ZIP) e 4 (equivalência) |
| Documentação | 1 (mapa do código) e 4 (limitações) |
| Demonstração, apresentação e autoria | demos nas Partes 1, 2 e 3; os dois autores apresentam |
