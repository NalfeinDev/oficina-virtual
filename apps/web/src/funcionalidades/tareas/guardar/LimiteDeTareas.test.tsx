import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http } from 'msw';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { fallarCon, sinConexion } from '../../../pruebas/api-simulada';
import { ConConsultas } from '../../../pruebas/con-consultas';
import { servidorSimulado } from '../../../pruebas/servidor-simulado';
import { PaginaDelMesConEsqueleto } from '../aparte';
import { ApuntarRapido } from '../apuntar/ApuntarRapido';
import { PREGUNTA } from '../apuntar/barra';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

it.each([
  ['sin conexión', sinConexion, /conexión/i],
  ['con un fallo nuestro', fallarCon('ERROR_INTERNO'), /./],
])('%s sale la pantalla de siempre, y al reintentar se ven', async (_, responder, titulo) => {
  servidorSimulado.use(http.get('*/api/tareas', responder));
  const router = createMemoryRouter([{ path: '/', Component: PaginaDelMesConEsqueleto }]);
  render(
    <ConConsultas>
      <RouterProvider router={router} />
    </ConConsultas>,
  );
  expect(
    await screen.findByRole('heading', { level: 1, name: titulo }, { timeout: 4000 }),
  ).toBeVisible();

  servidorSimulado.resetHandlers();
  await userEvent.click(screen.getByRole('button', { name: /otra vez|reintentar/i }));
  expect(await screen.findByRole('grid')).toBeVisible();
});

it('si no cargan, la barra de apuntar sigue ahí y vuelve a probar al pulsarla', async () => {
  servidorSimulado.use(http.get('*/api/tareas', fallarCon('ERROR_INTERNO')));
  render(
    <ConConsultas>
      <MemoryRouter>
        <ApuntarRapido hayPanel={false} />
      </MemoryRouter>
    </ConConsultas>,
  );
  await userEvent.click(await screen.findByRole('button', { name: PREGUNTA }));
  expect(await screen.findByRole('button', { name: PREGUNTA })).toBeVisible();
  servidorSimulado.resetHandlers();
  await userEvent.click(screen.getByRole('button', { name: PREGUNTA }));
  await waitFor(() => expect(screen.getByRole('button', { name: PREGUNTA })).toBeEnabled());
});
