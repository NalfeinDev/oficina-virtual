import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, type InitialEntry } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { rutas } from '../app/rutas';
import { crearClienteDeConsultas } from '../compartido/api/cliente-de-consultas';

export function pintarRutas(...historial: InitialEntry[]) {
  const enrutador = createMemoryRouter(rutas, { initialEntries: historial });
  const clienteDeConsultas = crearClienteDeConsultas();
  clienteDeConsultas.setDefaultOptions({
    ...clienteDeConsultas.getDefaultOptions(),
    queries: { networkMode: 'always', retry: false },
  });
  render(
    <QueryClientProvider client={clienteDeConsultas}>
      <RouterProvider router={enrutador} />
    </QueryClientProvider>,
  );
  return { enrutador, clienteDeConsultas };
}
