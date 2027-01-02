import { redactarDiaLargo } from '../../../compartido/fechas/redactar-dia';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { ElDiaElegido } from '../dia/ElDiaElegido';
import type { Tarea } from '../tarea';
import { useMarcarTareas } from '../useMarcarTareas';
import { useNoPerderElFoco } from '../useNoPerderElFoco';

interface PropiedadesElDiaDelMes {
  dia: string;
  hoy: string;
  hora: string;
  tareas: Tarea[];
}

export function ElDiaDelMes({ dia, hoy, hora, tareas }: PropiedadesElDiaDelMes) {
  const marcado = useMarcarTareas();
  const contenedor = useNoPerderElFoco();

  return (
    <ContextoDelPanel
      value={{ departamento: 'coordinacion', hoy, hora, alApuntar: () => {}, ...marcado }}
    >
      <section
        aria-labelledby="dia-del-mes"
        className="flex flex-col gap-6 rounded-base bg-superficie p-4 outline-none lateral:w-ancho-panel lateral:shrink-0"
        {...contenedor}
      >
        <h2 id="dia-del-mes" className="text-xl leading-6 font-extrabold">
          {redactarDiaLargo(dia, hoy)}
        </h2>
        <ElDiaElegido tareas={tareas} dia={dia} />
      </section>
    </ContextoDelPanel>
  );
}
