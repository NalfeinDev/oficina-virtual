import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { servidorSimulado } from '../../pruebas/servidor-simulado';
import { enviar, pedir } from './cliente';

const esquema = z.strictObject({ nombre: z.string() });
const RUTA_SIMULADA = '*/api/prueba';
const PETICION_ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

describe('pedir', () => {
  it('devuelve los datos que cumplen el contrato', async () => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, () => HttpResponse.json({ nombre: 'Inventado' })));

    await expect(pedir('/prueba', { esquema })).resolves.toEqual({ nombre: 'Inventado' });
  });

  it.each([
    ['SIN_CONEXION', 'no hay red', () => HttpResponse.error()],
    [
      'RESPUESTA_FALLIDA',
      'falla algo que no es la API',
      () => HttpResponse.text('', { status: 502 }),
    ],
    [
      'RESPUESTA_FALLIDA',
      'el error no cumple el contrato',
      () => HttpResponse.json({}, { status: 500 }),
    ],
    ['RESPUESTA_INVALIDA', 'falta un campo', () => HttpResponse.json({})],
    ['RESPUESTA_INVALIDA', 'sobra un campo', () => HttpResponse.json({ nombre: 'a', otro: 1 })],
    ['RESPUESTA_INVALIDA', 'no llega JSON', () => HttpResponse.text('<p>Hola</p>')],
  ])('lanza %s si %s', async (codigo, _caso, responder) => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, responder));

    await expect(pedir('/prueba', { esquema })).rejects.toMatchObject({
      name: 'ErrorDeApi',
      codigo,
      detalles: {},
    });
  });

  it('no confunde una petición cancelada con un fallo de conexión', async () => {
    const signal = AbortSignal.abort();

    await expect(pedir('/prueba', { esquema, signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});

describe('enviar', () => {
  it('manda los datos en JSON y admite una respuesta vacía', async () => {
    let recibido: unknown;
    servidorSimulado.use(
      http.post(RUTA_SIMULADA, async ({ request }) => {
        recibido = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(
      enviar('/prueba', { metodo: 'POST', cuerpo: { nombre: 'Inventado' } }),
    ).resolves.toBeUndefined();
    expect(recibido).toEqual({ nombre: 'Inventado' });
  });

  it('sin datos no anuncia que los lleva', async () => {
    let tipo: string | null = 'sin mirar';
    servidorSimulado.use(
      http.delete(RUTA_SIMULADA, ({ request }) => {
        tipo = request.headers.get('content-type');
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await enviar('/prueba', { metodo: 'DELETE' });

    expect(tipo).toBeNull();
  });

  it('conserva el código, los campos, la espera y el número de petición del error', async () => {
    const detalles = {
      mensaje: 'Revisa los datos.',
      peticionId: PETICION_ID,
      campos: { correo: ['Escribe tu correo.'] },
      esperaEnSegundos: 30,
    };
    servidorSimulado.use(
      http.post(RUTA_SIMULADA, () =>
        HttpResponse.json({ codigo: 'DATOS_NO_VALIDOS', ...detalles }, { status: 400 }),
      ),
    );

    await expect(enviar('/prueba', { metodo: 'POST', cuerpo: {} })).rejects.toMatchObject({
      codigo: 'DATOS_NO_VALIDOS',
      detalles,
    });
  });
});
