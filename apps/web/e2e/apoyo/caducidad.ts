import type { Locator, Page } from '@playwright/test';

import { ejecutarEnLaBase } from './ordenes-sql.js';

export function caducarLasSesiones(): Promise<void> {
  return ejecutarEnLaBase("UPDATE sesiones SET ultimo_uso_en = now() - interval '8 days'");
}

export function cerrarLasSesiones(): Promise<void> {
  return ejecutarEnLaBase('DELETE FROM sesiones');
}

export function seHaCerradoLaSesion(page: Page): Locator {
  return page.getByRole('heading', { level: 1, name: /^Esta sesión se ha cerrado desde otro/ });
}

export async function volverALaPestana(page: Page): Promise<void> {
  await page.evaluate(() => globalThis.dispatchEvent(new Event('visibilitychange')));
}
