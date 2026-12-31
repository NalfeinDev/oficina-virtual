import { Inject, Injectable } from '@nestjs/common';
import { CODIGOS_DE_RECUPERACION } from '@oficina/contratos/acceso/segundo-factor';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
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
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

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
