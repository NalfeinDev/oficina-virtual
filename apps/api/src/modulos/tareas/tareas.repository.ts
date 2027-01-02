import { Injectable } from '@nestjs/common';
import type { RangoDeTareas } from '@oficina/contratos/tareas/tarea';

import type { Prisma, Tarea as FilaDeTarea } from '../../generado/prisma/client.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

export type DatosDeLaFila = Omit<
  Prisma.TareaUncheckedCreateInput,
  'usuariaId' | 'clave' | 'serieId' | 'diaDeLaSerie' | 'version' | 'creadoEn' | 'actualizadoEn'
> & { id: string };

interface Sitio {
  clave: string;
  serieId: string | null;
  diaDeLaSerie: Date | null;
}

@Injectable()
export class TareasRepository {
  constructor(private readonly prisma: PrismaService) {}

  async bloquear(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.$queryRaw`
      SELECT id FROM usuarias WHERE id = ${usuariaId}::uuid FOR NO KEY UPDATE`;
  }

  async listar(usuariaId: string, { desde, hasta }: RangoDeTareas): Promise<FilaDeTarea[]> {
    const primero = new Date(desde);
    const ultimo = new Date(hasta);
    const anteriores = await this.#buscarElUltimoDiaDeCadaSerie(usuariaId, primero);
    return this.prisma.tarea.findMany({
      where: {
        usuariaId,
        OR: [
          {
            borradaEn: null,
            hechaEl: null,
            OR: [{ dia: null }, { dia: { lte: ultimo } }],
          },
          { borradaEn: null, hechaEl: { gte: primero, lte: ultimo } },
          { diaDeLaSerie: { gte: primero, lte: ultimo } },
          ...anteriores,
        ],
      },
      orderBy: [{ creadoEn: 'asc' }, { id: 'asc' }],
    });
  }

  buscar(usuariaId: string, claves: string[], transaccion: Transaccion): Promise<FilaDeTarea[]> {
    return transaccion.tarea.findMany({ where: { usuariaId, clave: { in: claves } } });
  }

  async contar(
    usuariaId: string,
    transaccion: Transaccion,
  ): Promise<{ tareas: number; dias: number }> {
    const tareas = await transaccion.tarea.count({ where: { usuariaId, serieId: null } });
    const dias = await transaccion.tarea.count({ where: { usuariaId, serieId: { not: null } } });
    return { tareas, dias };
  }

  guardar(
    usuariaId: string,
    sitio: Sitio,
    { id, ...datos }: DatosDeLaFila,
    transaccion: Transaccion,
  ): Promise<FilaDeTarea> {
    return transaccion.tarea.upsert({
      where: { usuariaId_clave: { usuariaId, clave: sitio.clave } },
      create: { ...datos, ...sitio, id, usuariaId },
      update: { ...datos, version: { increment: 1 } },
    });
  }

  borrar(
    usuariaId: string,
    id: string,
    borradaEn: Date,
    transaccion: Transaccion,
  ): Promise<FilaDeTarea> {
    return transaccion.tarea.update({
      where: { id, usuariaId },
      data: { borradaEn, version: { increment: 1 } },
    });
  }

  async soltar(usuariaId: string, id: string, transaccion: Transaccion): Promise<void> {
    await transaccion.tarea.deleteMany({ where: { id, usuariaId, serieId: { not: null } } });
  }

  async eliminarLasBorradasAntesDe(limite: Date): Promise<void> {
    await this.prisma.tarea.deleteMany({
      where: {
        serieId: null,
        borradaEn: { lt: limite },
        diasSueltos: { none: { borradaEn: null } },
      },
    });
  }

  buscarLasBorradasConDias(limite: Date): Promise<Pick<FilaDeTarea, 'id' | 'usuariaId'>[]> {
    return this.prisma.tarea.findMany({
      where: { serieId: null, borradaEn: { lt: limite } },
      select: { id: true, usuariaId: true },
    });
  }

  async cambiarTextosDeLaBorrada(
    { id, usuariaId }: Pick<FilaDeTarea, 'id' | 'usuariaId'>,
    limite: Date,
    textos: Pick<FilaDeTarea, 'textoCifrado' | 'descripcionCifrada'>,
  ): Promise<void> {
    await this.prisma.tarea.updateMany({
      where: { id, usuariaId, borradaEn: { lt: limite } },
      data: textos,
    });
  }

  async #buscarElUltimoDiaDeCadaSerie(usuariaId: string, antesDe: Date) {
    const grupos = await this.prisma.tarea.groupBy({
      by: ['serieId'],
      where: { usuariaId, diaDeLaSerie: { lt: antesDe } },
      _max: { diaDeLaSerie: true },
    });
    return grupos.map(({ serieId, _max }) => ({ serieId, diaDeLaSerie: _max.diaDeLaSerie }));
  }
}
