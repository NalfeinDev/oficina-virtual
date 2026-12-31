import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { FALLOS } from '../compartido/errores/fallos';
import {
  fallarCon,
  noResponder,
  PETICION_ID,
  simularSesion,
  sinConexion,
} from '../pruebas/api-simulada';
import { pintarRutas } from '../pruebas/pintar-rutas';

const cargarLaOficina = vi.hoisted(() => vi.fn<() => void>());
vi.mock(import('./PaginaOficina'), () => {
  cargarLaOficina();
  return { PaginaOficina: () => <h1>La oficina</h1> };
});

it.each([
  ['/', ''],
  ['/gastos', '?volver=%2Fgastos'],
])('sin sesión, %s lleva a entrar y recuerda dónde iba', async (direccion, busqueda) => {
  simularSesion(fallarCon('SIN_SESION'));
  const { enrutador } = pintarRutas(direccion);

  expect(await screen.findByRole('heading', { name: 'Entrar en la oficina' })).toBeVisible();
  expect(enrutador.state.location).toMatchObject({ pathname: '/entrar', search: busqueda });
  expect(cargarLaOficina).not.toHaveBeenCalled();
});

it('mientras comprueba la sesión, dice que está abriendo', async () => {
  simularSesion(noResponder);
  pintarRutas('/');

  expect(await screen.findByText('Abriendo la oficina…')).toBeVisible();
});

it('un fallo del servidor no echa a nadie: enseña su código', async () => {
  simularSesion(fallarCon('ERROR_INTERNO'));
  const { enrutador } = pintarRutas('/gastos');

  expect(await screen.findByText(PETICION_ID)).toBeVisible();
  expect(enrutador.state.location.pathname).toBe('/gastos');
});

it('sin conexión lo dice, y al reintentar abre la oficina', async () => {
  simularSesion(sinConexion);
  pintarRutas('/');
  expect(await screen.findByText(FALLOS.sinConexion.explicacion)).toBeVisible();

  simularSesion();
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

  expect(await screen.findByRole('heading', { name: 'La oficina' })).toBeVisible();
});
