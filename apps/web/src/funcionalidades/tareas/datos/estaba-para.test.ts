import { expect, it } from 'vitest';

import { crearTarea } from './cambios';
import { cambiarDeDia } from './mover';

const HOY = '2027-01-02';
const MANANA = '2027-01-03';
const tarea = crearTarea({
  texto: 'Regar',
  departamento: 'hogar',
  dia: HOY,
  hora: undefined,
  duracion: undefined,
  repeticion: undefined,
});

it('recuerda el primer día aunque se mueva varias veces, y lo olvida al volver a él', () => {
  const movida = cambiarDeDia(tarea, MANANA);
  expect(movida.estabaPara).toBe(HOY);
  const otraVez = cambiarDeDia(movida, '2027-01-08');
  expect(otraVez).toMatchObject({ dia: '2027-01-08', estabaPara: HOY });
  expect(cambiarDeDia(otraVez, HOY).estabaPara).toBeUndefined();
});

it('ponerle día a una que no lo tenía no es moverla', () => {
  expect(cambiarDeDia({ ...tarea, dia: undefined }, HOY).estabaPara).toBeUndefined();
});
