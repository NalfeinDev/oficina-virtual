import type { CambiosDeTareas } from '@oficina/contratos/tareas/tarea';
import { describe, expect, it } from 'vitest';

import { guardar } from '../../../pruebas/guardadas-de-prueba';
import { crear, HOY } from '../../../pruebas/tareas-de-prueba';
import {
  aplicarCambios,
  compararGuardadas,
  juntarTareas,
  partirEnLotes,
  poner,
  quitar,
  SIN_TAREAS,
  sinLoQueNoLlegoAGuardarse,
  soltar,
} from './guardadas';

const serie = crear('Regar', { repeticion: 'semana', repiteDesde: HOY });
const idDelDia = `${serie.id}@2027-01-09`;
const { repeticion: _cada, repiteDesde: _desde, pauta: _pauta, ...sinRepetir } = serie;
const suDia = { ...sinRepetir, id: idDelDia, dia: '2027-01-09', version: 0 };
const suelta = crear('Barrer', { version: 3 });
const NADA: CambiosDeTareas = { guardar: [], quitar: [], soltar: [] };

describe('un día de una serie', () => {
  it.each([
    ['se ha hecho', { hechaEl: HOY }],
    ['dice otra cosa', { texto: 'Regar todo' }],
    ['va a otra hora', { hora: '10:00' }],
    ['está en otro día', { dia: '2027-01-10' }],
  ])('se guarda aparte si %s', (_, cambio) => {
    const aparte = { ...suDia, ...cambio };
    expect(poner(guardar(serie), aparte)).toEqual(guardar(serie, aparte));
  });

  it('si vuelve a ser como los demás, no se guarda', () => {
    const conUno = guardar(serie, { ...suDia, hechaEl: HOY });
    expect(poner(conUno, suDia)).toEqual(guardar(serie));
  });

  it('aunque sea igual, se guarda si la serie ya acabó o no le toca', () => {
    const acabada = { ...serie, pauta: { hasta: HOY } };
    expect(poner(guardar(acabada), suDia).tareas).toHaveLength(2);
    const otroDia = { ...suDia, id: `${serie.id}@2027-01-10`, dia: '2027-01-10' };
    expect(poner(guardar(serie), otroDia).tareas).toHaveLength(2);
  });

  it('quitarlo deja la marca, y volver a ponerlo la borra', () => {
    const quitado = quitar(guardar(serie), idDelDia);
    expect(quitado).toEqual({ ...guardar(serie), diasBorrados: [{ id: idDelDia, version: 0 }] });
    expect(poner(quitado, { ...suDia, hechaEl: HOY }).diasBorrados).toEqual([]);
    expect(soltar(quitado, idDelDia)).toEqual(guardar(serie));
  });
});

it('lo que hay que mandar es solo lo que cambia, con la versión que se vio', () => {
  const antes = {
    tareas: [serie, suelta, { ...suDia, version: 2, hechaEl: HOY }],
    diasBorrados: [{ id: `${serie.id}@2027-01-16`, version: 4 }],
  };
  const despues = {
    tareas: [{ ...serie, texto: 'Otra', version: 0 }],
    diasBorrados: [{ id: `${serie.id}@2027-01-23`, version: 0 }],
  };

  const cambios = compararGuardadas(antes, despues);

  expect(cambios).toEqual({
    guardar: [{ ...serie, texto: 'Otra' }],
    quitar: [
      { id: suelta.id, version: 3 },
      { id: `${serie.id}@2027-01-23`, version: 0 },
    ],
    soltar: [
      { id: idDelDia, version: 2 },
      { id: `${serie.id}@2027-01-16`, version: 4 },
    ],
  });
  expect(aplicarCambios(antes, cambios)).toEqual({
    ...despues,
    tareas: [{ ...serie, texto: 'Otra' }],
  });
});

it('recuperar lo borrado va con la versión del borrado', () => {
  const borrado = { ...guardar(serie), diasBorrados: [{ id: idDelDia, version: 5 }] };
  const hecha = { ...suDia, hechaEl: HOY };
  const { guardar: aGuardar } = compararGuardadas(borrado, guardar(serie, hecha));
  expect(aGuardar).toEqual([{ ...hecha, version: 5 }]);
  expect(aplicarCambios(borrado, { ...NADA, guardar: aGuardar }).diasBorrados).toEqual([]);
});

it('quitar lo que nunca llegó a guardarse no se manda', () => {
  const quitados = [
    { id: suelta.id, version: 0 },
    { id: serie.id, version: 1 },
    { id: idDelDia, version: 0 },
  ];
  expect(sinLoQueNoLlegoAGuardarse({ ...NADA, quitar: quitados }).quitar).toEqual(
    quitados.slice(1),
  );
});

it('al juntar dos tramos, lo repetido sale una vez', () => {
  expect(juntarTareas(guardar(serie, suelta), guardar(suelta, suDia))).toEqual(
    guardar(serie, suelta, suDia),
  );
  expect(juntarTareas(SIN_TAREAS, SIN_TAREAS)).toEqual(SIN_TAREAS);
});

describe('los lotes', () => {
  it('van primero las series, y los días después', () => {
    const cambios = { ...NADA, guardar: [suDia, serie], soltar: [suelta], quitar: [suelta] };
    expect(partirEnLotes(cambios, 10_000)).toEqual([{ ...cambios, guardar: [serie, suDia] }]);
  });

  it('se parten al llegar a 100 o al tamaño máximo', () => {
    const quitados = Array.from({ length: 150 }, (_, n) => ({ id: `${n}`, version: 1 }));
    const cuantos = (maximo: number) =>
      partirEnLotes({ ...NADA, quitar: quitados }, maximo).map((lote) => lote.quitar.length);
    expect(cuantos(100_000)).toEqual([100, 50]);
    expect(cuantos(1)).toHaveLength(150);
  });

  it('sin cambios no hay ninguno', () => {
    expect(partirEnLotes(NADA, 100)).toEqual([]);
  });
});
