import { useState } from 'react';
import { useLocation } from 'react-router';

import { VIENE_DE_UNA_DIRECCION_DESCONOCIDA } from './DireccionDesconocida';

export function AvisoDeDireccion() {
  const { key, state } = useLocation();
  const [claveCerrada, setClaveCerrada] = useState<string>();
  if (state !== VIENE_DE_UNA_DIRECCION_DESCONOCIDA || key === claveCerrada) return null;

  return (
    <div className="fixed inset-x-4 top-4 z-10 mx-auto flex w-fit items-center gap-3 rounded-xl bg-white py-2 pr-2 pl-4 text-sm text-tinta shadow-md">
      <output>Esa dirección no existe, así que te hemos traído a la oficina.</output>
      <button
        type="button"
        className="min-h-11 cursor-pointer rounded-xl px-3 font-bold hover:bg-fondo focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-tinta"
        onClick={() => setClaveCerrada(key)}
      >
        Entendido
      </button>
    </div>
  );
}
