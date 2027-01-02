import { expect, it } from 'vitest';

import {
  escribirDireccionDeVuelta,
  leerDireccionDeVuelta,
  prepararSesionCaducada,
} from './direccion-de-vuelta';

const UN_ACCESO = '/configuracion/accesos/0198f3a2-7c1e-7d3a-9b2f-4a5b6c7d8e9f';

it.each([
  ['?volver=/gastos', '/gastos'],
  ['?volver=%2Fgastos', '/gastos'],
  ['', '/'],
  ['?volver=', '/'],
  ['?volver=/', '/'],
  ['?volver=gastos', '/'],
  ['?volver=/entrar', '/'],
  ['?volver=/marketing', '/'],
  ['?volver=/configuracion/otra', '/'],
  ['?volver=/configuracion/accesos/cualquiera', '/'],
  ['?volver=/configuracion/accesos/../..//malo.example', '/'],
  ['?volver=/configuracion//malo.example', '/'],
  ['?volver=https://malo.example', '/'],
  ['?volver=//malo.example', '/'],
  ['?volver=/%5Cmalo.example', '/'],
  ['?volver=/..//malo.example', '/'],
  ['?volver=javascript:alert(1)', '/'],
])('de «%s» se vuelve a %s', (busqueda, destino) => {
  expect(leerDireccionDeVuelta(new URLSearchParams(busqueda))).toBe(destino);
});

it.each(['/', '/gastos', '/calendario', '/configuracion', '/configuracion/movil', UN_ACCESO])(
  'la que se escribe para %s es la que se lee',
  (direccion) => {
    expect(leerDireccionDeVuelta(new URLSearchParams(escribirDireccionDeVuelta(direccion)))).toBe(
      direccion,
    );
  },
);

it('la pantalla de sesión caducada recuerda adónde iba', () => {
  expect(prepararSesionCaducada('/gastos')).toEqual({
    pathname: '/sesion-caducada',
    search: '?volver=%2Fgastos',
  });
  expect(prepararSesionCaducada('/')).toEqual({ pathname: '/sesion-caducada', search: '' });
});
