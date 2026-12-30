import { ErrorDeEntorno, leerEntorno } from '../../configuracion/entorno.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { describirError } from '../../infraestructura/registros/describir-error.js';
import { listarColumnasCifradas } from './columnas-cifradas.js';
import { type Recuento, recifrar } from './recifrar.js';

interface ResultadoDelComando {
  mensaje: string;
  haIdoBien: boolean;
}

export async function cambiarClave(
  variables: Record<string, string | undefined>,
): Promise<ResultadoDelComando> {
  try {
    const entorno = leerEntorno(variables);
    const prisma = new PrismaService(entorno);
    try {
      const llavero = entorno.CLAVES_DE_CIFRADO;
      const recuento = await recifrar(listarColumnasCifradas(prisma), llavero);
      return redactarResultado(recuento, llavero.versionActual);
    } finally {
      await prisma.$disconnect();
    }
  } catch (error) {
    return { mensaje: explicarFallo(error), haIdoBien: false };
  }
}

export function redactarResultado(
  { alDia, cambiados, pendientes, ilegibles }: Recuento,
  version: number,
): ResultadoDelComando {
  const lineas = [
    `Datos cifrados de nuevo con la clave ${version}: ${cambiados}. Ya lo estaban: ${alDia}.`,
  ];
  if (pendientes > 0) {
    lineas.push(`Han cambiado mientras tanto: ${pendientes}. Repite el comando.`);
  }
  if (ilegibles > 0) {
    lineas.push(`No se han podido leer y siguen como estaban: ${ilegibles}.`);
  }
  const haIdoBien = pendientes + ilegibles === 0;
  lineas.push(
    haIdoBien
      ? 'Las claves anteriores ya no hacen falta para estos datos.'
      : 'No quites todavía las claves anteriores.',
  );
  return { mensaje: lineas.join('\n'), haIdoBien };
}

function explicarFallo(error: unknown): string {
  if (error instanceof ErrorDeEntorno) return error.message;
  const { tipo, codigo } = describirError(error);
  const detalle = [tipo, codigo].filter(Boolean).join(' ');
  return `No se ha podido terminar (${detalle}). Lo ya cambiado vale: repite el comando y seguirá.`;
}
