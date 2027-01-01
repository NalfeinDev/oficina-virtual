import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { gunzip } from 'node:zlib';

import { describirError } from '../../infraestructura/registros/describir-error.js';
import { abrirBaseDeSitios } from '../../infraestructura/sitios/base-de-sitios.js';
import { leerSitio } from '../../infraestructura/sitios/sitio.js';
import { leerConTope, pedir } from './descargar.js';
import { calcularSuma, leerSumaPublicada } from './suma-publicada.js';

const DESCARGAS = 'https://download.db-ip.com/free/';
const MEGA = 1024 * 1024;
const BYTES_COMPRIMIDA_COMO_MUCHO = 150 * MEGA;
const BYTES_COMO_MUCHO = 300 * MEGA;
const NO_EXISTE = 404;
const IP_CONOCIDAS = ['1.1.1.1', '8.8.8.8', '193.0.6.139'];

const descomprimir = promisify(gunzip);

interface Resultado {
  haIdoBien: boolean;
  mensaje: string;
}

interface Descargada {
  mes: string;
  nombre: string;
  comprimida: Buffer;
}

export async function actualizarSitios(archivo: URL, hoy: Date): Promise<Resultado> {
  const provisional = new URL(`${archivo.href}.nueva`);
  try {
    const { mes, nombre, comprimida } = await descargarLaMasReciente(hoy);
    const contenido = await descomprimir(comprimida, { maxOutputLength: BYTES_COMO_MUCHO });
    const seHaComparado = await compararLaSuma(nombre, contenido);
    await mkdir(new URL('.', archivo), { recursive: true });
    await writeFile(provisional, contenido);
    probar(await readFile(provisional));
    await rename(provisional, archivo);
    const comprobacion = seHaComparado
      ? 'La suma de comprobación coincide.'
      : 'No se ha encontrado su suma de comprobación, pero se abre y responde bien.';
    return {
      haIdoBien: true,
      mensaje: `Base de sitios al día, la de ${mes}. ${comprobacion} La API la leerá al arrancar o a las cinco de la mañana.`,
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

async function descargarLaMasReciente(hoy: Date): Promise<Descargada> {
  const anterior = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth() - 1));
  for (const mes of [hoy, anterior].map(escribirMes)) {
    const nombre = `dbip-city-lite-${mes}.mmdb.gz`;
    const respuesta = await pedir(`${DESCARGAS}${nombre}`);
    if (respuesta.ok) {
      const comprimida = await leerConTope(respuesta, BYTES_COMPRIMIDA_COMO_MUCHO);
      return { mes, nombre, comprimida };
    }
    if (respuesta.status !== NO_EXISTE) throw new Error(`Respuesta ${respuesta.status}`);
  }
  throw new Error('No hay ninguna base publicada');
}

async function compararLaSuma(nombre: string, contenido: Buffer): Promise<boolean> {
  const publicada = await leerSumaPublicada(nombre);
  if (!publicada) return false;
  if (publicada !== calcularSuma(contenido)) throw new Error('La suma no coincide');
  return true;
}

function probar(contenido: Buffer): void {
  const lector = abrirBaseDeSitios(contenido);
  if (!IP_CONOCIDAS.every((ip) => leerSitio(lector.get(ip)))) {
    throw new Error('La base no responde a las IP conocidas');
  }
}

function escribirMes(fecha: Date): string {
  return fecha.toISOString().slice(0, 'AAAA-MM'.length);
}
