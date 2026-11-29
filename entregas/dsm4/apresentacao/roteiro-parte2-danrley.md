# Parte 2 — Danrley: Approval Gate, memória e acesso

**Situação:** gravado (3 min 32 s, `videos/DSM4 - Danrley - Parte 2.mp4`, fora do Git). O Danrley usou a sua versão dos
slides, com o código dos testes, a execução e o vídeo da demo 6; o deck do repositório reproduz esses slides (10 a 16).
A demo 7 passou para a Parte 3 (Jiliard). Este roteiro fica como referência do conteúdo.

**Tempo:** 7:00 a 10:32 · **Slides:** 10 a 16. Índice e preparação: [roteiro.md](roteiro.md).

**Antes de gravar:**
- **Editor**, abas nesta ordem: `src/fin_mas/services/politica.py` (Ctrl+G 143), `src/fin_mas/services/memoria.py`
  (Ctrl+G 260), `src/fin_mas/services/selado.py` (Ctrl+G 107), `src/fin_mas/live.py` (buscar `limpar_memoria`),
  `src/fin_mas/services/iam.py` (Ctrl+G 606), `models/roles.yaml`.
- **Servidor** com pastas novas, num segundo terminal:
  `python -m fin_mas serve --demo --pasta-dados saidas/video/dados --acesso saidas/video/acesso`.
- **Navegador:** quatro janelas anônimas em `http://127.0.0.1:8765`, logadas como `operador`, `carla`, `diego` e
  `controller`, todas com a senha `Demonstracao-SMA-2026`.
- **Para regravar a demo 7:** suba o servidor de novo com outra pasta de dados (`saidas/video/dados2`).

A fala é o texto entre aspas. Pode ajustar uma palavra para soar natural, sem mudar o conteúdo.

---

### Cena 1 · Abertura da Parte 2 (7:10 a 7:20)

**Na tela:** slide 10 (divisor "2 · Approval Gate, memória e acesso").

**Fala:** "Eu sou o Danrley Moreira Ribeiro. Nesta parte, mostro a decisão humana: como ela é pedida, quem pode
tomá-la e como a regra de reincidência de waiver, a POL-06, vale mesmo com fechamentos simultâneos."

### Cena 2 · Approval Gate e POL-06 (7:20 a 9:50)

**Na tela:** slide 11 por 15 segundos; depois o editor em `src/fin_mas/services/politica.py`, `emitir` (l. 143) e
`_validar_apr` (l. 234); em seguida `src/fin_mas/services/memoria.py`, `_reincide` (l. 142) e `_decidir_waiver` (l. 260).

**Fala:** "Quando o AG-CIN veta uma publicação, o veto vira um ticket. Aqui no `emitir`, o ticket guarda o hash do
veto, o prazo e as opções que a política deixa abertas. Quando alguém decide, o `_validar_apr` confere a pessoa, não
só a conta: o atestado da sessão, o cargo e a alçada, se ela participou do lançamento vetado e se foi ela quem pediu.
Se a decisão é um waiver, ele chama o `_decidir_waiver`, na memória. Aqui está a correção do caso que o professor
apontou na DSM3, dois fechamentos simultâneos com o mesmo problema. O `_decidir_waiver` pega a trava, relê o histórico
e aplica a mesma regra da oferta, a `_reincide`: existe waiver do mesmo padrão em outro mês, antes ou depois? Se
existe, recusa. Se não existe, grava, tudo na mesma transação. Antes, a reincidência só era conferida quando o ticket
era emitido; com dois tickets abertos ao mesmo tempo, os dois passavam. E, quando a POL-06 recusa, o ticket perde a
opção de waiver, para o dashboard não oferecer de novo."

### Cena 3 · Trava e memória entre execuções (9:50 a 11:20)

**Na tela:** slide 12 por 10 segundos; depois o editor em `src/fin_mas/services/selado.py`, `trava` (l. 107); depois
`src/fin_mas/live.py`, no comando `limpar_memoria`.

**Fala:** "A trava é do sistema operacional e fica num arquivo ao lado da memória, o `memoria.json.lock`. Isso importa:
na primeira versão, ela ficava na pasta de chaves, e dois processos com pastas de chaves diferentes pegavam travas
diferentes e liberavam os dois waivers. A correção simulada achou isso, e agora qualquer processo que use o mesmo
arquivo de memória disputa a mesma trava. A memória do dashboard também fica em arquivo: reiniciar o cenário não apaga
o histórico. Limpar é um comando próprio, o `limpar_memoria`, que só o administrador pode usar, e fica registrado no
trace."

### Cena 4 · Acesso: a decisão é da pessoa (11:20 a 12:20)

**Na tela:** editor em `src/fin_mas/services/iam.py`, `atestar` (l. 606) e o método `exigir`; depois `models/roles.yaml`.

**Fala:** "O acesso é negado por padrão: o `exigir` só deixa passar a permissão que algum papel da conta concede. E a
decisão sai com um atestado da sessão, ligado ao ticket e ao hash do veto: a caixa do aprovador não decide sozinha.
Operar e aprovar são papéis diferentes. Nenhuma conta de demonstração faz os dois, e quem aprova não liga o LLM. Quem
reinicia um cenário vira o solicitante dos pedidos, e a POL-13 impede que ele aprove o próprio pedido, mesmo por outra
conta da mesma pessoa do ERP."

### Cena 5 · Os testes da POL-06 (12:20 a 13:50)

**Na tela:** slide 13 por 10 segundos; depois o terminal.

```bash
python -m pytest tests/e2e/test_approval_gate.py tests/integration/test_revisao_dsm4_memoria.py -q -k "recurrence or processos or memory"
```

Enquanto roda, mostrar no editor `tests/e2e/test_approval_gate.py`, no `test_uma_liberacao_entre_processos`.

**Fala:** "Cada uma dessas garantias tem teste. O TEST-424 decide os dois tickets nas duas ordens possíveis. O
TEST-459 sobe dois processos de verdade, que esperam numa barreira e decidem ao mesmo tempo: só um waiver passa. O
TEST-470 faz o mesmo com pastas de chaves diferentes, que era o defeito da trava. E o TEST-471 confere que reiniciar
não apaga a memória e que só o administrador limpa. Todos passando."

### Cena 6 · Demo 6: a gerente envolvida não decide (13:50 a 14:30)

**Na tela:** dashboard.
1. Janela do `operador`: reiniciar o cenário `decisao_por_pessoa`.
2. Janela da `carla`: aba **Aprovações**, com a mensagem "POL-03: você participou de um lançamento vetado" e o botão
   **Decidir** desabilitado.
3. Janela do `diego`: **Decidir** e depois **Corrigir no ERP**; o histórico mostra "diego (gerente)".

**Fala:** "Agora no dashboard. O operador reinicia um cenário em que a gerente Carla participou do lançamento vetado.
Na tela dela, o ticket aparece, mas com o impedimento da POL-03 e sem o botão de decidir. Na tela do Diego, outro
gerente, a decisão está liberada. Ele corrige no ERP, e o histórico registra quem decidiu."

### Cena 7 · Demo 7: POL-06 com dois fechamentos, ao vivo (14:30 a 15:50)

**Na tela:** dashboard.
1. Janela do `operador`: reiniciar `reincidencia_waiver` (se precisar, pausar a simulação para esperar).
2. Janela do `controller`, aba **Aprovações**: esperar o ticket de setembro aparecer ao lado do de agosto.
3. Agosto: **Waiver**, com justificativa (por exemplo, "risco aceito pela diretoria nesta competência").
4. Setembro: clicar em **Waiver**; aparece "POL-06: reincidência" e a opção some. Clicar em **Bloquear**.
5. Janela do `operador`: reiniciar o cenário de novo; setembro continua sem waiver.

**Fala:** "Por fim, o caso da DSM3, ao vivo. São dois fechamentos, agosto e setembro, com a mesma irregularidade, e os
dois tickets estão abertos ao mesmo tempo. O controller dá waiver em agosto, com justificativa. Em setembro o waiver
ainda aparece, porque os dois foram emitidos juntos. Mas, ao clicar, a política recusa: reincidência. A opção some do
ticket, e o controller bloqueia setembro. Se o operador reiniciar o cenário, setembro continua sem waiver, porque a
memória sobreviveu ao reinício. É exatamente o que o teste dos dois processos garante. Devolvo para o Jiliard."

**Plano B:** sem dashboard, `./iniciar.sh replay` e os cenários `decisao_por_pessoa` e `reincidencia_waiver` no
terminal; sem ambiente, `python3 tools/iniciar.py cli --cenario veto_correcao`.
