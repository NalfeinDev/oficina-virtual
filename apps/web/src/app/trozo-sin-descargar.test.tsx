import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { expect, it, vi } from 'vitest';

import { FALLOS } from '../compartido/errores/fallos';
import { simularSesion } from '../pruebas/api-simulada';
import { pintarRutas } from '../pruebas/pintar-rutas';
import { servidorSimulado } from '../pruebas/servidor-simulado';

const { traer } = vi.hoisted(() => ({ traer: vi.fn<() => unknown>() }));
vi.mock('./PaginaOficina', () => ({
  get PaginaOficina() {
    return traer();
  },
}));

it('sin conexión sale Hugo, y al reintentar se vuelve a pedir sin recargar', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  simularSesion();
  servidorSimulado.use(http.get('*/', () => HttpResponse.error()));
  traer.mockImplementation(() => {
    throw new TypeError('Failed to fetch dynamically imported module');
  });
  const { enrutador } = pintarRutas('/gastos');
  expect(await screen.findByText(FALLOS.sinConexion.frase)).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  await waitFor(() => expect(traer).toHaveBeenCalledTimes(2));
  expect(await screen.findByText(FALLOS.sinConexion.frase)).toBeVisible();

  traer.mockReturnValue(() => <h1>La oficina, por fin</h1>);
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

  expect(await screen.findByRole('heading', { name: 'La oficina, por fin' })).toBeVisible();
  expect(enrutador.state.location.pathname).toBe('/gastos');
});
