import path from 'node:path';
import { parseEnv } from 'node:util';

import { PUERTO_DE_LA_BASE_POR_DEFECTO } from '../../../apps/api/src/configuracion/entorno.ts';
import {
  ejecutar,
  type OpcionesDeEjecucion,
  RAIZ_DEL_REPOSITORIO,
  type Resultado,
} from '../ejecutar.ts';
import { leerSiExiste } from '../leer-si-existe.ts';
import { RequisitoIncumplido } from '../requisito-incumplido.ts';
import { estaAlDia } from './cliente-al-dia.ts';
import { MOTOR_CONOCIDO } from './huellas.ts';
import { leerMotorInstalado } from './motor-instalado.ts';
import { prepararMotor } from './motor.ts';

const CARPETA_DEL_MOTOR = path.join(RAIZ_DEL_REPOSITORIO, 'node_modules/.cache/oficina');
const CARPETA_DE_LA_API = path.join(RAIZ_DEL_REPOSITORIO, 'apps/api');

type Variables = Record<string, string | undefined>;

export async function aplicarMigraciones(): Promise<void> {
  const { codigo, salida } = await ejecutarPrisma(['migrate', 'deploy']);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(`Las migraciones no se han aplicado:\n${salida}`);
}

export async function generarCliente(): Promise<void> {
  if (estaAlDia(CARPETA_DE_LA_API)) return;
  const { codigo, salida } = await lanzarConElMotorComprobado(['generate']);
  if (codigo === 0) return;
  throw new RequisitoIncumplido(`El cliente de Prisma no se ha generado:\n${salida}`);
}

export async function ejecutarPrisma(
  argumentos: string[],
  opciones: { enLaTerminal?: boolean } = {},
): Promise<Resultado> {
  const variables = leerDirecciones(path.join(RAIZ_DEL_REPOSITORIO, '.env'), process.env);
  return lanzarConElMotorComprobado(argumentos, { ...opciones, variables });
}

async function lanzarConElMotorComprobado(
  argumentos: string[],
  opciones: OpcionesDeEjecucion = {},
): Promise<Resultado> {
  const motor = await prepararMotor(await leerMotorInstalado(), MOTOR_CONOCIDO, CARPETA_DEL_MOTOR);
  return ejecutar('pnpm', ['--filter', '@oficina/api', 'exec', 'prisma', ...argumentos], {
    ...opciones,
    variables: {
      ...opciones.variables,
      PRISMA_SCHEMA_ENGINE_BINARY: motor,
      CHECKPOINT_DISABLE: '1',
    },
  });
}

export function leerDirecciones(archivo: string, delSistema: Variables) {
  const delArchivo = parseEnv(leerSiExiste(archivo) ?? '');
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
