import { execFileSync } from 'node:child_process';
import { mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, beforeAll, expect, it, vi } from 'vitest';

import { listarCambios, listarPreparados } from './listar-cambios.ts';

const { carpeta } = vi.hoisted(() => ({ carpeta: { ruta: '' } }));
vi.mock(import('../ejecutar.ts'), async (original) => {
  const { ejecutar } = await original();
  return {
    RAIZ_DEL_REPOSITORIO: '',
    ejecutar: (programa, argumentos) => ejecutar(programa, ['-C', carpeta.ruta, ...argumentos]),
  };
});

const git = (...argumentos: string[]) =>
  execFileSync('git', ['-C', carpeta.ruta, ...argumentos], { stdio: 'ignore' });
const escribir = (archivo: string, texto: string) =>
  writeFileSync(path.join(carpeta.ruta, archivo), texto);
const SIN_LO_DE_ESTE_EQUIPO = [
  'user.name=Prueba',
  'user.email=prueba@ejemplo.test',
  'core.hooksPath=/dev/null',
  'commit.gpgsign=false',
].flatMap((opcion) => ['-c', opcion]);
const guardar = () => {
  git('add', '.');
  git(...SIN_LO_DE_ESTE_EQUIPO, 'commit', '-m', 'algo');
};

beforeAll(() => {
  for (const variable of Object.keys(process.env).filter((nombre) => nombre.startsWith('GIT_'))) {
    vi.stubEnv(variable, undefined);
  }
  carpeta.ruta = mkdtempSync(path.join(tmpdir(), 'oficina-cambios-'));
  git('init', '--initial-branch=main');
  escribir('igual.ts', 'igual');
  escribir('de-codigo.ts', 'se mueve');
  escribir('sin-guardar.ts', 'antes');
  guardar();
});
afterAll(() => {
  vi.unstubAllEnvs();
  rmSync(carpeta.ruta, { recursive: true });
});

it('en main sin tocar nada no hay cambios', async () => {
  expect(await listarCambios()).toEqual([]);
});

it('cuenta lo de la rama, lo que está a medias, lo nuevo y los dos nombres de lo movido', async () => {
  git('switch', '-c', 'rama');
  renameSync(path.join(carpeta.ruta, 'de-codigo.ts'), path.join(carpeta.ruta, 'a-texto.md'));
  guardar();
  escribir('sin-guardar.ts', 'después');
  escribir('señal nueva.ts', 'nuevo');

  expect((await listarCambios())?.toSorted()).toEqual([
    'a-texto.md',
    'de-codigo.ts',
    'señal nueva.ts',
    'sin-guardar.ts',
  ]);
});

it('si no encuentra la rama con la que comparar, no lo sabe', async () => {
  expect(await listarCambios('no-existe')).toBeUndefined();
});

it('de lo preparado para el commit también cuenta los dos nombres de lo movido', async () => {
  renameSync(path.join(carpeta.ruta, 'igual.ts'), path.join(carpeta.ruta, 'igual.md'));
  git('add', 'igual.ts', 'igual.md');

  expect(await listarPreparados()).toEqual(['igual.md', 'igual.ts']);
});

it('si no puede leer lo que está a medias, tampoco lo sabe', async () => {
  escribir('.git/index', 'roto');

  expect(await listarCambios()).toBeUndefined();
});

it('si Git no contesta, no da por bueno que solo haya documentos', async () => {
  const { ruta } = carpeta;
  carpeta.ruta = path.join(ruta, 'no-existe');

  expect(await listarPreparados()).toEqual([]);
  carpeta.ruta = ruta;
});
