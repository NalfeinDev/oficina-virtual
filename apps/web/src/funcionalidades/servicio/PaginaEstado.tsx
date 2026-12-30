import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { EstadoDelServicio } from './EstadoDelServicio';
import { useEstadoServicio } from './servicio.consultas';

export function PaginaEstado() {
  const { status, refetch } = useEstadoServicio();

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-4 text-2xl font-bold">{NOMBRE_APLICACION}</h1>
      <EstadoDelServicio situacion={status} alReintentar={() => void refetch()} />
    </main>
  );
}
