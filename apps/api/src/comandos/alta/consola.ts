import { createInterface } from 'node:readline/promises';

const PANTALLA_APARTE = '\u001B[?1049h\u001B[H';
const PANTALLA_DE_SIEMPRE = '\u001B[?1049l';

type Entrada = NodeJS.ReadableStream;
type Salida = NodeJS.WritableStream & { isTTY?: boolean };

export type Terminal = Pick<Consola, 'esUnaTerminal' | 'preguntar' | 'decir' | 'ensenarUnaVez'>;

export class Consola {
  readonly #lector;
  readonly #salida: Salida;
  readonly #cierre = new AbortController();

  constructor(entrada: Entrada, salida: Salida) {
    this.#salida = salida;
    this.#lector = createInterface({ input: entrada, output: salida });
    this.#lector.once('close', () => this.#cierre.abort());
  }

  get esUnaTerminal(): boolean {
    return this.#salida.isTTY === true;
  }

  preguntar(pregunta: string): Promise<string> {
    return this.#lector.question(pregunta, { signal: this.#cierre.signal });
  }

  decir(texto: string): void {
    this.#salida.write(`${texto}\n`);
  }

  async ensenarUnaVez(texto: string, pregunta: string): Promise<void> {
    this.#salida.write(PANTALLA_APARTE);
    try {
      this.decir(texto);
      await this.preguntar(pregunta);
    } finally {
      this.#salida.write(PANTALLA_DE_SIEMPRE);
    }
  }

  cerrar(): void {
    this.#lector.close();
  }
}
