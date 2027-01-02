import { appendFileSync } from 'node:fs';

import { contarRepetidas, type PruebaDeNavegador } from './contar-repetidas.ts';

interface ConjuntoDePruebas {
  allTests: () => PruebaDeNavegador[];
}

export default class ApuntarRepetidas {
  private conjunto: ConjuntoDePruebas | undefined;

  printsToStdio(): boolean {
    return false;
  }

  onBegin(_configuracion: unknown, conjunto: ConjuntoDePruebas): void {
    this.conjunto = conjunto;
  }

  onEnd(): void {
    const resumen = process.env['GITHUB_STEP_SUMMARY'];
    if (resumen && this.conjunto) {
      appendFileSync(resumen, contarRepetidas(this.conjunto.allTests()));
    }
  }
}
