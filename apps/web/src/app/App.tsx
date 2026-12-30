import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { rutas } from './rutas';

const clienteDeConsultas = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});
const enrutador = createBrowserRouter(rutas);

export function App() {
  return (
    <QueryClientProvider client={clienteDeConsultas}>
      <RouterProvider router={enrutador} />
    </QueryClientProvider>
  );
}
