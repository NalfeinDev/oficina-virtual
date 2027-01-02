import { expect, it } from 'vitest';

import { escribirDireccionDeVuelta, leerDireccionDeVuelta } from './direccion-de-vuelta';

it.each([
  ['?volver=/gastos', '/gastos'],
  ['?volver=%2Fgastos', '/gastos'],
  ['', '/'],
  ['?volver=', '/'],
  ['?volver=/', '/'],
  ['?volver=gastos', '/'],
  ['?volver=/entrar', '/'],
  ['?volver=https://malo.example', '/'],
  ['?volver=//malo.example', '/'],
  ['?volver=/%5Cmalo.example', '/'],
  ['?volver=/..//malo.example', '/'],
  ['?volver=javascript:alert(1)', '/'],
])('de «%s» se vuelve a %s', (busqueda, destino) => {
  expect(leerDireccionDeVuelta(new URLSearchParams(busqueda))).toBe(destino);
});

it.each(['/', '/gastos'])('la que se escribe para %s es la que se lee', (direccion) => {
  expect(leerDireccionDeVuelta(new URLSearchParams(escribirDireccionDeVuelta(direccion)))).toBe(
    direccion,
  );
});
