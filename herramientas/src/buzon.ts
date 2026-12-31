import { levantarServicio } from './servicio-de-docker.ts';

export const PUERTO_DEL_BUZON = 8025;
const PUERTO_SMTP = 1025;

export function levantarBuzon(): Promise<void> {
  return levantarServicio({
    nombre: 'correo',
    puertos: [PUERTO_SMTP, PUERTO_DEL_BUZON],
    paraQue: 'el correo de pruebas',
    comoCambiarlo: 'Ese puerto es fijo: hay que dejarlo libre.',
  });
}
