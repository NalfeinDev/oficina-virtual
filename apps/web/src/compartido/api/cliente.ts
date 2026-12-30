import type { z } from 'zod';

type CodigoDeError = 'SIN_CONEXION' | 'RESPUESTA_FALLIDA' | 'RESPUESTA_INVALIDA';

export class ErrorDeApi extends Error {
  override readonly name = 'ErrorDeApi';
  readonly codigo: CodigoDeError;

  constructor(codigo: CodigoDeError, opciones?: ErrorOptions) {
    super(codigo, opciones);
    this.codigo = codigo;
  }
}

interface OpcionesDePeticion<Esquema extends z.ZodType> {
  esquema: Esquema;
  signal?: AbortSignal;
}

/** Pide una ruta de la API y solo devuelve datos que cumplen el contrato. */
export async function pedir<Esquema extends z.ZodType>(
  ruta: `/${string}`,
  { esquema, signal }: OpcionesDePeticion<Esquema>,
): Promise<z.infer<Esquema>> {
  const respuesta = await conectar(ruta, signal);
  if (!respuesta.ok) throw new ErrorDeApi('RESPUESTA_FALLIDA');

  const resultado = esquema.safeParse(await leerJson(respuesta));
  if (!resultado.success) throw new ErrorDeApi('RESPUESTA_INVALIDA', { cause: resultado.error });
  return resultado.data;
}

async function conectar(ruta: string, signal: AbortSignal | undefined): Promise<Response> {
  try {
    return await fetch(`/api${ruta}`, {
      headers: { Accept: 'application/json' },
      signal: signal ?? null,
    });
  } catch (error) {
    // Cancelar no es un fallo: TanStack Query lo hace al salir de la pantalla.
    if (signal?.aborted) throw error;
    throw new ErrorDeApi('SIN_CONEXION', { cause: error });
  }
}

async function leerJson(respuesta: Response): Promise<unknown> {
  try {
    return await respuesta.json();
  } catch (error) {
    throw new ErrorDeApi('RESPUESTA_INVALIDA', { cause: error });
  }
}
