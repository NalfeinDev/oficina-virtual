import { ChevronDown } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { Desplegado } from '../movimiento/Desplegado';
import { Button } from './button';

interface PropiedadesDesplegable {
  etiqueta: string;
  children: ReactNode;
}

export function Desplegable({ etiqueta, children }: PropiedadesDesplegable) {
  const [estaAbierto, setEstaAbierto] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <Button
        variant="suave"
        aria-expanded={estaAbierto}
        className="group"
        onClick={() => setEstaAbierto(!estaAbierto)}
      >
        {etiqueta}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </Button>
      {estaAbierto && <Desplegado>{children}</Desplegado>}
    </div>
  );
}
