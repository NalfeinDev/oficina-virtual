import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export async function buscarFallosDeAccesibilidad(page: Page) {
  await esperarALasAnimaciones(page);
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations;
}

async function esperarALasAnimaciones(page: Page) {
  await page.evaluate(async () => {
    const conFinal = document
      .getAnimations()
      .filter(({ effect }) => Number.isFinite(effect?.getComputedTiming().endTime));
    await Promise.allSettled(conFinal.map(({ finished }) => finished));
  });
}
