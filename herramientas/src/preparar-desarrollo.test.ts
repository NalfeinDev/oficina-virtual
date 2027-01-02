import { rm } from 'node:fs/promises';

import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { levantarBase } from './base-de-datos.ts';
import { levantarBuzon } from './buzon.ts';
import { ejecutar } from './ejecutar.ts';
import { prepararDesarrollo } from './preparar-desarrollo.ts';
import { aplicarMigraciones, generarCliente } from './prisma/migraciones.ts';
import { RequisitoIncumplido } from './requisito-incumplido.ts';
import { comprobarPuertoLibre, leerEntornoLocal } from './requisitos.ts';

vi.mock(import('node:fs/promises'));
vi.mock(import('./base-de-datos.ts'));
vi.mock(import('./buzon.ts'));
vi.mock(import('./docker.ts'));
vi.mock(import('./prisma/migraciones.ts'));
vi.mock(import('./requisitos.ts'));
vi.mock(import('./ejecutar.ts'), () => ({
  RAIZ_DEL_REPOSITORIO: '/repo/',
  ejecutar: vi.fn<typeof ejecutar>(),
}));

let textos: string[];

beforeEach(() => {
  textos = [];
  vi.spyOn(process.stdout, 'write').mockImplementation((texto) => textos.push(String(texto)) > 0);
  vi.mocked(leerEntornoLocal).mockReturnValue({
    DIRECCION: '127.0.0.1',
    PUERTO: 3000,
    BD_PUERTO: 5440,
    BD_CONTRASENA_APP: 'inventada',
    CLAVES_DE_CIFRADO: { versionActual: 1, claves: new Map() },
    PIMIENTAS: { versionActual: 1, claves: new Map() },
    CORREO_SALIENTE: {
      servidor: '127.0.0.1',
      puerto: 1025,
      conTls: false,
      exigirStartTls: false,
    },
    CORREO_REMITENTE: 'oficina@ejemplo.test',
    CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
    NOMBRE_DE_CONTACTO: 'Leo',
    ORIGEN_PUBLICO: 'http://localhost:5173',
    PROXIES_DE_CONFIANZA: [],
  });
  vi.mocked(ejecutar).mockResolvedValue({ codigo: 0, salida: '' });
});
afterEach(() => {
  vi.resetAllMocks();
});

it('levanta la base, aplica las migraciones, genera el cliente, compila los contratos antes que la API y dice dónde abrir la web', async () => {
  await prepararDesarrollo();

  expect(levantarBase).toHaveBeenCalledWith(5440);
  expect(aplicarMigraciones).toHaveBeenCalledAfter(vi.mocked(levantarBase));
  expect(generarCliente).toHaveBeenCalledBefore(vi.mocked(ejecutar));
  expect(vi.mocked(ejecutar).mock.calls.map(([, argumentos]) => argumentos[1])).toEqual([
    '@oficina/contratos',
    '@oficina/api',
  ]);
  expect(levantarBuzon).toHaveBeenCalledOnce();
  expect(textos.at(-1)).toContain('http://localhost:5173');
  expect(textos.at(-1)).toContain('http://localhost:8025');
});

it('solo borra lo compilado para desarrollar', async () => {
  await prepararDesarrollo();

  expect(rm).toHaveBeenCalledExactlyOnceWith('/repo/apps/api/dist-desarrollo', expect.anything());
});

it('con un puerto ocupado no toca nada', async () => {
  vi.mocked(comprobarPuertoLibre).mockRejectedValue(new RequisitoIncumplido('Ocupado'));

  await expect(prepararDesarrollo()).rejects.toThrow('Ocupado');
  expect(levantarBase).not.toHaveBeenCalled();
  expect(rm).not.toHaveBeenCalled();
});

it('si los contratos no compilan, enseña el error y no sigue con la API', async () => {
  vi.mocked(ejecutar).mockResolvedValue({ codigo: 2, salida: 'falta un tipo' });

  await expect(prepararDesarrollo()).rejects.toThrow(
    '@oficina/contratos no compila. Corrígelo y repite:\nfalta un tipo',
  );
  expect(ejecutar).toHaveBeenCalledOnce();
});
