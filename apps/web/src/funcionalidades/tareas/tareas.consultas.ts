import { queryOptions, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';

import { leerMomento } from '../../compartido/fechas/dias';
import { borrar } from './datos/borrar';
import { completar, crearTarea, deshacer, duplicar, pasarAHoy } from './datos/cambios';
import { type Cambio, corregirTarea } from './datos/corregir';
import { type Alcance, type Movimiento, mover } from './datos/mover';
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

const TODAS = queryOptions<Tarea[]>({
  ...SOLO_EN_MEMORIA,
  queryKey: CLAVES.todas,
  queryFn: inventar,
  initialData: inventar,
});

export function useTareas(): Tarea[] {
  return useSuspenseQuery(TODAS).data;
}

export function useTareasSinEsperar(): Tarea[] | undefined {
  return useQuery(TODAS).data;
}

export function useCambiosDeTareas() {
  const clienteDeConsultas = useQueryClient();
  useTareas();

  const cambiar = (hacer: (tareas: Tarea[]) => Tarea[]) =>
    clienteDeConsultas.setQueryData<Tarea[]>(CLAVES.todas, (tareas) => tareas && hacer(tareas));

  const cambiarConVuelta = (hacer: (tareas: Tarea[]) => Tarea[]) => {
    const antes = clienteDeConsultas.getQueryData<Tarea[]>(CLAVES.todas) ?? [];
    const despues = hacer(antes);
    cambiar(() => despues);
    return { antes, despues };
  };

  return {
    apuntar: (nueva: TareaNueva) => {
      const tarea = crearTarea(nueva);
      cambiar((tareas) => [...tareas, tarea]);
      return tarea;
    },
    quitar: (id: string) => cambiar((tareas) => tareas.filter((tarea) => tarea.id !== id)),
    completar: (id: string) => {
      const { dia, hora } = leerAhora();
      cambiar((tareas) => completar(tareas, id, dia, dia, hora));
    },
    deshacer: (id: string) => cambiar((tareas) => deshacer(tareas, id)),
    corregir: (id: string, cambio: Cambio, alcance: Alcance = 'todas') =>
      cambiarConVuelta((tareas) =>
        corregirTarea(tareas, { id, cambio, alcance, hoy: leerAhora().dia }),
      ),
    mover: (movimiento: Movimiento) => cambiarConVuelta((tareas) => mover(tareas, movimiento)),
    borrar: (borrado: Parameters<typeof borrar>[1]) =>
      cambiarConVuelta((tareas) => borrar(tareas, borrado)),
    duplicar: (original: Tarea) => {
      const copia = duplicar(original);
      return { copia, ...cambiarConVuelta((tareas) => [...tareas, copia]) };
    },
    restaurar: (antes: Tarea[]) => cambiar(() => antes),
    pasarAHoy: (ids: string[]) => cambiarConVuelta((tareas) => pasarAHoy(tareas, ids, leerAhora())),
    darPorHecha: ({ id, dia }: Tarea) =>
      cambiarConVuelta((tareas) => completar(tareas, id, leerAhora().dia, dia)),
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
