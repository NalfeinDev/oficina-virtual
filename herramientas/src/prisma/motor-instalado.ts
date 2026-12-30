import { createRequire } from 'node:module';
import path from 'node:path';

import { RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import type { Motor } from './motor.ts';

interface Motores {
  enginesVersion: string;
}

interface Plataforma {
  getBinaryTargetForCurrentPlatform: () => Promise<string>;
}

export async function leerMotorInstalado(): Promise<Motor> {
  const desdeLaApi = createRequire(path.join(RAIZ_DEL_REPOSITORIO, 'apps/api/package.json'));
  const desdePrisma = createRequire(desdeLaApi.resolve('prisma/package.json'));
  const desdeLosMotores = createRequire(desdePrisma.resolve('@prisma/engines'));

  const motores: Motores = desdePrisma('@prisma/engines');
  const plataforma: Plataforma = desdeLosMotores('@prisma/get-platform');
  return {
    version: motores.enginesVersion,
    plataforma: await plataforma.getBinaryTargetForCurrentPlatform(),
  };
}
