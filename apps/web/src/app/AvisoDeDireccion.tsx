import { useState } from 'react';
import { useLocation } from 'react-router';

import { Button } from '../compartido/interfaz/button';
import { VIENE_DE_UNA_DIRECCION_DESCONOCIDA } from './DireccionDesconocida';

export function AvisoDeDireccion() {
  const { key, state } = useLocation();
  const [claveCerrada, setClaveCerrada] = useState<string>();
  if (state !== VIENE_DE_UNA_DIRECCION_DESCONOCIDA || key === claveCerrada) return null;

  return (
    <div className="fixed inset-x-margen top-margen z-10 mx-auto flex w-fit items-center gap-3 rounded-superficie bg-superficie py-2 pr-2 pl-5 text-sm text-tinta shadow-superficie">
      <output>Esa dirección no existe, así que te hemos traído a la oficina.</output>
      <Button variant="suave" onClick={() => setClaveCerrada(key)}>
        Entendido
      </Button>
    </div>
  );
}
