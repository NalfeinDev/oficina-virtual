import { Inject, Injectable } from '@nestjs/common';
import { argon2id, hash, needsRehash, verify } from 'argon2';

import { Turnos } from '../../comun/turnos.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno, Llavero } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import type { ContrasenaGuardada } from './reglas/cuenta-activa.js';

const PARAMETROS = { memoryCost: 65_536, timeCost: 3, parallelism: 1 };
const HASHES_POR_ORIGEN = 5;
const LIMITES_DE_LAS_COLAS = {
  desconocidos: { aLaVez: 2, enEspera: 20, porOrigen: HASHES_POR_ORIGEN },
  reconocidos: { aLaVez: 1, enEspera: 20, porOrigen: HASHES_POR_ORIGEN },
} as const;

export interface QuienEspera {
  ip: string;
  cola: keyof typeof LIMITES_DE_LAS_COLAS;
}

@Injectable()
export class ContrasenasService {
  readonly #colas = {
    desconocidos: new Turnos(LIMITES_DE_LAS_COLAS.desconocidos),
    reconocidos: new Turnos(LIMITES_DE_LAS_COLAS.reconocidos),
  };
  readonly #pimientas: Llavero;

  constructor(@Inject(ENTORNO) { PIMIENTAS }: Entorno) {
    this.#pimientas = PIMIENTAS;
  }

  async crear(contrasena: string, { ip, cola }: QuienEspera): Promise<ContrasenaGuardada> {
    const pimientaVersion = this.#pimientas.versionActual;
    const preparada = this.#ponerPimienta(contrasena, pimientaVersion);
    const contrasenaHash = await this.#colas[cola].ejecutar(ip, () =>
      hash(preparada, { ...PARAMETROS, type: argon2id }),
    );
    return { contrasenaHash, pimientaVersion };
  }

  async comprobar(
    contrasena: string,
    guardada: ContrasenaGuardada | undefined,
    quien: QuienEspera,
  ): Promise<boolean> {
    if (!guardada) {
      await this.crear(contrasena, quien);
      return false;
    }
    const preparada = this.#ponerPimienta(contrasena, guardada.pimientaVersion);
    return this.#colas[quien.cola].ejecutar(quien.ip, () =>
      verify(guardada.contrasenaHash, preparada),
    );
  }

  estaAnticuada({ contrasenaHash, pimientaVersion }: ContrasenaGuardada): boolean {
    return (
      pimientaVersion !== this.#pimientas.versionActual || needsRehash(contrasenaHash, PARAMETROS)
    );
  }

  #ponerPimienta(contrasena: string, version: number): string {
    return firmarConPimienta('contrasena', contrasena.normalize('NFC'), this.#pimientas, version);
  }
}
