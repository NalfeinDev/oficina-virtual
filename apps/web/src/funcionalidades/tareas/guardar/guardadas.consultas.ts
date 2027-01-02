import { leerDia, separarDia, sumarDias } from '@oficina/contratos/comun/dias';
import type { RangoDeTareas, Tareas } from '@oficina/contratos/tareas/tarea';
import {
  queryOptions,
  type QueryClient,
  useQueries,
  useSuspenseQuery,
} from '@tanstack/react-query';

import { aplicarCambios, juntarTareas, SIN_TAREAS } from '../datos/guardadas';
import { pedirTareas } from '../tareas.api';
import { leerSinConfirmar, SIN_CONFIRMAR } from './sin-confirmar';

const DIAS_HACIA_ATRAS = 100;
const DIAS_HACIA_DELANTE = 260;
const MS_AL_DIA = 60_000;
const CLAVE_DE_LOS_ANIOS = ['tareas', 'anio'] as const;

export const GUARDADAS = queryOptions({
  queryKey: ['tareas', 'guardadas'],
  queryFn: async ({ client, signal }): Promise<Tareas> => {
    const rangos = [elegirElRangoDeSiempre(leerDia(new Date())), ...listarAniosPedidos(client)];
    const trozos = await Promise.all(rangos.map((rango) => pedirTareas(rango, signal)));
    return trozos.reduce(juntarTareas);
  },
  staleTime: MS_AL_DIA,
  gcTime: Infinity,
  refetchOnWindowFocus: 'always',
});

export function useGuardadas(): Tareas {
  const { data: guardadas } = useSuspenseQuery(GUARDADAS);
  const { data: sinConfirmar } = useSuspenseQuery(SIN_CONFIRMAR);
  return ponerLoQueVaDeCamino(guardadas, sinConfirmar);
}

export function leerGuardadas(cliente: QueryClient): Tareas {
  const guardadas = cliente.getQueryData(GUARDADAS.queryKey) ?? SIN_TAREAS;
  return ponerLoQueVaDeCamino(guardadas, leerSinConfirmar(cliente));
}

export function usePedirLosDias(desde: string, hasta: string, hoy: string): void {
  const deSiempre = elegirElRangoDeSiempre(hoy);
  const faltan = desde < deSiempre.desde || hasta > deSiempre.hasta;
  const anios = new Set(faltan ? [separarDia(desde).anio, separarDia(hasta).anio] : []);
  useQueries({
    queries: [...anios].map((anio) => ({
      queryKey: [...CLAVE_DE_LOS_ANIOS, anio],
      queryFn: async ({ client }: { client: QueryClient }) => {
        await client.ensureQueryData(GUARDADAS);
        await client.refetchQueries(
          { queryKey: GUARDADAS.queryKey, exact: true },
          { cancelRefetch: true, throwOnError: true },
        );
        return anio;
      },
      staleTime: Infinity,
      gcTime: Infinity,
      refetchOnWindowFocus: false,
    })),
  });
}

function ponerLoQueVaDeCamino(
  guardadas: Tareas,
  { enCamino }: ReturnType<typeof leerSinConfirmar>,
): Tareas {
  return enCamino.reduce((quedan, { cambios }) => aplicarCambios(quedan, cambios), guardadas);
}

function elegirElRangoDeSiempre(hoy: string): RangoDeTareas {
  return { desde: sumarDias(hoy, -DIAS_HACIA_ATRAS), hasta: sumarDias(hoy, DIAS_HACIA_DELANTE) };
}

function listarAniosPedidos(cliente: QueryClient): RangoDeTareas[] {
  return cliente
    .getQueryCache()
    .findAll({ queryKey: CLAVE_DE_LOS_ANIOS })
    .map(({ queryKey }) => Number(queryKey.at(-1)))
    .map((anio) => ({ desde: `${anio}-01-01`, hasta: `${anio}-12-31` }));
}
