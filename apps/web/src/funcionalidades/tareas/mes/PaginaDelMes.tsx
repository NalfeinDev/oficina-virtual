import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { cn } from 'cn';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { CRISTAL } from '../../../compartido/composicion/cristal';
import { SobreLaOficina } from '../../../compartido/composicion/SobreLaOficina';
import { buscarUltimoDia, listarMes } from '../../../compartido/fechas/dias';
import { useMomento } from '../../../compartido/fechas/useMomento';
import { listarLasQueChocan } from '../choques/choques';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { desplegarRepetidas } from '../datos/repetidas';
import { ParaMover } from '../mover/ParaMover';
import { useTareas } from '../tareas.consultas';
import { useMarcarTareas } from '../useMarcarTareas';
import { useTareasDelPanel } from '../useTareasDelPanel';
import { CabeceraDelMes } from './CabeceraDelMes';
import { leerDireccionDelMes } from './direccion-del-mes';
import { DeQuienEsElMes } from './DeQuienEsElMes';
import { ElDiaDelMes } from './ElDiaDelMes';
import { ElegirAgentes } from './ElegirAgentes';
import { Mes } from './Mes';

const alApuntar = () => {};

export function PaginaDelMes() {
  const marcado = useMarcarTareas();
  const [parametros, setParametros] = useSearchParams();
  const [agentes, setAgentes] = useState<Departamento[]>([]);
  const { dia: hoy } = useMomento();
  const { dia, desde } = leerDireccionDelMes(parametros, hoy);
  const { tareas, hora } = useTareasDelPanel(desde);
  const todas = useTareas();
  const esElDeTodos = desde === 'coordinacion';
  const dias = listarMes(dia);
  const ultimo = buscarUltimoDia(dias);
  const elegir = (nuevo: string) => setParametros({ desde, dia: nuevo }, { replace: true });
  const aLaVista = desplegarRepetidas(
    esElDeTodos && agentes.length > 0
      ? tareas.filter((una) => agentes.includes(una.departamento))
      : tareas,
    hoy,
    ultimo,
  );
  const chocan = listarLasQueChocan(desplegarRepetidas(todas, hoy, ultimo), hoy);

  return (
    <SobreLaOficina>
      <ContextoDelPanel
        value={{
          departamento: desde,
          soloSeApuntaAqui: !esElDeTodos,
          chocan,
          hoy,
          hora,
          alApuntar,
          ...marcado,
        }}
      >
        <ParaMover>
          <div className="flex min-h-dvh justify-center lateral:h-dvh lateral:min-h-160 lateral:p-margen">
            <div
              className={cn(
                'flex w-full max-w-340 flex-col gap-6 p-4 shadow-superficie max-lateral:min-h-dvh lateral:flex-row lateral:gap-8 lateral:rounded-cristal lateral:p-8 lateral:justo:gap-6 lateral:justo:p-6',
                CRISTAL,
              )}
            >
              <div className="flex min-w-0 grow flex-col gap-6 lateral:justo:gap-4">
                <CabeceraDelMes dia={dia} hoy={hoy} desde={desde} alElegir={elegir} />
                {esElDeTodos ? (
                  <ElegirAgentes elegidos={agentes} alElegir={setAgentes} />
                ) : (
                  <DeQuienEsElMes departamento={desde} dia={dia} />
                )}
                <Mes dias={dias} tareas={aLaVista} hoy={hoy} elegido={dia} alElegir={elegir} />
              </div>
              <ElDiaDelMes dia={dia} hoy={hoy} tareas={aLaVista} />
            </div>
          </div>
        </ParaMover>
      </ContextoDelPanel>
    </SobreLaOficina>
  );
}
