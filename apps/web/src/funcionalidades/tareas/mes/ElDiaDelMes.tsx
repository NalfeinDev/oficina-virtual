import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { useCabeDeLado } from '../../../compartido/movimiento/useCabeDeLado';
import { ElDiaElegido } from '../dia/ElDiaElegido';
import type { Tarea } from '../tarea';
import { useNoPerderElFoco } from '../useNoPerderElFoco';

interface PropiedadesElDiaDelMes {
  dia: string;
  hoy: string;
  tareas: Tarea[];
}

export function ElDiaDelMes({ dia, hoy, tareas }: PropiedadesElDiaDelMes) {
  const contenedor = useNoPerderElFoco();
  const cabeDeLado = useCabeDeLado();

  return (
    <section
      aria-labelledby="dia-del-mes"
      className="barra-fina flex flex-col gap-6 rounded-base bg-superficie p-4 outline-none lateral:max-h-full lateral:w-ancho-panel lateral:shrink-0 lateral:self-start lateral:overflow-y-auto lateral:justo:gap-4"
      {...contenedor}
    >
      <h2 id="dia-del-mes" className="text-xl leading-6 font-extrabold">
        {redactarDiaLargo(dia, hoy)}
      </h2>
      <ElDiaElegido tareas={tareas} dia={dia} esColumna={cabeDeLado} />
    </section>
  );
}
