import { expect, inject, it } from 'vitest';

import { ejecutarPrisma } from '../prisma.js';

const LIMITE_EN_MS = 30_000;

it(
  'las migraciones, desde una base vacía, dejan las tablas que describe el esquema',
  async () => {
    const { puerto, contrasenas } = inject('baseDePruebas');
    const comparar = [
      'migrate',
      'diff',
      '--from-migrations=prisma/migrations',
      '--to-schema=prisma/schema.prisma',
      '--exit-code',
    ];

    await expect(
      ejecutarPrisma(comparar, puerto, contrasenas.oficina_migraciones),
    ).resolves.toBeUndefined();
  },
  LIMITE_EN_MS,
);
