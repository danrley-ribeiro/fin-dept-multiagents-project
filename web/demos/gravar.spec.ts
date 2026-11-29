// Demonstrações do dashboard gravadas para os slides (demos 6 e 7 do roteiro da DSM4). Cada teste é um vídeo contínuo,
// com legendas na tela. Servidor real, contas de demonstração reais, decisões reais.
import { expect, test, type Page } from "@playwright/test";
import { comando, entrar, estado, reiniciar, SEM_SESSAO } from "../e2e/apoio";

test.use({ storageState: SEM_SESSAO });

async function legenda(page: Page, texto: string, ms = 2500) {
  await page.evaluate((t) => {
    let el = document.getElementById("legenda-demo");
    if (!el) {
      el = document.createElement("div");
      el.id = "legenda-demo";
      Object.assign(el.style, { position: "fixed", left: "50%", bottom: "28px", transform: "translateX(-50%)",
        background: "rgba(20,33,61,0.92)", color: "#fff", padding: "12px 22px", borderRadius: "10px",
        font: "600 20px Calibri, Segoe UI, sans-serif", zIndex: "99999", maxWidth: "80%", textAlign: "center",
        pointerEvents: "none" });
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, texto);
  await page.waitForTimeout(ms);
}

async function sair(page: Page) {
  await page.getByRole("button", { name: "Sair" }).click();
  await expect(page.getByRole("form", { name: "Entrar no escritório" })).toBeVisible();
}

test("demo 6: a gerente envolvida não decide", async ({ page, request }) => {
  const api = await (await import("@playwright/test")).request.newContext({ baseURL: test.info().project.use.baseURL });
  await api.post("/api/login", { data: { usuario: "avaliador", senha: "Demonstracao-SMA-2026" } });
  await reiniciar(api, "decisao_por_pessoa");
  await expect.poll(async () => (await (await api.get("/api/aprovacoes")).json()).aprovacoes.length, { timeout: 30_000 }).toBe(1);

  await entrar(page, "carla");
  await expect(page.getByText("● ao vivo")).toBeVisible();
  await legenda(page, "Demo 6 · O AG-CIN vetou um lançamento: o ticket aguarda decisão humana");
  await page.getByRole("tab", { name: "Aprovações" }).click();
  const central = page.getByRole("region", { name: "Central de aprovações" });
  await expect(central.getByLabel("Ticket APR-001")).toContainText("POL-03");
  await legenda(page, "Na tela da Carla: ela participou do lançamento vetado (POL-03) e o botão Decidir fica desabilitado", 4500);
  await sair(page);

  await entrar(page, "diego");
  await page.getByRole("tab", { name: "Aprovações" }).click();
  const ticket = page.getByRole("region", { name: "Central de aprovações" }).getByLabel("Ticket APR-001");
  await legenda(page, "Na tela do Diego, outro gerente: a decisão está liberada", 3000);
  await ticket.getByRole("button", { name: "Decidir" }).click();
  const dialogo = page.getByRole("dialog", { name: /Veto do AG-CIN · SOL-001/ });
  await expect(dialogo).toContainText("Você decide como Diego Rocha (gerente)");
  await legenda(page, "Ele decide como Diego Rocha (gerente): corrigir no ERP", 3000);
  await dialogo.getByRole("button", { name: "Corrigir no ERP" }).click();
  const historico = page.getByRole("region", { name: "Central de aprovações" }).getByRole("table", { name: "Histórico de aprovações" });
  await expect(historico.getByRole("row").filter({ hasText: "APR-001" })).toContainText("diego (gerente)", { timeout: 30_000 });
  await legenda(page, "O histórico registra quem decidiu: diego (gerente)", 4000);
  await api.dispose();
  void request;
});

test("demo 7: POL-06 com dois fechamentos ao mesmo tempo", async ({ page }) => {
  const api = await (await import("@playwright/test")).request.newContext({ baseURL: test.info().project.use.baseURL });
  await api.post("/api/login", { data: { usuario: "avaliador", senha: "Demonstracao-SMA-2026" } });
  await reiniciar(api, "reincidencia_waiver", true);
  const pendentes = async () => ((await estado(api)).pendentes_humanos as { solicitacao: string }[]).map((p) => p.solicitacao).sort();
  for (let i = 0; i < 800 && (await pendentes()).length < 2; i++) await comando(api, { tipo: "passo", n: 1 });
  expect(await pendentes()).toEqual(["SOL-001", "SOL-002"]);

  await entrar(page, "controller");
  await expect(page.getByText("● ao vivo")).toBeVisible();
  await page.getByRole("tab", { name: "Aprovações" }).click();
  const central = page.getByRole("region", { name: "Central de aprovações" });
  await expect(central.getByLabel("Ticket APR-001")).toBeVisible();
  await expect(central.getByLabel("Ticket APR-002")).toBeVisible();
  await comando(api, { tipo: "retomar" });  // a simulação segue rodando; os dois tickets continuam abertos
  await legenda(page, "Demo 7 · Agosto e setembro com a mesma irregularidade: dois tickets abertos ao mesmo tempo", 4500);

  await legenda(page, "O controller concede waiver em agosto, com justificativa", 1500);
  await central.getByLabel("Ticket APR-001").getByRole("button", { name: "Decidir" }).click();
  let dialogo = page.getByRole("dialog", { name: /Veto do AG-CIN · SOL-001/ });
  await dialogo.getByLabel("Justificativa").fill("risco aceito pela diretoria nesta competência");
  await dialogo.getByRole("button", { name: "Waiver (aceitar o risco)" }).click();
  await expect.poll(pendentes, { timeout: 30_000 }).toEqual(["SOL-002"]);

  await legenda(page, "Em setembro o waiver ainda aparece: os dois tickets foram emitidos juntos", 1500);
  await central.getByLabel("Ticket APR-002").getByRole("button", { name: "Decidir" }).click();
  dialogo = page.getByRole("dialog", { name: /Veto do AG-CIN · SOL-002/ });
  await dialogo.getByLabel("Justificativa").fill("risco aceito pela diretoria de novo");
  await page.waitForTimeout(1500);
  const waiver = dialogo.getByRole("button", { name: "Waiver (aceitar o risco)" });
  if (await waiver.isEnabled()) {
    await waiver.click();
    await legenda(page, "Na decisão, a política relê a memória sob a trava: POL-06, reincidência. O waiver é recusado", 4500);
  }
  await expect.poll(async () => ((await estado(api)).pendentes_humanos as { opcoes: string[] }[])[0]?.opcoes ?? [],
    { timeout: 30_000 }).not.toContain("waiver");
  // a política reavalia o ticket e o painel atualiza as opções: a janela passa a mostrar o waiver negado
  if (!(await page.getByRole("dialog", { name: /Veto do AG-CIN · SOL-002/ }).isVisible())) {
    await central.getByLabel("Ticket APR-002").getByRole("button", { name: "Decidir" }).click();
  }
  dialogo = page.getByRole("dialog", { name: /Veto do AG-CIN · SOL-002/ });
  await expect(dialogo).toContainText("Waiver não admitido pela política");
  await legenda(page, "A opção de waiver some do ticket. O controller bloqueia setembro", 3500);
  await dialogo.getByRole("button", { name: "Bloquear" }).click();
  await expect.poll(pendentes, { timeout: 30_000 }).toEqual([]);
  await comando(api, { tipo: "retomar" });
  const historico = central.getByRole("table", { name: "Histórico de aprovações" });
  await expect(historico.getByRole("row").filter({ hasText: "APR-002" })).toBeVisible({ timeout: 30_000 });
  await legenda(page, "Um waiver só por padrão, mesmo com fechamentos simultâneos. A memória sobrevive ao reinício", 5000);
  await api.dispose();
});
