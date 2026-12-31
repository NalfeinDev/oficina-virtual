import { Inject, Injectable } from '@nestjs/common';
import { CODIGOS_DE_RECUPERACION } from '@oficina/contratos/acceso/segundo-factor';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { PrismaService, type Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { RecuperacionRepository } from './recuperacion.repository.js';
import {
  crearCodigoDeRecuperacion,
  presentarCodigoDeRecuperacion,
} from './reglas/codigo-de-recuperacion.js';

const PROPOSITO = 'codigo_recuperacion';

@Injectable()
export class RecuperacionService {
  constructor(
    private readonly recuperacion: RecuperacionRepository,
    private readonly auditoria: AuditoriaRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  contarSinUsar(usuariaId: string): Promise<number> {
    return this.recuperacion.contarSinUsar(usuariaId);
  }

  gastar(usuariaId: string, codigo: string, transaccion: Transaccion): Promise<boolean> {
    const { PIMIENTAS } = this.entorno;
    const posiblesHash = [...PIMIENTAS.claves.keys()].map((version) =>
      firmarConPimienta(PROPOSITO, codigo, PIMIENTAS, version),
    );
    return this.recuperacion.gastar(usuariaId, posiblesHash, this.reloj.ahora(), transaccion);
  }

  crearNuevos(usuariaId: string, peticionId: string): Promise<string[]> {
    return this.prisma.$transaction(async (transaccion) => {
      const codigos = await this.renovar(usuariaId, transaccion);
      await this.auditoria.anotar(
        usuariaId,
        { accion: 'crear_codigos_recuperacion', resultado: 'correcto', peticionId },
        transaccion,
      );
      return codigos;
    });
  }

  async renovar(usuariaId: string, transaccion: Transaccion): Promise<string[]> {
    const codigos = Array.from({ length: CODIGOS_DE_RECUPERACION }, crearCodigoDeRecuperacion);
    await this.recuperacion.sustituir(
      usuariaId,
      codigos.map((codigo) => firmarConPimienta(PROPOSITO, codigo, this.entorno.PIMIENTAS)),
      this.reloj.ahora(),
      transaccion,
    );
    return codigos.map(presentarCodigoDeRecuperacion);
  }
}
