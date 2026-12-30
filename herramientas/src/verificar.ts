import { ejecutar } from './ejecutar.ts';
import { ejecutarPartes, type Parte, type ParteTerminada, redactarResumen } from './partes.ts';

const CONTRATOS = 'Contratos';
const COMPILACION = 'Compilación';

function orden(nombre: string, argumentos: string[], despuesDe: string[] = []): Parte {
  return { nombre, despuesDe, ejecutar: () => ejecutar('pnpm', argumentos) };
}

const PARTES: Parte[] = [
  orden(CONTRATOS, ['compilar:contratos']),
  orden('Lint, formato y límites', ['lint'], [CONTRATOS]),
  orden('Tipos', ['tipos'], [CONTRATOS]),
  orden('Pruebas unitarias', ['test'], [CONTRATOS]),
  orden('Integración y seguridad', ['test:api'], [CONTRATOS]),
  orden(COMPILACION, ['compilar'], [CONTRATOS]),
  orden('Extremo a extremo', ['--filter', '@oficina/web', 'test:e2e'], [COMPILACION]),
];

function contar({ nombre, estado, salida }: ParteTerminada): void {
  if (estado === 'bien') escribir(`✔ ${nombre}`);
  else escribir(`\n✖ ${nombre}\n${salida}\n`);
}

function escribir(texto: string): void {
  process.stdout.write(`${texto}\n`);
}

const inicio = performance.now();
const terminadas = await ejecutarPartes(PARTES, contar);
escribir(`\n${redactarResumen(terminadas, performance.now() - inicio)}`);
if (terminadas.some(({ estado }) => estado !== 'bien')) process.exitCode = 1;
