import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export async function buscarFallosDeAccesibilidad(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations;
}
