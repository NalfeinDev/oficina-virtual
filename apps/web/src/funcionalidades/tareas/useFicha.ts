import { useLocation, useNavigate, useSearchParams } from 'react-router';

import { buscarTarea } from './datos/repetidas';
import { useTareas, useTareasSinEsperar } from './tareas.consultas';

export const PARAMETRO_DE_LA_FICHA = 'tarea';
const DESDE_LA_LISTA = { vieneDeLaLista: true };

export function useFicha() {
  const navegar = useNavigate();
  const { state: estado } = useLocation();
  const [parametros] = useSearchParams();
  const id = parametros.get(PARAMETRO_DE_LA_FICHA);
  const tarea = buscarTarea(useTareas(), id ?? '');

  const escribir = (nuevo: string | undefined) => {
    const quedan = new URLSearchParams(parametros);
    if (nuevo) quedan.set(PARAMETRO_DE_LA_FICHA, nuevo);
    else quedan.delete(PARAMETRO_DE_LA_FICHA);
    return { search: quedan.toString() };
  };

  return {
    tarea,
    abrir: (nuevo: string) => void navegar(escribir(nuevo), { state: DESDE_LA_LISTA }),
    seguir: (nuevo: string) => void navegar(escribir(nuevo), { replace: true, state: estado }),
    volver: () => {
      if (estado === null) void navegar(escribir(undefined), { replace: true });
      else void navegar(-1);
    },
  };
}

export function useHayFicha(): boolean {
  const [parametros] = useSearchParams();
  const tareas = useTareasSinEsperar() ?? [];
  return buscarTarea(tareas, parametros.get(PARAMETRO_DE_LA_FICHA) ?? '') !== undefined;
}
