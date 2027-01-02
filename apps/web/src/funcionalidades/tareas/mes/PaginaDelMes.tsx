import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { SobreLaOficina } from '../../../compartido/composicion/SobreLaOficina';
import { buscarUltimoDia, listarMes } from '@oficina/contratos/comun/dias';
import { useMomento } from '../../../compartido/fechas/useMomento';
import { listarLasQueChocan } from '../choques/choques';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { desplegarRepetidas } from '../datos/repetidas';
import { usePedirLosDias } from '../guardar/guardadas.consultas';
import { ParaMover } from '../mover/ParaMover';
import { useTareas } from '../tareas.consultas';
import { useMarcarTareas } from '../useMarcarTareas';
import { useTareasDelPanel } from '../useTareasDelPanel';
import { CabeceraDelMes } from './CabeceraDelMes';
import { leerDireccionDelMes } from './direccion-del-mes';
import { DeQuienEsElMes } from './DeQuienEsElMes';
import { ElDiaDelMes } from './ElDiaDelMes';
import { ElegirAgentes } from './ElegirAgentes';
import { MarcoDelMes } from './MarcoDelMes';
import { Mes } from './Mes';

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
  usePedirLosDias(dias[0] ?? dia, ultimo, hoy);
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
          ...marcado,
        }}
      >
        <ParaMover>
          <MarcoDelMes alLado={<ElDiaDelMes dia={dia} tareas={aLaVista} />}>
            <CabeceraDelMes dia={dia} hoy={hoy} desde={desde} alElegir={elegir} />
            {esElDeTodos ? (
              <ElegirAgentes elegidos={agentes} alElegir={setAgentes} />
            ) : (
              <DeQuienEsElMes departamento={desde} dia={dia} />
            )}
            <Mes dias={dias} tareas={aLaVista} hoy={hoy} elegido={dia} alElegir={elegir} />
          </MarcoDelMes>
        </ParaMover>
      </ContextoDelPanel>
    </SobreLaOficina>
  );
}
