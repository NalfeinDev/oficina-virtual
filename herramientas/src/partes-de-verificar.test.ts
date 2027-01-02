import { expect, it } from 'vitest';

import { contarEleccion, soloLoCambiado } from './cambios/partes-de-lo-cambiado.ts';
import {
  extremoAExtremo,
  integracion,
  prepararYCompilar,
  unitarias,
} from './partes-de-verificar.ts';
import { crearPartesMedidas } from './tiempos/partes-medidas.ts';

it('ninguna parte depende de otra que vaya detrás o que no exista', () => {
  const medidas = crearPartesMedidas('/no-se-usa');
  const partes = [
    ...prepararYCompilar(),
    integracion(medidas),
    ...unitarias(medidas),
    extremoAExtremo(medidas, 2),
  ];
  const nombres = partes.map(({ nombre }) => nombre);

  expect(new Set(nombres).size).toBe(nombres.length);
  for (const [indice, { despuesDe = [] }] of partes.entries()) {
    expect(nombres.slice(0, indice)).toEqual(expect.arrayContaining(despuesDe));
  }
});

it.each([
  ['todas', [[]], 'Algo: todas'],
  [[], [], 'Algo: ninguna, lo cambiado no las toca'],
  [['a.spec.ts'], [['a.spec.ts']], 'Algo:\n  a.spec.ts'],
] as const)('con %j lanza lo elegido y lo cuenta', (eleccion, lanzadas, texto) => {
  const copia = eleccion === 'todas' ? eleccion : [...eleccion];
  const pedidas: string[][] = [];
  const partes = soloLoCambiado(copia, (archivos) => {
    pedidas.push(archivos);
    return { nombre: 'Algo', ejecutar: () => Promise.resolve({ codigo: 0, salida: '' }) };
  });

  expect(pedidas).toEqual(lanzadas);
  expect(partes).toHaveLength(lanzadas.length);
  expect(contarEleccion('Algo', copia)).toBe(texto);
});
