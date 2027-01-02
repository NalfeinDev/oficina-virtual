import type { CambiosDeTareas } from '@oficina/contratos/tareas/tarea';
import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';

import {
  aplicarCambios,
  estaVacio,
  partirEnLotes,
  ponerVersiones,
  sinLoQueNoLlegoAGuardarse,
} from '../datos/guardadas';
import { guardarCambios } from '../tareas.api';
import { GUARDADAS } from './guardadas.consultas';
import {
  apuntarVersiones,
  cambiarSinConfirmar,
  type Envio,
  leerSinConfirmar,
} from './sin-confirmar';

const BYTES_POR_LOTE = 24_000;

export function useGuardar(): (cambios: CambiosDeTareas) => string {
  const cliente = useQueryClient();
  const { mutate } = useMutation({
    scope: { id: 'tareas' },
    mutationFn: ({ cambios }: Envio) => mandar(cliente, cambios),
    onMutate: () => cliente.cancelQueries({ queryKey: GUARDADAS.queryKey }),
    onSuccess: (_, envio) => confirmar(cliente, envio),
    onError: (error, envio) => devolver(cliente, envio, error),
    onSettled: () => ponerAlDia(cliente),
  });

  return (cambios) => {
    const marca = crypto.randomUUID();
    if (estaVacio(cambios)) {
      cambiarSinConfirmar(cliente, () => ({ ultimaMarca: marca }));
      return marca;
    }
    const envio = { marca, cambios };
    cambiarSinConfirmar(cliente, ({ enCamino }) => ({
      enCamino: [...enCamino, envio],
      ultimaMarca: marca,
    }));
    mutate(envio);
    return marca;
  };
}

async function mandar(cliente: QueryClient, cambios: CambiosDeTareas): Promise<void> {
  for (const lote of partirEnLotes(cambios, BYTES_POR_LOTE)) {
    const { versiones } = leerSinConfirmar(cliente);
    const conVersiones = sinLoQueNoLlegoAGuardarse(
      ponerVersiones(lote, ({ id, version }) => Math.max(version, versiones[id] ?? 0)),
    );
    if (estaVacio(conVersiones)) continue;
    const guardado = await guardarCambios(conVersiones);
    apuntarVersiones(cliente, guardado.versiones);
    if (guardado.cambiadasEnOtroSitio.length > 0) {
      cambiarSinConfirmar(cliente, () => ({ seHaPisadoOtroCambio: true }));
    }
  }
}

function confirmar(cliente: QueryClient, { marca, cambios }: Envio): void {
  const { versiones } = leerSinConfirmar(cliente);
  const guardados = ponerVersiones(cambios, ({ id, version }) => versiones[id] ?? version);
  cliente.setQueryData(
    GUARDADAS.queryKey,
    (guardadas) => guardadas && aplicarCambios(guardadas, guardados),
  );
  cambiarSinConfirmar(cliente, ({ enCamino }) => ({ enCamino: quitarEnvio(enCamino, marca) }));
}

function devolver(cliente: QueryClient, envio: Envio, error: unknown): void {
  cambiarSinConfirmar(cliente, ({ enCamino, fallidos }) => ({
    enCamino: quitarEnvio(enCamino, envio.marca),
    fallidos: [...fallidos, { ...envio, error }],
    ultimaMarca: undefined,
  }));
}

async function ponerAlDia(cliente: QueryClient): Promise<void> {
  if (leerSinConfirmar(cliente).enCamino.length > 0) return;
  await cliente.invalidateQueries({ queryKey: GUARDADAS.queryKey, exact: true });
}

function quitarEnvio(envios: Envio[], marca: string): Envio[] {
  return envios.filter((envio) => envio.marca !== marca);
}
