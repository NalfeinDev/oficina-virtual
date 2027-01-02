import { Logger } from '@nestjs/common';
import { ScheduleModule, SchedulerRegistry } from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import type { CambiosDeTareas, TareaGuardada, VersionVista } from '@oficina/contratos/tareas/tarea';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BaseEnMemoria } from '../../../pruebas/apoyo/base-en-memoria.js';
import { crearLlavero } from '../../../pruebas/apoyo/llavero.js';
import {
  HOY,
  inventarSerie,
  inventarTarea,
  inventarUnDia,
} from '../../../pruebas/fabricas/tarea.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { AprendidoRepository } from './aprendido.repository.js';
import { AprendidoService, MAXIMO_DE_PALABRAS } from './aprendido.service.js';
import { GuardarTareasService, MAXIMO_DE_TAREAS } from './guardar-tareas.service.js';
import { LimpiezaDeTareasTarea } from './limpieza-de-tareas.tarea.js';
import { TareasController } from './tareas.controller.js';
import { TareasRepository } from './tareas.repository.js';
import { TareasService } from './tareas.service.js';

const AHORA = new Date('2026-12-01T10:00:00Z');
const VERA = 'vera';
const RANGO = { desde: '2026-11-01', hasta: '2026-12-31' };
const ULTIMO_DIA = '2026-12-29';

let base: BaseEnMemoria;
let tareas: TareasController;

async function preparar() {
  const modulo = await Test.createTestingModule({
    imports: [ScheduleModule.forRoot()],
    controllers: [TareasController],
    providers: [
      AprendidoRepository,
      AprendidoService,
      GuardarTareasService,
      LimpiezaDeTareasTarea,
      TareasRepository,
      TareasService,
      { provide: PrismaService, useValue: base },
      { provide: ENTORNO, useValue: { CLAVES_DE_CIFRADO: crearLlavero(1) } },
      { provide: Reloj, useValue: { ahora: () => AHORA } },
    ],
  }).compile();
  return modulo.createNestApplication();
}

beforeEach(async () => {
  base = new BaseEnMemoria();
  tareas = (await preparar()).get(TareasController);
});

afterEach(() => vi.restoreAllMocks());

const mandar = (cambios: Partial<CambiosDeTareas>) =>
  tareas.guardar(VERA, { guardar: [], quitar: [], soltar: [], ...cambios });
const leer = () => tareas.listar(VERA, RANGO);
const ver = ({ id }: TareaGuardada, version = 1): VersionVista => ({ id, version });

it('lo guardado vuelve igual, y cada cambio sube su versión', async () => {
  const suelta = inventarTarea({ dia: HOY, hora: '23:30', duracion: 60, descripcion: 'Sin prisa' });
  const serie = inventarSerie({ pauta: { dias: [1], hasta: '2027-06-01' } });
  const mensual = inventarSerie({ repeticion: 'mes', pauta: { porSemana: true } });
  const hecha = inventarUnDia(serie, ULTIMO_DIA, { hechaEl: HOY, hechaALas: '09:05' });
  await mandar({ guardar: [hecha, suelta, serie, mensual] });

  const { versiones } = await mandar({ guardar: [{ ...suelta, version: 1 }] });

  expect(versiones).toEqual([ver(suelta, 2)]);
  expect((await leer()).tareas).toEqual([
    { ...suelta, version: 2 },
    ...[serie, mensual, hecha].map((una) => ({ ...una, version: 1 })),
  ]);
});

it('se borra, se recupera, y un día borrado solo deja su marca', async () => {
  const [suelta, serie] = [inventarTarea(), inventarSerie()];
  const dia = inventarUnDia(serie, ULTIMO_DIA);
  await mandar({ guardar: [suelta, serie] });
  await mandar({ quitar: [ver(suelta), ver(dia, 0)] });
  await mandar({ quitar: [ver(suelta), ver(dia, 0)] });
  expect(await leer()).toMatchObject({ tareas: [{ id: serie.id }], diasBorrados: [ver(dia)] });

  await mandar({ guardar: [{ ...suelta, version: 2 }], soltar: [ver(dia)] });
  await mandar({ soltar: [ver(dia, 0)] });

  const { tareas: quedan, diasBorrados } = await leer();
  expect(quedan).toHaveLength(2);
  expect(diasBorrados).toEqual([]);
});

describe('si otro dispositivo la había cambiado', () => {
  it('lo dice, al guardar, al quitar y al soltar', async () => {
    const serie = inventarSerie();
    const [uno, otro] = ['2026-12-08', '2026-12-15'].map((dia) => inventarUnDia(serie, dia));
    const suelta = inventarTarea();
    if (!uno || !otro) throw new Error('Faltan los días');
    await mandar({ guardar: [serie, uno, otro, suelta] });

    const { cambiadasEnOtroSitio } = await mandar({
      guardar: [{ ...serie, texto: 'Otra cosa' }],
      soltar: [ver(uno, 7)],
      quitar: [ver(otro, 7), ver(suelta, 7)],
    });

    expect(cambiadasEnOtroSitio).toEqual([serie.id, uno.id, otro.id, suelta.id]);
  });

  it('si dice lo mismo, no; y si la había borrado, sí', async () => {
    const tarea = inventarTarea();
    await mandar({ guardar: [tarea] });
    expect((await mandar({ guardar: [tarea] })).cambiadasEnOtroSitio).toEqual([]);

    await mandar({ quitar: [ver(tarea, 2)] });
    const { cambiadasEnOtroSitio } = await mandar({ guardar: [tarea] });
    expect(cambiadasEnOtroSitio).toEqual([tarea.id]);
  });
});

it.each([
  ['cambiar una perdida', { guardar: [inventarTarea({ version: 3 })] }],
  ['quitar una perdida', { quitar: [ver(inventarTarea())] }],
  ['un día sin su serie', { guardar: [inventarUnDia(inventarSerie(), HOY)] }],
])('%s: no existe', async (_, cambios) => {
  await expect(mandar(cambios)).rejects.toMatchObject({ codigo: 'NO_ENCONTRADO' });
  expect(base.tarea.filas).toEqual([]);
});

it('un día en el que no toca no vale', async () => {
  const serie = inventarSerie();
  await mandar({ guardar: [serie] });

  await expect(mandar({ guardar: [inventarUnDia(serie, '2026-12-09')] })).rejects.toMatchObject({
    codigo: 'DATOS_NO_VALIDOS',
  });
});

it('al llegar al máximo no entran más, pero las que hay se cambian', async () => {
  const tarea = inventarTarea();
  await mandar({ guardar: [tarea] });
  vi.spyOn(base.tarea, 'count').mockResolvedValue(MAXIMO_DE_TAREAS + 1);

  await expect(mandar({ guardar: [inventarTarea()] })).rejects.toMatchObject({
    codigo: 'DEMASIADAS_TAREAS',
  });
  expect((await mandar({ guardar: [{ ...tarea, version: 1 }] })).versiones).toHaveLength(1);
});

it('de una serie llega también su último día cambiado, aunque sea de hace mucho', async () => {
  const serie = inventarSerie({ dia: '2026-01-06', repiteDesde: '2026-01-06' });
  const hechas = ['2026-01-06', '2026-06-30'].map((dia) =>
    inventarUnDia(serie, dia, { hechaEl: dia }),
  );
  await mandar({ guardar: [serie, ...hechas] });

  expect((await leer()).tareas.map(({ hechaEl }) => hechaEl)).toEqual([undefined, '2026-06-30']);
});

it('un texto que falta es un fallo, no un hueco', async () => {
  await mandar({ guardar: [inventarTarea()] });
  for (const fila of base.tarea.filas) fila['textoCifrado'] = null;

  await expect(leer()).rejects.toThrow('Falta texto_cifrado');
});

describe('lo aprendido', () => {
  it('se suma, lo último manda y se olvida', async () => {
    expect(await tareas.leerLoAprendido(VERA)).toEqual({ palabras: {} });
    await tareas.aprender(VERA, { palabras: { yoga: 'salud', lana: 'hogar' } });
    await tareas.aprender(VERA, { palabras: { lana: 'creativos' } });
    expect(await tareas.leerLoAprendido(VERA)).toEqual({
      palabras: { yoga: 'salud', lana: 'creativos' },
    });

    await tareas.olvidar(VERA);
    expect(await tareas.leerLoAprendido(VERA)).toEqual({ palabras: {} });
  });

  it('con demasiadas, se olvidan las más antiguas', async () => {
    const palabras = Object.fromEntries(
      Array.from({ length: MAXIMO_DE_PALABRAS }, (_, n) => [`p${n}x`, 'hogar' as const]),
    );
    await tareas.aprender(VERA, { palabras });
    await tareas.aprender(VERA, { palabras: { yoga: 'salud' } });

    const quedan = Object.keys((await tareas.leerLoAprendido(VERA)).palabras);
    expect(quedan).toHaveLength(MAXIMO_DE_PALABRAS);
    expect([quedan.at(0), quedan.at(-1)]).toEqual(['p1x', 'yoga']);
  });
});

describe('la limpieza diaria', () => {
  it('pasa al arrancar y a las 4:15 de Madrid, y elimina lo de hace más de 30 días', async () => {
    const eliminar = vi.spyOn(base.tarea, 'deleteMany').mockResolvedValue({ count: 0 });
    vi.spyOn(base.tarea, 'findMany').mockResolvedValue([]);
    const aplicacion = await preparar();
    await aplicacion.init();

    await vi.waitFor(() => expect(eliminar).toHaveBeenCalledOnce());
    expect(eliminar.mock.calls[0]?.[0].where).toMatchObject({
      borradaEn: { lt: new Date('2026-11-01T10:00:00Z') },
    });
    const horas = [...aplicacion.get(SchedulerRegistry).getCronJobs().values()].map((tarea) =>
      tarea.nextDate().setZone('Europe/Madrid').toFormat('HH:mm'),
    );
    expect(horas).toEqual(['04:15']);
    await aplicacion.close();
  });

  it('si falla, queda en el registro y no para nada', async () => {
    const error = new Error('sin base');
    vi.spyOn(base.tarea, 'deleteMany').mockRejectedValue(error);
    const apuntar = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    const aplicacion = await preparar();

    await aplicacion.get(LimpiezaDeTareasTarea).limpiarCadaDia();

    expect(apuntar).toHaveBeenCalledWith({ err: error }, expect.stringContaining('borradas'));
  });
});
