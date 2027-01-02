import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { redactarDiaYMes } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import { MesPequenio } from '../mes/MesPequenio';

interface PropiedadesHasta {
  hasta: string | undefined;
  dia: string;
  hoy: string;
  alElegir: (hasta: string | undefined) => void;
}

export function Hasta({ hasta, dia, hoy, alElegir }: PropiedadesHasta) {
  const [estaAbierto, setEstaAbierto] = useState(false);
  const elegir = (nuevo: string | undefined) => {
    setEstaAbierto(false);
    alElegir(nuevo);
  };

  return (
    <div className="flex flex-col items-start">
      <Button
        variant="ligero"
        size="enLista"
        aria-expanded={estaAbierto}
        className="group -ml-2 text-sm"
        onClick={() => setEstaAbierto(!estaAbierto)}
      >
        <span className="text-tinta-suave">Hasta:</span>
        {hasta ? `el ${redactarDiaYMes(hasta)}` : 'Sin fin'}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
        />
      </Button>
      {estaAbierto && (
        <div className="w-full">
          <Desplegado>
            <MesPequenio elegido={hasta} hoy={hoy} desde={dia} alElegir={elegir} />
            {hasta && (
              <Button
                variant="ligero"
                size="enLista"
                className="-ml-2"
                onClick={() => elegir(undefined)}
              >
                Sin fin
              </Button>
            )}
          </Desplegado>
        </div>
      )}
    </div>
  );
}
