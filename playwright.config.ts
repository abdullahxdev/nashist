import { defineConfig } from "@playwright/test";

// Own ports, so the test never touches a dev server that is already running.
const WEB = "http://localhost:3100";
const API = "http://localhost:4100";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: { baseURL: WEB },
  webServer: [
    { command: "npm run backend", url: API, env: { PORT: "4100" } },
    {
      command: "npm run dev -- -p 3100",
      url: WEB,
      timeout: 120_000,
      env: { API_BASE_URL: `${API}/api/v1`, NEXTAUTH_URL: WEB, NEXTAUTH_SECRET: "only-for-local-tests" },
    },
  ],
});
