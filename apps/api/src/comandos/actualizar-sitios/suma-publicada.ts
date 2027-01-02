import { createHash } from 'node:crypto';

import { leerConTope, pedir } from './descargar.js';

const PAGINA = 'https://db-ip.com/db/download/ip-to-city-lite';
const BYTES_DE_LA_PAGINA_COMO_MUCHO = 1024 * 1024;
const FIN_DE_UN_ENLACE = '</a>';
const SUMA_SHA1 = /SHA1SUM<\/dt>\s*<dd[^>]*>\s*([0-9a-f]{40})\s*</i;

export async function leerSumaPublicada(archivo: string): Promise<string | undefined> {
  try {
    const respuesta = await pedir(PAGINA);
    if (!respuesta.ok) return undefined;
    const pagina = await leerConTope(respuesta, BYTES_DE_LA_PAGINA_COMO_MUCHO);
    return buscarSuma(pagina.toString(), archivo);
  } catch {
    return undefined;
  }
}

export function calcularSuma(contenido: Buffer): string {
  return createHash('sha1').update(contenido).digest('hex');
}

function buscarSuma(pagina: string, archivo: string): string | undefined {
  const ficha = pagina
    .split(FIN_DE_UN_ENLACE)
    .find((trozo) => trozo.includes(`/${archivo}'`) || trozo.includes(`/${archivo}"`));
  return SUMA_SHA1.exec(ficha ?? '')?.[1]?.toLowerCase();
}
