import { ejecutarYContar, orden } from './partes.ts';

const CONTRATOS = 'Contratos';
const COMPILACION = 'Compilación';

await ejecutarYContar([
  orden(CONTRATOS, ['compilar:contratos']),
  orden('Lint, formato y límites', ['lint'], [CONTRATOS]),
  orden('Tipos', ['tipos'], [CONTRATOS]),
  orden('Pruebas unitarias', ['test'], [CONTRATOS]),
  orden('Integración y seguridad', ['test:api'], [CONTRATOS]),
  orden(COMPILACION, ['compilar'], [CONTRATOS]),
  orden('Extremo a extremo', ['--filter', '@oficina/web', 'test:e2e'], [COMPILACION]),
]);
