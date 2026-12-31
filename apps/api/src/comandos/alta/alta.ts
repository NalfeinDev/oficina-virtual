import { esquemaNombre } from '@oficina/contratos/acceso/alta';
import { esquemaCorreo } from '@oficina/contratos/acceso/correo';
import type { z } from 'zod';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ErrorDeEntorno, leerEntorno } from '../../configuracion/entorno.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { describirError } from '../../infraestructura/registros/describir-error.js';
import type { Terminal } from './consola.js';
import { crearEnlaceDeAlta, type CuentaExistente, leerCuentaExistente } from './enlace-de-alta.js';

const RESPUESTA_AFIRMATIVA = /^s[ií]$/i;

class AltaCancelada extends Error {}

export async function darDeAlta(
  variables: Record<string, string | undefined>,
  consola: Terminal,
): Promise<boolean> {
  try {
    if (!consola.esUnaTerminal) {
      throw new AltaCancelada(
        'Ejecútalo en una terminal: el enlace no puede acabar en un archivo ni en un registro.',
      );
    }
    const entorno = leerEntorno(variables);
    const prisma = new PrismaService(entorno);
    try {
      const secreto = await pedirDatosYCrear(prisma, consola);
      await consola.ensenarUnaVez(
        `Enlace para el alta. Vale 30 minutos y un solo uso, y no se vuelve a enseñar:\n\n` +
          `${entorno.ORIGEN_PUBLICO}/alta#${secreto}\n`,
        'Cópialo y pulsa Intro: desaparecerá de la pantalla. ',
      );
    } finally {
      await prisma.$disconnect();
    }
    consola.decir('Hecho. Si se pierde o caduca, repite el comando.');
    return true;
  } catch (error) {
    consola.decir(explicarFallo(error));
    return false;
  }
}

async function pedirDatosYCrear(prisma: PrismaService, consola: Terminal): Promise<string> {
  const datos = {
    correo: await preguntarHastaQueValga(consola, 'Correo: ', esquemaCorreo),
    nombre: await preguntarHastaQueValga(consola, 'Nombre: ', esquemaNombre),
  };
  const cuenta = await leerCuentaExistente(prisma);
  if (cuenta) await confirmarQueSeRehace(consola, cuenta, datos.correo);
  return crearEnlaceDeAlta(prisma, new Reloj(), datos, cuenta);
}

async function preguntarHastaQueValga(
  consola: Terminal,
  pregunta: string,
  esquema: z.ZodType<string>,
): Promise<string> {
  for (;;) {
    const { success, data, error } = esquema.safeParse(await consola.preguntar(pregunta));
    if (success) return data;
    consola.decir(error.issues.map(({ message }) => message).join(' '));
  }
}

async function confirmarQueSeRehace(
  consola: Terminal,
  { correo, estaActiva }: CuentaExistente,
  correoNuevo: string,
): Promise<void> {
  if (estaActiva && correo !== correoNuevo) {
    throw new AltaCancelada('Ya hay una cuenta con otro correo, y solo puede haber una.');
  }
  const respuesta = await consola.preguntar(
    estaActiva
      ? 'Ya hay una cuenta con ese correo. Lo de ahora valdrá hasta que termine el alta nueva; ' +
          'entonces se cerrarán todas las sesiones. ¿Seguimos? (sí/no) '
      : 'Hay un alta sin terminar. Su enlace dejará de valer y se usarán estos datos. ¿Seguimos? (sí/no) ',
  );
  if (!RESPUESTA_AFIRMATIVA.test(respuesta.trim()))
    throw new AltaCancelada('No se ha tocado nada.');
}

function explicarFallo(error: unknown): string {
  if (error instanceof AltaCancelada || error instanceof ErrorDeEntorno) return error.message;
  if (error instanceof Error && error.name === 'AbortError') return '\nCancelado.';
  const { tipo, codigo } = describirError(error);
  const detalle = [tipo, codigo].filter(Boolean).join(' ');
  return `No se ha podido crear el enlace (${detalle}). ¿Está en marcha la base de datos? Repite el comando.`;
}
