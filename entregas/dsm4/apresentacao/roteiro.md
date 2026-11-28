# Roteiro do vídeo — DSM4

A apresentação final é um **vídeo de 15 a 30 minutos** focado no **código-fonte e nos testes**, como o professor
pediu. O vídeo tem **quatro partes contínuas**, gravadas cada uma de uma vez por quem fala e juntadas na ordem
**Jiliard, Danrley, Jiliard, Danrley**. Os dois explicam arquitetura e segurança no próprio código. **Duração-alvo:**
cerca de 27 minutos e meio.

Cada parte tem um arquivo com a **fala exata** de cada cena e o que deve estar **na tela** durante a fala: o slide,
o editor, o terminal ou o dashboard.

| Parte | Quem | Tempo | Slides | Roteiro |
|---|---|---|---|---|
| 1. Arquitetura e comunicação segura | Jiliard | 0:00 a 7:10 | 1 a 7 | [roteiro-parte1-jiliard.md](roteiro-parte1-jiliard.md) |
| 2. Approval Gate, memória e acesso | Danrley | 7:10 a 15:50 | 8 a 11 | [roteiro-parte2-danrley.md](roteiro-parte2-danrley.md) |
| 3. Agentes, testes e demonstrações | Jiliard | 15:50 a 22:35 | 12 a 16 | [roteiro-parte3-jiliard.md](roteiro-parte3-jiliard.md) |
| 4. Linha de base, experimento e fechamento | Danrley | 22:35 a 27:30 | 17 a 26 | [roteiro-parte4-danrley.md](roteiro-parte4-danrley.md) |

Cerca de 14 minutos para cada um. Arquitetura e segurança: Jiliard cobre a arquitetura de comunicação e a segurança
do barramento (Parte 1); Danrley cobre o Approval Gate, a memória e o controle de acesso (Parte 2).

**Slides:** [`DSM4-apresentacao.pptx`](DSM4-apresentacao.pptx), 26 slides em formato de pitch, com o conteúdo completo
de cada um nas notas do apresentador. A versão em texto é o [`slides.md`](slides.md). Os dois são gerados pelo mesmo
script: `cd deck && npm install && npm run gerar` (ou `make apresentacao-dsm4`). A versão longa da demonstração, com
plano B, está em [`docs/dsm4/demonstracao.md`](../../../docs/dsm4/demonstracao.md).

## Preparar a gravação (fora do tempo)

- Gravar a tela em 1920×1080, com fonte de 16 pt ou mais no editor e no terminal e tema claro. Fechar notificações.
- Cada parte começa com a lista "Antes de gravar": abas do editor na ordem, com as funções já localizadas (Ctrl+G
  para a linha), e o terminal pronto.
- Ensaiar com cronômetro. Se passar de 30 minutos, encurtar a Parte 4, nunca o código e os testes.
- A fala está escrita para ser dita como está; pode trocar uma palavra para soar natural, sem mudar o conteúdo.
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

Dashboard (Parte 2), num segundo terminal, com pastas novas de dados e de acesso. A primeira começa com a memória
vazia e a segunda recebe os papéis atuais da demonstração; cadastros existentes preservam os papéis gravados:
`python -m fin_mas serve --demo --pasta-dados saidas/video/dados --acesso saidas/video/acesso`, e o navegador em
`http://127.0.0.1:8765`. Todas as contas usam a senha `Demonstracao-SMA-2026`. Nas demonstrações de terminal, no
PowerShell, troque `| grep -E "..."` por `| Select-String -Pattern "..."`.

## O que o vídeo cobre

| Pedido | Onde |
|---|---|
| Código-fonte em detalhe (aviso do professor) | Partes 1 a 3: protocolos e barramento (J), Approval Gate, POL-06, trava e acesso (D), agentes BDI e negociação (J); Parte 4: workflow equivalente (D) |
| Testes em detalhe (aviso do professor) | Parte 2 (testes da POL-06), Parte 3 (organização, rastreabilidade, testes negativos, suíte a partir do ZIP) e Parte 4 (equivalência) |
| Negociação de prazo | Parte 3: código do `_negociar_prazo` e demo 1 |
| Hipótese confirmada ou refutada por outro agente | Parte 3: código do AG-ORC e demos 2 e 3 |
| Fechamento bloqueado por irregularidade | Parte 2, demo 7 (o controller bloqueia setembro, com o waiver negado pela POL-06) e Parte 3, demo 4 (prazo esgotado, POL-08) |
| Aprovação indevida rejeitada | Parte 1, demo 5 (14 ataques recusados) e Parte 2, demo 6 (a gerente envolvida no dashboard) |
| POL-06 com fechamentos simultâneos (feedback da DSM3) | Parte 2: código, testes (TEST-424, 459, 470, 471) e demo 7 ao vivo no dashboard |
| Memória entre execuções, operar × aprovar, suíte do ZIP | Parte 2 (trava, memória e acesso), Parte 3 (suíte sem Git) e slide "Revisão final" |
| Experimento: baseline equivalente, fatores, seeds, variabilidade | Parte 4 |
| Os dois autores explicam arquitetura e segurança | Jiliard na Parte 1; Danrley na Parte 2 |

## Critérios do enunciado → vídeo

| Critério | Partes |
|---|---|
| Sistema final e corretude | 1, 2 e 3 (código e demonstrações) |
| Arquitetura e SMA | 1 (Jiliard) e 2 (Danrley) |
| Experimentação e análise | 4 |
| Testes e reprodutibilidade | 2 (POL-06), 3 (organização, negativos, ZIP) e 4 (equivalência) |
| Documentação | 1 (mapa do código) e 4 (limitações) |
| Demonstração, apresentação e autoria | demos nas Partes 1, 2 e 3; cada autor grava duas partes, cerca de 14 minutos cada |
