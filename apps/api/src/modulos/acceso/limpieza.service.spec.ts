import { Logger } from '@nestjs/common';
import { ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
import { LimpiezaRepository } from './limpieza.repository.js';
import { LimpiezaService } from './limpieza.service.js';
import { LimpiezaTarea } from './limpieza.tarea.js';
import { SitiosDeLosFallosService } from './sitios-de-los-fallos.service.js';

const AHORA = new Date('2026-12-01T10:00:00Z');
const HORA = 60 * 60 * 1000;
const haceHoras = (horas: number) => new Date(AHORA.getTime() - horas * HORA);

const olvidarSitios = vi.fn<() => void>();
const apuntarError = vi.fn<() => void>();
const avisar = vi.fn<() => Promise<void>>();
const consultar = vi.fn<() => Promise<unknown[]>>();

let base: BaseEnMemoria;

beforeEach(() => {
  base = new BaseEnMemoria();
  base.intentoDeAcceso.filas = [
    { claveHash: 'vieja', actualizadoEn: haceHoras(25), siguienteIntentoEn: null },
  ];
  apuntarError.mockReset();
  avisar.mockReset().mockResolvedValue();
  consultar.mockReset().mockResolvedValue([]);
  vi.spyOn(base, '$queryRaw').mockImplementation(consultar);
  vi.spyOn(Logger.prototype, 'error').mockImplementation(apuntarError);
});

afterEach(() => vi.restoreAllMocks());

async function preparar() {
  const modulo = await Test.createTestingModule({
    imports: [ScheduleModule.forRoot()],
    providers: [
      LimpiezaRepository,
      LimpiezaService,
      LimpiezaTarea,
      { provide: PrismaService, useValue: base },
      { provide: SitiosDeLosFallosService, useValue: { olvidarLosAntiguos: olvidarSitios } },
      { provide: FallosAlEntrarService, useValue: { avisarDeLosPendientes: avisar } },
      { provide: Reloj, useValue: { ahora: () => AHORA } },
    ],
  }).compile();
  return modulo.createNestApplication();
}

it('al arrancar se pone al día, y queda programada cada día a las 4 de Madrid', async () => {
  const aplicacion = await preparar();
  await aplicacion.init();

  await vi.waitFor(() => expect(base.intentoDeAcceso.filas).toEqual([]));
  expect(consultar).toHaveBeenCalledOnce();
  const tareas = [...aplicacion.get(SchedulerRegistry).getCronJobs().values()];
  const horas = tareas.map((tarea) => tarea.nextDate().setZone('Europe/Madrid').toFormat('HH:mm'));
  expect(horas).toContain('04:00');
  await aplicacion.close();
});

it('si la auditoría no se puede limpiar, los intentos sí, y queda en el registro', async () => {
  consultar.mockRejectedValue(new Error('sin permiso'));
  const aplicacion = await preparar();

  await aplicacion.get(LimpiezaTarea).limpiarCadaDia();

  expect(base.intentoDeAcceso.filas).toEqual([]);
  expect(apuntarError).toHaveBeenCalledOnce();
});

it('si los intentos fallan, tampoco se cae', async () => {
  vi.spyOn(base.intentoDeAcceso, 'deleteMany').mockRejectedValue(new Error('sin base'));
  const aplicacion = await preparar();

  await expect(aplicacion.get(LimpiezaService).limpiar()).resolves.toBeUndefined();
  expect(consultar).toHaveBeenCalledOnce();
});

it('el resumen pendiente se mira antes de olvidar los intentos, y si falla lo demás sigue', async () => {
  avisar.mockImplementation(async () => {
    expect(base.intentoDeAcceso.filas).toHaveLength(1);
    throw new Error('sin base');
  });
  const aplicacion = await preparar();

  await aplicacion.get(LimpiezaTarea).limpiarCadaDia();

  expect(avisar).toHaveBeenCalledOnce();
  expect(base.intentoDeAcceso.filas).toEqual([]);
  expect(apuntarError).toHaveBeenCalledOnce();
});

it('los sitios de los intentos fallidos se olvidan solos cada hora', async () => {
  vi.useFakeTimers({ now: AHORA });
  const aplicacion = await preparar();
  await aplicacion.init();

  await vi.advanceTimersByTimeAsync(HORA);

  expect(olvidarSitios).toHaveBeenCalledOnce();
  await aplicacion.close();
  vi.useRealTimers();
});
