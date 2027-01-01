import type { Page } from '@playwright/test';

import { ejecutarEnLaBase } from './ordenes-sql.js';

export function caducarLasSesiones(): Promise<void> {
  return ejecutarEnLaBase("UPDATE sesiones SET ultimo_uso_en = now() - interval '8 days'");
}

export async function volverALaPestana(page: Page): Promise<void> {
  await page.evaluate(() => globalThis.dispatchEvent(new Event('visibilitychange')));
}
