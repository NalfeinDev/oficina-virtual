import { Inject, Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';

import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { type Prisma, PrismaClient } from '../../generado/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(@Inject(ENTORNO) { BD_PUERTO, BD_CONTRASENA_APP }: Entorno) {
    super({
      adapter: new PrismaPg({
        host: '127.0.0.1',
        port: BD_PUERTO,
        database: 'oficina',
        user: 'oficina_app',
        password: BD_CONTRASENA_APP,
      }),
    });
  }

  onModuleDestroy(): Promise<void> {
    return this.$disconnect();
  }
}

export type Transaccion = Prisma.TransactionClient;
