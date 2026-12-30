import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';

import { servidorSimulado } from '../pruebas/servidor-simulado';

it('muestra el estado del servicio en /estado', async () => {
  servidorSimulado.use(
    http.get('*/api/servicio/estado', () => HttpResponse.json({ estado: 'bien' })),
  );
  // El enrutador lee la dirección al importarse.
  window.history.replaceState(null, '', '/estado');
  const { App } = await import('./App');
  render(<App />);

  expect(await screen.findByText('Todo funciona.')).toBeVisible();
});
