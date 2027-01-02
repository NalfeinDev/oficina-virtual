import { expect, it } from 'vitest';

import { borrar } from './borrar';
import { completar, crearTarea } from './cambios';
import { buscarTarea, desplegarRepetidas } from './repetidas';

const HOY = '2027-01-02';
const crear = (repeticion?: 'semana') =>
  crearTarea({
    texto: 'Regar',
    departamento: 'hogar',
    dia: HOY,
    hora: undefined,
    duracion: undefined,
    repeticion,
  });
const listarDias = (tareas: ReturnType<typeof crear>[]) =>
  desplegarRepetidas(tareas, HOY, '2027-01-20').map(({ dia }) => dia);

it('una suelta desaparece, y las demás se quedan', () => {
  const [una, otra] = [crear(), crear()];
  expect(borrar([una, otra], { tarea: una, alcance: 'soloEsta', hoy: HOY })).toEqual([otra]);
});

it('de una serie, la primera deja paso a la siguiente', () => {
  const serie = crear('semana');
  const quedan = borrar([serie], { tarea: serie, alcance: 'soloEsta', hoy: HOY });
  expect(listarDias(quedan)).toEqual(['2027-01-09', '2027-01-16']);
});

it('de una serie, también se puede quitar una de las que vienen, o todas', () => {
  const serie = crear('semana');
  const tarea = buscarTarea([serie], `${serie.id}@2027-01-09`) ?? serie;
  expect(tarea.dia).toBe('2027-01-09');
  expect(listarDias(borrar([serie], { tarea, alcance: 'soloEsta', hoy: HOY }))).toEqual([
    HOY,
    '2027-01-16',
  ]);
  expect(listarDias(borrar([serie], { tarea, alcance: 'todas', hoy: HOY }))).toEqual([HOY]);
});

it('una hecha se borra sin tocar las que vienen', () => {
  const serie = crear('semana');
  const [hecha = serie, ...siguientes] = completar([serie], serie.id, HOY);
  expect(borrar([hecha, ...siguientes], { tarea: hecha, alcance: 'soloEsta', hoy: HOY })).toEqual(
    siguientes,
  );
});

it('no se encuentra lo que no está', () => {
  const serie = crear('semana');
  expect(buscarTarea([serie], 'otra')).toBeUndefined();
  expect(buscarTarea([serie], `${serie.id}@2027-01-10`)).toBeUndefined();
});
