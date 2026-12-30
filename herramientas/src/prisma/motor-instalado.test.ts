import { expect, it } from 'vitest';

import { MOTOR_CONOCIDO } from './huellas.ts';
import { leerMotorInstalado } from './motor-instalado.ts';

it('las huellas guardadas son las de la versión de Prisma instalada y cubren este equipo', async () => {
  const { version, plataforma } = await leerMotorInstalado();

  expect(version).toBe(MOTOR_CONOCIDO.version);
  expect(Object.keys(MOTOR_CONOCIDO.huellas)).toContain(plataforma);
});
