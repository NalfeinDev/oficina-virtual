import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { TareasService } from './tareas.service.js';

const CADA_DIA_A_LAS_CUATRO_Y_CUARTO = '15 4 * * *';

@Injectable()
export class LimpiezaDeTareasTarea implements OnApplicationBootstrap {
  readonly #registro = new Logger(LimpiezaDeTareasTarea.name);

  constructor(private readonly tareas: TareasService) {}

  onApplicationBootstrap(): void {
    void this.limpiarCadaDia();
  }

  @Cron(CADA_DIA_A_LAS_CUATRO_Y_CUARTO, { timeZone: 'Europe/Madrid', waitForCompletion: true })
  async limpiarCadaDia(): Promise<void> {
    try {
      await this.tareas.eliminarLoBorradoHaceTiempo();
    } catch (error) {
      this.#registro.error({ err: error }, 'Ha fallado la tarea diaria: tareas borradas');
    }
  }
}
