export const CONFIGURACION = '/configuracion';

export const ACCESOS = `${CONFIGURACION}/accesos`;

export const CAMBIOS = {
  contrasena: '/configuracion/contrasena',
  movil: '/configuracion/movil',
  codigos: '/configuracion/codigos',
} as const;

export type Cambio = keyof typeof CAMBIOS;

export const CODIGOS_YA_ENSENADOS = 'codigos-ya-ensenados';
