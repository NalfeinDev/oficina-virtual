import { cn } from 'cn';

import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { useCabeDeLado } from '../../../compartido/movimiento/useCabeDeLado';
import { ElDiaElegido } from '../dia/ElDiaElegido';
import { FichaEnSuSitio } from '../ficha/FichaEnSuSitio';
import type { Tarea } from '../tarea';
import { useFicha } from '../useFicha';
import { useNoPerderElFoco } from '../useNoPerderElFoco';

interface PropiedadesElDiaDelMes {
  dia: string;
  hoy: string;
  tareas: Tarea[];
}

export function ElDiaDelMes({ dia, hoy, tareas }: PropiedadesElDiaDelMes) {
  const contenedor = useNoPerderElFoco();
  const cabeDeLado = useCabeDeLado();
  const hayFicha = useFicha().tarea !== undefined && cabeDeLado;

  return (
    <div
      className={cn(
        'relative flex flex-col overflow-hidden rounded-base bg-superficie lateral:max-h-full lateral:w-ancho-panel lateral:shrink-0 lateral:self-start',
        hayFicha && 'lateral:h-full',
      )}
    >
      <section
        aria-labelledby="dia-del-mes"
        inert={hayFicha}
        className="barra-fina flex min-h-0 flex-col gap-6 p-4 outline-none lateral:overflow-y-auto lateral:justo:gap-4"
        {...contenedor}
      >
        <h2 id="dia-del-mes" className="text-xl leading-6 font-extrabold">
          {redactarDiaLargo(dia, hoy)}
        </h2>
        <ElDiaElegido tareas={tareas} dia={dia} esColumna={cabeDeLado} />
      </section>
      <FichaEnSuSitio aPantallaCompleta={!cabeDeLado} />
    </div>
  );
}
