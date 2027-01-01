import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import type { TipoDeEnlace } from '../../generado/prisma/client.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import { MS_DEL_ENLACE_DE_ALTA, MS_DEL_ENLACE_DE_RECUPERAR, sumarMs } from './duraciones.js';
import { EnlacesRepository } from './enlaces.repository.js';

const DURACIONES = {
  alta: MS_DEL_ENLACE_DE_ALTA,
  recuperar_contrasena: MS_DEL_ENLACE_DE_RECUPERAR,
} as const satisfies Record<TipoDeEnlace, number>;

export interface EnlaceVivo {
  id: string;
  usuariaId: string;
  caducaEn: Date;
}

@Injectable()
export class EnlacesService {
  constructor(
    private readonly enlaces: EnlacesRepository,
    private readonly reloj: Reloj,
  ) {}

  async crear(
    usuariaId: string,
    tipo: TipoDeEnlace,
    transaccion: Transaccion,
    duracionEnMs: number = DURACIONES[tipo],
  ): Promise<string> {
    const secreto = crearIdentificador();
    const ahora = this.reloj.ahora();
    if (tipo === 'alta') await this.enlaces.borrarTodos(usuariaId, tipo, transaccion);
    else await this.enlaces.borrarCaducados(usuariaId, tipo, ahora, transaccion);
    await this.enlaces.guardar(
      usuariaId,
      {
        tipo,
        identificadorHash: resumirIdentificador(secreto),
        creadoEn: ahora,
        caducaEn: sumarMs(ahora, duracionEnMs),
      },
      transaccion,
    );
    return secreto;
  }

  async reconocer(secreto: string, tipo: TipoDeEnlace): Promise<EnlaceVivo | undefined> {
    const enlace = await this.enlaces.buscarVivo(
      tipo,
      resumirIdentificador(secreto),
      this.reloj.ahora(),
    );
    return enlace ?? undefined;
  }

  gastar(usuariaId: string, id: string, transaccion: Transaccion): Promise<boolean> {
    return this.enlaces.gastar(usuariaId, id, this.reloj.ahora(), transaccion);
  }
}
