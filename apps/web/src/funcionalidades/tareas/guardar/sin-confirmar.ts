import type { CambiosDeTareas, VersionVista } from '@oficina/contratos/tareas/tarea';
import { queryOptions, type QueryClient } from '@tanstack/react-query';

export interface Envio {
  marca: string;
  cambios: CambiosDeTareas;
}

export interface EnvioFallido extends Envio {
  error: unknown;
}

export interface SinConfirmar {
  enCamino: Envio[];
  fallidos: EnvioFallido[];
  ultimaMarca: string | undefined;
  versiones: Readonly<Record<string, number>>;
  seHaPisadoOtroCambio: boolean;
}

const TODO_CONFIRMADO: SinConfirmar = {
  enCamino: [],
  fallidos: [],
  ultimaMarca: undefined,
  versiones: {},
  seHaPisadoOtroCambio: false,
};

export const SIN_CONFIRMAR = queryOptions<SinConfirmar>({
  queryKey: ['tareas', 'sin-confirmar'],
  queryFn: () => TODO_CONFIRMADO,
  initialData: TODO_CONFIRMADO,
  staleTime: Infinity,
  gcTime: Infinity,
  refetchOnWindowFocus: false,
});

export function leerSinConfirmar(cliente: QueryClient): SinConfirmar {
  return cliente.getQueryData<SinConfirmar>(SIN_CONFIRMAR.queryKey) ?? TODO_CONFIRMADO;
}

export function cambiarSinConfirmar(
  cliente: QueryClient,
  cambiar: (actual: SinConfirmar) => Partial<SinConfirmar>,
): void {
  cliente.setQueryData<SinConfirmar>(
    SIN_CONFIRMAR.queryKey,
    (actual) => actual && { ...actual, ...cambiar(actual) },
  );
}

export function apuntarVersiones(cliente: QueryClient, nuevas: VersionVista[]): void {
  cambiarSinConfirmar(cliente, ({ versiones }) => ({
    versiones: {
      ...versiones,
      ...Object.fromEntries(nuevas.map(({ id, version }) => [id, version])),
    },
  }));
}
