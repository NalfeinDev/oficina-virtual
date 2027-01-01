import { expect, type Page } from '@playwright/test';

const LETRA_MINIMA_EN_LOS_CAMPOS = 16;
const TOQUE_MINIMO = 44;

export async function comprobarQueCabe(page: Page) {
  const medidas = await page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement;
    const campos = [...document.querySelectorAll('input:not([type="checkbox"], [aria-hidden])')];
    const botones = [
      ...document.querySelectorAll('button, input:not([type="checkbox"], [aria-hidden])'),
    ];
    return {
      seSaleALoAncho: scrollWidth > clientWidth,
      letras: campos.map((campo) => parseFloat(getComputedStyle(campo).fontSize)),
      altos: botones.map((boton) => boton.getBoundingClientRect().height),
    };
  });

  expect(medidas.seSaleALoAncho).toBe(false);
  for (const letra of medidas.letras) {
    expect(letra).toBeGreaterThanOrEqual(LETRA_MINIMA_EN_LOS_CAMPOS);
  }
  for (const alto of medidas.altos) expect(alto).toBeGreaterThanOrEqual(TOQUE_MINIMO);
}
