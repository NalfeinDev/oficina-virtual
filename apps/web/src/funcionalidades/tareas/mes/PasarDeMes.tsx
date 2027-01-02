import { ChevronLeft, ChevronRight } from 'lucide-react';

import { sumarMeses } from '../../../compartido/fechas/dias';
import { Button } from '../../../compartido/interfaz/button';

interface PropiedadesPasarDeMes {
  dia: string;
  esElPrimero?: boolean;
  alElegir: (dia: string) => void;
}

export function PasarDeMes({ dia, esElPrimero = false, alElegir }: PropiedadesPasarDeMes) {
  return (
    <>
      <Button
        variant="suave"
        size="icono"
        aria-label="Mes anterior"
        disabled={esElPrimero}
        onClick={() => alElegir(sumarMeses(dia, -1))}
      >
        <ChevronLeft aria-hidden className="size-5" />
      </Button>
      <Button
        variant="suave"
        size="icono"
        aria-label="Mes siguiente"
        onClick={() => alElegir(sumarMeses(dia, 1))}
      >
        <ChevronRight aria-hidden className="size-5" />
      </Button>
    </>
  );
}
