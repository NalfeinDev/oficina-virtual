import { esquemaErrorDeApi } from '@oficina/contratos/comun/error-de-api';
import type { z } from 'zod';

import { apuntarConexion } from './conexion';
import { ErrorDeApi, esFalloDeConexion } from './error-de-api';
import { seHaRecuperadoLaSesion } from './recuperar-la-sesion';

type Ruta = `/${string}`;

interface Peticion {
  metodo?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  cuerpo?: unknown;
  signal?: AbortSignal;
  sinRecuperarLaSesion?: boolean;
}

interface PeticionConRespuesta<Esquema extends z.ZodType> extends Peticion {
  esquema: Esquema;
}

export async function pedir<Esquema extends z.ZodType>(
  ruta: Ruta,
  { esquema, ...peticion }: PeticionConRespuesta<Esquema>,
): Promise<z.infer<Esquema>> {
  const respuesta = await conectar(ruta, peticion);
  const resultado = esquema.safeParse(await leerJson(respuesta));
  if (!resultado.success) {
    throw new ErrorDeApi('RESPUESTA_INVALIDA', {}, { cause: resultado.error });
  }
  return resultado.data;
}

export async function enviar(ruta: Ruta, peticion: Peticion): Promise<void> {
  await conectar(ruta, peticion);
}

async function conectar(ruta: Ruta, peticion: Peticion): Promise<Response> {
  try {
    return await intentar(ruta, peticion);
  } catch (error) {
    if (peticion.sinRecuperarLaSesion || !(await seHaRecuperadoLaSesion(error))) throw error;
    return intentar(ruta, peticion);
  }
}

async function intentar(ruta: Ruta, peticion: Peticion): Promise<Response> {
  try {
    const respuesta = await llamar(ruta, peticion);
    if (!respuesta.ok) throw await leerError(respuesta);
    apuntarConexion(true);
    return respuesta;
  } catch (error) {
    if (error instanceof ErrorDeApi) apuntarConexion(!esFalloDeConexion(error));
    throw error;
  }
}

async function llamar(ruta: Ruta, { metodo = 'GET', cuerpo, signal }: Peticion): Promise<Response> {
  const conCuerpo = cuerpo !== undefined;
  try {
    return await fetch(`/api${ruta}`, {
      method: metodo,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(conCuerpo && { 'Content-Type': 'application/json' }),
      },
      body: conCuerpo ? JSON.stringify(cuerpo) : null,
      signal: signal ?? null,
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ErrorDeApi('SIN_CONEXION', {}, { cause: error });
  }
}

async function leerJson(respuesta: Response): Promise<unknown> {
  try {
    return await respuesta.json();
  } catch (error) {
    throw new ErrorDeApi('RESPUESTA_INVALIDA', {}, { cause: error });
  }
}

async function leerError(respuesta: Response): Promise<ErrorDeApi> {
  const cuerpo: unknown = await respuesta.json().catch(() => undefined);
  const { data } = esquemaErrorDeApi.safeParse(cuerpo);
  if (!data) return new ErrorDeApi('RESPUESTA_FALLIDA');
  const { codigo, ...detalles } = data;
  return new ErrorDeApi(codigo, detalles);
}
