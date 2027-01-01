const MS_POR_MINUTO = 60_000;
const MS_POR_DIA = 24 * 60 * MS_POR_MINUTO;

export const MS_DEL_PASO = 5 * MS_POR_MINUTO;
export const MS_DEL_CAMBIO_DE_SEGUNDO_FACTOR = 10 * MS_POR_MINUTO;
export const MS_DEL_ENLACE_DE_RECUPERAR = 15 * MS_POR_MINUTO;
export const MS_DEL_ENLACE_DE_ALTA = 30 * MS_POR_MINUTO;
export const MS_DE_LA_INVITACION_POR_CORREO = MS_POR_DIA;
export const MS_DEL_PASO_DEL_ALTA = 30 * MS_POR_MINUTO;
export const MS_DE_LA_SESION = 30 * MS_POR_DIA;
export const MS_DE_LA_CONFIANZA = 30 * MS_POR_DIA;
export const MS_SIN_VER_UN_CONOCIDO = 365 * MS_POR_DIA;

export function sumarMs(fecha: Date, ms: number): Date {
  return new Date(fecha.getTime() + ms);
}
