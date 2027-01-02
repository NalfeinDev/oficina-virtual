import { useCabeDeLado } from '../../../compartido/movimiento/useCabeDeLado';
import { ElDiaElegido } from '../dia/ElDiaElegido';
import { FichaEnSuSitio } from '../ficha/FichaEnSuSitio';
import type { Tarea } from '../tarea';
import { enfocarLaLinea } from '../apuntar/enfocar-la-linea';
import { useTeclaDeApuntar } from '../apuntar/useTeclaDeApuntar';
import { useFicha } from '../useFicha';
import { useNoPerderElFoco } from '../useNoPerderElFoco';

interface PropiedadesElDiaDelMes {
  dia: string;
  tareas: Tarea[];
}

export function ElDiaDelMes({ dia, tareas }: PropiedadesElDiaDelMes) {
  const contenedor = useNoPerderElFoco();
  const cabeDeLado = useCabeDeLado();
  const hayFicha = useFicha().tarea !== undefined && cabeDeLado;

  useTeclaDeApuntar(() => enfocarLaLinea(contenedor.ref.current));

  return (
    <div className="relative flex flex-col overflow-hidden rounded-base bg-superficie lateral:w-ancho-panel lateral:shrink-0">
      <section
        aria-labelledby="dia-del-mes"
        inert={hayFicha}
        className="group/dia barra-fina flex min-h-0 flex-col gap-6 p-4 outline-none lateral:grow lateral:gap-4 lateral:justo:gap-2 lateral:overflow-y-auto lateral:overscroll-contain"
        {...contenedor}
      >
        <ElDiaElegido tareas={tareas} dia={dia} idDelTitulo="dia-del-mes" />
      </section>
      <FichaEnSuSitio aPantallaCompleta={!cabeDeLado} />
    </div>
  );
}
