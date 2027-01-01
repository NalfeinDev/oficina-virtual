import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { ConocidosRepository } from './conocidos.repository.js';
import { MS_SIN_VER_UN_CONOCIDO, sumarMs } from './duraciones.js';
import { NADIE } from './reglas/nadie.js';

interface Conocido {
  id: string;
  identificador: string;
  esNuevo: boolean;
}

@Injectable()
export class ConocidosService {
  constructor(
    private readonly conocidos: ConocidosRepository,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(
    usuariaId: string | undefined,
    identificador: string | undefined,
  ): Promise<string | undefined> {
    if (!identificador) return undefined;
    const conocido = await this.conocidos.buscarVigente(
      usuariaId ?? NADIE,
      resumirIdentificador(identificador),
      this.reloj.ahora(),
    );
    return conocido?.id;
  }

  async apuntarUso(
    usuariaId: string,
    anterior: string | undefined,
    transaccion: Transaccion,
  ): Promise<Conocido> {
    const ahora = this.reloj.ahora();
    const caducaEn = sumarMs(ahora, MS_SIN_VER_UN_CONOCIDO);
    const idAnterior =
      anterior &&
      (await this.conocidos.prolongar(
        usuariaId,
        resumirIdentificador(anterior),
        { ahora, caducaEn },
        transaccion,
      ));
    if (idAnterior) return { id: idAnterior, identificador: anterior, esNuevo: false };

    const identificador = crearIdentificador();
    await this.conocidos.borrarCaducados(usuariaId, ahora, transaccion);
    const id = await this.conocidos.crear(
      usuariaId,
      { identificadorHash: resumirIdentificador(identificador), creadoEn: ahora, caducaEn },
      transaccion,
    );
    return { id, identificador, esNuevo: true };
  }
}
