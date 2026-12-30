import { contarResultado } from './contar-resultado.ts';
import { comprobarDocker } from './docker.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { buscarSecretos } from './secretos.ts';

await contarLoQueFalte(async () => {
  await comprobarDocker('buscar secretos en el historial');
  contarResultado(await buscarSecretos('todo el historial'));
});
