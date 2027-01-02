import type { CDPSession, Page } from '@playwright/test';

const ANTES_DE_ABRIR = '<html style="background:#102010"></html>';
const RED_LENTA = {
  offline: false,
  latency: 120,
  downloadThroughput: 400_000,
  uploadThroughput: 200_000,
};

export type Color = [rojo: number, verde: number, azul: number];

export async function abrirConRedLenta(
  page: Page,
  direccion: string,
  haTerminado: () => Promise<unknown>,
): Promise<Color[]> {
  const navegador = await page.context().newCDPSession(page);
  await navegador.send('Network.enable');
  await navegador.send('Network.setCacheDisabled', { cacheDisabled: true });
  await navegador.send('Network.emulateNetworkConditions', RED_LENTA);
  await page.goto('about:blank');
  await page.setContent(ANTES_DE_ABRIR);
  const grabacion = grabar(navegador);
  await navegador.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });

  await page.goto(direccion, { waitUntil: 'commit' });
  await haTerminado();
  await navegador.send('Page.stopScreencast');
  const fotogramas = await grabacion.parar();
  await navegador.detach();
  return leerEsquinas(page, fotogramas);
}

function grabar(navegador: CDPSession) {
  const fotogramas: string[] = [];
  const recibidos: Promise<unknown>[] = [];
  const apuntar = ({ data, sessionId }: { data: string; sessionId: number }) => {
    fotogramas.push(data);
    recibidos.push(navegador.send('Page.screencastFrameAck', { sessionId }));
  };
  navegador.on('Page.screencastFrame', apuntar);

  return {
    parar: async () => {
      navegador.off('Page.screencastFrame', apuntar);
      await Promise.all(recibidos);
      return fotogramas;
    },
  };
}

export async function leerLoQueSeVe(page: Page): Promise<Color[]> {
  const foto = await page.screenshot();
  return leerEsquinas(page, [foto.toString('base64')]);
}

async function leerEsquinas(page: Page, fotogramas: string[]): Promise<Color[]> {
  const lector = await page.context().newPage();
  const esquinas = await lector.evaluate(async (imagenes) => {
    const leidas: [number, number, number][] = [];
    for (const imagen of imagenes) {
      const bytes = Uint8Array.from(atob(imagen), (letra) => letra.codePointAt(0) ?? 0);
      const mapa = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const lienzo = new OffscreenCanvas(mapa.width, mapa.height).getContext('2d');
      if (!lienzo) throw new Error('No se puede leer el fotograma');
      lienzo.drawImage(mapa, 0, 0);
      for (const x of [3, mapa.width - 4]) {
        for (const y of [3, mapa.height - 4]) {
          const [rojo = 0, verde = 0, azul = 0] = lienzo.getImageData(x, y, 1, 1).data;
          leidas.push([rojo, verde, azul]);
        }
      }
    }
    return leidas;
  }, fotogramas);
  await lector.close();
  return esquinas;
}
