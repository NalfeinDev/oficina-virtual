import { expect, type Page } from '@playwright/test';

const CODIGO_DE_EJEMPLO = 'ABCD-1234-WXYZ';
const CLAVE_DE_EJEMPLO = 'ABCD EFGH IJKL MNOP QRST UVWX YZ23 4567';

export const PIXELES_QUE_PUEDEN_BAILAR = 40;

export async function prepararParaLaFoto(page: Page) {
  await page.evaluate(
    async ({ codigo, clave }) => {
      for (const elemento of document.querySelectorAll<HTMLElement>('.fixed > picture, canvas')) {
        elemento.style.visibility = 'hidden';
      }
      for (const rotulo of document.querySelectorAll<HTMLElement>('figure [data-formato]')) {
        rotulo.style.willChange = 'auto';
      }
      for (const elemento of document.querySelectorAll('li.select-all')) {
        elemento.textContent = codigo;
      }
      for (const elemento of document.querySelectorAll('code.text-lg')) {
        elemento.textContent = clave;
      }
      await document.fonts.ready;
      await Promise.all([...document.images].map((foto) => foto.decode().catch(() => undefined)));
    },
    { codigo: CODIGO_DE_EJEMPLO, clave: CLAVE_DE_EJEMPLO },
  );
}

export async function compararEnClaroYOscuro(page: Page, nombre: string) {
  for (const [tema, colorScheme] of [
    ['claro', 'light'],
    ['oscuro', 'dark'],
  ] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await prepararParaLaFoto(page);
    await expect.soft(page).toHaveScreenshot(['capturas-de-movil', `${nombre}-${tema}.png`], {
      fullPage: true,
      maxDiffPixels: PIXELES_QUE_PUEDEN_BAILAR,
      mask: [page.getByRole('timer')],
    });
  }
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
}
