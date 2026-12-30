import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { ejecutarYContar, parteDePnpm } from './partes.ts';

const PREPARACION = 'Contratos y cliente';
const COMPILACION = 'Compilación';

await ejecutarYContar([
  { nombre: 'Comentarios', ejecutar: comprobarComentarios },
  parteDePnpm(PREPARACION, ['preparar']),
  parteDePnpm('Lint, formato y límites', ['lint'], [PREPARACION]),
  parteDePnpm('Tipos', ['tipos'], [PREPARACION]),
  parteDePnpm('Pruebas unitarias', ['test'], [PREPARACION]),
  parteDePnpm('Integración y seguridad', ['test:api'], [PREPARACION]),
  parteDePnpm(COMPILACION, ['compilar'], [PREPARACION]),
  parteDePnpm('Extremo a extremo', ['--filter', '@oficina/web', 'test:e2e'], [COMPILACION]),
]);
