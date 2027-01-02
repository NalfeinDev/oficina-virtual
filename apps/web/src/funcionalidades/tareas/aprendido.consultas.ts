import type { Aprendido } from '@oficina/contratos/tareas/aprendido';
import { queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { aprenderPalabras, olvidarLoAprendido, pedirLoAprendido } from './tareas.api';

const MS_AL_DIA = 60_000;
const NADA_APRENDIDO: Aprendido = { palabras: {} };

const APRENDIDO = queryOptions({
  queryKey: ['tareas', 'aprendido'],
  queryFn: ({ signal }) => pedirLoAprendido(signal),
  staleTime: MS_AL_DIA,
});

export function useAprendido() {
  const cliente = useQueryClient();
  const { data = NADA_APRENDIDO } = useQuery(APRENDIDO);
  const { mutate } = useMutation({
    mutationFn: aprenderPalabras,
    onMutate: (palabras) => {
      cliente.setQueryData(APRENDIDO.queryKey, (actual = NADA_APRENDIDO) => ({
        palabras: { ...actual.palabras, ...palabras },
      }));
    },
    onError: () => cliente.invalidateQueries({ queryKey: APRENDIDO.queryKey }),
  });

  return { aprendido: data.palabras, recordar: mutate };
}

export function useCuantasPalabras(): number | undefined {
  const { data } = useQuery(APRENDIDO);
  return data && Object.keys(data.palabras).length;
}

export function useOlvidarLoAprendido() {
  const cliente = useQueryClient();
  return useMutation({
    mutationFn: (_cuantas: number) => olvidarLoAprendido(),
    onSuccess: () => cliente.setQueryData(APRENDIDO.queryKey, NADA_APRENDIDO),
  });
}
