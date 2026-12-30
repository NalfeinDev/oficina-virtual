import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { useRef } from 'react';

import { EstadoDelServicio } from './EstadoDelServicio';
import { useEstadoServicio } from './servicio.consultas';

export function PaginaEstado() {
  const { status, refetch } = useEstadoServicio();
  const titulo = useRef<HTMLHeadingElement>(null);

  function reintentar() {
    titulo.current?.focus();
    void refetch();
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 ref={titulo} tabIndex={-1} className="mb-4 text-2xl font-bold outline-none">
        {NOMBRE_APLICACION}
      </h1>
      <EstadoDelServicio situacion={status} alReintentar={reintentar} />
    </main>
  );
}
