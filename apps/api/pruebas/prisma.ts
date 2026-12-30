import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const RAIZ_DEL_REPOSITORIO = fileURLToPath(new URL('../../../', import.meta.url));

export async function ejecutarPrisma(
  argumentos: string[],
  puerto: number,
  contrasena: string,
): Promise<void> {
  await promisify(execFile)('node', ['herramientas/src/prisma.ts', ...argumentos], {
    cwd: RAIZ_DEL_REPOSITORIO,
    env: {
      ...process.env,
      BD_PUERTO: String(puerto),
      BD_CONTRASENA_MIGRACIONES: contrasena,
    },
  });
}
