import { QueryClient } from '@tanstack/react-query';

import { esFalloDeConexion } from './error-de-api';

const REINTENTOS = 1;

export function crearClienteDeConsultas(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        networkMode: 'always',
        retry: (fallos, error) => fallos < REINTENTOS && esFalloDeConexion(error),
      },
      mutations: { networkMode: 'always' },
    },
  });
}
