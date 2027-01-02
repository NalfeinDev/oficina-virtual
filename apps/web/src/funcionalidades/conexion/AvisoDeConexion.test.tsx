import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { enviar } from '../../compartido/api/cliente';
import { crearClienteDeConsultas } from '../../compartido/api/cliente-de-consultas';
import { apuntarConexion } from '../../compartido/api/conexion';
import { servidorSimulado } from '../../pruebas/servidor-simulado';
import { AvisoDeConexion } from './AvisoDeConexion';

const ESTADO = '*/api/servicio/estado';
const SE_HA_CORTADO = 'Sin conexión. Lo que ves sigue aquí.';
const HA_VUELTO = 'Ya hay conexión.';

const aviso = () => screen.getByRole('status');
function suceder(nombre: string) {
  act(() => {
    window.dispatchEvent(new Event(nombre));
  });
}
const estaCaida = () => servidorSimulado.use(http.get(ESTADO, () => HttpResponse.error()));
const estaBien = () =>
  servidorSimulado.use(http.get(ESTADO, () => HttpResponse.json({ estado: 'bien' })));

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  estaCaida();
  render(
    <QueryClientProvider client={crearClienteDeConsultas()}>
      <AvisoDeConexion />
    </QueryClientProvider>,
  );
});
afterEach(() => {
  act(() => apuntarConexion(true));
  vi.useRealTimers();
});

it('con conexión no dice nada', () => {
  expect(aviso()).toBeEmptyDOMElement();
});

it('avisa al cortarse, avisa al volver y se quita solo', async () => {
  suceder('offline');
  expect(aviso()).toHaveTextContent(SE_HA_CORTADO);

  estaBien();
  suceder('online');
  await waitFor(() => expect(aviso()).toHaveTextContent(HA_VUELTO));

  act(() => {
    vi.advanceTimersByTime(6_000);
  });
  expect(aviso()).toBeEmptyDOMElement();
});

it('si vuelve internet pero la oficina no contesta, sigue diciendo que no hay', async () => {
  suceder('offline');
  suceder('online');
  await act(() => vi.advanceTimersByTimeAsync(3_000));

  expect(aviso()).toHaveTextContent(SE_HA_CORTADO);
});

it('también se entera por una petición que no llega, y pregunta sola hasta que vuelve', async () => {
  servidorSimulado.use(http.post('*/api/algo', () => HttpResponse.text('', { status: 502 })));
  await act(() => enviar('/algo', { metodo: 'POST' }).catch(() => {}));
  expect(aviso()).toHaveTextContent(SE_HA_CORTADO);

  estaBien();
  await act(() => vi.advanceTimersByTimeAsync(11_000));
  await waitFor(() => expect(aviso()).toHaveTextContent(HA_VUELTO));
});
