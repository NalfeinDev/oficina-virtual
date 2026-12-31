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
  ): Promise<boolean> {
    const { count } = await transaccion.dispositivoConocido.updateMany({
      where: { usuariaId, identificadorHash, caducaEn: { gt: ahora } },
      data: { caducaEn },
    });
    return count === 1;
  }

  async crear(usuariaId: string, nuevo: ConocidoNuevo, transaccion: Transaccion): Promise<void> {
    await transaccion.dispositivoConocido.create({
      data: { usuariaId, ...nuevo },
      select: { id: true },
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
