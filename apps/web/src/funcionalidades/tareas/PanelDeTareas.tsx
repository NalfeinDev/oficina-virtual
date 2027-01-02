import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { useState } from 'react';
import { flushSync } from 'react-dom';

import { buscarUltimoDia, listarSemana } from '@oficina/contratos/comun/dias';
import { enfocarLaLinea } from './apuntar/enfocar-la-linea';
import { useTeclaDeApuntar } from './apuntar/useTeclaDeApuntar';
import { tieneSemana } from './con-semana';
import { ContextoDelPanel } from './ContextoDelPanel';
import { desplegarRepetidas } from './datos/repetidas';
import { Bloque } from './dia/Bloque';
import { ElDiaElegido } from './dia/ElDiaElegido';
import { Semana } from './dia/Semana';
import { EnlaceAlMes } from './mes/EnlaceAlMes';
import { ParaMover } from './mover/ParaMover';
import { FichaEnSuSitio } from './ficha/FichaEnSuSitio';
import { useFicha } from './useFicha';
import { useMarcarTareas } from './useMarcarTareas';
import { useNoPerderElFoco } from './useNoPerderElFoco';
import { useTareasDelPanel } from './useTareasDelPanel';

export function PanelDeTareas({ departamento }: { departamento: Departamento }) {
  const { tareas, hoy, hora } = useTareasDelPanel(departamento);
  const { tarea: ficha } = useFicha();
  const marcado = useMarcarTareas();
  const contenedor = useNoPerderElFoco();
  const [otroDia, setOtroDia] = useState<string>();
  const dia = otroDia ?? hoy;
  const deLaSemana = desplegarRepetidas(tareas, hoy, buscarUltimoDia(listarSemana(hoy)));
  const conSemana = tieneSemana(departamento);

  useTeclaDeApuntar(() => {
    if (dia < hoy) flushSync(() => setOtroDia(undefined));
    enfocarLaLinea(contenedor.ref.current);
  });

  return (
    <ContextoDelPanel value={{ departamento, hoy, hora, ...marcado }}>
      <ParaMover>
        <div
          inert={ficha !== undefined}
          className="group/dia flex flex-col gap-6 p-4 outline-none max-lateral:md:p-6 lateral:shrink-0 lateral:grow lateral:gap-4 lateral:justo:gap-2"
          {...contenedor}
        >
          {conSemana ? (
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
          ) : (
            <EnlaceAlMes
              dia={dia}
              desde={departamento}
              className="-mr-2 self-end lateral:min-h-8 lateral:shrink-0"
            />
          )}
          <ElDiaElegido tareas={deLaSemana} dia={dia} />
        </div>
        <FichaEnSuSitio />
      </ParaMover>
    </ContextoDelPanel>
  );
}
