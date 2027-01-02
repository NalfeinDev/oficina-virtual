import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { cn } from 'cn';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { CRISTAL } from '../../../compartido/composicion/cristal';
import { SobreLaOficina } from '../../../compartido/composicion/SobreLaOficina';
import { listarMes } from '../../../compartido/fechas/dias';
import { desplegarRepetidas } from '../datos/repetidas';
import { ParaMover } from '../mover/ParaMover';
import { useTareasDelPanel } from '../useTareasDelPanel';
import { CabeceraDelMes } from './CabeceraDelMes';
import { leerDireccionDelMes } from './direccion-del-mes';
import { ElDiaDelMes } from './ElDiaDelMes';
import { ElegirAgentes } from './ElegirAgentes';
import { Mes } from './Mes';

export function PaginaDelMes() {
  const { tareas, hoy, hora } = useTareasDelPanel('coordinacion');
  const [parametros, setParametros] = useSearchParams();
  const [agentes, setAgentes] = useState<Departamento[]>([]);
  const { dia, desde } = leerDireccionDelMes(parametros, hoy);
  const dias = listarMes(dia);
  const elegir = (nuevo: string) => setParametros({ desde, dia: nuevo }, { replace: true });
  const aLaVista = desplegarRepetidas(
    agentes.length > 0 ? tareas.filter((una) => agentes.includes(una.departamento)) : tareas,
    hoy,
    dias.at(-1) ?? dia,
  );

  return (
    <SobreLaOficina>
      <ParaMover hoy={hoy}>
        <div className="flex min-h-dvh items-start justify-center lateral:p-margen">
          <div
            className={cn(
              'flex w-full max-w-340 flex-col gap-6 p-4 shadow-superficie max-lateral:min-h-dvh lateral:rounded-cristal lateral:p-8',
              CRISTAL,
            )}
          >
            <CabeceraDelMes dia={dia} hoy={hoy} desde={desde} alElegir={elegir} />
            <ElegirAgentes elegidos={agentes} alElegir={setAgentes} />
            <div className="flex flex-col gap-6 lateral:flex-row lateral:items-start lateral:gap-8">
              <Mes dias={dias} tareas={aLaVista} hoy={hoy} elegido={dia} alElegir={elegir} />
              <ElDiaDelMes dia={dia} hoy={hoy} hora={hora} tareas={aLaVista} />
            </div>
          </div>
        </div>
      </ParaMover>
    </SobreLaOficina>
  );
}
