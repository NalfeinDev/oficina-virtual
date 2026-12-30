import { prepararDesarrollo } from './preparar-desarrollo.ts';
import { contarLoQueFalte } from './requisito-incumplido.ts';
import { vigilarDesarrollo } from './vigilar-desarrollo.ts';

await contarLoQueFalte(async () => {
  await prepararDesarrollo();
  await vigilarDesarrollo();
});
