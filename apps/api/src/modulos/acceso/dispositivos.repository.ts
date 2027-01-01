import { Injectable } from '@nestjs/common';

import type { Tramo } from '../../comun/paginacion/paginar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface DispositivoNuevo {
  identificadorHash: string;
  nombre: string;
  conocidoId: string;
  creadoEn: Date;
  caducaEn: Date;
}

interface SinAbrir {
  ahora: Date;
  abiertos: string[];
}

const DATOS_PARA_ENSENAR = { id: true, nombre: true, caducaEn: true } as const;

@Injectable()
export class DispositivosRepository {
  constructor(private readonly prisma: PrismaService) {}

  buscarVigente(
    usuariaId: string,
    identificadorHash: string,
    ahora: Date,
    transaccion: Transaccion = this.prisma,
  ) {
    return transaccion.dispositivoConfianza.findUnique({
      where: { usuariaId, identificadorHash, caducaEn: { gt: ahora } },
      select: { id: true },
    });
  }

  listarVigentes(usuariaId: string, ahora: Date, tramo: Tramo) {
    const where = { usuariaId, caducaEn: { gt: ahora } };
    return Promise.all([
      this.prisma.dispositivoConfianza.findMany({
        where,
        select: { id: true, nombre: true, creadoEn: true, caducaEn: true },
        orderBy: [{ creadoEn: 'desc' }, { id: 'desc' }],
        ...tramo,
      }),
      this.prisma.dispositivoConfianza.count({ where }),
    ]);
  }

  buscarVigentes(usuariaId: string, ids: string[], ahora: Date) {
    return this.prisma.dispositivoConfianza.findMany({
      where: { usuariaId, id: { in: ids }, caducaEn: { gt: ahora } },
      select: DATOS_PARA_ENSENAR,
    });
  }

  listarSinAbrir(usuariaId: string, { ahora, abiertos }: SinAbrir, tramo: Tramo) {
    return this.prisma.dispositivoConfianza.findMany({
      where: { usuariaId, id: { notIn: abiertos }, caducaEn: { gt: ahora } },
      select: DATOS_PARA_ENSENAR,
      orderBy: [{ creadoEn: 'desc' }, { id: 'desc' }],
      ...tramo,
    });
  }

  contarSinAbrir(usuariaId: string, { ahora, abiertos }: SinAbrir): Promise<number> {
    return this.prisma.dispositivoConfianza.count({
      where: { usuariaId, id: { notIn: abiertos }, caducaEn: { gt: ahora } },
    });
  }

  buscarVarios(usuariaId: string, ids: string[], transaccion: Transaccion) {
    return transaccion.dispositivoConfianza.findMany({
      where: { usuariaId, id: { in: ids } },
      select: { id: true, conocidoId: true },
    });
  }

  buscarLosDemas(usuariaId: string, id: string | null, transaccion: Transaccion) {
    return transaccion.dispositivoConfianza.findMany({
      where: { usuariaId, ...(id && { id: { not: id } }) },
      select: { id: true, conocidoId: true },
    });
  }

  async borrar(usuariaId: string, ids: string[], transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({ where: { usuariaId, id: { in: ids } } });
  }

  async crear(
    usuariaId: string,
    dispositivo: DispositivoNuevo,
    transaccion: Transaccion,
  ): Promise<string> {
    const { id } = await transaccion.dispositivoConfianza.create({
      data: { usuariaId, ...dispositivo },
      select: { id: true },
    });
    return id;
  }

  async borrarPorHash(
    usuariaId: string,
    identificadorHash: string,
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({ where: { usuariaId, identificadorHash } });
  }

  async borrarTodos(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({ where: { usuariaId } });
  }

  async borrarCaducados(usuariaId: string, ahora: Date, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConfianza.deleteMany({
      where: { usuariaId, caducaEn: { lte: ahora } },
    });
  }
}
