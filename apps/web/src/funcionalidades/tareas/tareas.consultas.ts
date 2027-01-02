import { useQuery, useQueryClient } from '@tanstack/react-query';

import { leerMomento } from '../../compartido/fechas/dias';
import { completar, crearTarea, dejarPara, deshacer } from './datos/cambios';
import { type Movimiento, mover } from './datos/mover';
import { crearTareasInventadas } from './datos/inventadas';
import type { Aprendido } from './proponer/proponer-departamento';
import type { Tarea, TareaNueva } from './tarea';

const SOLO_EN_MEMORIA = {
  staleTime: Infinity,
  gcTime: Infinity,
  structuralSharing: false,
} as const;

const CLAVES = { todas: ['tareas', 'todas'], aprendido: ['tareas', 'aprendido'] } as const;

const leerAhora = () => leerMomento(new Date());
const empezarSinSaberNada = (): Aprendido => ({});
const inventar = () => crearTareasInventadas(leerAhora().dia);

export function useTareas(): Tarea[] {
  return useQuery<Tarea[]>({
    ...SOLO_EN_MEMORIA,
    queryKey: CLAVES.todas,
    queryFn: inventar,
    initialData: inventar,
  }).data;
}

export function useCambiosDeTareas() {
  const clienteDeConsultas = useQueryClient();
  useTareas();

  const cambiar = (hacer: (tareas: Tarea[]) => Tarea[]) =>
    clienteDeConsultas.setQueryData<Tarea[]>(CLAVES.todas, (tareas) => tareas && hacer(tareas));

  return {
    apuntar: (nueva: TareaNueva) => {
      const tarea = crearTarea(nueva);
      cambiar((tareas) => [...tareas, tarea]);
      return tarea;
    },
    quitar: (id: string) => cambiar((tareas) => tareas.filter((tarea) => tarea.id !== id)),
    completar: (id: string) => cambiar((tareas) => completar(tareas, id, leerAhora().dia)),
    deshacer: (id: string) => cambiar((tareas) => deshacer(tareas, id)),
    mover: (movimiento: Movimiento) => {
      const antes = clienteDeConsultas.getQueryData<Tarea[]>(CLAVES.todas) ?? [];
      const despues = mover(antes, movimiento);
      cambiar(() => despues);
      return { antes, despues };
    },
    restaurar: (antes: Tarea[]) => cambiar(() => antes),
    dejarPara: (ids: string[], dia: string | undefined) =>
      cambiar((tareas) => dejarPara(tareas, ids, dia, leerAhora())),
  };
}

export function useAprendido() {
  const clienteDeConsultas = useQueryClient();
  const { data: aprendido } = useQuery<Aprendido>({
    ...SOLO_EN_MEMORIA,
    queryKey: CLAVES.aprendido,
    queryFn: empezarSinSaberNada,
    initialData: empezarSinSaberNada,
  });

  return {
    aprendido,
    recordar: (nuevo: Aprendido) =>
      clienteDeConsultas.setQueryData<Aprendido>(CLAVES.aprendido, nuevo),
  };
}
