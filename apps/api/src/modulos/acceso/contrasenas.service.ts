import { Inject, Injectable } from '@nestjs/common';
import { argon2id, hash, needsRehash, verify } from 'argon2';

import { Turnos } from '../../comun/turnos.js';
import { ENTORNO } from '../../configuracion/configuracion.module.js';
import type { Entorno, Llavero } from '../../configuracion/entorno.js';
import { firmarConPimienta } from '../../infraestructura/cifrado/firmar.js';
import type { ContrasenaGuardada } from './reglas/cuenta-activa.js';

const PARAMETROS = { memoryCost: 65_536, timeCost: 3, parallelism: 1 };
const HASHES_A_LA_VEZ = 2;
const HASHES_EN_ESPERA = 20;

@Injectable()
export class ContrasenasService {
  readonly #turnos = new Turnos({ aLaVez: HASHES_A_LA_VEZ, enEspera: HASHES_EN_ESPERA });
  readonly #pimientas: Llavero;

  constructor(@Inject(ENTORNO) { PIMIENTAS }: Entorno) {
    this.#pimientas = PIMIENTAS;
  }

  async crear(contrasena: string): Promise<ContrasenaGuardada> {
    const pimientaVersion = this.#pimientas.versionActual;
    const preparada = this.#ponerPimienta(contrasena, pimientaVersion);
    const contrasenaHash = await this.#turnos.ejecutar(() =>
      hash(preparada, { ...PARAMETROS, type: argon2id }),
    );
    return { contrasenaHash, pimientaVersion };
  }

  async comprobar(contrasena: string, guardada: ContrasenaGuardada | undefined): Promise<boolean> {
    if (!guardada) {
      await this.crear(contrasena);
      return false;
    }
    const preparada = this.#ponerPimienta(contrasena, guardada.pimientaVersion);
    return this.#turnos.ejecutar(() => verify(guardada.contrasenaHash, preparada));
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
