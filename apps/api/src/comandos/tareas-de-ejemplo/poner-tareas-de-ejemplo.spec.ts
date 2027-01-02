import { beforeEach, expect, it, vi } from 'vitest';

import { ponerTareasDeEjemplo } from './poner-tareas-de-ejemplo.js';

const VARIABLES = {
  DIRECCION: '127.0.0.1',
  PUERTO: '3000',
  BD_CONTRASENA_APP: 'inventada',
  CLAVES_DE_CIFRADO: `1:${'a'.repeat(64)}`,
  PIMIENTAS: `1:${'b'.repeat(64)}`,
  CORREO_SALIENTE: 'smtp://127.0.0.1:1025',
  CORREO_REMITENTE: 'oficina@ejemplo.test',
  CORREO_DE_CONTACTO: 'ayuda@ejemplo.test',
  NOMBRE_DE_CONTACTO: 'Leo',
  ORIGEN_PUBLICO: 'http://localhost:5173',
};

const base = vi.hoisted(() => ({
  findMany: vi.fn<() => Promise<{ id: string }[]>>(),
  guardar: vi.fn<(usuariaId: string, cambios: { guardar: unknown[] }) => Promise<void>>(),
  desconectar: vi.fn<() => Promise<void>>(),
}));

vi.mock('../../infraestructura/prisma/prisma.service.js', () => ({
  PrismaService: class {
    usuaria = { findMany: base.findMany };
    $disconnect = base.desconectar;
  },
}));
vi.mock('../../modulos/tareas/guardar-tareas.service.js', () => ({
  GuardarTareasService: class {
    guardar = base.guardar;
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  base.findMany.mockResolvedValue([{ id: 'vera' }]);
});

async function ejecutar(variables: Record<string, string> = VARIABLES) {
  const dicho: string[] = [];
  const haIdoBien = await ponerTareasDeEjemplo(variables, (linea) => dicho.push(linea));
  return { haIdoBien, dicho: dicho.join('\n') };
}

it('las pone en la cuenta que no tiene ninguna', async () => {
  const { haIdoBien, dicho } = await ejecutar();

  expect(haIdoBien).toBe(true);
  expect(dicho).toMatch(/^Puestas \d+ tareas inventadas en 1 cuenta\.$/);
  expect(base.guardar).toHaveBeenCalledOnce();
  expect(base.guardar.mock.calls[0]?.[0]).toBe('vera');
  expect(base.desconectar).toHaveBeenCalledOnce();
});

it('si ya hay tareas, no las mezcla', async () => {
  base.findMany.mockResolvedValue([]);

  expect(await ejecutar()).toMatchObject({
    haIdoBien: true,
    dicho: expect.stringContaining('no mezclo'),
  });
  expect(base.guardar).not.toHaveBeenCalled();
});

it('fuera de desarrollo no toca la base', async () => {
  const { haIdoBien, dicho } = await ejecutar({
    ...VARIABLES,
    ORIGEN_PUBLICO: 'https://oficina.test',
    PROXIES_DE_CONFIANZA: '10.0.0.1',
  });

  expect(haIdoBien).toBe(false);
  expect(dicho).toContain('solo funciona en desarrollo');
  expect(base.findMany).not.toHaveBeenCalled();
});

it('si falla, lo dice y cierra la conexión', async () => {
  base.guardar.mockRejectedValueOnce(new Error('sin sitio'));

  expect(await ejecutar()).toMatchObject({
    haIdoBien: false,
    dicho: expect.stringContaining('sin sitio'),
  });
  expect(base.desconectar).toHaveBeenCalledOnce();
});
