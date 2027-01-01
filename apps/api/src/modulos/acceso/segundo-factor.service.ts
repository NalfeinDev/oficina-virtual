import { Inject, Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno } from '../../configuracion/entorno.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { AuditoriaRepository } from './auditoria.repository.js';
import { RecuperacionService } from './recuperacion.service.js';
import { leerSecretoTotp, lugarEnLaCuenta } from './reglas/secreto-totp.js';
import { buscarIntervalo, esElUltimoUsado } from './reglas/totp.js';
import { UsuariasRepository } from './usuarias.repository.js';

const CIFRAS_DEL_CODIGO_DEL_MOVIL = 6;

export type MedioDelSegundoFactor = 'movil' | 'recuperacion';

@Injectable()
export class SegundoFactorService {
  constructor(
    private readonly usuarias: UsuariasRepository,
    private readonly recuperacion: RecuperacionService,
    private readonly auditoria: AuditoriaRepository,
    private readonly reloj: Reloj,
    @Inject(ENTORNO) private readonly entorno: Entorno,
  ) {}

  async gastar(
    usuariaId: string,
    codigo: string,
    peticionId: string,
    transaccion: Transaccion,
  ): Promise<MedioDelSegundoFactor | undefined> {
    if (codigo.length === CIFRAS_DEL_CODIGO_DEL_MOVIL) {
      return (await this.#gastarElDelMovil(usuariaId, codigo, transaccion)) ? 'movil' : undefined;
    }
    if (!(await this.recuperacion.gastar(usuariaId, codigo, transaccion))) return undefined;
    await this.auditoria.anotar(
      usuariaId,
      { accion: 'usar_codigo_recuperacion', resultado: 'correcto', peticionId },
      transaccion,
    );
    return 'recuperacion';
  }

  async acabaDeUsarse(usuariaId: string, codigo: string): Promise<boolean> {
    return esElUltimoUsado({ codigo, ...(await this.#leer(usuariaId)) });
  }

  async #gastarElDelMovil(
    usuariaId: string,
    codigo: string,
    transaccion: Transaccion,
  ): Promise<boolean> {
    const segundoFactor = await this.#leer(usuariaId, transaccion);
    const intervalo = buscarIntervalo({ codigo, ...segundoFactor }, this.reloj.ahora());
    if (intervalo === undefined) return false;
    return this.usuarias.gastarIntervalo(usuariaId, intervalo, transaccion);
  }

  async #leer(usuariaId: string, transaccion?: Transaccion) {
    const { totpCifrado, totpUltimoIntervalo } = await this.usuarias.leerSegundoFactor(
      usuariaId,
      transaccion,
    );
    const secreto = leerSecretoTotp(
      lugarEnLaCuenta(usuariaId),
      totpCifrado,
      this.entorno.CLAVES_DE_CIFRADO,
    );
    return { secreto, ultimoIntervalo: totpUltimoIntervalo };
  }
}
