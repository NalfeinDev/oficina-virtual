import { defineConfig, devices } from '@playwright/test';

import { CARRILES } from './e2e/apoyo/carriles.js';
import {
  DIRECCION_LOCAL,
  PUERTOS_DE_LA_API,
  PUERTOS_DE_LA_WEB,
  URL_WEB,
} from './e2e/apoyo/puertos.js';

const RECORRIDOS = /recorridos.*[.]spec[.]ts$/;
const REPETICIONES_EN_GITHUB = 1;
const APUNTAR_REPETIDAS = '../../herramientas/src/repetidas/apuntar-repetidas.ts';
const ORDENADOR = { viewport: { width: 1440, height: 900 } };
const FIREFOX = { browserName: 'firefox', headless: false } as const;
const TAMANO_DE_MOVIL = { viewport: { width: 390, height: 664 }, hasTouch: true };

export default defineConfig({
  testDir: 'e2e',
  globalSetup: ['./e2e/apoyo/base-de-datos.ts', './e2e/apoyo/navegador.ts'],
  workers: CARRILES,
  fullyParallel: true,
  snapshotPathTemplate: '{testDir}/{arg}{ext}',
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? REPETICIONES_EN_GITHUB : 0,
  reporter: [['list'], [APUNTAR_REPETIDAS]],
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
  webServer: Array.from({ length: CARRILES }, (_, carril) => ({
    command: 'node e2e/apoyo/servir-web.ts',
    url: `https://localhost:${PUERTOS_DE_LA_WEB + carril}`,
    ignoreHTTPSErrors: true,
    env: {
      DIRECCION: DIRECCION_LOCAL,
      PUERTO: String(PUERTOS_DE_LA_API + carril),
      TEST_PARALLEL_INDEX: String(carril),
    },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
  })),
});
