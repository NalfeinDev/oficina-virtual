import type { Fallo } from '../errores/fallos';
import { ErrorDeApi, esFalloDeConexion } from './error-de-api';

export interface FalloDescrito {
  fallo: Fallo;
  identificador?: string | undefined;
  esperaEnSegundos?: number | undefined;
}

const PANTALLAS: Partial<Record<ErrorDeApi['codigo'], Fallo>> = {
  SIN_CONEXION: 'sinConexion',
  RESPUESTA_FALLIDA: 'sinConexion',
  ERROR_INTERNO: 'falloNuestro',
  DEMASIADOS_INTENTOS: 'demasiadosIntentos',
  DEMASIADAS_PETICIONES: 'demasiadosIntentos',
  ORIGEN_NO_PERMITIDO: 'sinPermiso',
  SIN_SESION: 'sesionCaducada',
  SESION_CERRADA: 'sesionCaducada',
  ENLACE_NO_VALIDO: 'enlaceQueNoVale',
  ALTA_CADUCADA: 'enlaceQueNoVale',
};

const FALLOS_QUE_TAPAN_EL_FORMULARIO: Fallo[] = [
  'falloNuestro',
  'demasiadosIntentos',
  'enlaceQueNoVale',
];

const SIN_CONEXION =
  'No hay conexión con la oficina. Mira si tienes internet y vuelve a intentarlo: lo que has escrito sigue aquí.';
const ALGO_NO_HA_IDO_BIEN = 'Algo no ha ido bien. Espera un momento y vuelve a intentarlo.';

export function describirFallo(error: unknown): FalloDescrito {
  if (!(error instanceof ErrorDeApi)) return { fallo: 'inesperado' };
  const { peticionId, esperaEnSegundos } = error.detalles;
  const fallo = PANTALLAS[error.codigo] ?? 'inesperado';
  return {
    fallo,
    identificador: fallo === 'falloNuestro' ? peticionId : undefined,
    esperaEnSegundos,
  };
}

export function elegirFalloDePantalla(error: unknown): FalloDescrito | undefined {
  const descrito = describirFallo(error);
  return FALLOS_QUE_TAPAN_EL_FORMULARIO.includes(descrito.fallo) ? descrito : undefined;
}

export function redactarError(error: unknown): string {
  if (esFalloDeConexion(error)) return SIN_CONEXION;
  return (error instanceof ErrorDeApi && error.detalles.mensaje) || ALGO_NO_HA_IDO_BIEN;
}

export function leerErrorDelCampo(error: unknown, campo: string): string | undefined {
  return error instanceof ErrorDeApi ? error.detalles.campos?.[campo]?.[0] : undefined;
}
