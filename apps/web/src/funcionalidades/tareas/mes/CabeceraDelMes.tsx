import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { EnlaceDeVolver } from '../../../compartido/composicion/EnlaceDeVolver';
import { TituloConFoco } from '../../../compartido/errores/TituloConFoco';
import { redactarMes } from '../../../compartido/fechas/redactar-dia';
import { Button } from '../../../compartido/interfaz/button';
import { PasarDeMes } from './PasarDeMes';

interface PropiedadesCabeceraDelMes {
  dia: string;
  hoy: string;
  desde: Departamento;
  alElegir: (dia: string) => void;
}

export function CabeceraDelMes({ dia, hoy, desde, alElegir }: PropiedadesCabeceraDelMes) {
  return (
    <header className="flex flex-wrap items-center gap-2">
      <EnlaceDeVolver a={`/${desde}`} texto="Volver a la oficina" />
      <div aria-live="polite" className="grow text-pagina font-extrabold">
        <TituloConFoco>{redactarMes(dia)}</TituloConFoco>
      </div>
      <div className="-mr-2 ml-auto flex">
        <Button
          variant="suave"
          size="accion"
          className="rounded-base"
          onClick={() => alElegir(hoy)}
        >
          Hoy
        </Button>
        <PasarDeMes dia={dia} alElegir={alElegir} />
      </div>
    </header>
  );
}
