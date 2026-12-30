import { render, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';

import { servidorSimulado } from '../pruebas/servidor-simulado';
import { App } from './App';

it('muestra el estado del servicio', async () => {
  servidorSimulado.use(
    http.get('*/api/servicio/estado', () => HttpResponse.json({ estado: 'bien' })),
  );
  render(<App />);

  expect(await screen.findByText('Todo funciona.')).toBeVisible();
});
