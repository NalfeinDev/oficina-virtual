import { comprobarDocker } from './docker.ts';
import { ejecutarYContar, orden, type Parte } from './partes.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { buscarSecretos } from './secretos.ts';

const CONTRATOS = 'Contratos';

const PARTES: Parte[] = [
  { nombre: 'Secretos', ejecutar: () => buscarSecretos('lo preparado para el commit') },
  orden(CONTRATOS, ['compilar:contratos']),
  orden('Lint, formato y límites', ['lint'], [CONTRATOS]),
  orden('Tipos', ['tipos'], [CONTRATOS]),
  orden('Pruebas unitarias', ['test'], [CONTRATOS]),
];

await contarLoQueFalte(async () => {
  await comprobarDocker('buscar secretos antes del commit');
  await ejecutarYContar(PARTES);
});
