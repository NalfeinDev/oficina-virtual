import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { gunzip } from 'node:zlib';

import { abrirBaseDeSitios } from '../../infraestructura/sitios/base-de-sitios.js';
import { describirError } from '../../infraestructura/registros/describir-error.js';

const DESCARGAS = 'https://download.db-ip.com/free/dbip-city-lite-';
const MS_DE_ESPERA = 5 * 60_000;
const BYTES_COMO_MUCHO = 500 * 1024 * 1024;
const NO_EXISTE = 404;

const descomprimir = promisify(gunzip);

interface Resultado {
  haIdoBien: boolean;
  mensaje: string;
}

export async function actualizarSitios(archivo: URL, hoy: Date): Promise<Resultado> {
  const provisional = new URL(`${archivo.href}.nueva`);
  try {
    const { mes, comprimida } = await descargarLaMasReciente(hoy);
    const contenido = await descomprimir(comprimida, { maxOutputLength: BYTES_COMO_MUCHO });
    abrirBaseDeSitios(contenido);
    await mkdir(new URL('.', archivo), { recursive: true });
    await writeFile(provisional, contenido);
    await rename(provisional, archivo);
    return {
      haIdoBien: true,
      mensaje: `Base de sitios al día, la de ${mes}. La API la leerá al arrancar o a las cinco de la mañana.`,
    };
  } catch (error) {
    await rm(provisional, { force: true });
    const { tipo, codigo } = describirError(error);
    const detalle = [tipo, codigo].filter(Boolean).join(' ');
    return {
      haIdoBien: false,
      mensaje: `No se ha podido actualizar (${detalle}). Si había una base, sigue en su sitio.`,
    };
  }
}

async function descargarLaMasReciente(hoy: Date): Promise<{ mes: string; comprimida: Buffer }> {
  const anterior = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - 1));
  for (const mes of [hoy, anterior].map(escribirMes)) {
    const respuesta = await fetch(`${DESCARGAS}${mes}.mmdb.gz`, {
      redirect: 'error',
      signal: AbortSignal.timeout(MS_DE_ESPERA),
    });
    if (respuesta.ok) return { mes, comprimida: Buffer.from(await respuesta.arrayBuffer()) };
    if (respuesta.status !== NO_EXISTE) throw new Error(`Respuesta ${respuesta.status}`);
  }
  throw new Error('No hay ninguna base publicada');
}

function escribirMes(fecha: Date): string {
  return fecha.toISOString().slice(0, 'AAAA-MM'.length);
}
