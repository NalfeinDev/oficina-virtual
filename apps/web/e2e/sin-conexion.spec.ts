import { expect } from '@playwright/test';

import { buscarFallosDeAccesibilidad } from './apoyo/accesibilidad.js';
import { prueba, pruebaConSesion } from './apoyo/prueba.js';

pruebaConSesion('con la API caída lo dice, y al reintentar abre', async ({ page, api }) => {
  await api.parar();
  await page.goto('/');

  await expect(page.getByRole('heading', { level: 1 })).toContainText('No hay conexión');
  expect(await buscarFallosDeAccesibilidad(page)).toEqual([]);

  await api.arrancar();
  await page.getByRole('button', { name: 'Reintentar' }).press('Enter');
  await expect(page.getByRole('figure', { name: /nueve zonas/ })).toBeVisible();
});

prueba('si se cae mientras escribe, no pierde nada', async ({ page, api }) => {
  await page.goto('/entrar');
  await page.getByLabel('Correo').fill('vera@ejemplo.test');
  await page.getByLabel('Contraseña', { exact: true }).fill('cuatro patos en bicicleta');
  await api.parar();
  await page.getByRole('button', { name: 'Entrar' }).click();

  await expect(page.getByRole('alert')).toContainText('lo que has escrito sigue aquí');
  await expect(page.getByLabel('Correo')).toHaveValue('vera@ejemplo.test');
});

prueba('la web compilada lleva React Compiler', async ({ page }) => {
  const [respuesta] = await Promise.all([
    page.waitForResponse(/assets\/index-.*\.js$/),
    page.goto('/entrar'),
  ]);

  expect(await respuesta.text()).toContain('react.memo_cache_sentinel');
});
