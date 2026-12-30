import { createHash } from 'node:crypto';

import { Injectable } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { estaCaducada, tocaApuntarElUso } from './reglas/caducidad-de-la-sesion.js';
import { SesionesRepository } from './sesiones.repository.js';

@Injectable()
export class SesionesService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly reloj: Reloj,
  ) {}

  async reconocer(identificador: string) {
    const identificadorHash = createHash('sha256').update(identificador).digest('hex');
    const sesion = await this.sesiones.buscarPorHash(identificadorHash);
    const ahora = this.reloj.ahora();
    if (!sesion || estaCaducada(sesion, ahora)) return undefined;

    const { id, usuariaId } = sesion;
    if (tocaApuntarElUso(sesion, ahora)) await this.sesiones.apuntarUso(usuariaId, id, ahora);
    return { id, usuariaId };
  }
}
