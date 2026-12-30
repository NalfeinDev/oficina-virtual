import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { servidorSimulado } from '../../pruebas/servidor-simulado';
import { pedir } from './cliente';

const esquema = z.strictObject({ nombre: z.string() });
const RUTA_SIMULADA = '*/api/prueba';

describe('pedir', () => {
  it('devuelve los datos que cumplen el contrato', async () => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, () => HttpResponse.json({ nombre: 'Inventado' })));

    await expect(pedir('/prueba', { esquema })).resolves.toEqual({ nombre: 'Inventado' });
  });

  it.each([
    ['SIN_CONEXION', 'no hay red', () => HttpResponse.error()],
    ['RESPUESTA_FALLIDA', 'la API falla', () => HttpResponse.json({}, { status: 500 })],
    ['RESPUESTA_INVALIDA', 'falta un campo', () => HttpResponse.json({})],
    ['RESPUESTA_INVALIDA', 'sobra un campo', () => HttpResponse.json({ nombre: 'a', otro: 1 })],
    ['RESPUESTA_INVALIDA', 'no llega JSON', () => HttpResponse.text('<p>Hola</p>')],
  ])('lanza %s si %s', async (codigo, _caso, responder) => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, responder));

    await expect(pedir('/prueba', { esquema })).rejects.toMatchObject({
      name: 'ErrorDeApi',
      codigo,
    });
  });

  it('no confunde una petición cancelada con un fallo de conexión', async () => {
    const signal = AbortSignal.abort();

    await expect(pedir('/prueba', { esquema, signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
