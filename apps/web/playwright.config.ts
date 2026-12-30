import { defineConfig } from '@playwright/test';

import { DIRECCION_LOCAL, PUERTO_API, PUERTO_WEB } from './e2e/apoyo/puertos.js';

const URL_WEB = `http://localhost:${PUERTO_WEB}`;

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/apoyo/navegador.ts',
  workers: 1,
  forbidOnly: Boolean(process.env['CI']),
  reporter: 'list',
  use: {
    baseURL: URL_WEB,
    connectOptions: {
      wsEndpoint: process.env['NAVEGADOR_WS'] ?? '',
      exposeNetwork: '<loopback>',
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `pnpm exec vite preview --port ${PUERTO_WEB}`,
    url: URL_WEB,
    env: { DIRECCION: DIRECCION_LOCAL, PUERTO: String(PUERTO_API) },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
  },
});
