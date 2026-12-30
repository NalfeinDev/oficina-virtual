import { Client, type ClientConfig } from 'pg';
import { inject } from 'vitest';

type UsuarioDeLaBase = 'oficina_app' | 'oficina_migraciones';

export async function conectarComo(
  usuario: UsuarioDeLaBase,
  cambios: ClientConfig = {},
): Promise<Client> {
  const { servidor, puerto, contrasenas } = inject('baseDePruebas');
  const cliente = new Client({
    host: servidor,
    port: puerto,
    database: 'oficina',
    user: usuario,
    password: contrasenas[usuario],
    ...cambios,
  });
  await cliente.connect();
  return cliente;
}
