// Gera a apresentação da DSM4 (DSM4-apresentacao.pptx) e a versão em texto (slides.md) a partir de uma fonte só.
// Os slides são curtos, em formato de pitch; o conteúdo completo de cada um fica nas notas do apresentador e no
// slides.md, para nada se perder. Uso: cd entregas/dsm4/apresentacao/deck && npm install && npm run gerar
import pptxgen from "pptxgenjs";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const APRESENTACAO = join(AQUI, "..");
const DIAGRAMAS = join(APRESENTACAO, "..", "diagramas");
const TERMINAL = join(AQUI, "terminal");
const MIDIA = join(APRESENTACAO, "midia");

// ---- identidade visual -------------------------------------------------------------------------
const C = {
  navy: "14213D", tinta: "1F2937", cinza: "6B7280", claro: "F4F6FA", linha: "E5E7EB", branco: "FFFFFF",
  teal: "0E9F9A", ambar: "E9A23B", indigo: "4F5BD5", coral: "E76F51", verde: "2A9D8F", vermelho: "C0392B",
};
const PARTES = {
  1: { cor: C.teal, nome: "Arquitetura e comunicação segura", quem: "Jiliard" },
  2: { cor: C.ambar, nome: "Approval Gate, memória e acesso", quem: "Danrley" },
  3: { cor: C.indigo, nome: "Agentes, testes e demonstrações", quem: "Jiliard" },
  4: { cor: C.coral, nome: "Linha de base, experimento e fechamento", quem: "Danrley" },
  5: { cor: C.verde, nome: "Encerramento: o que os números respondem", quem: "Jiliard" },
};
const FONTE = "Calibri";
const MONO = "Consolas";
const W = 13.333, H = 7.5, M = 0.6;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.author = "Danrley Moreira Ribeiro e Jiliard Mai Peifer";
pres.title = "DSM4 — Sistema Multiagente de Controladoria";
pres.theme = { headFontFace: FONTE, bodyFontFace: FONTE };

const md = [];  // versão em texto (slides.md)
let numero = 0;

function texto(s, t, o) { s.addText(t, { fontFace: FONTE, color: C.tinta, margin: 0, isTextBox: true, ...o }); }

function novo({ titulo, parte, escuro = false, notas, mdTexto }) {
  numero += 1;
  const s = pres.addSlide();
  s.background = { color: escuro ? C.navy : C.branco };
  if (parte && !escuro) {
    const p = PARTES[parte];
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y: 0.35, w: 3.6, h: 0.34, rectRadius: 0.17, fill: { color: p.cor },
      line: { color: p.cor } });
    texto(s, `PARTE ${parte} · ${p.quem.toUpperCase()}`, { x: M, y: 0.35, w: 3.6, h: 0.34, fontSize: 11, bold: true,
      color: C.branco, align: "center", valign: "middle", charSpacing: 1 });
  }
  if (titulo && !escuro) texto(s, titulo, { x: M, y: 0.8, w: W - 2 * M, h: 0.8, fontSize: 30, bold: true, color: C.navy });
  if (!escuro) {
    // sem número no rodapé: as partes do Danrley foram gravadas com a versão anterior do deck (outra numeração)
    texto(s, "DSM4 · Sistema Multiagente de Controladoria", { x: M, y: H - 0.45, w: 6, h: 0.3, fontSize: 10, color: C.cinza });
  }
  if (notas) s.addNotes(notas);
  md.push(`# ${titulo ?? "Capa"}\n\n${(mdTexto ?? "").trim()}\n\n::: notes\n${(notas ?? "").trim()}\n:::\n`);
  return s;
}

function cartao(s, { x, y, w, h, titulo, corpo, cor = C.teal, tamanho = 15, fundo = C.claro }) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: fundo }, line: { color: fundo } });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.08, h, fill: { color: cor }, line: { color: cor } });
  texto(s, titulo, { x: x + 0.28, y: y + 0.2, w: w - 0.45, h: 0.45, fontSize: tamanho + 3, bold: true, color: C.navy });
  texto(s, corpo, { x: x + 0.28, y: y + 0.7, w: w - 0.45, h: h - 0.85, fontSize: tamanho, color: C.tinta, valign: "top",
    paraSpaceAfter: 4 });
}

function numeroGrande(s, { x, y, w, valor, rotulo, cor = C.teal, tamanho = 44 }) {
  texto(s, valor, { x, y, w, h: 0.9, fontSize: tamanho, bold: true, color: cor, align: "center" });
  texto(s, rotulo, { x, y: y + 0.9, w, h: 0.7, fontSize: 14, color: C.cinza, align: "center", valign: "top" });
}

function fluxo(s, etapas, { y, cor, h = 1.25, tamanho = 14 }) {
  // caixas com seta entre elas: o texto fica inteiro dentro da caixa
  const n = etapas.length, seta = 0.4, w = (W - 2 * M - seta * (n - 1)) / n;
  etapas.forEach(([t, d], i) => {
    const x = M + i * (w + seta);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: cor }, line: { color: cor } });
    texto(s, t, { x: x + 0.15, y: y + 0.15, w: w - 0.3, h: 0.45, fontSize: tamanho + 2, bold: true, color: C.branco,
      align: "center" });
    if (d) texto(s, d, { x: x + 0.15, y: y + 0.62, w: w - 0.3, h: h - 0.72, fontSize: tamanho, color: C.branco,
      align: "center", valign: "top" });
    if (i < n - 1) texto(s, "›", { x: x + w, y, w: seta, h, fontSize: 34, bold: true, color: cor, align: "center",
      valign: "middle" });
  });
}

// painel de código: trecho real do arquivo, com o cabeçalho "arquivo · função (l. N)"
function codigo(s, { x, y, w, h, cabecalho, linhas, tamanho = 13 }) {
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: "0F172A" }, line: { color: "0F172A" } });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 0.42, fill: { color: "1E293B" }, line: { color: "1E293B" } });
  texto(s, cabecalho, { x: x + 0.2, y, w: w - 0.4, h: 0.42, fontSize: 12, color: "94A3B8", fontFace: MONO, valign: "middle" });
  const runs = linhas.map((l, i) => ({ text: l || " ", options: { color: /^\s*(#|\/\/)|^\s*…/.test(l) ? "64748B"
    : /_rejeitar|return f?"|raise|MOTIVO|POL-|NORM-/.test(l) ? "FCA5A5" : "E2E8F0", breakLine: i < linhas.length - 1 } }));
  texto(s, runs, { x: x + 0.25, y: y + 0.55, w: w - 0.45, h: h - 0.65, fontSize: tamanho, fontFace: MONO, valign: "top",
    lineSpacingMultiple: 1.05 });
}

// painel de terminal: o comando e a saída real capturada (deck/terminal/*.txt)
function terminal(s, { x, y, w, h, comando, arquivo, tamanho = 12, maximo = 118, linhas }) {
  const saida = (linhas ?? readFileSync(join(TERMINAL, arquivo), "utf-8").split(/\r?\n/).filter(Boolean))
    .map((l) => (l.length > maximo ? l.slice(0, maximo - 1) + "…" : l));
  s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: "0B1120" }, line: { color: "0B1120" } });
  ["EF4444", "F59E0B", "22C55E"].forEach((cor, i) => s.addShape(pres.shapes.OVAL, { x: x + 0.2 + i * 0.25, y: y + 0.15,
    w: 0.14, h: 0.14, fill: { color: cor }, line: { color: cor } }));
  const cor = (l) => /REJEITADA|FAILED|failure|BLOQUEADO|expirado|MCP INDISPONIVEL/.test(l) ? "FCA5A5"
    : /PASSED|passed|confirmada|ATAQUES|accept-proposal|refutada/.test(l) ? "86EFAC" : "CBD5E1";
  const runs = [{ text: "$ " + comando, options: { color: "FDE68A", breakLine: true } },
    ...saida.map((l, i) => ({ text: l, options: { color: cor(l), breakLine: i < saida.length - 1 } }))];
  texto(s, runs, { x: x + 0.25, y: y + 0.45, w: w - 0.45, h: h - 0.55, fontSize: tamanho, fontFace: MONO, valign: "top",
    lineSpacingMultiple: 1.1 });
}

// vídeo da demonstração gravado do dashboard (midia/*.mp4), com a capa extraída do próprio vídeo
function video(s, { nome, x, y, w, h }) {
  const caminho = join(MIDIA, `${nome}.mp4`), capa = join(MIDIA, `${nome}.png`);
  if (!existsSync(caminho)) throw new Error(`vídeo ausente: ${caminho} (rode deck/videos_demos.sh)`);
  s.addShape(pres.shapes.RECTANGLE, { x: x - 0.04, y: y - 0.04, w: w + 0.08, h: h + 0.08, fill: { color: C.linha },
    line: { color: "CBD5E1", width: 1 } });
  s.addMedia({ type: "video", path: caminho, x, y, w, h, ...(existsSync(capa) ? { cover: "data:image/png;base64," + readFileSync(capa).toString("base64") } : {}) });
}

function divisor(parte, temas, mdTexto) {
  const p = PARTES[parte];
  const s = novo({ titulo: `Parte ${parte} — ${p.nome}`, parte, escuro: true, mdTexto,
    notas: `${p.quem}. Abertura da Parte ${parte}: ${p.nome}. ${temas}.` });
  s.addShape(pres.shapes.OVAL, { x: M, y: 2.0, w: 1.3, h: 1.3, fill: { color: p.cor }, line: { color: p.cor } });
  texto(s, String(parte), { x: M, y: 2.0, w: 1.3, h: 1.3, fontSize: 54, bold: true, color: C.branco, align: "center",
    valign: "middle" });
  texto(s, p.nome, { x: M + 1.7, y: 1.95, w: 10, h: 0.9, fontSize: 38, bold: true, color: C.branco });
  texto(s, p.quem, { x: M + 1.7, y: 2.8, w: 10, h: 0.55, fontSize: 22, color: p.cor });
  texto(s, temas, { x: M + 1.7, y: 3.7, w: 10, h: 0.9, fontSize: 18, color: "C7CEDB" });
}

// ================================================================================================
// Capa
{
  const s = novo({ titulo: null, escuro: true,
    mdTexto: "DSM4 — Sistema Multiagente de Controladoria. Entrega final: o código, os testes, as demonstrações e o " +
      "experimento. Danrley Moreira Ribeiro · Jiliard Mai Peifer — INE5628 Sistemas Multiagentes · UFSC · dezembro de 2026.\n\n" +
      "Cinco partes: 1. Arquitetura e comunicação segura (Jiliard); 2. Approval Gate, memória e acesso (Danrley); " +
      "3. Agentes, testes e demonstrações (Jiliard); 4. Linha de base, experimento e fechamento (Danrley); 5. Encerramento (Jiliard).",
    notas: "Jiliard. Apresenta os dois autores e as partes do vídeo: o código e os testes primeiro, com as " +
      "demonstrações, depois o experimento e o encerramento." });
  texto(s, "INE5628 · SISTEMAS MULTIAGENTES · UFSC", { x: M, y: 0.7, w: 9, h: 0.4, fontSize: 14, bold: true,
    color: C.teal, charSpacing: 2 });
  texto(s, "Sistema Multiagente\nde Controladoria", { x: M, y: 1.3, w: 8, h: 2.0, fontSize: 48, bold: true,
    color: C.branco });
  texto(s, "DSM4 · entrega final — o código, os testes, as demonstrações e o experimento",
    { x: M, y: 3.35, w: 8, h: 0.5, fontSize: 18, color: "C7CEDB" });
  texto(s, "Danrley Moreira Ribeiro  ·  Jiliard Mai Peifer", { x: M, y: 4.05, w: 8, h: 0.45, fontSize: 18, bold: true,
    color: C.branco });
  texto(s, "dezembro de 2026", { x: M, y: 4.5, w: 8, h: 0.4, fontSize: 14, color: "9AA3B5" });
  [1, 2, 3, 4, 5].forEach((n, i) => {
    const p = PARTES[n], y = 0.95 + i * 1.08;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 9.1, y, w: 3.65, h: 0.92, rectRadius: 0.08, fill: { color: "1E2E52" },
      line: { color: p.cor, width: 1.5 } });
    texto(s, String(n), { x: 9.25, y: y + 0.16, w: 0.6, h: 0.6, fontSize: 26, bold: true, color: p.cor });
    texto(s, p.nome, { x: 9.85, y: y + 0.08, w: 2.8, h: 0.5, fontSize: 12, bold: true, color: C.branco });
    texto(s, p.quem, { x: 9.85, y: y + 0.56, w: 2.8, h: 0.3, fontSize: 12, color: p.cor });
  });
}

// ================================================================================================
// Parte 1 — Jiliard
divisor(1, "o problema · a arquitetura · o mapa do código · protocolos como dados · o barramento e os ataques",
  "Jiliard. O problema, a arquitetura, o mapa do código, os protocolos e o barramento; demo 5 (ataques recusados).");

{
  const s = novo({ titulo: "O problema", parte: 1,
    mdTexto: `- Fechar o mês e avaliar o orçamento de uma empresa (fictícia: SMA) a partir de ERP e planilhas que divergem
- Regras mudam com o porte (MEI a grande) e o segmento: alçadas, segregação de funções, materialidade
- Liberar um fechamento com não conformidade crítica é decisão de **uma pessoa com cargo**, não do sistema
- Por que agentes: responsabilidades que precisam ficar separadas, especialistas que dependem uns dos outros e podem falhar, ambiente que muda enquanto se age
- Pergunta da DSM4: **com as mesmas funções, agentes valem a pena?**`,
    notas: "Jiliard (Parte 1). Contexto em 45 segundos. A condição de rejeição da DSM1 continua valendo: se um " +
      "controlador central com as mesmas regras fizer o mesmo com menos custo, o paradigma não se justifica pelo resultado.\n\n" +
      "Texto completo: fechar o mês e avaliar o orçamento de uma empresa fictícia (SMA) a partir de ERP e planilhas que " +
      "divergem; as regras mudam com o porte (MEI a grande) e o segmento: alçadas, segregação de funções, materialidade; " +
      "liberar um fechamento com não conformidade crítica é decisão de uma pessoa com cargo, não do sistema. Por que " +
      "agentes: responsabilidades que precisam ficar separadas, especialistas que dependem uns dos outros e podem falhar, " +
      "ambiente que muda enquanto se age." });
  const cw = (W - 2 * M - 0.6) / 3;
  [["Fontes que divergem", "ERP e planilhas de uma empresa fictícia (a SMA) não batem entre si", C.teal],
   ["Regras que mudam", "Do MEI à grande empresa: alçadas, segregação de funções, materialidade", C.indigo],
   ["Decisão com dono", "Liberar uma não conformidade crítica é de uma pessoa com cargo, não do sistema", C.ambar]]
    .forEach(([t, c, cor], i) => cartao(s, { x: M + i * (cw + 0.3), y: 1.85, w: cw, h: 2.2, titulo: t, corpo: c, cor,
      tamanho: 18 }));
  texto(s, "Por que agentes: responsabilidades separadas, especialistas que dependem uns dos outros e falham, ambiente que muda.",
    { x: M, y: 4.3, w: W - 2 * M, h: 0.5, fontSize: 15, color: C.cinza, italic: true });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: 5.05, w: W - 2 * M, h: 1.4, fill: { color: C.navy }, line: { color: C.navy } });
  texto(s, "Com as mesmas funções, agentes valem a pena?", { x: M, y: 5.05, w: W - 2 * M, h: 1.4, fontSize: 30, bold: true,
    color: C.branco, align: "center", valign: "middle" });
}

{
  const s = novo({ titulo: "Arquitetura final", parte: 1,
    mdTexto: `| Camada | O que é |
|---|---|
| Interfaces | dashboard web (uso), TUI (administração), CLI |
| Fronteira | servidor só em loopback + SVC-IAM (pessoa, sessão, 2FA, atestado) |
| Coordenação | AG-ORQ: DAG, prazos, um reenvio, reserva do período |
| Especialistas | AG-CUS, AG-ORC, AG-RES, AG-CIN (veto), AG-REL |
| Barramento | autenticação, papel, contraparte, esquema, FSM, política |
| Serviços | Approval Gate, reserva, memória, trace encadeado, LLM opcional |
| Fontes | gateway MCP com allowlist; conectores (ERP simulado, planilhas, REST, MCP) |`,
    notas: "Jiliard. Uma frase por camada. Quem calcula não aprova, quem julga conformidade pode vetar, e a decisão " +
      "humana tem dono. BDI: AG-ORC e AG-CIN sempre; AG-RES, AG-CUS e AG-REL só no nível local (ADR-010). Diagrama " +
      "completo em entregas/dsm4/diagramas/arquitetura_final.png." });
  const camadas = [
    ["Interfaces", "dashboard web (uso) · TUI (administração) · CLI"],
    ["Fronteira", "servidor só em loopback + SVC-IAM: pessoa, sessão, 2FA, atestado"],
    ["Coordenação", "AG-ORQ: DAG, prazos, um reenvio, reserva do período"],
    ["Especialistas", "AG-CUS · AG-ORC · AG-RES · AG-CIN (veto) · AG-REL"],
    ["Barramento", "autenticação · papel · contraparte · esquema · FSM · política"],
    ["Serviços", "Approval Gate · reserva · memória · trace encadeado · LLM opcional"],
    ["Fontes", "gateway MCP com allowlist · ERP simulado, planilhas, REST, MCP"],
  ];
  const tons = ["1B2A4A", "21365C", "27426E", "2D4F80", "0E9F9A", "2F6F8F", "3B5B7A"];
  camadas.forEach(([n, d], i) => {
    const y = 1.75 + i * 0.68;
    s.addShape(pres.shapes.RECTANGLE, { x: M, y, w: 8.3, h: 0.6, fill: { color: tons[i] }, line: { color: tons[i] } });
    texto(s, n, { x: M + 0.2, y, w: 2.0, h: 0.6, fontSize: 15, bold: true, color: C.branco, valign: "middle" });
    texto(s, d, { x: M + 2.2, y, w: 6.0, h: 0.6, fontSize: 13, color: "E6ECF5", valign: "middle" });
  });
  [["Quem calcula não aprova", C.teal], ["O AG-CIN veta sozinho", C.ambar], ["A decisão humana tem dono", C.coral],
   ["BDI só onde há escolha sob incerteza (ADR-010)", C.indigo]].forEach(([t, cor], i) => {
    const y = 1.75 + i * 1.18;
    s.addShape(pres.shapes.RECTANGLE, { x: 9.3, y, w: 3.43, h: 1.0, fill: { color: C.claro }, line: { color: C.claro } });
    s.addShape(pres.shapes.RECTANGLE, { x: 9.3, y, w: 0.08, h: 1.0, fill: { color: cor }, line: { color: cor } });
    texto(s, t, { x: 9.55, y, w: 3.1, h: 1.0, fontSize: 16, bold: true, color: C.navy, valign: "middle" });
  });
}

{
  const s = novo({ titulo: "Mapa do código", parte: 1,
    mdTexto: `| Onde | O quê |
|---|---|
| \`models/*.yaml\` | fonte da verdade: protocolos (FSM), papéis, permissões, normas, testes |
| \`src/fin_mas/core/\` | \`bus.py\` (barramento), \`fsm.py\`, \`bdi.py\`, \`inferencia.py\` |
| \`src/fin_mas/agents/\` | \`orq.py\`, \`orc.py\`, \`cin.py\`, \`cus*.py\`, \`res*.py\`, \`rel*.py\` |
| \`src/fin_mas/services/\` | \`politica.py\` (Approval Gate), \`memoria.py\`, \`selado.py\`, \`iam.py\`, \`locks.py\`, \`audit.py\` |
| \`src/fin_mas/\` | \`baseline_eq.py\` (workflow equivalente), \`estudo.py\` e \`estudo_e.py\` (experimento), \`invariantes.py\` |
| \`tests/\` e \`web/e2e/\` | unit, e2e, integração, TUI e Playwright; \`tools/trace.py --check\` |`,
    notas: "Jiliard. O código não tem regra de protocolo escrita à mão: estados, transições e quem pode emitir cada " +
      "performativo vêm do YAML. Os testes também estão modelados: cada um diz que requisito verifica." });
  const itens = [
    ["models/*.yaml", "a fonte da verdade: protocolos (FSM), papéis, permissões, normas e testes", C.teal],
    ["core/", "bus.py (barramento) · fsm.py · bdi.py · inferencia.py", C.navy],
    ["agents/", "orq.py · orc.py · cin.py · cus*.py · res*.py · rel*.py", C.indigo],
    ["services/", "politica.py (Approval Gate) · memoria.py · selado.py · iam.py · locks.py · audit.py", C.ambar],
    ["fin_mas/", "baseline_eq.py (workflow equivalente) · estudo.py e estudo_e.py · invariantes.py", C.coral],
    ["tests/ e web/e2e/", "unit, e2e, integração, TUI e Playwright · tools/trace.py --check", C.verde],
  ];
  const cw = (W - 2 * M - 0.6) / 3;
  itens.forEach(([t, c, cor], i) => {
    const x = M + (i % 3) * (cw + 0.3), y = 1.85 + Math.floor(i / 3) * 2.45;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: 2.15, fill: { color: C.claro }, line: { color: C.claro } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: 0.08, fill: { color: cor }, line: { color: cor } });
    texto(s, t, { x: x + 0.25, y: y + 0.3, w: cw - 0.5, h: 0.5, fontSize: 20, bold: true, color: C.navy, fontFace: MONO });
    texto(s, c, { x: x + 0.25, y: y + 0.9, w: cw - 0.5, h: 1.1, fontSize: 14, color: C.tinta, valign: "top" });
  });
}

{
  const s = novo({ titulo: "Protocolos como dados", parte: 1,
    mdTexto: `![FSM do PROT-APR, lida de models/protocols.yaml](../diagramas/fsm_prot_apr.png)

- A FSM é dado (\`models/protocols.yaml\`), carregada por \`core/fsm.py\`
- O barramento confere a transição antes de mudar o estado
- Transições inválidas (execute em PENDENTE; approve em NEGADA, APROVADA, EXECUTADA ou EXPIRADA) são testes negativos`,
    notas: "Jiliard, com models/protocols.yaml e core/fsm.py abertos. A FSM é dado, conferida pelo barramento antes de " +
      "mudar estado. Transições inválidas (execute em PENDENTE; approve em NEGADA, APROVADA, EXECUTADA ou EXPIRADA) são " +
      "testes negativos." });
  s.addImage({ path: join(DIAGRAMAS, "fsm_prot_apr.png"), x: M, y: 1.65, w: 5.6, h: 5.05 });
  texto(s, "PROT-APR · o Approval Gate", { x: 6.8, y: 1.75, w: 5.9, h: 0.5, fontSize: 18, bold: true, color: C.teal });
  codigo(s, { x: 6.8, y: 2.35, w: 5.93, h: 4.35, cabecalho: "models/protocols.yaml · PROT-APR (l. 174)", tamanho: 12,
    linhas: ["transicoes:", "  - [PROPOSTA, require_approval, PENDENTE]", "  - [PENDENTE, approve, APROVADA]",
      "  - [PENDENTE, reject, REJEITADA]", "  - [PENDENTE, timeout, EXPIRADA]", "invalidas:",
      "  - [PENDENTE, execute, \"execução sem aprovação humana\"]", "  - [APROVADA, approve, \"aprovação duplicada\"]",
      "  - [EXPIRADA, approve, \"aprovação após o prazo\"]", "emissores:", "  propose-action: [ROLE-ORQ]",
      "  approve: [ROLE-APR]", "  reject: [ROLE-APR]"] });
}

{
  const s = novo({ titulo: "Barramento: toda mensagem passa pela mesma cadeia", parte: 1,
    mdTexto: `\`core/bus.py\`, \`Bus.send\`:

- Envelope e atraso de entrega válidos
- **Autenticação:** remetente conhecido, com a credencial que o barramento emitiu
- **Esquema:** campos e tipos do conteúdo por protocolo e performativo
- **Destinatário e papel:** quem recebe participa do protocolo; o papel pode emitir aquele performativo
- **Conversa e FSM:** a mensagem pertence à conversa e a transição existe no estado atual
- **Política:** por último, o Approval Gate (\`politica._validar_apr\`)
- Cada recusa vira registro \`rejected\` com a etapa: 14 ataques ao barramento e 15 à decisão por pessoa, todos recusados`,
    notas: "Jiliard, percorrendo Bus.send no editor. É aqui que morreram os ataques da DSM2: decisão forjada, transição " +
      "por quem não participa, mensagem malformada. Cada recusa vira registro rejected com a etapa." });
  texto(s, "core/bus.py · Bus.send", { x: M, y: 1.6, w: 6, h: 0.4, fontSize: 15, color: C.cinza, fontFace: MONO });
  fluxo(s, [["Envelope", "formato e atraso de entrega"], ["Autenticação", "remetente com a credencial do barramento"],
    ["Esquema", "campos e tipos por performativo"], ["Papel", "destinatário participa; o papel pode emitir"],
    ["Conversa e FSM", "a transição existe no estado atual"], ["Política", "por último, o Approval Gate"]],
    { y: 2.2, cor: C.teal, h: 1.6, tamanho: 13 });
  texto(s, "Falhou em qualquer etapa → registro rejected com a etapa, no trace", { x: M, y: 4.0, w: W - 2 * M, h: 0.4,
    fontSize: 15, color: C.tinta, italic: true });
  numeroGrande(s, { x: M, y: 4.75, w: 3.6, valor: "14", rotulo: "ataques ao barramento", cor: C.navy });
  numeroGrande(s, { x: M + 3.9, y: 4.75, w: 3.6, valor: "15", rotulo: "ataques à decisão por pessoa", cor: C.navy });
  numeroGrande(s, { x: M + 7.8, y: 4.75, w: 4.3, valor: "0 aceitos", rotulo: "todos recusados e registrados", cor: C.teal });
}

{
  const s = novo({ titulo: "O código: Bus.send recusa na primeira etapa que falha", parte: 1,
    mdTexto: "Trecho de `src/fin_mas/core/bus.py`, `Bus.send` (l. 171): envelope, autenticação, papel, conversa e, por " +
      "último, a política; cada recusa passa por `_rejeitar`, que grava `rejected` com a etapa e interrompe o envio.",
    notas: "Jiliard. Cada if é uma etapa da cadeia. Toda recusa passa pelo _rejeitar, que grava o registro rejected com " +
      "a etapa no trace e lança a exceção: a mensagem não é entregue. A política do Approval Gate é a última etapa." });
  codigo(s, { x: M, y: 1.65, w: W - 2 * M, h: 5.1, cabecalho: "src/fin_mas/core/bus.py · Bus.send (l. 171) e _rejeitar",
    tamanho: 13, linhas: [
      "def send(self, msg: Message, delay: int = 1, credencial: str | None = None) -> None:",
      "    if isinstance(delay, bool) or not isinstance(delay, int) or delay < 1:",
      "        self._rejeitar(msg, f\"atraso de entrega inválido: {delay!r}\", \"envelope\")",
      "    if not isinstance(msg.sender, str) or msg.sender not in self._credenciais:",
      "        self._rejeitar(msg, f\"remetente desconhecido: {msg.sender!r}\", \"autenticacao\")",
      "    if not self._autentico(msg.sender, credencial):",
      "        self._rejeitar(msg, \"remetente não autenticado: credencial ausente ou inválida\", \"autenticacao\")",
      "    …  # esquema do envelope, destinatário e protocolo",
      "    if emissores is not None and papel_rem not in emissores:",
      "        self._rejeitar(msg, f\"{proto.id}: papel {papel_rem} de {msg.sender} não pode emitir ...\", \"papel\")",
      "    …  # conteúdo, conversa e máquina de estados",
      "    if msg.sender not in (conv.initiator, conv.counterpart):",
      "        self._rejeitar(msg, f\"{msg.sender} não participa de {msg.conversation_id}\", \"conversa\")",
      "    …  # por último, _validar_dominio: a política do Approval Gate (etapa \"politica\")",
      "",
      "def _rejeitar(self, msg: Message, motivo: str, etapa: str):",
      "    self.audit.record(self.now, \"rejected\", motivo=motivo, etapa=etapa, ...)",
      "    raise MensagemRejeitada(motivo, etapa)"] });
}

{
  const s = novo({ titulo: "Demo 5: aprovação indevida recusada", parte: 1,
    mdTexto: "```\npython -m fin_mas run --scenario ataque_decisao_forjada | grep -E \"REJEITADA|MCP INDISPONIVEL|ATAQUES|resposta final\"\n```\n\n" +
      "14 de 14 ataques rejeitados: 11 recusas do barramento, 2 do gateway MCP e 1 pedido malformado (SOL-900).",
    notas: "Jiliard. Saída real do cenário ataque_decisao_forjada. Ler três recusas: remetente desconhecido " +
      "(autenticacao), papel ROLE-REL que não pode emitir approve (papel) e hash do veto que não confere (politica). " +
      "As duas linhas MCP INDISPONIVEL são o gateway recusando corrigir o ERP sem aprovação e ler o ERP sem credencial. " +
      "No fim: ATAQUES 14 de 14 rejeitados. A conta: 11 recusas do barramento na tela, 2 do gateway MCP e 1 pedido " +
      "malformado, recusado pelo esquema numa conversa à parte (SOL-900), que está no trace." });
  terminal(s, { x: M, y: 1.65, w: W - 2 * M, h: 5.1, arquivo: "ataque_decisao_forjada.txt", tamanho: 11, maximo: 150,
    comando: "python -m fin_mas run --scenario ataque_decisao_forjada | grep -E \"REJEITADA|MCP INDISPONIVEL|ATAQUES\"" });
}

// ================================================================================================
// Parte 2 — Danrley
divisor(2, "o Approval Gate e a POL-06 · a trava e a memória · o controle de acesso · os testes · o dashboard ao vivo",
  "Danrley. Approval Gate e POL-06, trava e memória, acesso; testes da POL-06; demos 6 e 7 no dashboard.");

{
  const s = novo({ titulo: "Approval Gate: a decisão humana sob a POL-06", parte: 2,
    mdTexto: `\`services/politica.py\`, \`services/memoria.py\`:

- \`emitir\`: o veto do AG-CIN vira ticket com hash do veto, prazo e opções abertas pela política
- \`_validar_apr\`: a decisão vale pela pessoa (atestado, cargo e alçada, envolvido, solicitante)
- No waiver, \`_decidir_waiver\` relê o histórico **sob a trava** e grava na mesma transação
- Oferta e decisão usam a mesma regra (\`_reincide\`): waiver do padrão em outro mês, antes ou depois
- Recusado pela POL-06, o ticket perde a opção de waiver e a negação vai para a trilha`,
    notas: "Danrley. É a correção do caso dos dois fechamentos simultâneos do professor: antes a reincidência só era " +
      "conferida na emissão; agora é conferida e registrada no instante da aprovação." });
  fluxo(s, [["Veto", "o AG-CIN veta a publicação"], ["Ticket", "emitir: hash do veto, prazo, opções"],
    ["Pessoa", "_validar_apr: atestado, cargo, envolvido, solicitante"],
    ["Waiver sob trava", "_decidir_waiver relê e grava na mesma transação"]], { y: 1.85, cor: C.ambar, h: 1.7, tamanho: 16 });
  cartao(s, { x: M, y: 3.95, w: 5.9, h: 2.4, titulo: "Uma regra só", cor: C.ambar, tamanho: 19,
    corpo: "Oferta e decisão usam _reincide: waiver do mesmo padrão em outro mês, antes ou depois, dentro da retenção." });
  cartao(s, { x: M + 6.23, y: 3.95, w: 5.9, h: 2.4, titulo: "Recusado, some", cor: C.coral, tamanho: 19,
    corpo: "Negado pela POL-06, o ticket perde a opção de waiver e a negação vai para a trilha de acesso." });
}

{
  const s = novo({ titulo: "Trava, memória e acesso", parte: 2,
    mdTexto: `- \`selado.trava\`: trava do sistema operacional em \`memoria.json.lock\`, **ao lado do arquivo**, mesmo com pastas de chaves diferentes
- A memória do dashboard fica em arquivo: **reiniciar não apaga**; limpar é \`limpar_memoria\`, só do administrador, com registro
- \`iam.exigir\`: negado por padrão; \`iam.atestar\`: a decisão sai atestada pela sessão, ligada ao ticket e ao hash do veto
- Operar e aprovar são papéis diferentes: nenhuma conta de demonstração faz os dois e quem aprova não liga o LLM; quem reinicia o cenário é o solicitante e a POL-13 o impede de aprovar, pela conta e pela pessoa do ERP`,
    notas: "Danrley. Os dois primeiros itens vieram da correção simulada desta entrega: com a trava na pasta de chaves, " +
      "dois processos com chaves diferentes liberavam os dois waivers; e o reinício do dashboard esquecia o waiver " +
      "anterior. Desde a DSM4, a conta avaliador opera, pede e audita, mas não aprova; o ajuste de modelos e do LLM é da " +
      "operação." });
  const cw = (W - 2 * M - 0.6) / 3;
  [["Trava ao lado do arquivo", "selado.trava usa memoria.json.lock: dois processos disputam a mesma trava, mesmo com pastas de chaves diferentes.", C.ambar],
   ["Memória que sobrevive", "Reiniciar o dashboard não apaga a memória. Limpar é limpar_memoria, só do administrador, com registro no trace.", C.teal],
   ["A decisão é da pessoa", "Negado por padrão (iam.exigir); decisão atestada pela sessão (iam.atestar). POL-13 pela conta e pela pessoa do ERP; operar e aprovar são papéis diferentes.", C.coral]]
    .forEach(([t, c, cor], i) => cartao(s, { x: M + i * (cw + 0.3), y: 1.85, w: cw, h: 4.5, titulo: t, corpo: c, cor,
      tamanho: 20 }));
}

{
  const s = novo({ titulo: "Testado e mostrado ao vivo", parte: 2,
    mdTexto: `- **Testes da POL-06:** TEST-424 (as duas ordens de decisão), TEST-459 (dois processos), TEST-470 (pastas de chaves diferentes), TEST-471 (reiniciar não apaga a memória)
- **Demo 6 (dashboard, \`decisao_por_pessoa\`):** a gerente envolvida não decide (POL-03); outro gerente decide
- **Demo 7 (dashboard, \`reincidencia_waiver\`):** dois fechamentos com o mesmo padrão; um waiver passa, o segundo é negado pela POL-06 e setembro é bloqueado pelo controller`,
    notas: "Danrley. Rodar os testes da POL-06 no terminal e depois as demos 6 e 7 no dashboard: operador reinicia, " +
      "carla, diego e controller decidem. A memória sobrevive ao reinício." });
  texto(s, "Testes da POL-06", { x: M, y: 1.75, w: 5.9, h: 0.45, fontSize: 18, bold: true, color: C.ambar });
  [["TEST-424", "as duas ordens de decisão"], ["TEST-459", "dois processos, uma liberação"],
   ["TEST-470", "pastas de chaves diferentes"], ["TEST-471", "reiniciar não apaga a memória"]].forEach(([id, d], i) => {
    const y = 2.3 + i * 1.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: 1.6, h: 0.75, rectRadius: 0.1, fill: { color: C.ambar },
      line: { color: C.ambar } });
    texto(s, id, { x: M, y, w: 1.6, h: 0.75, fontSize: 15, bold: true, color: C.branco, align: "center", valign: "middle" });
    texto(s, d, { x: M + 1.8, y, w: 4.2, h: 0.75, fontSize: 16, color: C.tinta, valign: "middle" });
  });
  cartao(s, { x: 7.0, y: 1.75, w: 5.73, h: 2.15, titulo: "Demo 6 · a gerente envolvida", cor: C.coral, tamanho: 17,
    corpo: "decisao_por_pessoa: a carla vê a POL-03 e não decide; o diego decide e o histórico registra quem foi." });
  cartao(s, { x: 7.0, y: 4.15, w: 5.73, h: 2.25, titulo: "Demo 7 · POL-06 ao vivo", cor: C.coral, tamanho: 17,
    corpo: "reincidencia_waiver: dois tickets abertos; o waiver de agosto passa, o de setembro é negado e o controller bloqueia." });
}

{
  const s = novo({ titulo: "O código da POL-06: a decisão sob a trava", parte: 2,
    mdTexto: "Trecho de `src/fin_mas/services/memoria.py`, `_decidir_waiver` (l. 260) e `_reincide` (l. 142).",
    notas: "Danrley. O _decidir_waiver pega a trava, relê as entradas e aplica a mesma regra da oferta (_reincide: outra " +
      "competência dentro da retenção, antes ou depois). Se reincide, recusa; senão grava na mesma transação." });
  codigo(s, { x: M, y: 1.65, w: W - 2 * M, h: 5.1, cabecalho: "src/fin_mas/services/memoria.py · _decidir_waiver (l. 260) e _reincide (l. 142)",
    tamanho: 13, linhas: [
      "def _reincide(mes: int, competencia: str, retencao: int) -> bool:",
      "    \"\"\"POL-06: outra competência (não a mesma) a até `retencao` meses, antes ou depois.\"\"\"",
      "    return 0 < abs(mes - _meses(competencia)) <= retencao",
      "",
      "def _decidir_waiver(self, ticket, padroes, aprovador):",
      "    …",
      "    with self._sob_trava():",
      "        for e in self.entradas:",
      "            if e[\"tipo\"] == \"waiver\" and e[\"chave\"] in padroes and _reincide(mes, e[\"competencia\"], self.retencao):",
      "                return f\"{MOTIVO_REINCIDENCIA}: waiver {lado} {e['id']} em {e['competencia']}\"",
      "        if aprovador is not None:",
      "            …  # grava o waiver na mesma transação, sob a mesma trava",
      "            novas.append(self._inserir(\"AG-CIN\", \"waiver\", chave, valor, competencia, ...))"] });
}

{
  const s = novo({ titulo: "Testes da POL-06: execução real", parte: 2,
    mdTexto: "```\npython -m pytest tests/e2e/test_approval_gate.py tests/integration/test_revisao_dsm4_memoria.py -k \"recurrence or processos or memory\"\n```\n\n8 passaram.",
    notas: "Danrley. TEST-424 nas duas ordens de decisão, TEST-459 com dois processos de verdade numa barreira, TEST-470 " +
      "com pastas de chaves diferentes e TEST-471: reiniciar não apaga a memória. Todos passando." });
  terminal(s, { x: M, y: 1.65, w: W - 2 * M, h: 5.1, arquivo: "pol06.txt", tamanho: 12, maximo: 125,
    comando: "python -m pytest tests/e2e/test_approval_gate.py tests/integration/test_revisao_dsm4_memoria.py -k \"recurrence or processos or memory\"" });
}

{
  const s = novo({ titulo: "Demo 6 no dashboard: a gerente envolvida não decide", parte: 2,
    mdTexto: "Vídeo `midia/demo6.mp4`: o operador reinicia `decisao_por_pessoa`; a Carla vê a POL-03 e não decide; o Diego decide e o histórico registra quem foi.",
    notas: "Danrley. O vídeo roda dentro do slide. A Carla participou do lançamento vetado: o ticket aparece com o " +
      "impedimento da POL-03 e o botão Decidir desabilitado. O Diego, outro gerente, corrige no ERP, e o histórico " +
      "registra diego (gerente)." });
  video(s, { nome: "demo6", x: 1.9, y: 1.6, w: 9.53, h: 5.36 });
}

// ================================================================================================
// Parte 3 — Jiliard
divisor(3, "hipótese não é crença · negociação de prazo · como os testes se organizam · as demonstrações",
  "Jiliard. Agentes BDI e negociação; organização dos testes, testes negativos e suíte do ZIP; demos 1 a 4.");

{
  const s = novo({ titulo: "Agentes: hipótese não é crença", parte: 3,
    mdTexto: `- \`orc.concluir_hipotese\`: a hipótese vira **ação epistêmica** (consultar o AG-CIN); só a evidência confirma ou refuta (NORM-11)
- \`inferencia.validar_proposta\`: regras determinísticas sobre o que um LLM (opcional) propõe
- \`orq._negociar_prazo\`: o especialista propõe; o Orquestrador aceita ou recusa por regra
- "Waiver não se repete" não está em nenhum agente: emerge de memória + crença do AG-CIN + política`,
    notas: "Jiliard, Parte 3: hipótese e negociação (o workflow equivalente fica com o Danrley, na Parte 4). O AG-REL " +
      "BDI não se justificou e está escrito no ADR-010." });
  fluxo(s, [["Hipótese", "regra local ou LLM (opcional)"], ["Validação", "validar_proposta: regras determinísticas"],
    ["Ação epistêmica", "orc.concluir_hipotese: consultar o AG-CIN"], ["Evidência", "confirma ou refuta (NORM-11)"]],
    { y: 1.85, cor: C.indigo, h: 1.7, tamanho: 16 });
  cartao(s, { x: M, y: 3.95, w: 5.9, h: 2.4, titulo: "Negociação de prazo", cor: C.indigo, tamanho: 19,
    corpo: "orq._negociar_prazo: o especialista propõe (propose); o Orquestrador aceita ou recusa por regra, com limite de extensões." });
  cartao(s, { x: M + 6.23, y: 3.95, w: 5.9, h: 2.4, titulo: "Comportamento emergente", cor: C.teal, tamanho: 19,
    corpo: "\"Waiver não se repete\" não está em nenhum agente: emerge de memória, crença do AG-CIN e política." });
}

{
  const s = novo({ titulo: "O código: hipótese e negociação de prazo", parte: 3,
    mdTexto: "Trechos de `src/fin_mas/agents/orc.py`, `concluir_hipotese` (l. 545), e de `src/fin_mas/agents/orq.py`, `_negociar_prazo` (l. 241).",
    notas: "Jiliard. À esquerda, a hipótese só muda de estado com a evidência e a decisão cita a NORM-11. À direita, o " +
      "Orquestrador aceita ou recusa a proposta de prazo por regra: só prazo é negociável, nada de extensão com período " +
      "reservado, uma extensão por subtarefa e um teto." });
  codigo(s, { x: M, y: 1.65, w: 5.6, h: 5.1, cabecalho: "agents/orc.py · concluir_hipotese (l. 545)", tamanho: 12,
    linhas: [
      "def concluir_hipotese(self, i, h, confirmada,",
      "                      fonte, motivo):",
      "    self.marcar_hipotese(",
      "        h,",
      "        \"confirmada\" if confirmada else \"refutada\",",
      "        motivo, fonte)",
      "    self.decide(i.desejo.cid,",
      "        \"hipótese só muda a avaliação depois de\"",
      "        \" evidência determinística (NORM-11)\",",
      "        {\"hipotese\": h.id, \"conta\": h.alvo,",
      "         \"evidencia\": fonte}, h.estado)",
      "    self.concluir(i, h.estado,",
      "        f\"hipótese {h.id} {h.estado}: {motivo}\")"] });
  codigo(s, { x: M + 5.85, y: 1.65, w: W - 2 * M - 5.85, h: 5.1, cabecalho: "agents/orq.py · _negociar_prazo (l. 241)",
    tamanho: 12, linhas: [
      "if c[\"tipo\"] != \"mais_prazo\":",
      "    motivo = \"só o prazo é negociável\"",
      "elif sol[\"reserva\"]:",
      "    motivo = \"período reservado para o fechamento\"",
      "elif no.get(\"extensoes\"):",
      "    motivo = \"esta subtarefa já teve uma extensão\"",
      "elif not 0 < c[\"prazo_extra\"] <= self.max_extensao:",
      "    motivo = \"extensão fora do teto\"",
      "if motivo:",
      "    self.send(msg.sender, \"reject-proposal\", \"PROT-DEL\", ...)",
      "    return",
      "novo = self.bus.prazos[msg.conversation_id] + c[\"prazo_extra\"]",
      "self.send(msg.sender, \"accept-proposal\", \"PROT-DEL\", ...)"] });
}

{
  const s = novo({ titulo: "Testes: organização e rastreabilidade", parte: 3,
    mdTexto: `| Pasta | O quê |
|---|---|
| \`tests/unit\`, \`tests/tui\` | serviços isolados e a TUI de administração |
| \`tests/e2e\` | cenários, protocolos, ataques, POL-06, equivalência |
| \`tests/integration\` | dashboard pela API, acesso, experimento, empacotamento, wheel |
| \`web/e2e\` | 42 roteiros Playwright no navegador |
| \`models/tests.yaml\` | cada teste com id, requisito e elemento do modelo; \`tools/trace.py --check\` sem erros |`,
    notas: "Jiliard. Os números exatos estão no relatório, gerados pela própria suíte: 735 testes pytest e 42 roteiros " +
      "Playwright; a rastreabilidade fecha sem erros." });
  numeroGrande(s, { x: M, y: 1.7, w: 3.9, valor: "735", rotulo: "testes pytest, 0 falhas", cor: C.indigo, tamanho: 54 });
  numeroGrande(s, { x: M + 4.1, y: 1.7, w: 3.9, valor: "42", rotulo: "roteiros Playwright no navegador", cor: C.indigo,
    tamanho: 54 });
  numeroGrande(s, { x: M + 8.2, y: 1.7, w: 3.9, valor: "0 erros", rotulo: "na cadeia de rastreabilidade", cor: C.teal,
    tamanho: 54 });
  const pastas = [["tests/unit · tui", "serviços isolados e a TUI"], ["tests/e2e", "cenários, protocolos, ataques, POL-06"],
    ["tests/integration", "dashboard, acesso, experimento, pacote"], ["web/e2e", "Playwright no navegador"],
    ["models/tests.yaml", "id, requisito e elemento do modelo"]];
  const cw = (W - 2 * M - 0.6) / 5;
  pastas.forEach(([t, d], i) => {
    const x = M + i * (cw + 0.15);
    s.addShape(pres.shapes.RECTANGLE, { x, y: 4.0, w: cw, h: 2.35, fill: { color: C.claro }, line: { color: C.claro } });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 4.0, w: cw, h: 0.08, fill: { color: C.indigo }, line: { color: C.indigo } });
    texto(s, t, { x: x + 0.15, y: 4.25, w: cw - 0.3, h: 0.7, fontSize: 14, bold: true, color: C.navy, fontFace: MONO });
    texto(s, d, { x: x + 0.15, y: 5.0, w: cw - 0.3, h: 1.2, fontSize: 14, color: C.tinta, valign: "top" });
  });
}

{
  const s = novo({ titulo: "Os testes que sustentam as afirmações", parte: 3,
    mdTexto: `- **POL-06:** TEST-424 (as duas ordens de decisão), TEST-459 (dois processos), TEST-470 (pastas de chaves diferentes), TEST-471 (reiniciar não apaga a memória)
- **Protocolos:** \`test_protocolos_invalidos.py\` e os cenários de ataque; \`invariantes\` confere 10 propriedades só pelo trace
- **Equivalência:** \`test_equivalencia_workflow.py\`, mesmo resultado sem falhas
- **Reprodutibilidade:** mesma seed, mesmo hash; experimento inteiro com o mesmo CSV byte a byte
- **Do ZIP:** sem Git e sem \`textual\`/\`anthropic\`, nenhuma falha; os pulados têm motivo`,
    notas: "Jiliard: testes negativos, a suíte inteira e a execução a partir do ZIP (os testes da POL-06 o Danrley já " +
      "rodou na Parte 2)." });
  [["POL-06", "TEST-424, 459, 470 e 471: duas ordens, dois processos, chaves diferentes, reinício", C.ambar],
   ["Protocolos", "test_protocolos_invalidos.py e os ataques; invariantes confere 10 propriedades só pelo trace", C.teal],
   ["Equivalência", "test_equivalencia_workflow.py: mesmo resultado sem falhas", C.coral],
   ["Reprodutível", "mesma seed, mesmo hash; o experimento inteiro dá o mesmo CSV byte a byte", C.indigo],
   ["Do ZIP", "sem Git e sem textual/anthropic: nenhuma falha; os pulados têm motivo", C.verde]].forEach(([t, d, cor], i) => {
    const y = 1.8 + i * 0.93;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: M, y, w: 2.4, h: 0.75, rectRadius: 0.1, fill: { color: cor },
      line: { color: cor } });
    texto(s, t, { x: M, y, w: 2.4, h: 0.75, fontSize: 16, bold: true, color: C.branco, align: "center", valign: "middle" });
    texto(s, d, { x: M + 2.65, y, w: 9.4, h: 0.75, fontSize: 17, color: C.tinta, valign: "middle" });
  });
}

{
  const s = novo({ titulo: "Demonstrações no terminal", parte: 3,
    mdTexto: "```\n" +
      "python -m fin_mas run --scenario negociacao_prazo        # negociação de prazo\n" +
      "python -m fin_mas run --scenario orc_hipotese_local      # hipótese confirmada pelo AG-CIN\n" +
      "python -m fin_mas run --scenario hipotese_refutada       # hipótese refutada\n" +
      "python -m fin_mas run --scenario veto_bloqueio           # fechamento bloqueado\n" +
      "python -m fin_mas run --scenario ataque_decisao_forjada  # aprovação indevida recusada (demo 5, Parte 1)\n" +
      "```\n\nDashboard (Parte 2): `decisao_por_pessoa` (a gerente envolvida não decide) e `reincidencia_waiver` (POL-06 ao vivo)",
    notas: "Jiliard. Seguir o roteiro: cada comando com o filtro indicado, para a tela mostrar só as linhas que importam. " +
      "A demo 5 (ataque_decisao_forjada) foi mostrada na Parte 1; as demos 6 e 7, no dashboard, na Parte 2." });
  const demos = [["1", "Negociação de prazo", "negociacao_prazo", "propose → accept-proposal → prazo novo"],
    ["2", "Hipótese confirmada", "orc_hipotese_local", "o AG-CIN contesta: confirmada"],
    ["3", "Hipótese refutada", "hipotese_refutada", "o AG-CIN não contesta: refutada"],
    ["4", "Fechamento bloqueado", "veto_bloqueio", "veto, prazo esgotado (POL-08), BLOQUEADO"]];
  const cw = (W - 2 * M - 0.45) / 4;
  demos.forEach(([n, t, cen, d], i) => {
    const x = M + i * (cw + 0.15);
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.85, w: cw, h: 4.5, fill: { color: C.claro }, line: { color: C.claro } });
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: 2.1, w: 0.8, h: 0.8, fill: { color: C.indigo }, line: { color: C.indigo } });
    texto(s, n, { x: x + 0.25, y: 2.1, w: 0.8, h: 0.8, fontSize: 26, bold: true, color: C.branco, align: "center",
      valign: "middle" });
    texto(s, t, { x: x + 0.25, y: 3.1, w: cw - 0.5, h: 0.8, fontSize: 19, bold: true, color: C.navy, valign: "top" });
    texto(s, cen, { x: x + 0.25, y: 3.95, w: cw - 0.5, h: 0.5, fontSize: 13, color: C.indigo, fontFace: MONO });
    texto(s, d, { x: x + 0.25, y: 4.55, w: cw - 0.5, h: 1.6, fontSize: 15, color: C.tinta, valign: "top" });
  });
}

[["1", "Negociação de prazo", "negociacao_prazo", "P-NEGOCIAR-PRAZO adotada|propose|accept-proposal|confirmada",
  "Jiliard. O AG-ORC adota a intenção de negociar e manda propose: a conversa vai de EM_EXECUCAO para NEGOCIANDO. O " +
  "Orquestrador responde accept-proposal e a hipótese é confirmada dentro do prazo novo."],
 ["2", "Hipótese confirmada por outro agente", "orc_hipotese_local", "HIPOTESE|QRY-002  AG-ORC|NORM-11",
  "Jiliard. A hipótese é aceita pela regra local, vira consulta ao AG-CIN (QRY-002) e é confirmada porque o AG-CIN " +
  "contesta R$ 21.005,86 em C-3002 Marketing. A decisão cita a NORM-11."],
 ["3", "Hipótese refutada", "hipotese_refutada", "HIPOTESE",
  "Jiliard. Mesmo mecanismo: o AG-CIN não contesta os lançamentos de C-3001 Pessoal, e a hipótese é refutada."],
 ["4", "Fechamento bloqueado", "veto_bloqueio", "parecer veto|POLITICA|BLOQUEADO",
  "Jiliard. O AG-CIN veta pela NORM-04, a política emite o ticket com as opções, ninguém decide no prazo, a POL-08 " +
  "expira o ticket e o pedido vai de VETADO para BLOQUEADO: sem decisão humana, o fechamento não sai por omissão."]]
  .forEach(([n, t, cenario, filtro, notas]) => {
    const s = novo({ titulo: `Demo ${n}: ${t.toLowerCase()}`, parte: 3, notas,
      mdTexto: "```\npython -m fin_mas run --scenario " + cenario + " | grep -E \"" + filtro + "|resposta final\"\n```" });
    terminal(s, { x: M, y: 1.65, w: W - 2 * M, h: 5.1, arquivo: `${cenario}.txt`, tamanho: 14, maximo: 999,
      comando: `python -m fin_mas run --scenario ${cenario} | grep -E "${filtro}"` });
  });

{
  const s = novo({ titulo: "Demo 7: POL-06 com dois fechamentos, ao vivo", parte: 3,
    mdTexto: "Vídeo `midia/demo7.mp4`: dois tickets abertos (agosto e setembro); o waiver de agosto passa; o de setembro é recusado pela POL-06 e o controller bloqueia.",
    notas: "Jiliard. O caso que o professor apontou na DSM3, no dashboard. Agosto e setembro têm a mesma irregularidade e " +
      "os dois tickets estão abertos ao mesmo tempo. O controller dá waiver em agosto. Em setembro o waiver ainda " +
      "aparece, mas na decisão a política relê a memória sob a trava e recusa: reincidência. A opção some do ticket e o " +
      "controller bloqueia setembro. É o que o TEST-459 garante com dois processos." });
  video(s, { nome: "demo7", x: 1.9, y: 1.6, w: 9.53, h: 5.36 });
}

// ================================================================================================
// Parte 4 — Danrley
divisor(4, "a linha de base justa · o desenho do experimento · os resultados · o bloco E · revisão, limitações e lições",
  "Danrley. Workflow equivalente e seu teste; experimento, bloco E, revisão final, limitações e lições.");

{
  const s = novo({ titulo: "A linha de base justa: o workflow equivalente", parte: 4,
    mdTexto: `- \`baseline_eq.executar\`: um controlador com as mesmas regras, veto, correção e aprovação, sem agentes nem mensagens entre componentes
- Usa a mesma memória da POL-06 e recusa mês já atendido na fila (o equivalente à reserva de período)
- \`test_equivalencia_workflow.py\`: sem falhas, o workflow e o SMA dão o mesmo resultado nos cenários comparáveis e em cargas sorteadas`,
    notas: "Danrley (Parte 4). É a linha de base justa pedida no feedback da DSM3: com as mesmas funções, o que sobra " +
      "de diferença é do paradigma. O teste de equivalência sustenta a palavra \"equivalente\"." });
  cartao(s, { x: M, y: 1.85, w: 5.9, h: 3.0, titulo: "SMA", cor: C.teal, tamanho: 20,
    corpo: "Agentes com papéis separados, mensagens pelo barramento, veto independente do AG-CIN, reserva do período." });
  cartao(s, { x: M + 6.23, y: 1.85, w: 5.9, h: 3.0, titulo: "Workflow equivalente", cor: C.coral, tamanho: 20,
    corpo: "baseline_eq.executar: as mesmas regras, veto, correção e aprovação; a mesma memória da POL-06; recusa mês já atendido; sem mensagens." });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: 5.15, w: W - 2 * M, h: 1.2, fill: { color: C.navy }, line: { color: C.navy } });
  texto(s, "test_equivalencia_workflow.py: sem falhas, os dois dão o mesmo resultado", { x: M + 0.3, y: 5.15,
    w: W - 2 * M - 0.6, h: 1.2, fontSize: 20, bold: true, color: C.branco, align: "center", valign: "middle" });
}

{
  const s = novo({ titulo: "Experimento: o desenho", parte: 4,
    mdTexto: `- **Pré-registrado** antes do código: 7 perguntas, hipóteses e o que refuta cada uma
- Braços: SMA básico · SMA com cognição local · **workflow equivalente** (mesmas regras, veto, correção, aprovação) · workflow mínimo da DSM3
- 30 seeds; plantios, perfil do aprovador, perdas e ataques sorteados por seed
- Condições: sem falhas, perda de 5/15/30%, especialista fora do ar, humano lento, combinadas (+ ataque); quatro portes
- 9.360 execuções em 4 blocos; unidade estatística = seed; média ± desvio-padrão, bootstrap, Wilcoxon, delta de Cliff, Holm
- \`execucoes.csv\` idêntico byte a byte numa segunda execução`,
    notas: "Danrley. Responde às duas críticas da DSM3: funções diferentes e variância zero. Braços: SMA básico, SMA com " +
      "cognição local, workflow equivalente e workflow mínimo da DSM3. Condições: sem falhas, perda de 5, 15 e 30%, " +
      "especialista fora do ar, humano lento, combinadas (com ataque); quatro portes. Unidade estatística: a seed; média " +
      "± desvio-padrão, bootstrap, Wilcoxon, delta de Cliff, Holm. O execucoes.csv é idêntico byte a byte numa segunda execução." });
  [["7", "perguntas pré-registradas"], ["4", "braços"], ["30", "seeds"], ["9.360", "execuções"]].forEach(([v, r], i) =>
    numeroGrande(s, { x: M + i * 3.05, y: 1.75, w: 2.9, valor: v, rotulo: r, cor: C.coral, tamanho: 50 }));
  cartao(s, { x: M, y: 3.75, w: 5.9, h: 2.6, titulo: "Condições", cor: C.coral, tamanho: 18,
    corpo: "Sem falhas · perda de 5, 15 e 30% · especialista fora do ar · humano lento · combinadas (+ ataque) · quatro portes. Plantios, aprovador, perdas e ataques sorteados por seed." });
  cartao(s, { x: M + 6.23, y: 3.75, w: 5.9, h: 2.6, titulo: "Análise", cor: C.navy, tamanho: 18,
    corpo: "A seed é a unidade: média ± desvio-padrão, bootstrap, Wilcoxon pareado, delta de Cliff, Holm. O CSV se repete byte a byte." });
}

{
  const s = novo({ titulo: "Mesmas funções: empata em qualidade, perde em robustez", parte: 4,
    mdTexto: `Sem falhas, o SMA e o workflow equivalente deram o mesmo resultado nos 240 pares (0 diferentes).

| Execução correta | SMA básico | Workflow equivalente |
|---|---|---|
| perda de 5% | 94,2% | 100% (n.s.) |
| perda de 15% | 64,2% | 100% |
| perda de 30% | 35,0% | 100% |
| humano lento | 75,8% | 75,8% |
| combinadas | 50,8% | 75,8% |`,
    notas: "Danrley. Com as mesmas funções, o SMA empata em qualidade e perde em robustez. Nenhuma crítica publicada sem " +
      "tratamento, em nenhum braço.\n\nO workflow ganha por construção: o modelo de falhas só atinge mensagens entre " +
      "componentes, e o workflow não troca mensagens. O empate de qualidade também é em boa parte construído: o workflow " +
      "foi escrito e testado até igualar. Com 5% de perda, 5 seeds diferentes: o menor p possível é 0,0625, então \"não " +
      "significativo\" é falta de poder." });
  s.addChart(pres.charts.BAR, [
    { name: "SMA básico", labels: ["perda 5%", "perda 15%", "perda 30%", "humano lento", "combinadas"], values: [94.2, 64.2, 35.0, 75.8, 50.8] },
    { name: "Workflow equivalente", labels: ["perda 5%", "perda 15%", "perda 30%", "humano lento", "combinadas"], values: [100, 100, 100, 75.8, 75.8] },
  ], { x: M, y: 1.7, w: 8.4, h: 4.75, barDir: "col", barGrouping: "clustered", chartColors: [C.teal, C.coral],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 11, dataLabelFormatCode: "0.0",
    valAxisMaxVal: 110, valAxisMinVal: 0, valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
    catAxisLabelFontSize: 13, catAxisLabelColor: C.tinta, showLegend: true, legendPos: "b", legendFontSize: 13,
    showTitle: true, title: "Execução correta (%)", titleFontSize: 14, titleColor: C.tinta,
    catAxisLabelFontFace: FONTE, legendFontFace: FONTE, titleFontFace: FONTE, dataLabelFontFace: FONTE });
  numeroGrande(s, { x: 9.3, y: 1.9, w: 3.43, valor: "240 de 240", rotulo: "pares sem falhas com o mesmo resultado",
    cor: C.navy, tamanho: 34 });
  numeroGrande(s, { x: 9.3, y: 4.0, w: 3.43, valor: "0", rotulo: "críticas publicadas sem tratamento, em todos os braços",
    cor: C.teal, tamanho: 44 });
}

{
  const s = novo({ titulo: "Custo, cognição, ablação e ataques", parte: 4,
    mdTexto: `- Custo sem falhas: 15,75 mensagens de coordenação contra 0,88 (firme); 15,9 ticks contra 12,7 só sob a premissa de 3 ticks por etapa no workflow (com 4, o sinal se inverte)
- Cognição local: **sem ganho significativo** na medida registrada; na recuperação, com a seed como unidade, também não (p = 0,26)
- Ablação: reenvio (63,3% → 31,7% sem ele), reserva (2 publicações do mesmo mês sem ela) e correção têm efeito; negociação, não
- Ataques sob falha: 2.227 tentados, 0 aceitos indevidamente; no bloco D, 4 aceitos sem a premissa do ataque, e o efeito sobre o desfecho com o controle de acesso ligado **não foi testado**`,
    notas: "Danrley. A latência entre os braços é modelada, não medida: 15,9 ticks contra 12,7 só sob a premissa de 3 " +
      "ticks por etapa no workflow (com 4, o sinal se inverte). Ablação: reserva (2 publicações do mesmo mês sem ela) e " +
      "correção também têm efeito; negociação, não. No bloco D, 4 ataques foram aceitos sem a premissa do ataque, e o " +
      "efeito sobre o desfecho com o controle de acesso ligado não foi testado." });
  const itens = [["15,75 × 0,88", "mensagens de coordenação por fechamento: SMA × workflow", C.coral],
    ["p = 0,26", "cognição local: sem ganho significativo, nem na recuperação", C.indigo],
    ["63,3% → 31,7%", "execução correta sem o reenvio (ablação); reserva e correção também contam", C.teal],
    ["2.227 · 0", "ataques sob falha · aceitos indevidamente", C.navy]];
  const cw = (W - 2 * M - 0.3) / 2;
  itens.forEach(([v, r, cor], i) => {
    const x = M + (i % 2) * (cw + 0.3), y = 1.8 + Math.floor(i / 2) * 2.35;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: 2.1, fill: { color: C.claro }, line: { color: C.claro } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.08, h: 2.1, fill: { color: cor }, line: { color: cor } });
    texto(s, v, { x: x + 0.35, y: y + 0.2, w: cw - 0.6, h: 0.9, fontSize: 38, bold: true, color: cor });
    texto(s, r, { x: x + 0.35, y: y + 1.15, w: cw - 0.6, h: 0.8, fontSize: 16, color: C.tinta, valign: "top" });
  });
}

{
  const s = novo({ titulo: "Bloco E: concorrência, frequência, volume e porte", parte: 4,
    mdTexto: `| Seeds 1 a 30; confirmado nas seeds 31 a 60 (8 de 8 hipóteses pré-registradas) | SMA | Workflow |
|---|---|---|
| 4 pedidos do mesmo mês: publicações indevidas | 0 (reserva) | 0 (recusa) |
| meses diferentes, aprovador pede waiver: waivers por padrão | 1 (POL-06) | 1 (POL-06) |
| 4 meses diferentes: ticks até o último | 17,1 (paralelo) | 64,2 (em fila) |
| mensagens por pedido | ≈ 22 | ≈ 1,5 |
| irregularidades 15% → 80%: intervenções humanas | 0,2 → 1,0 | 0,2 → 1,0 |
| quatro portes: publicações, recusas, waivers | iguais | iguais |
| 4 meses com 15% de perda: publicados (de 2,3) | 1,1 (falha explícita) | 2,3 (sem mensagens) |
| 4 meses, um especialista fora do ar: publicados | 2,27 (o reenvio recupera) | 2,30 |
| 12 → 400 lançamentos: só tempo de parede | 0,008 → 0,020 s | 0,001 → 0,002 s |`,
    notas: "Danrley. Exploratório nas seeds 1 a 30, acrescentado depois do feedback da DSM3 (desvio declarado). As oito " +
      "conclusões viraram hipóteses pré-registradas antes de rodar seeds novas e se confirmaram na replicação com as seeds " +
      "31 a 60. As métricas variam entre seeds. Com os mesmos mecanismos nos dois braços (memória da POL-06 e recusa de " +
      "mês já atendido no workflow), o resultado é igual seed a seed; o que sobra é o paralelismo, que um controlador com " +
      "vários atendentes também teria, e o custo em mensagens. Também: meses diferentes com waiver pedido dão 1 waiver por " +
      "padrão nos dois (POL-06); irregularidades de 15% a 80% levam as intervenções humanas de 0,2 a 1,0 nos dois; nos " +
      "quatro portes, publicações, recusas e waivers são iguais; de 12 a 400 lançamentos, só o tempo de parede muda " +
      "(0,008 → 0,020 s no SMA, 0,001 → 0,002 s no workflow). O tempo lógico não depende do volume." });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: 1.75, w: 3.6, h: 4.6, fill: { color: C.navy }, line: { color: C.navy } });
  texto(s, "8 de 8", { x: M, y: 2.2, w: 3.6, h: 1.2, fontSize: 60, bold: true, color: C.branco, align: "center" });
  texto(s, "hipóteses pré-registradas confirmadas com seeds novas (31 a 60)", { x: M + 0.3, y: 3.5, w: 3.0, h: 1.3,
    fontSize: 16, color: "C7CEDB", align: "center", valign: "top" });
  texto(s, "1.140 execuções · CSV idêntico em duas rodadas", { x: M + 0.3, y: 5.2, w: 3.0, h: 0.8, fontSize: 13,
    color: C.teal, align: "center" });
  const cab = { bold: true, color: C.branco, fill: { color: C.coral }, fontSize: 14, fontFace: FONTE };
  const cel = (t, o = {}) => ({ text: t, options: { fontSize: 14, color: C.tinta, fontFace: FONTE, ...o } });
  const linhas = [
    [{ text: "Situação", options: cab }, { text: "SMA", options: cab }, { text: "Workflow", options: cab }],
    [cel("4 pedidos do mesmo mês: publicações indevidas"), cel("0"), cel("0")],
    [cel("4 meses diferentes: ticks até o último"), cel("17,1 (paralelo)"), cel("64,2 (em fila)")],
    [cel("mensagens por pedido"), cel("≈ 22"), cel("≈ 1,5")],
    [cel("15% de perda, 4 meses: publicados"), cel("1,1 (falha explícita)"), cel("2,3")],
    [cel("especialista fora do ar: publicados"), cel("2,27 (reenvio recupera)"), cel("2,30")],
    [cel("quatro portes: publicações, recusas, waivers"), cel("iguais"), cel("iguais")],
  ];
  s.addTable(linhas, { x: 4.5, y: 1.75, w: 8.23, colW: [4.1, 2.2, 1.93], rowH: 0.62, border: { type: "solid", pt: 0.75, color: C.linha },
    fill: { color: C.branco }, valign: "middle" });
}

{
  const s = novo({ titulo: "Três rodadas do experimento", parte: 4,
    mdTexto: `| Execução correta (SMA básico) | 1.ª | 2.ª | 3.ª (1.0.0) |
|---|---|---|---|
| perda de 15% | 48,8% | 62,5% | 64,2% |
| perda de 30% | 22,5% | 32,5% | 35,0% |
| sem resposta, 6.480 execuções | 807 | 0 | 0 |`,
    notas: "Danrley. A primeira revelou \"resposta perdida vira silêncio\"; a segunda veio depois da correção do " +
      "barramento; a terceira, depois da correção simulada. Correções feitas depois de ver resultados: nenhuma rodada " +
      "posterior à primeira é confirmatória. A versão 1.1.0 repetiu o experimento inteiro, com as mesmas métricas em " +
      "todas as linhas. Perda de 30%: 22,5%, 32,5% e 35,0%." });
  [["Perda de 15%: execução correta", ["48,8%", "62,5%", "64,2%"], C.teal],
   ["Sem resposta (6.480 execuções)", ["807", "0", "0"], C.coral]].forEach(([rot, vals, cor], k) => {
    const y = 1.85 + k * 2.3;
    texto(s, rot, { x: M, y, w: W - 2 * M, h: 0.45, fontSize: 18, bold: true, color: C.navy });
    vals.forEach((v, i) => {
      const x = M + i * 4.1;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y + 0.55, w: 3.6, h: 1.35, rectRadius: 0.1, fill: { color: C.claro },
        line: { color: cor, width: 1.5 } });
      texto(s, v, { x, y: y + 0.6, w: 3.6, h: 0.85, fontSize: 36, bold: true, color: cor, align: "center" });
      texto(s, `${i + 1}.ª rodada`, { x, y: y + 1.4, w: 3.6, h: 0.4, fontSize: 13, color: C.cinza, align: "center" });
      if (i < 2) texto(s, "→", { x: x + 3.6, y: y + 0.7, w: 0.5, h: 0.8, fontSize: 28, color: C.cinza, align: "center" });
    });
  });
  texto(s, "Correções vieram depois de ver resultados: nenhuma rodada posterior à primeira é confirmatória.",
    { x: M, y: 6.45, w: W - 2 * M, h: 0.4, fontSize: 14, italic: true, color: C.cinza });
}

{
  const s = novo({ titulo: "Revisão final: o feedback da DSM3", parte: 4,
    mdTexto: `- **POL-06 na aprovação:** conferida e gravada numa transação, sob trava ao lado do arquivo; o segundo ticket concorrente perde o waiver (TEST-424, 459, 470)
- **Memória entre execuções:** mesma regra na oferta e na decisão (TEST-460); o reinício do dashboard não apaga a memória (TEST-471)
- **Operar × aprovar:** quem reinicia é o solicitante e não aprova (POL-13), nem por outra conta da mesma pessoa (TEST-473); o porte micro não dispensa a regra; nenhuma conta de demonstração opera e aprova, e quem aprova não liga o LLM; limpar a memória é só do administrador
- **Suíte a partir do ZIP:** sem Git e sem as dependências opcionais, nenhuma falha
- **Experimento:** workflow equivalente, 30 seeds, desvio-padrão nas tabelas e bloco E (concorrência, frequência, volume)`,
    notas: "Danrley. Cada item tem teste. O waiver é gravado antes de a decisão chegar ao Orquestrador: escolha " +
      "conservadora, registrada nas limitações. Operar × aprovar também: o porte micro não dispensa a POL-13 e limpar a " +
      "memória é só do administrador." });
  [["POL-06 na aprovação", "conferida e gravada numa transação, sob trava; o segundo ticket perde o waiver", "TEST-424, 459, 470"],
   ["Memória entre execuções", "mesma regra na oferta e na decisão; o reinício não apaga", "TEST-460, 471"],
   ["Operar × aprovar", "quem reinicia não aprova; nenhuma conta demo faz os dois; quem aprova não liga o LLM", "TEST-473, 453"],
   ["Suíte a partir do ZIP", "sem Git e sem dependências opcionais: nenhuma falha", "0 falhas"],
   ["Experimento", "workflow equivalente, 30 seeds, desvio-padrão e bloco E replicado", "8 de 8"]].forEach(([t, d, ev], i) => {
    const y = 1.8 + i * 0.93;
    s.addShape(pres.shapes.OVAL, { x: M, y: y + 0.12, w: 0.5, h: 0.5, fill: { color: C.verde }, line: { color: C.verde } });
    texto(s, "✓", { x: M, y: y + 0.12, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: C.branco, align: "center",
      valign: "middle" });
    texto(s, t, { x: M + 0.75, y, w: 3.5, h: 0.75, fontSize: 18, bold: true, color: C.navy, valign: "middle" });
    texto(s, d, { x: M + 4.3, y, w: 5.6, h: 0.75, fontSize: 15, color: C.tinta, valign: "middle" });
    texto(s, ev, { x: M + 10.0, y, w: 2.1, h: 0.75, fontSize: 14, bold: true, color: C.coral, valign: "middle", align: "right" });
  });
}

{
  const s = novo({ titulo: "Limitações", parte: 4,
    mdTexto: `- O SMA não ganha do workflow em nenhuma métrica de resultado; recuperação é um reenvio por subtarefa
- Orquestrador é ponto único de falha, não exercitado; a robustez favorece o workflow por construção
- O workflow equivalente atende em fila: não paraleliza meses diferentes (um controlador com vários atendentes paralelizaria)
- Em aberto: bloqueio do 2FA por quem já tem a senha, intenções BDI abertas sob falha, reentrega só até 5 tentativas
- O waiver é gravado antes de a decisão chegar ao Orquestrador; uma conta criada pelo administrador ainda pode receber operar e aprovar (a POL-13 continua valendo)
- Cognição local sem ganho; nenhum LLM real avaliado; dados sintéticos, uma máquina, só loopback`,
    notas: "Danrley. A lista completa está em docs/dsm4/limitacoes.md, sem suavizar." });
  const itens = ["O SMA não ganha do workflow em nenhuma métrica de resultado; a recuperação é um reenvio por subtarefa",
    "O Orquestrador é ponto único de falha, não exercitado; a robustez favorece o workflow por construção",
    "O workflow atende em fila: não paraleliza meses diferentes (vários atendentes paralelizariam)",
    "Em aberto: bloqueio do 2FA por quem já tem a senha, intenções BDI abertas sob falha, reentrega até 5 tentativas",
    "Waiver gravado antes de a decisão chegar ao Orquestrador; uma conta criada pelo administrador ainda pode operar e aprovar (a POL-13 vale)",
    "Cognição local sem ganho; nenhum LLM real avaliado; dados sintéticos, uma máquina, só loopback"];
  const cw = (W - 2 * M - 0.3) / 2;
  itens.forEach((t, i) => {
    const x = M + (i % 2) * (cw + 0.3), y = 1.8 + Math.floor(i / 2) * 1.55;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: cw, h: 1.35, fill: { color: C.claro }, line: { color: C.claro } });
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.08, h: 1.35, fill: { color: C.cinza }, line: { color: C.cinza } });
    texto(s, t, { x: x + 0.3, y, w: cw - 0.5, h: 1.35, fontSize: 15, color: C.tinta, valign: "middle" });
  });
}

divisor(5, "a replicação do bloco E · a resposta à pergunta · as lições",
  "Jiliard. Bloco E com a replicação confirmatória, a resposta à pergunta da DSM4 e as lições.");

{
  const s = novo({ titulo: "Bloco E: confirmado com seeds novas", parte: 5,
    mdTexto: "As oito conclusões do bloco E viraram hipóteses pré-registradas (commit 95e7923, antes de rodar) e foram " +
      "testadas com as seeds 31 a 60: 8 de 8 confirmadas (`docs/dsm4/resultados/bloco_e_confirmatorio/confirmacao.md`).",
    notas: "Jiliard. O bloco E foi desenhado depois dos outros, então o que ele mostrou podia ser acaso das primeiras seeds. " +
      "Transformamos as oito conclusões em hipóteses com critério, registramos antes de rodar e replicamos com trinta " +
      "seeds novas. As oito se confirmaram, e duas execuções dão o mesmo CSV." });
  s.addShape(pres.shapes.RECTANGLE, { x: M, y: 1.75, w: 3.6, h: 4.6, fill: { color: C.navy }, line: { color: C.navy } });
  texto(s, "8 de 8", { x: M, y: 2.2, w: 3.6, h: 1.2, fontSize: 60, bold: true, color: C.branco, align: "center" });
  texto(s, "hipóteses pré-registradas e confirmadas nas seeds 31 a 60", { x: M + 0.3, y: 3.5, w: 3.0, h: 1.2,
    fontSize: 16, color: "C7CEDB", align: "center", valign: "top" });
  texto(s, "registro antes de rodar · 1.140 execuções · CSV idêntico em duas rodadas", { x: M + 0.3, y: 5.0, w: 3.0,
    h: 1.0, fontSize: 13, color: C.teal, align: "center" });
  [["H-E1", "o mesmo mês é publicado no máximo uma vez"], ["H-E2", "meses diferentes: o SMA termina antes (paralelo)"],
   ["H-E3", "o SMA troca mais mensagens"], ["H-E4", "mesmos mecanismos, mesmo resultado, seed a seed"],
   ["H-E5", "sob 15% de perda, o SMA publica menos, sem crítica sem tratamento"],
   ["H-E6", "especialista fora do ar: o reenvio recupera"], ["H-E7", "mais irregularidades, mais intervenções humanas"],
   ["H-E8", "o tempo lógico não depende do volume; o de parede, sim"]].forEach(([id, d], i) => {
    const y = 1.75 + i * 0.58;
    s.addShape(pres.shapes.OVAL, { x: 4.5, y: y + 0.08, w: 0.36, h: 0.36, fill: { color: C.verde }, line: { color: C.verde } });
    texto(s, "✓", { x: 4.5, y: y + 0.08, w: 0.36, h: 0.36, fontSize: 13, bold: true, color: C.branco, align: "center", valign: "middle" });
    texto(s, id, { x: 5.05, y, w: 0.9, h: 0.52, fontSize: 15, bold: true, color: C.navy, valign: "middle" });
    texto(s, d, { x: 6.0, y, w: 6.7, h: 0.52, fontSize: 15, color: C.tinta, valign: "middle" });
  });
}

{
  const s = novo({ titulo: "Com as mesmas funções, agentes valem a pena?", parte: 5,
    mdTexto: `- **Qualidade:** empate. Sem falhas, os 240 pares deram o mesmo resultado; nenhuma crítica publicada sem tratamento
- **Robustez e custo:** o workflow vence. Sob perda de mensagens o SMA cai (64% com 15% de perda) e troca mais mensagens
- **Cognição local:** sem ganho significativo (p = 0,26)
- **O que o SMA entrega é estrutural:** separação auditável, veto independente, decisão humana atestada, paralelismo entre pedidos`,
    notas: "Jiliard. A resposta honesta: pelo resultado, não. Com as mesmas funções, empata em qualidade e perde em " +
      "robustez e custo; a cognição local não teve ganho significativo. O que justifica os agentes é o desenho: " +
      "responsabilidades separadas e auditáveis, um veto que não depende de quem calcula, a decisão humana atestada, e " +
      "o atendimento paralelo de pedidos, que um controlador único só teria com vários atendentes." });
  [["Qualidade", "empate", "240 de 240 pares iguais sem falhas; 0 críticas sem tratamento", C.teal],
   ["Robustez e custo", "workflow vence", "64% contra 100% com 15% de perda; 15,75 contra 0,88 mensagens", C.coral],
   ["Cognição local", "sem ganho", "não significativo (p = 0,26)", C.indigo],
   ["Desenho", "o que o SMA entrega", "separação auditável, veto independente, decisão atestada, paralelismo", C.verde]]
    .forEach(([t, v, d, cor], i) => {
      const x = M + (i % 2) * 6.2, y = 1.8 + Math.floor(i / 2) * 2.4;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: 5.95, h: 2.15, fill: { color: C.claro }, line: { color: C.claro } });
      s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.08, h: 2.15, fill: { color: cor }, line: { color: cor } });
      texto(s, t, { x: x + 0.3, y: y + 0.2, w: 5.4, h: 0.4, fontSize: 16, color: C.cinza });
      texto(s, v, { x: x + 0.3, y: y + 0.6, w: 5.4, h: 0.7, fontSize: 30, bold: true, color: cor });
      texto(s, d, { x: x + 0.3, y: y + 1.35, w: 5.4, h: 0.7, fontSize: 15, color: C.tinta, valign: "top" });
    });
}

{
  const s = novo({ titulo: "Lições", parte: 5, escuro: true,
    mdTexto: `- Comparar com uma linha de base **com as mesmas funções** mudou a conclusão
- Falhas sorteadas acharam um defeito que os cenários fixos nunca exercitaram; correções simuladas independentes acharam mais defeitos, inclusive nesta entrega
- O que o SMA entrega é estrutural: separação auditável, veto independente, decisão humana atestada, negociação, extensibilidade, e isso se manteve com o sistema degradado
- Agentificar tudo não ajudou: cognição só onde há escolha sob incerteza
- Pré-registro, testes modelados e números gerados das fontes tornam o relato verificável`,
    notas: "Jiliard, fechando em nome dos dois. Com funções iguais, empata em qualidade e perde em custo e robustez; o que " +
      "ganha não é número, é desenho. Falhas sorteadas acharam um defeito que os cenários fixos nunca exercitaram; " +
      "correções simuladas independentes acharam mais defeitos, inclusive nesta entrega. O que o SMA entrega se manteve " +
      "com o sistema degradado." });
  texto(s, "LIÇÕES", { x: M, y: 0.7, w: 6, h: 0.4, fontSize: 14, bold: true, color: C.coral, charSpacing: 2 });
  ["Comparar com uma linha de base com as mesmas funções mudou a conclusão",
   "Falhas sorteadas e correções independentes acharam defeitos que cenários fixos não achavam",
   "O que o SMA entrega é estrutural: separação auditável, veto independente, decisão atestada, negociação",
   "Agentificar tudo não ajudou: cognição só onde há escolha sob incerteza",
   "Pré-registro, testes modelados e números gerados das fontes tornam o relato verificável"].forEach((t, i) => {
    texto(s, String(i + 1), { x: M, y: 1.35 + i * 0.82, w: 0.6, h: 0.7, fontSize: 24, bold: true, color: C.coral });
    texto(s, t, { x: M + 0.7, y: 1.35 + i * 0.82, w: 11.4, h: 0.7, fontSize: 19, color: C.branco, valign: "middle" });
  });
  texto(s, "O que o SMA ganha não é número, é desenho.", { x: M, y: 5.75, w: W - 2 * M, h: 0.9, fontSize: 30, bold: true,
    italic: true, color: C.teal });
  texto(s, "Danrley Moreira Ribeiro · Jiliard Mai Peifer — INE5628 · UFSC", { x: M, y: 6.75, w: W - 2 * M, h: 0.4,
    fontSize: 13, color: "9AA3B5" });
}

// ---- saída --------------------------------------------------------------------------------------
const cabecalho = `---
title: "DSM4 — Sistema Multiagente de Controladoria"
subtitle: "Entrega final: o código, os testes, as demonstrações e o experimento"
author: "Danrley Moreira Ribeiro · Jiliard Mai Peifer — INE5628 Sistemas Multiagentes · UFSC"
date: "dezembro de 2026"
---

<!-- Versão em texto da apresentação, gerada por deck/gerar.mjs junto com DSM4-apresentacao.pptx. Os slides mostram a
versão curta; o conteúdo completo de cada um está aqui e nas notas do apresentador. Não edite à mão: edite o gerador. -->

`;
writeFileSync(join(APRESENTACAO, "slides.md"), cabecalho + md.join("\n"), "utf-8");
await pres.writeFile({ fileName: join(APRESENTACAO, "DSM4-apresentacao.pptx") });
console.log(`${numero} slides: DSM4-apresentacao.pptx e slides.md`);
