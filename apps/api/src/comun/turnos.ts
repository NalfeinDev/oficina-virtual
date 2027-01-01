import { ErrorDeDominio } from './errores/error-de-dominio.js';

interface LimiteDeTurnos {
  aLaVez: number;
  enEspera: number;
  porOrigen: number;
}

export class Turnos {
  readonly #limite: LimiteDeTurnos;
  readonly #cola: (() => void)[] = [];
  readonly #porOrigen = new Map<string, number>();
  #ocupados = 0;

  constructor(limite: LimiteDeTurnos) {
    this.#limite = limite;
  }

  async ejecutar<T>(origen: string, tarea: () => Promise<T>): Promise<T> {
    const suyos = this.#porOrigen.get(origen) ?? 0;
    if (suyos >= this.#limite.porOrigen || this.#estaLlena()) {
      throw new ErrorDeDominio('SERVICIO_OCUPADO');
    }
    this.#porOrigen.set(origen, suyos + 1);
    await this.#esperarTurno();
    try {
      return await tarea();
    } finally {
      this.#cederTurno();
      this.#descontar(origen);
    }
  }

  #estaLlena(): boolean {
    return this.#ocupados >= this.#limite.aLaVez && this.#cola.length >= this.#limite.enEspera;
  }

  #descontar(origen: string): void {
    const quedan = (this.#porOrigen.get(origen) ?? 0) - 1;
    if (quedan > 0) this.#porOrigen.set(origen, quedan);
    else this.#porOrigen.delete(origen);
  }

  async #esperarTurno(): Promise<void> {
    if (this.#ocupados < this.#limite.aLaVez) {
      this.#ocupados += 1;
      return;
    }
    await new Promise<void>((resolver) => this.#cola.push(resolver));
  }

  #cederTurno(): void {
    const siguiente = this.#cola.shift();
    if (siguiente) siguiente();
    else this.#ocupados -= 1;
  }
}
