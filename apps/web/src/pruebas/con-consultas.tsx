import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useState } from 'react';

import { crearClienteDeConsultas } from '../compartido/api/cliente-de-consultas';

export function ConConsultas({ children }: { children: ReactNode }) {
  const [cliente] = useState(crearClienteDeConsultas);
  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
