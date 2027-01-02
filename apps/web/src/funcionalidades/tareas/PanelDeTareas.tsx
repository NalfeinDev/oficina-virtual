import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useState } from 'react';

import { buscarUltimoDia, listarSemana } from '../../compartido/fechas/dias';
import { Button } from '../../compartido/interfaz/button';
import { ContextoDelPanel } from './ContextoDelPanel';
import { desplegarRepetidas } from './datos/repetidas';
import { Bloque } from './dia/Bloque';
import { ElDiaElegido } from './dia/ElDiaElegido';
import { Semana } from './dia/Semana';
import { AlgunDia } from './lista/AlgunDia';
import { Proximas } from './lista/Proximas';
import { EnlaceAlMes } from './mes/EnlaceAlMes';
import { ParaMover } from './mover/ParaMover';
import { FichaEnSuSitio } from './ficha/FichaEnSuSitio';
import { useFicha } from './useFicha';
import { useMarcarTareas } from './useMarcarTareas';
import { useNoPerderElFoco } from './useNoPerderElFoco';
import { useTareasDelPanel } from './useTareasDelPanel';

const CON_SEMANA: readonly Departamento[] = ['coordinacion', 'hogar'];
const OTRAS_VISTAS = ['Próximas', 'Algún día'] as const;

interface PropiedadesPanelDeTareas {
  departamento: Departamento;
  alApuntar: () => void;
}

export function PanelDeTareas({ departamento, alApuntar }: PropiedadesPanelDeTareas) {
  const { tareas, hoy, hora } = useTareasDelPanel(departamento);
  const { tarea: ficha } = useFicha();
  const marcado = useMarcarTareas();
  const contenedor = useNoPerderElFoco();
  const [otraVista, setOtraVista] = useState<(typeof OTRAS_VISTAS)[number]>();
  const [otroDia, setOtroDia] = useState<string>();
  const dia = otroDia ?? hoy;
  const deLaSemana = desplegarRepetidas(tareas, hoy, buscarUltimoDia(listarSemana(hoy)));
  const conSemana = CON_SEMANA.includes(departamento);
  const volver = () => setOtraVista(undefined);

  return (
    <ContextoDelPanel value={{ departamento, hoy, hora, alApuntar, ...marcado }}>
      <ParaMover>
        <div
          inert={ficha !== undefined}
          className="flex flex-col gap-6 p-4 outline-none md:p-6"
          {...contenedor}
        >
          {otraVista === 'Próximas' && <Proximas tareas={tareas} alVolver={volver} />}
          {otraVista === 'Algún día' && <AlgunDia tareas={tareas} alVolver={volver} />}
          {!otraVista && (
            <>
              {conSemana && (
                <Bloque
                  titulo="Esta semana"
                  accion={<EnlaceAlMes dia={dia} desde={departamento} className="-mr-2" />}
                >
                  <Semana
                    tareas={deLaSemana}
                    hoy={hoy}
                    elegido={dia}
                    alElegir={(nuevo) => setOtroDia(nuevo === hoy ? undefined : nuevo)}
                  />
                </Bloque>
              )}
              <ElDiaElegido tareas={deLaSemana} dia={dia} />
              <nav aria-label="Más tareas" className="-mx-4 flex flex-wrap">
                {OTRAS_VISTAS.map((vista) => (
                  <Button
                    key={vista}
                    variant="ligero"
                    size="accion"
                    onClick={() => setOtraVista(vista)}
                  >
                    {vista}
                  </Button>
                ))}
                {!conSemana && (
                  <EnlaceAlMes dia={dia} desde={departamento} className="mr-2 ml-auto" />
                )}
              </nav>
            </>
          )}
        </div>
        <FichaEnSuSitio />
      </ParaMover>
    </ContextoDelPanel>
  );
}
