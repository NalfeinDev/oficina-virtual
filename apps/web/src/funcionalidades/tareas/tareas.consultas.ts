import type { Tareas } from '@oficina/contratos/tareas/tarea';
import { useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';

import { leerMomento } from '@oficina/contratos/comun/dias';
import { useMomento } from '../../compartido/fechas/useMomento';
import { borrar } from './datos/borrar';
import { completar, crearTarea, deshacer, duplicar, pasarAHoy } from './datos/cambios';
import { type Cambio as Correccion, corregirTarea } from './datos/corregir';
import { compararGuardadas, poner, quitar } from './datos/guardadas';
import { type Alcance, type Movimiento, mover } from './datos/mover';
import { leerLaSerie, leerTareas } from './datos/repetidas';
import { GUARDADAS, leerGuardadas, useGuardadas } from './guardar/guardadas.consultas';
import { SIN_CONFIRMAR } from './guardar/sin-confirmar';
import { useGuardar } from './guardar/useGuardar';
import type { Tarea, TareaNueva } from './tarea';

export interface Cambio {
  antes: Tarea[];
  despues: Tarea[];
  deAntes: Tareas;
  deDespues: Tareas;
  marca: string;
}

const leerAhora = () => leerMomento(new Date());

export function useTareas(): Tarea[] {
  const { dia: hoy } = useMomento();
  return leerTareas(useGuardadas(), hoy);
}

export function useTareasSinEsperar(hacenFalta: boolean): Tarea[] {
  const { dia: hoy } = useMomento();
  const { data } = useQuery({ ...GUARDADAS, enabled: hacenFalta });
  return data ? leerTareas(data, hoy) : [];
}

export function useEstaSinEstrenar(): boolean {
  const { tareas, diasBorrados } = useGuardadas();
  return tareas.length + diasBorrados.length === 0;
}

export function useUltimaMarca(): string | undefined {
  return useSuspenseQuery(SIN_CONFIRMAR).data.ultimaMarca;
}

export function useCambiosDeTareas() {
  const cliente = useQueryClient();
  const guardar = useGuardar();
  useGuardadas();

  const cambiar = (hacer: (guardadas: Tareas) => Tareas): Cambio => {
    const { dia: hoy } = leerAhora();
    const deAntes = leerGuardadas(cliente);
    const deDespues = hacer(deAntes);
    return {
      antes: leerTareas(deAntes, hoy),
      despues: leerTareas(deDespues, hoy),
      deAntes,
      deDespues,
      marca: guardar(compararGuardadas(deAntes, deDespues)),
    };
  };

  return {
    apuntar: (nueva: TareaNueva) => {
      const tarea = crearTarea(nueva);
      const { marca } = cambiar((guardadas) => poner(guardadas, tarea));
      return { id: tarea.id, marca };
    },
    quitar: (id: string) => cambiar((guardadas) => quitar(guardadas, leerLaSerie(id))),
    completar: (id: string) => {
      const { dia, hora } = leerAhora();
      cambiar((guardadas) => completar(guardadas, id, { hechaEl: dia, hechaALas: hora }));
    },
    deshacer: (id: string) => cambiar((guardadas) => deshacer(guardadas, id)),
    corregir: (id: string, cambio: Correccion, alcance: Alcance = 'todas') =>
      cambiar((guardadas) =>
        corregirTarea(guardadas, { id, cambio, alcance, hoy: leerAhora().dia }),
      ),
    mover: (movimiento: Movimiento) => cambiar((guardadas) => mover(guardadas, movimiento)),
    borrar: (borrado: Parameters<typeof borrar>[1]) =>
      cambiar((guardadas) => borrar(guardadas, borrado)),
    duplicar: (original: Tarea) => {
      const copia = duplicar(original);
      return { copia, ...cambiar((guardadas) => poner(guardadas, copia)) };
    },
    pasarAHoy: (ids: string[]) => cambiar((guardadas) => pasarAHoy(guardadas, ids, leerAhora())),
    darPorHecha: ({ id, dia = leerAhora().dia }: Tarea) =>
      cambiar((guardadas) => completar(guardadas, id, { hechaEl: dia })),
    restaurar: ({ deAntes, deDespues }: Cambio) => guardar(compararGuardadas(deDespues, deAntes)),
    sinCambiar: () => {
      const cambio = cambiar((guardadas) => guardadas);
      return { ...cambio, despues: cambio.antes };
    },
  };
}
