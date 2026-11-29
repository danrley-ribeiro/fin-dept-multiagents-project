// Grava em vídeo as demonstrações do dashboard usadas nos slides da DSM4 (demos 6 e 7). Não é teste: roda à parte,
// com o mesmo servidor real dos testes de navegador. Uso (em web/): PW_CHANNEL=chromium npx playwright test -c demos.config.ts
// Os vídeos saem em web/test-results/; `deck/videos_demos.sh` os converte para entregas/dsm4/apresentacao/midia/.
import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testDir: "demos",
  timeout: 180_000,
  projects: [{ name: "demos" }],
  webServer: Array.isArray(base.webServer) ? base.webServer[0] : base.webServer,
  use: {
    ...base.use,
    viewport: { width: 1280, height: 720 },
    video: { mode: "on", size: { width: 1280, height: 720 } },
    launchOptions: { slowMo: 250 },
  },
});
