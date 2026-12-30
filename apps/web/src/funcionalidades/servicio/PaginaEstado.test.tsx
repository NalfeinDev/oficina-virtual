import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

import { FALLOS } from '../../compartido/errores/fallos';
import { servidorSimulado } from '../../pruebas/servidor-simulado';
import { PaginaEstado } from './PaginaEstado';

const RUTA_SIMULADA = '*/api/servicio/estado';

function pintarPagina() {
  const cliente = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={cliente}>
      <PaginaEstado />
    </QueryClientProvider>,
  );
}

describe('PaginaEstado', () => {
  it('dice que está comprobando mientras espera', async () => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, () => delay('infinite')));
    pintarPagina();

    expect(await screen.findByText('Comprobando si la oficina está abierta…')).toBeVisible();
  });

  it('dice que todo funciona cuando la API responde', async () => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, () => HttpResponse.json({ estado: 'bien' })));
    pintarPagina();

    expect(await screen.findByText('Todo funciona.')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('avisa si la respuesta no cumple el contrato', async () => {
    servidorSimulado.use(http.get(RUTA_SIMULADA, () => HttpResponse.json({ estado: 'raro' })));
    pintarPagina();

    expect(await screen.findByRole('alert')).toHaveTextContent(FALLOS.sinConexion.explicacion);
  });

  it('tras un error de red se recupera al reintentar con el teclado', async () => {
    const usuaria = userEvent.setup();
    servidorSimulado.use(http.get(RUTA_SIMULADA, () => HttpResponse.error()));
    pintarPagina();
    await screen.findByRole('button', { name: 'Reintentar' });

    servidorSimulado.use(
      http.get(RUTA_SIMULADA, async () => {
        await delay(50);
        return HttpResponse.json({ estado: 'bien' });
      }),
    );
    await usuaria.tab();
    await usuaria.keyboard('{Enter}');

    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByText('Comprobando si la oficina está abierta…')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(await screen.findByText('Todo funciona.')).toBeVisible();
  });
});
