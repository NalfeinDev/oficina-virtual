import { useState } from 'react';

import { buscarUltimoDia, listarMes } from '@oficina/contratos/comun/dias';
import { redactarMes } from '../../../compartido/fechas/redactar-dia';
import { desplegarRepetidas } from '../datos/repetidas';
import { usePedirLosDias } from '../guardar/guardadas.consultas';
import { useTareas } from '../tareas.consultas';
import { Mes } from './Mes';
import { PasarDeMes } from './PasarDeMes';

interface PropiedadesMesPequenio {
  elegido: string | undefined;
  hoy: string;
  desde?: string;
  alElegir: (dia: string) => void;
}

export function MesPequenio({ elegido, hoy, desde = hoy, alElegir }: PropiedadesMesPequenio) {
  const tareas = useTareas();
  const [enFoco, setEnFoco] = useState(elegido && elegido > desde ? elegido : desde);
  const dias = listarMes(enFoco);
  const ultimo = buscarUltimoDia(dias);
  usePedirLosDias(dias[0] ?? desde, ultimo, hoy);
  const enfocar = (dia: string) => setEnFoco(dia < desde ? desde : dia);

  return (
    <div>
      <div className="flex items-center">
        <p aria-live="polite" className="grow text-base font-bold">
          {redactarMes(enFoco)}
        </p>
        <PasarDeMes
          dia={enFoco}
          esElPrimero={redactarMes(enFoco) === redactarMes(desde)}
          alElegir={enfocar}
        />
      </div>
      <Mes
        esPequenio
        dias={dias}
        tareas={desplegarRepetidas(tareas, hoy, ultimo)}
        hoy={hoy}
        desde={desde}
        elegido={elegido}
        enFoco={enFoco}
        alElegir={alElegir}
        alEnfocar={enfocar}
      />
    </div>
  );
}
