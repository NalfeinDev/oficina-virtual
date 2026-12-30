import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { OficinaVista } from '../oficina/OficinaVista';

export function PaginaOficina() {
  return (
    <main>
      <h1 className="sr-only">{NOMBRE_APLICACION}</h1>
      <OficinaVista />
    </main>
  );
}
