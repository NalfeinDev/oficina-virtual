import { z } from 'zod';

import { leerEntorno } from '../../configuracion/entorno.js';
import { CorreoPorSmtp } from '../../infraestructura/correo-saliente/correo-por-smtp.js';
import { escribirCartasDeEjemplo } from './cartas-de-ejemplo.js';

const MAILPIT = 'http://localhost:8025';
const SMTP_DE_MAILPIT = {
  servidor: '127.0.0.1',
  puerto: 1025,
  conTls: false,
  exigirStartTls: false,
};
const CUANTOS_SE_MIRAN = 10;

const esquemaBuzon = z.object({
  messages: z.array(z.object({ ID: z.string(), Subject: z.string() })),
});

export async function enviarEjemplos(
  variables: Record<string, string | undefined>,
  decir: (linea: string) => void,
): Promise<boolean> {
  try {
    const entorno = leerEntorno(variables);
    if (new URL(entorno.ORIGEN_PUBLICO).hostname !== 'localhost') {
      decir('Esto solo funciona en desarrollo, con la oficina en localhost.');
      return false;
    }
    const correo = new CorreoPorSmtp({ ...entorno, CORREO_SALIENTE: SMTP_DE_MAILPIT });
    for (const carta of escribirCartasDeEjemplo(new Date())) {
      await correo.enviar(carta);
      decir(`${carta.deParteDe} · ${carta.asunto}\n  ${await buscarEnlace(carta.asunto)}`);
    }
    return true;
  } catch (error) {
    decir(`No se han podido enviar. ${String(error)}`);
    decir('¿Está en marcha Mailpit? Lo arranca pnpm dev.');
    return false;
  }
}

async function buscarEnlace(asunto: string): Promise<string> {
  const respuesta = await fetch(`${MAILPIT}/api/v1/messages?limit=${CUANTOS_SE_MIRAN}`);
  const { messages } = esquemaBuzon.parse(await respuesta.json());
  const recibida = messages.find(({ Subject }) => Subject === asunto);
  if (!recibida) throw new Error(`no ha llegado «${asunto}»`);
  return `${MAILPIT}/view/${recibida.ID}`;
}
