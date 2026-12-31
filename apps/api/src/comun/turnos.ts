import { ErrorDeDominio } from './errores/error-de-dominio.js';

interface LimiteDeTurnos {
  aLaVez: number;
  enEspera: number;
}

export class Turnos {
  readonly #limite: LimiteDeTurnos;
  readonly #cola: (() => void)[] = [];
  #ocupados = 0;

  constructor(limite: LimiteDeTurnos) {
    this.#limite = limite;
  }

  async ejecutar<T>(tarea: () => Promise<T>): Promise<T> {
    await this.#esperarTurno();
    try {
      return await tarea();
    } finally {
      this.#cederTurno();
    }
  }

  async #esperarTurno(): Promise<void> {
    if (this.#ocupados < this.#limite.aLaVez) {
      this.#ocupados += 1;
      return;
    }
    if (this.#cola.length >= this.#limite.enEspera) throw new ErrorDeDominio('SERVICIO_OCUPADO');
    await new Promise<void>((resolver) => this.#cola.push(resolver));
  }

  #cederTurno(): void {
    const siguiente = this.#cola.shift();
    if (siguiente) siguiente();
    else this.#ocupados -= 1;
  }
}
