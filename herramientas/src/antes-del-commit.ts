import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { comprobarDocker } from './docker.ts';
import { ejecutarYContar, parteDePnpm, type Parte } from './partes.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { buscarSecretos } from './secretos.ts';

const CONTRATOS = 'Contratos';

const PARTES: Parte[] = [
  { nombre: 'Secretos', ejecutar: () => buscarSecretos('lo preparado para el commit') },
  { nombre: 'Comentarios', ejecutar: comprobarComentarios },
  parteDePnpm(CONTRATOS, ['compilar:contratos']),
  parteDePnpm('Lint, formato y límites', ['lint'], [CONTRATOS]),
  parteDePnpm('Tipos', ['tipos'], [CONTRATOS]),
  parteDePnpm('Pruebas unitarias', ['test'], [CONTRATOS]),
];

await contarLoQueFalte(async () => {
  await comprobarDocker('buscar secretos antes del commit');
  await ejecutarYContar(PARTES);
});
