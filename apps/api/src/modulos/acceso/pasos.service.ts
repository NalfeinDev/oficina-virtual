import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import type { TipoDeAccesoPendiente } from '../../generado/prisma/client.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Paso } from './decoradores/paso.js';
import { MS_DEL_PASO, sumarMs } from './duraciones.js';
import { PasosRepository } from './pasos.repository.js';

const FALLOS_POR_PASO = 5;

@Injectable()
export class PasosService {
  constructor(
    private readonly pasos: PasosRepository,
    private readonly reloj: Reloj,
  ) {}

  async empezar(usuariaId: string, tipo: TipoDeAccesoPendiente): Promise<string> {
    const identificador = crearIdentificador();
    const ahora = this.reloj.ahora();
    await this.pasos.borrarCaducados(usuariaId, ahora);
    await this.pasos.crear(usuariaId, {
      tipo,
      identificadorHash: resumirIdentificador(identificador),
      creadoEn: ahora,
      caducaEn: sumarMs(ahora, MS_DEL_PASO),
    });
    return identificador;
  }

  async reconocer(identificador: string, tipo: TipoDeAccesoPendiente): Promise<Paso | undefined> {
    const paso = await this.pasos.buscarPorHash(resumirIdentificador(identificador));
    if (paso?.tipo !== tipo) return undefined;
    if (paso.fallos >= FALLOS_POR_PASO || paso.caducaEn <= this.reloj.ahora()) return undefined;
    return { id: paso.id, usuariaId: paso.usuariaId };
  }
}
