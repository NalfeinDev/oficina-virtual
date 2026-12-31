import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Paso, TipoDePaso } from './decoradores/paso.js';
import { MS_DEL_PASO, sumarMs } from './duraciones.js';
import type { EnlaceVivo } from './enlaces.service.js';
import { PasosRepository } from './pasos.repository.js';
import { sigueAbierto } from './reglas/paso-abierto.js';

@Injectable()
export class PasosService {
  constructor(
    private readonly pasos: PasosRepository,
    private readonly reloj: Reloj,
  ) {}

  empezarConCodigo(usuariaId: string): Promise<string> {
    const caducaEn = sumarMs(this.reloj.ahora(), MS_DEL_PASO);
    return this.#empezar(usuariaId, { tipo: 'codigo', enlaceId: null, caducaEn });
  }

  empezarAlta({ id: enlaceId, usuariaId, caducaEn }: EnlaceVivo): Promise<string> {
    return this.#empezar(usuariaId, { tipo: 'alta', enlaceId, caducaEn });
  }

  async reconocer(identificador: string, tipo: TipoDePaso): Promise<Paso | undefined> {
    const paso = await this.pasos.buscarPorHash(resumirIdentificador(identificador));
    if (paso?.tipo !== tipo || !sigueAbierto(paso, this.reloj.ahora())) return undefined;
    return { id: paso.id, usuariaId: paso.usuariaId };
  }

  async #empezar(
    usuariaId: string,
    paso: { tipo: TipoDePaso; enlaceId: string | null; caducaEn: Date },
  ): Promise<string> {
    const identificador = crearIdentificador();
    const creadoEn = this.reloj.ahora();
    await this.pasos.borrarCaducados(usuariaId, creadoEn);
    await this.pasos.crear(usuariaId, {
      ...paso,
      creadoEn,
      identificadorHash: resumirIdentificador(identificador),
    });
    return identificador;
  }
}
