import { Inject, Injectable } from '@nestjs/common';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import { PrismaService } from '../../infraestructura/prisma/prisma.service.js';
import { IntentosRepository } from './intentos.repository.js';
import { calcularEsperaPendiente } from './reglas/contar-intentos.js';
import { sumarPeticion, type TipoDeCupo } from './reglas/cupo-por-hora.js';

interface QuienPide {
  correo: string;
  ip: string;
  conocidoId: string | undefined;
}

interface Cupo {
  tipo: TipoDeCupo;
  valor: string;
}

@Injectable()
export class CuposService {
  constructor(
    private readonly intentos: IntentosRepository,
    private readonly prisma: PrismaService,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async gastarDeRecuperacion(quien: QuienPide): Promise<void> {
    const ahora = this.reloj.ahora();
    await this.prisma.$transaction(async (transaccion) => {
      for (const { tipo, valor } of elegirCupos(quien)) {
        const cupo = { tipo, claveHash: firmarConPimienta(tipo, valor, this.entorno.PIMIENTAS) };
        const anterior = await this.intentos.leerYBloquear(cupo, ahora, transaccion);
        const esperaEnSegundos = calcularEsperaPendiente(anterior, ahora);
        if (esperaEnSegundos > 0) {
          throw new ErrorDeDominio('DEMASIADOS_INTENTOS', { esperaEnSegundos });
        }
        await this.intentos.guardar(cupo, sumarPeticion(tipo, anterior, ahora), transaccion);
      }
    });
  }
}

function elegirCupos({ correo, ip, conocidoId }: QuienPide): Cupo[] {
  if (conocidoId) return [{ tipo: 'recuperacion_conocido', valor: conocidoId }];
  return [
    { tipo: 'recuperacion_ip', valor: ip },
    { tipo: 'recuperacion_cuenta_origen', valor: JSON.stringify([correo, ip]) },
    { tipo: 'recuperacion_cuenta', valor: correo },
  ];
}
