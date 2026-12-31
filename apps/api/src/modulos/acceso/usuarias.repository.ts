import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import {
  type ContrasenaGuardada,
  type CuentaActiva,
  leerCuentaActiva,
} from './reglas/cuenta-activa.js';

@Injectable()
export class UsuariasRepository {
  constructor(private readonly prisma: PrismaService) {}

  async buscarActiva(correo: string): Promise<CuentaActiva | undefined> {
    const fila = await this.prisma.usuaria.findUnique({
      where: { correo },
      select: { id: true, contrasenaHash: true, pimientaVersion: true, totpActivadoEn: true },
    });
    return leerCuentaActiva(fila);
  }

  async renovarHash(
    usuariaId: string,
    contrasenaHashAnterior: string,
    nueva: ContrasenaGuardada,
  ): Promise<void> {
    await this.prisma.usuaria.updateMany({
      where: { id: usuariaId, contrasenaHash: contrasenaHashAnterior },
      data: nueva,
    });
  }
}
