import { expect } from '@playwright/test';

import { prueba } from './apoyo/prueba.js';

prueba('la web compilada solo admite lo suyo, y el estilo del arranque', async ({ page }) => {
  const respuesta = await page.goto('/entrar');

  const cabeceras = respuesta?.headers() ?? {};
  expect(cabeceras['content-security-policy']).toMatch(/^default-src 'none'; script-src 'self'; /);
  expect(cabeceras['content-security-policy']).not.toContain('unsafe');
  expect(cabeceras['x-content-type-options']).toBe('nosniff');
  const reglas = await page.evaluate(
    () => document.querySelector<HTMLStyleElement>('head > style')?.sheet?.cssRules.length,
  );
  expect(reglas).toBeGreaterThan(0);
});

prueba('un script o un estilo colados en la página no se ejecutan', async ({ page, politica }) => {
  await page.goto('/entrar');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await page.evaluate(() => {
    const script = document.createElement('script');
    script.textContent = 'document.documentElement.dataset.colado = "si"';
    const estilo = document.createElement('style');
    estilo.textContent = 'h1 { display: none }';
    document.head.append(script, estilo);
  });

  await expect.poll(() => politica.length).toBe(2);
  expect(politica.toSorted().join()).toMatch(/^script-src\S* inline .*,style-src\S* inline /);
  await expect(page.locator('html')).not.toHaveAttribute('data-colado');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  politica.length = 0;
});
