import { Injectable, Logger } from '@nestjs/common';

import { Reloj } from '../../comun/fechas/reloj.js';
import { sumarMs } from './duraciones.js';
import { FallosAlEntrarService } from './fallos-al-entrar.service.js';
import { LimpiezaRepository } from './limpieza.repository.js';
import { MS_PARA_OLVIDAR } from './reglas/contar-intentos.js';

@Injectable()
export class LimpiezaService {
  readonly #registro = new Logger(LimpiezaService.name);

  constructor(
    private readonly limpieza: LimpiezaRepository,
    private readonly fallosAlEntrar: FallosAlEntrarService,
    private readonly reloj: Reloj,
  ) {}

  async limpiar(): Promise<void> {
    const ahora = this.reloj.ahora();
    const sinFallosDesde = sumarMs(ahora, -MS_PARA_OLVIDAR);
    await this.#intentar('resumen de fallos', () => this.fallosAlEntrar.avisarDeLosPendientes());
    await this.#intentar('auditoría', () => this.limpieza.limpiarAuditoria());
    await this.#intentar('intentos', () =>
      this.limpieza.borrarIntentosOlvidados({ ahora, sinFallosDesde }),
    );
  }

  async #intentar(que: string, tarea: () => Promise<void>): Promise<void> {
    try {
      await tarea();
    } catch (error) {
      this.#registro.error({ err: error }, `Ha fallado la tarea diaria: ${que}`);
    }
  }
}
