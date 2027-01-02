import type { Repeticion } from '@oficina/contratos/tareas/repeticion';
import type { Tareas } from '@oficina/contratos/tareas/tarea';
import { describe, expect, it } from 'vitest';

import { buscarLaDel, guardar, verDias } from '../../../pruebas/guardadas-de-prueba';
import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import { type Alcance, mover } from './mover';

const crearEl = (dia: string | undefined, repeticion?: Repeticion) =>
  crear('Regar', { dia, hora: '09:00', repeticion });

function moverLaDel(tareas: Tareas, desde: string, dia: string | undefined, alcance: Alcance) {
  return mover(tareas, { tarea: buscarLaDel(tareas, desde), dia, alcance, hoy: HOY });
}

it('cambia de día, conserva su hora y no toca las demás', () => {
  const otra = crearEl('2027-01-05');

  expect(
    moverLaDel(guardar(crearEl(HOY), otra), HOY, '2027-01-07', 'soloEsta').tareas,
  ).toMatchObject([{ dia: '2027-01-07', hora: '09:00' }, otra]);
});

const crearSerie = () => guardar(crearEl(HOY, 'semana'));

describe('una que se repite cada semana', () => {
  it.each([
    [HOY, '2027-01-05', ['2027-01-05', '2027-01-09', '2027-01-16', '2027-01-23']],
    ['2027-01-09', '2027-01-07', [HOY, '2027-01-07', '2027-01-16', '2027-01-23']],
    ['2027-01-09', undefined, [HOY, '2027-01-16', '2027-01-23', 'algún día']],
  ])('solo la del %s, al %s', (dia, destino, dias) => {
    expect(verDias(moverLaDel(crearSerie(), dia, destino, 'soloEsta'))).toEqual(dias);
  });

  it.each([
    [HOY, '2027-01-04', ['2027-01-04', '2027-01-11', '2027-01-18']],
    ['2027-01-09', '2027-01-11', [HOY, '2027-01-11', '2027-01-18']],
    ['2027-01-09', '2027-01-07', [HOY, '2027-01-07', '2027-01-14', '2027-01-21']],
    [HOY, undefined, ['algún día']],
  ])('todas, llevando la del %s al %s', (dia, destino, dias) => {
    expect(verDias(moverLaDel(crearSerie(), dia, destino, 'todas'))).toEqual(dias);
  });

  it('todas a un día que ya pasó: sigue por la próxima que toca', () => {
    const { tareas } = moverLaDel(crearSerie(), HOY, '2026-12-29', 'todas');
    expect(tareas).toMatchObject([{ dia: '2027-01-05', repiteDesde: '2026-12-29' }]);
  });

  it('todas, sin tocar lo que no es suyo', () => {
    const otra = crearEl('2027-01-05');

    expect(
      moverLaDel(guardar(crearEl(HOY, 'semana'), otra), HOY, '2027-01-04', 'todas').tareas,
    ).toContain(otra);
  });

  it('al pasar todas a otro día, un día borrado va con ellas', () => {
    const guardadas = crearSerie();
    const { id } = buscarLaDel(guardadas, '2027-01-16');
    const conUnoBorrado = { ...guardadas, diasBorrados: [{ id, version: 1 }] };

    expect(verDias(moverLaDel(conUnoBorrado, HOY, '2027-01-04', 'todas'))).toEqual([
      '2027-01-04',
      '2027-01-11',
    ]);
  });

  it('mover todas las de una que ya no está no hace nada', () => {
    const guardadas = guardar(crearEl(HOY));
    const tarea = crearEl(HOY, 'semana');

    expect(mover(guardadas, { tarea, dia: '2027-01-04', alcance: 'todas', hoy: HOY })).toBe(
      guardadas,
    );
  });
});
