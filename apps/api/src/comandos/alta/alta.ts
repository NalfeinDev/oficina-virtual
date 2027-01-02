import { esquemaNombre } from '@oficina/contratos/acceso/alta';
import { esquemaCorreo } from '@oficina/contratos/acceso/correo';
import { z } from 'zod';

import { Reloj } from '../../comun/fechas/reloj.js';
import { type Entorno, ErrorDeEntorno, leerEntorno } from '../../configuracion/entorno.js';
import { CorreoPorSmtp } from '../../infraestructura/correo-saliente/correo-por-smtp.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { describirError } from '../../infraestructura/registros/describir-error.js';
import { EnlacesRepository } from '../../modulos/acceso/enlaces.repository.js';
import { EnlacesService } from '../../modulos/acceso/enlaces.service.js';
import {
  type CuentaExistente,
  InvitacionesService,
  InvitacionNoEnviada,
} from '../../modulos/acceso/invitaciones.service.js';
import { UsuariasRepository } from '../../modulos/acceso/usuarias.repository.js';
import type { Terminal } from './consola.js';

const RESPUESTA_AFIRMATIVA = /^s[ií]$/i;

const esquemaSiONo = z
  .string()
  .trim()
  .regex(/^(s[ií]|no)$/i, 'Responde sí o no.');
const esquemaQueHacer = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.enum(['reintentar', 'enlace', 'nada'], { error: 'Escribe reintentar, enlace o nada.' }));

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
      await invitar(prepararInvitaciones(prisma, entorno), consola);
    } finally {
      await prisma.$disconnect();
    }
    return true;
  } catch (error) {
    consola.decir(explicarFallo(error));
    return false;
  }
}

function prepararInvitaciones(prisma: PrismaService, entorno: Entorno): InvitacionesService {
  return new InvitacionesService(
    new UsuariasRepository(prisma),
    new EnlacesService(new EnlacesRepository(prisma), new Reloj()),
    new CorreoPorSmtp(entorno),
    prisma,
    entorno,
  );
}

async function invitar(invitaciones: InvitacionesService, consola: Terminal): Promise<void> {
  const datos = {
    correo: await preguntarHastaQueValga(consola, 'Correo: ', esquemaCorreo),
    nombre: await preguntarHastaQueValga(consola, 'Nombre: ', esquemaNombre),
  };
  const cuenta = await invitaciones.buscarCuenta();
  if (cuenta) await confirmarQueSeRehace(consola, cuenta, datos.correo);
  const haSalidoPorCorreo =
    !cuenta?.estaActiva &&
    (await preguntarSiONo(consola, '¿Se lo mando por correo? (sí/no) ')) &&
    (await enviarPorCorreo(consola, () => invitaciones.enviarPorCorreo(datos, cuenta)));
  if (haSalidoPorCorreo) {
    consola.decir('Invitación enviada. Vale 24 horas. Si se pierde o caduca, repite el comando.');
    return;
  }
  await consola.ensenarUnaVez(
    `Enlace para el alta. Vale 30 minutos y un solo uso, y no se vuelve a enseñar:\n\n` +
      `${await invitaciones.crearEnlace(datos, cuenta)}\n`,
    'Cópialo y pulsa Intro: desaparecerá de la pantalla. ',
  );
  consola.decir('Hecho. Si se pierde o caduca, repite el comando.');
}

async function enviarPorCorreo(consola: Terminal, enviar: () => Promise<void>): Promise<boolean> {
  for (;;) {
    try {
      await enviar();
      return true;
    } catch (error) {
      if (!(error instanceof InvitacionNoEnviada)) throw error;
      consola.decir(
        `El correo no ha salido (${resumirError(error.cause)}). No se ha guardado nada: ` +
          'si había una invitación anterior, sigue valiendo.',
      );
    }
    const queHacer = await preguntarHastaQueValga(
      consola,
      '¿Qué hago? (reintentar/enlace/nada) ',
      esquemaQueHacer,
    );
    if (queHacer === 'enlace') return false;
    if (queHacer === 'nada') throw new AltaCancelada('No se ha tocado nada.');
  }
}

async function preguntarSiONo(consola: Terminal, pregunta: string): Promise<boolean> {
  const respuesta = await preguntarHastaQueValga(consola, pregunta, esquemaSiONo);
  return RESPUESTA_AFIRMATIVA.test(respuesta);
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
      ? 'Ya hay una cuenta con ese correo. Cuando termine el alta nueva se perderán la contraseña, ' +
          'el código del móvil y los códigos de recuperación de ahora, y se cerrarán todas las ' +
          'sesiones. El enlace saldrá solo aquí, nunca por correo: dáselo en persona. ¿Seguimos? (sí/no) '
      : 'Hay un alta sin terminar. Su enlace dejará de valer y se usarán estos datos. ¿Seguimos? (sí/no) ',
  );
  if (!RESPUESTA_AFIRMATIVA.test(respuesta.trim()))
    throw new AltaCancelada('No se ha tocado nada.');
}

function explicarFallo(error: unknown): string {
  if (error instanceof AltaCancelada || error instanceof ErrorDeEntorno) return error.message;
  if (error instanceof Error && error.name === 'AbortError') return '\nCancelado.';
  return `No se ha podido crear el enlace (${resumirError(error)}). ¿Está en marcha la base de datos? Repite el comando.`;
}

function resumirError(error: unknown): string {
  const { tipo, codigo } = describirError(error);
  return [tipo, codigo].filter(Boolean).join(' ');
}
