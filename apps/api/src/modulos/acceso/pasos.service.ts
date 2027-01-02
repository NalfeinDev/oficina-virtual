import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import {
  crearIdentificador,
  resumirIdentificador,
} from '../../infraestructura/cifrado/identificador.js';
import type { Transaccion } from '../../infraestructura/prisma/prisma.service.js';
import type { Paso, TipoDePaso } from './decoradores/paso.js';
import {
  MS_DEL_CAMBIO_DE_SEGUNDO_FACTOR,
  MS_DEL_PASO,
  MS_DEL_PASO_DEL_ALTA,
  sumarMs,
} from './duraciones.js';
import type { EnlaceVivo } from './enlaces.service.js';
import { PasosRepository } from './pasos.repository.js';
import { sigueAbierto } from './reglas/paso-abierto.js';

interface PasoEmpezado {
  identificador: string;
  paso: Paso;
}

@Injectable()
export class PasosService {
  constructor(
    private readonly pasos: PasosRepository,
    private readonly reloj: Reloj,
  ) {}

  async empezarConCodigo(usuariaId: string, transaccion: Transaccion): Promise<string> {
    const caducaEn = sumarMs(this.reloj.ahora(), MS_DEL_PASO);
    const { identificador } = await this.#empezar(
      usuariaId,
      { tipo: 'codigo', enlaceId: null, caducaEn },
      transaccion,
    );
    return identificador;
  }

  async empezarAlta({
    id: enlaceId,
    usuariaId,
    caducaEn: finDelEnlace,
  }: EnlaceVivo): Promise<string> {
    const finDelPaso = sumarMs(this.reloj.ahora(), MS_DEL_PASO_DEL_ALTA);
    const caducaEn = finDelPaso < finDelEnlace ? finDelPaso : finDelEnlace;
    const { identificador } = await this.#empezar(usuariaId, { tipo: 'alta', enlaceId, caducaEn });
    return identificador;
  }

  async empezarCambioDeSegundoFactor(usuariaId: string): Promise<PasoEmpezado> {
    await this.pasos.borrarDeTipo(usuariaId, 'cambio_totp');
    const caducaEn = sumarMs(this.reloj.ahora(), MS_DEL_CAMBIO_DE_SEGUNDO_FACTOR);
    return this.#empezar(usuariaId, { tipo: 'cambio_totp', enlaceId: null, caducaEn });
  }

  async reconocer(identificador: string, tipo: TipoDePaso): Promise<Paso | undefined> {
    const paso = await this.pasos.buscarPorHash(resumirIdentificador(identificador));
    if (paso?.tipo !== tipo || !sigueAbierto(paso, this.reloj.ahora())) return undefined;
    return { id: paso.id, usuariaId: paso.usuariaId };
  }

  async #empezar(
    usuariaId: string,
    paso: { tipo: TipoDePaso; enlaceId: string | null; caducaEn: Date },
    transaccion?: Transaccion,
  ): Promise<PasoEmpezado> {
    const identificador = crearIdentificador();
    const creadoEn = this.reloj.ahora();
    await this.pasos.borrarCaducados(usuariaId, creadoEn, transaccion);
    const id = await this.pasos.crear(
      usuariaId,
      { ...paso, creadoEn, identificadorHash: resumirIdentificador(identificador) },
      transaccion,
    );
    return { identificador, paso: { id, usuariaId } };
  }
}
