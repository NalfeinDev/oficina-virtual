import { expect, it } from 'vitest';

import { buscarLaDel, guardar, verDias } from '../../../pruebas/guardadas-de-prueba';
import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import { borrar } from './borrar';
import { completar } from './cambios';
import { buscarTarea, leerTareas } from './repetidas';

const FIN = '2027-01-20';
const crearSerie = () => crear('Regar', { repeticion: 'semana' });

it('una suelta desaparece, y las demás se quedan', () => {
  const [una, otra] = [crear('Regar'), crear('Barrer')];
  expect(borrar(guardar(una, otra), { tarea: una, alcance: 'soloEsta', hoy: HOY })).toEqual(
    guardar(otra),
  );
});

it.each([
  [HOY, 'soloEsta', ['2027-01-09', '2027-01-16']],
  ['2027-01-09', 'soloEsta', [HOY, '2027-01-16']],
  ['2027-01-09', 'todas', [HOY]],
  [HOY, 'todas', []],
] as const)('de una serie, la del %s, %s', (dia, alcance, quedan) => {
  const guardadas = guardar(crearSerie());
  const tarea = buscarLaDel(guardadas, dia);
  expect(verDias(borrar(guardadas, { tarea, alcance, hoy: HOY }), FIN)).toEqual(quedan);
});

it('«todas» no toca las pasadas ni las hechas', () => {
  const serie = { ...crearSerie(), dia: '2026-12-26', repiteDesde: '2026-12-26' };
  const guardadas = completar(guardar(serie), `${serie.id}@2026-12-26`, { hechaEl: '2026-12-26' });
  const tarea = buscarLaDel(guardadas, HOY);
  const quedan = borrar(guardadas, { tarea, alcance: 'todas', hoy: HOY });
  expect(verDias(quedan, FIN)).toEqual(['2026-12-26']);
  expect(leerTareas(quedan, HOY)).toMatchObject([{ hechaEl: '2026-12-26', texto: 'Regar' }]);
});

it('una hecha se borra sin tocar las que vienen', () => {
  const serie = crearSerie();
  const hechas = completar(guardar(serie), `${serie.id}@${HOY}`, { hechaEl: HOY });
  const tarea = buscarLaDel(hechas, HOY);
  expect(verDias(borrar(hechas, { tarea, alcance: 'soloEsta', hoy: HOY }), FIN)).toEqual([
    '2027-01-09',
    '2027-01-16',
  ]);
});

it('borrar todas las de una que ya no está no hace nada', () => {
  const guardadas = guardar(crear('Barrer'));
  expect(borrar(guardadas, { tarea: crearSerie(), alcance: 'todas', hoy: HOY })).toBe(guardadas);
});

it('no se encuentra lo que no está', () => {
  const serie = crearSerie();
  const tareas = leerTareas(guardar(serie), HOY);
  expect(buscarTarea(tareas, 'otra')).toBeUndefined();
  expect(buscarTarea(tareas, `${serie.id}@2027-01-10`)).toBeUndefined();
  expect(buscarTarea(tareas, serie.id)?.dia).toBe(HOY);
});
