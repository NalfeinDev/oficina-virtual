import { QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { crearClienteDeConsultas } from '../compartido/api/cliente-de-consultas';
import { EscenaSinConexionYaCargada } from './EscenaSinConexionYaCargada';
import { rutas } from './rutas';

const clienteDeConsultas = crearClienteDeConsultas();
const enrutador = createBrowserRouter(rutas);

export function App() {
  return (
    <QueryClientProvider client={clienteDeConsultas}>
      <RouterProvider router={enrutador} />
      <EscenaSinConexionYaCargada />
    </QueryClientProvider>
  );
}
