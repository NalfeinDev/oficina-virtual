import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

export const NOMBRE_DEL_ARCHIVO = 'codigos-de-recuperacion.txt';

export function redactarArchivo(codigos: string[]): string {
  return [
    `${NOMBRE_APLICACION}: códigos de recuperación`,
    'Cada uno sirve una sola vez para entrar sin el móvil.',
    '',
    ...codigos,
    '',
  ].join('\n');
}
