import { comprobarDocker } from './docker.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { buscarSecretos } from './secretos.ts';

await contarLoQueFalte(async () => {
  await comprobarDocker('buscar secretos en el historial');
  const { codigo, salida } = await buscarSecretos('todo el historial');
  process.stdout.write(`${salida}\n`);
  if (codigo !== 0) process.exitCode = 1;
});
