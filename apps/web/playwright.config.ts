import { defineConfig, devices } from '@playwright/test';

import { DIRECCION_LOCAL, PUERTO_API, URL_WEB } from './e2e/apoyo/puertos.js';

const RECORRIDOS = /recorridos.*[.]spec[.]ts$/;
const ORDENADOR = { viewport: { width: 1440, height: 900 } };
const FIREFOX = { browserName: 'firefox', headless: false } as const;
const TAMANO_DE_MOVIL = { viewport: { width: 390, height: 664 }, hasTouch: true };

export default defineConfig({
  testDir: 'e2e',
  globalSetup: ['./e2e/apoyo/base-de-datos.ts', './e2e/apoyo/navegador.ts'],
  workers: 1,
  snapshotPathTemplate: '{testDir}/capturas-de-ordenador/{arg}{ext}',
  forbidOnly: Boolean(process.env['CI']),
  reporter: 'list',
  use: {
    baseURL: URL_WEB,
    ignoreHTTPSErrors: true,
    connectOptions: {
      wsEndpoint: process.env['NAVEGADOR_WS'] ?? '',
      exposeNetwork: '<loopback>',
    },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'chromium-android', testMatch: RECORRIDOS, use: devices['Pixel 7'] },
    { name: 'firefox', testMatch: RECORRIDOS, use: { ...FIREFOX, ...ORDENADOR } },
    { name: 'firefox-movil', testMatch: RECORRIDOS, use: { ...FIREFOX, ...TAMANO_DE_MOVIL } },
    { name: 'webkit', testMatch: RECORRIDOS, use: { browserName: 'webkit', ...ORDENADOR } },
    { name: 'webkit-iphone', testMatch: RECORRIDOS, use: devices['iPhone 15'] },
  ],
  webServer: {
    command: 'node e2e/apoyo/servir-web.ts',
    url: URL_WEB,
    ignoreHTTPSErrors: true,
    env: { DIRECCION: DIRECCION_LOCAL, PUERTO: String(PUERTO_API) },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
  },
});
