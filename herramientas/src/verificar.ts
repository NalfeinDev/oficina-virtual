import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { ejecutarYContar, parteDePnpm } from './partes.ts';

const CONTRATOS = 'Contratos';
const COMPILACION = 'Compilación';

await ejecutarYContar([
  { nombre: 'Comentarios', ejecutar: comprobarComentarios },
  parteDePnpm(CONTRATOS, ['compilar:contratos']),
  parteDePnpm('Lint, formato y límites', ['lint'], [CONTRATOS]),
  parteDePnpm('Tipos', ['tipos'], [CONTRATOS]),
  parteDePnpm('Pruebas unitarias', ['test'], [CONTRATOS]),
  parteDePnpm('Integración y seguridad', ['test:api'], [CONTRATOS]),
  parteDePnpm(COMPILACION, ['compilar'], [CONTRATOS]),
  parteDePnpm('Extremo a extremo', ['--filter', '@oficina/web', 'test:e2e'], [COMPILACION]),
]);
