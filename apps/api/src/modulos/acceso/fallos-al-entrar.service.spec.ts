import type { NestExpressApplication } from '@nestjs/platform-express';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { crearAplicacion } from '../../../pruebas/apoyo/crear-aplicacion.js';
import { crearUsuaria } from '../../../pruebas/fabricas/usuaria.js';
import { AvisosDeSeguridadService } from './avisos-de-seguridad.service.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';

const INICIO = new Date('2026-12-01T10:00:00Z');
const HORA = 60 * 60_000;
const ORIGEN = { ip: '203.0.113.7', peticionId: 'inventada', navegador: 'inventado' };

let aplicacion: NestExpressApplication;
let base: BaseEnMemoria;
let ahora: Date;
let fallos: FallosAlEntrarService;
const avisar = vi.fn<AvisosDeSeguridadService['avisar']>();

beforeEach(async () => {
  ahora = INICIO;
  base = new BaseEnMemoria();
  ({ aplicacion } = await crearAplicacion({ ahora: () => ahora, prisma: base }));
  avisar.mockReset();
  const avisos = aplicacion.get(AvisosDeSeguridadService, { strict: false });
  vi.spyOn(avisos, 'avisar').mockImplementation(avisar);
  fallos = aplicacion.get(FallosAlEntrarService, { strict: false });
});

afterEach(async () => {
  vi.restoreAllMocks();
  await aplicacion.close();
});

async function atacarVeinteHoras() {
  const { id: usuariaId, correo } = await crearUsuaria(aplicacion);
  for (let hora = -4; hora <= 20; hora += 1) {
    ahora = new Date(INICIO.getTime() + Math.max(0, hora) * HORA);
    await fallos.apuntar({ correo, usuariaId }, ORIGEN);
  }
  avisar.mockClear();
  return usuariaId;
}

it('cuenta lo que pasó desde el último aviso y cuándo fue el último intento, una sola vez', async () => {
  const usuariaId = await atacarVeinteHoras();
  const ultimoIntento = ahora;
  ahora = new Date(INICIO.getTime() + 42 * HORA);

  await fallos.avisarDeLosPendientes();
  await fallos.avisarDeLosPendientes();

  expect(avisar).toHaveBeenCalledExactlyOnceWith(usuariaId, 'siguen_los_fallos', {
    cuando: ultimoIntento,
    cuantosSitios: 0,
    cuantosFallos: 20,
  });
});

it('si otro fallo acaba de mandar el resumen, no lo repite', async () => {
  await atacarVeinteHoras();
  ahora = new Date(INICIO.getTime() + 42 * HORA);
  vi.spyOn(base.intentoDeAcceso, 'updateMany').mockResolvedValue({ count: 0 });

  await fallos.avisarDeLosPendientes();

  expect(avisar).not.toHaveBeenCalled();
});

it('sin fallos, sin cuenta o con el alta a medias no avisa a nadie', async () => {
  await fallos.avisarDeLosPendientes();
  await crearUsuaria(aplicacion);
  await fallos.avisarDeLosPendientes();
  base.usuaria.filas = base.usuaria.filas.map((fila) => ({ ...fila, totpActivadoEn: null }));
  await fallos.avisarDeLosPendientes();

  expect(avisar).not.toHaveBeenCalled();
  expect(base.intentoDeAcceso.filas).toEqual([]);
});
