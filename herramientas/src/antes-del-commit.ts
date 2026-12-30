import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { comprobarDocker } from './docker.ts';
import { ejecutarYContar, parteDePnpm, type Parte } from './partes.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { buscarSecretos } from './secretos.ts';

const PREPARACION = 'Contratos y cliente';

const PARTES: Parte[] = [
  { nombre: 'Secretos', ejecutar: () => buscarSecretos('lo preparado para el commit') },
  { nombre: 'Comentarios', ejecutar: comprobarComentarios },
  parteDePnpm(PREPARACION, ['preparar']),
  parteDePnpm('Lint, formato y límites', ['lint'], [PREPARACION]),
  parteDePnpm('Tipos', ['tipos'], [PREPARACION]),
  parteDePnpm('Pruebas unitarias', ['test'], [PREPARACION]),
];

await contarLoQueFalte(async () => {
  await comprobarDocker('buscar secretos antes del commit');
  await ejecutarYContar(PARTES);
});
