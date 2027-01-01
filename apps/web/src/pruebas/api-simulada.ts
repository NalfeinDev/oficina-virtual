import type { RespuestaDeError } from '@oficina/contratos/comun/error-de-api';
import { delay, http, HttpResponse, type JsonBodyType } from 'msw';

import { servidorSimulado } from './servidor-simulado';

export const PETICION_ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

export const SESION = {
  nombre: 'Vera',
  correo: 'vera@ejemplo.test',
  quedanCodigosDeRecuperacion: 10,
  estaIdentificada: true,
};

type Ruta = `/${string}`;

export function fallarCon(
  codigo: RespuestaDeError['codigo'],
  detalles: Partial<RespuestaDeError> = {},
) {
  const cuerpo = { codigo, mensaje: `Mensaje de ${codigo}.`, peticionId: PETICION_ID, ...detalles };
  return () => HttpResponse.json(cuerpo, { status: 400 });
}

export const responderCon = (cuerpo: JsonBodyType) => () => HttpResponse.json(cuerpo);
export const responderVacio = () => new HttpResponse(null, { status: 204 });
export const sinConexion = () => HttpResponse.error();

export async function noResponder() {
  await delay('infinite');
  return HttpResponse.error();
}

export function simularSesion(
  responder: () => Response | Promise<Response> = responderCon(SESION),
) {
  servidorSimulado.use(http.get('*/api/acceso/sesion', responder));
}

export function simularEnvio(ruta: Ruta, ...respuestas: (() => Response | Promise<Response>)[]) {
  const recibidos: unknown[] = [];
  servidorSimulado.use(
    http.post(`*/api/acceso${ruta}`, async ({ request }) => {
      const responder = respuestas[recibidos.length] ?? respuestas.at(-1) ?? responderVacio;
      const cuerpo = await request.text();
      recibidos.push(cuerpo && JSON.parse(cuerpo));
      return responder();
    }),
  );
  return recibidos;
}
