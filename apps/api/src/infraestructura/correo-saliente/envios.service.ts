import { setTimeout as esperar } from 'node:timers/promises';

import { Injectable, Logger, type OnModuleDestroy } from '@nestjs/common';

import { type Carta, CorreoSaliente } from './correo-saliente.js';

export const MS_ANTES_DE_REPETIR = 5000;

@Injectable()
export class EnviosService implements OnModuleDestroy {
  readonly #registro = new Logger(EnviosService.name);
  readonly #enMarcha = new Set<Promise<void>>();

  constructor(private readonly correo: CorreoSaliente) {}

  encargar(prepararCarta: () => Promise<Carta>, alFallar?: () => Promise<void>): void {
    const envio = this.#enviar(prepararCarta, alFallar).finally(() => this.#enMarcha.delete(envio));
    this.#enMarcha.add(envio);
  }

  async esperarATodos(): Promise<void> {
    await Promise.all(this.#enMarcha);
  }

  onModuleDestroy(): Promise<void> {
    return this.esperarATodos();
  }

  async #enviar(
    prepararCarta: () => Promise<Carta>,
    alFallar?: () => Promise<void>,
  ): Promise<void> {
    try {
      const carta = await prepararCarta();
      await this.correo.enviar(carta).catch(async (error: unknown) => {
        this.#registro.warn({ err: error }, 'Un correo no ha salido y se va a repetir');
        await esperar(MS_ANTES_DE_REPETIR);
        await this.correo.enviar(carta);
      });
    } catch (error) {
      this.#registro.error({ err: error }, 'Un correo no ha salido');
      await alFallar?.().catch((otro: unknown) => {
        this.#registro.error({ err: otro }, 'No se ha podido anotar que un correo no ha salido');
      });
    }
  }
}
