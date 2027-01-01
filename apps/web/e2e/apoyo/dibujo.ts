import type { Page } from '@playwright/test';

export async function perderElDibujo(page: Page, vuelveEnMs?: number) {
  await page.locator('canvas').evaluate((lienzo: HTMLCanvasElement, espera) => {
    const extension = lienzo.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    if (!extension) throw new Error('No se puede simular la pérdida del dibujo');
    extension.loseContext();
    if (espera !== undefined) setTimeout(() => extension.restoreContext(), espera);
  }, vuelveEnMs);
}
