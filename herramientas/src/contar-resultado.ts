import type { Resultado } from './ejecutar.ts';
import { escribir } from './escribir.ts';

export function contarResultado({ codigo, salida }: Resultado): void {
  escribir(salida);
  if (codigo !== 0) process.exitCode = 1;
}
