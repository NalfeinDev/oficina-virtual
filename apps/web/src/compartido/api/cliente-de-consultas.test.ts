import { onlineManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';

import { crearClienteDeConsultas } from './cliente-de-consultas';
import { ErrorDeApi } from './error-de-api';

afterEach(() => onlineManager.setOnline(true));

it.each([
  ['un fallo de conexión se repite una vez', 'SIN_CONEXION', 2],
  ['una respuesta de la API no se repite', 'SIN_SESION', 1],
] as const)('%s', async (_caso, codigo, veces) => {
  const queryFn = vi.fn<() => Promise<never>>().mockRejectedValue(new ErrorDeApi(codigo));

  await expect(
    crearClienteDeConsultas().fetchQuery({
      queryKey: ['prueba'],
      queryFn,
      retryDelay: 0,
      retry: crearClienteDeConsultas().getDefaultOptions().queries?.retry ?? false,
    }),
  ).rejects.toMatchObject({ codigo });
  expect(queryFn).toHaveBeenCalledTimes(veces);
});

it('sin internet, lo que se envía falla enseguida en vez de quedarse esperando', async () => {
  onlineManager.setOnline(false);
  const cliente = crearClienteDeConsultas();
  const envio = cliente.getMutationCache().build(cliente, {
    mutationFn: () => Promise.reject(new ErrorDeApi('SIN_CONEXION')),
  });

  await expect(envio.execute(undefined)).rejects.toMatchObject({ codigo: 'SIN_CONEXION' });
});
