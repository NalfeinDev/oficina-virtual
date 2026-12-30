import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';

import { ejecutar, RAIZ_DEL_REPOSITORIO, type Resultado } from '../ejecutar.ts';
import { RequisitoIncumplido } from '../requisito-incumplido.ts';
import { PUERTO_DE_LA_BASE_POR_DEFECTO } from '../requisitos.ts';
import { MOTOR_CONOCIDO } from './huellas.ts';
import { leerMotorInstalado } from './motor-instalado.ts';
import { prepararMotor } from './motor.ts';

const CARPETA_DEL_MOTOR = path.join(RAIZ_DEL_REPOSITORIO, 'node_modules/.cache/oficina');

type Variables = Record<string, string | undefined>;

export async function aplicarMigraciones(): Promise<void> {
  const { codigo, salida } = await ejecutarPrisma(['migrate', 'deploy']);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(`Las migraciones no se han aplicado:\n${salida}`);
}

export async function ejecutarPrisma(
  argumentos: string[],
  opciones: { enLaTerminal?: boolean } = {},
): Promise<Resultado> {
  const direcciones = leerDirecciones(path.join(RAIZ_DEL_REPOSITORIO, '.env'), process.env);
  const motor = await prepararMotor(await leerMotorInstalado(), MOTOR_CONOCIDO, CARPETA_DEL_MOTOR);
  return ejecutar('pnpm', ['--filter', '@oficina/api', 'exec', 'prisma', ...argumentos], {
    ...opciones,
    variables: { ...direcciones, PRISMA_SCHEMA_ENGINE_BINARY: motor, CHECKPOINT_DISABLE: '1' },
  });
}

export function leerDirecciones(archivo: string, delSistema: Variables) {
  const delArchivo = existsSync(archivo) ? parseEnv(readFileSync(archivo, 'utf8')) : {};
  const variables: Variables = { ...delArchivo, ...delSistema };
  const contrasena = variables['BD_CONTRASENA_MIGRACIONES'];
  if (!contrasena) {
    throw new RequisitoIncumplido(
      'Falta BD_CONTRASENA_MIGRACIONES.\nCompara tu .env con .env.example.',
    );
  }

  const puerto = variables['BD_PUERTO'] || PUERTO_DE_LA_BASE_POR_DEFECTO;
  const servidor = `postgresql://oficina_migraciones:${encodeURIComponent(contrasena)}@127.0.0.1:${puerto}`;
  return {
    BD_URL_MIGRACIONES: `${servidor}/oficina`,
    BD_URL_SOMBRA: `${servidor}/oficina_sombra`,
  };
}
