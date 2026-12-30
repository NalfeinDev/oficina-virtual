import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { PaginaEstado } from '../funcionalidades/servicio/PaginaEstado';

const clienteDeConsultas = new QueryClient({
  defaultOptions: { queries: { retry: 1 } },
});

export function App() {
  return (
    <QueryClientProvider client={clienteDeConsultas}>
      <PaginaEstado />
    </QueryClientProvider>
  );
}
