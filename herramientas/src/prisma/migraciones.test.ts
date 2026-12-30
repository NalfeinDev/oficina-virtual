import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { ejecutar } from '../ejecutar.ts';
import { RequisitoIncumplido } from '../requisito-incumplido.ts';
import { aplicarMigraciones, ejecutarPrisma, leerDirecciones } from './migraciones.ts';
import { leerMotorInstalado } from './motor-instalado.ts';
import { prepararMotor } from './motor.ts';

vi.mock(import('./motor.ts'));
vi.mock(import('./motor-instalado.ts'));
vi.mock(import('../ejecutar.ts'), () => ({
  RAIZ_DEL_REPOSITORIO: '/repo/',
  ejecutar: vi.fn<typeof ejecutar>(),
}));

beforeEach(() => {
  vi.stubEnv('BD_CONTRASENA_MIGRACIONES', 'inventada');
  vi.stubEnv('BD_PUERTO', '5440');
  vi.mocked(leerMotorInstalado).mockResolvedValue({ version: 'v1', plataforma: 'fedora' });
  vi.mocked(prepararMotor).mockResolvedValue('/motor-comprobado');
  vi.mocked(ejecutar).mockResolvedValue({ codigo: 0, salida: '' });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it('Prisma usa el motor comprobado y la base local', async () => {
  await aplicarMigraciones();

  expect(ejecutar).toHaveBeenCalledExactlyOnceWith(
    'pnpm',
    ['--filter', '@oficina/api', 'exec', 'prisma', 'migrate', 'deploy'],
    {
      variables: {
        BD_URL_MIGRACIONES: 'postgresql://oficina_migraciones:inventada@127.0.0.1:5440/oficina',
        BD_URL_SOMBRA: 'postgresql://oficina_migraciones:inventada@127.0.0.1:5440/oficina_sombra',
        PRISMA_SCHEMA_ENGINE_BINARY: '/motor-comprobado',
        CHECKPOINT_DISABLE: '1',
      },
    },
  );
});

it('si el motor no pasa la comprobación, Prisma no se ejecuta', async () => {
  vi.mocked(prepararMotor).mockRejectedValue(new RequisitoIncumplido('Otro motor'));

  await expect(ejecutarPrisma(['migrate', 'dev'])).rejects.toThrow('Otro motor');
  expect(ejecutar).not.toHaveBeenCalled();
});

it('si una migración falla, enseña el error', async () => {
  vi.mocked(ejecutar).mockResolvedValue({ codigo: 1, salida: 'falta una tabla' });

  await expect(aplicarMigraciones()).rejects.toThrow(
    'Las migraciones no se han aplicado:\nfalta una tabla',
  );
});

it('lo que hay en el sistema manda sobre el .env', async () => {
  const carpeta = await mkdtemp(path.join(tmpdir(), 'entorno-'));
  const archivo = path.join(carpeta, '.env');
  await writeFile(archivo, 'BD_CONTRASENA_MIGRACIONES=del/archivo\nBD_PUERTO=5441\n');

  expect(leerDirecciones(archivo, {}).BD_URL_MIGRACIONES).toContain(
    ':del%2Farchivo@127.0.0.1:5441',
  );
  expect(leerDirecciones(archivo, { BD_PUERTO: '6000' }).BD_URL_SOMBRA).toContain(':6000/');
  await rm(carpeta, { recursive: true });
});

it('sin puerto usa el de siempre, y sin contraseña lo explica', () => {
  const contrasena = { BD_CONTRASENA_MIGRACIONES: 'inventada' };

  expect(leerDirecciones('/no-existe', contrasena).BD_URL_MIGRACIONES).toContain(':5433/');
  expect(() => leerDirecciones('/no-existe', {})).toThrow('Falta BD_CONTRASENA_MIGRACIONES');
});
