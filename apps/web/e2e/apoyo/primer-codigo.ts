import type { Page } from '@playwright/test';

const CLAVE_CON_ESPACIOS = /^[A-Z2-7]{4}( [A-Z2-7]{4}){7}$/;

export async function leerLaClave(page: Page, esMovil: boolean): Promise<string> {
  if (!esMovil) await page.getByRole('button', { name: 'No puedo escanearlo' }).click();
  const clave = await page.getByText(CLAVE_CON_ESPACIOS).textContent();
  return (clave ?? '').replaceAll(' ', '');
}

export async function pasarAEscribirElCodigo(page: Page, esMovil: boolean) {
  if (esMovil) await page.getByRole('button', { name: 'Ya la he añadido' }).click();
}
