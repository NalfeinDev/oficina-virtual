import { Injectable } from '@nestjs/common';

import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';

interface ConocidoNuevo {
  identificadorHash: string;
  creadoEn: Date;
  caducaEn: Date;
}

@Injectable()
export class ConocidosRepository {
  async prolongar(
    usuariaId: string,
    identificadorHash: string,
    { ahora, caducaEn }: { ahora: Date; caducaEn: Date },
    transaccion: Transaccion,
  ): Promise<string | undefined> {
    const [conocido] = await transaccion.dispositivoConocido.updateManyAndReturn({
      where: { usuariaId, identificadorHash, caducaEn: { gt: ahora } },
      data: { caducaEn },
      select: { id: true },
    });
    return conocido?.id;
  }

  async crear(usuariaId: string, nuevo: ConocidoNuevo, transaccion: Transaccion): Promise<string> {
    const { id } = await transaccion.dispositivoConocido.create({
      data: { usuariaId, ...nuevo },
      select: { id: true },
    });
    return id;
  }

  async borrarLosQueSobran(
    usuariaId: string,
    ids: string[],
    transaccion: Transaccion,
  ): Promise<void> {
    await transaccion.dispositivoConocido.deleteMany({
      where: { usuariaId, id: { in: ids }, dispositivos: { none: {} } },
    });
  }

  async borrarTodos(usuariaId: string, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConocido.deleteMany({ where: { usuariaId } });
  }

  async borrarCaducados(usuariaId: string, ahora: Date, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConocido.deleteMany({
      where: { usuariaId, caducaEn: { lte: ahora } },
    });
  }
}
