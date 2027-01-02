import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest';

import ApuntarRepetidas from './apuntar-repetidas.ts';
import type { PruebaDeNavegador } from './contar-repetidas.ts';

const CARPETA = mkdtempSync(path.join(tmpdir(), 'oficina-'));
const RESUMEN = path.join(CARPETA, 'resumen.md');

const crearPrueba = (titulo: string, resultado: string): PruebaDeNavegador => ({
  outcome: () => resultado,
  titlePath: () => ['', 'webkit', 'recorridos.spec.ts', titulo],
});

function acabarCon(...pruebas: PruebaDeNavegador[]) {
  const informe = new ApuntarRepetidas();
  informe.onBegin(undefined, { allTests: () => pruebas });
  informe.onEnd();
  return readFileSync(RESUMEN, 'utf8');
}

beforeEach(() => {
  writeFileSync(RESUMEN, 'Lo de antes\n');
  vi.stubEnv('GITHUB_STEP_SUMMARY', RESUMEN);
});
afterEach(() => {
  vi.unstubAllEnvs();
});
afterAll(() => rmSync(CARPETA, { recursive: true }));

it('apunta solo las que han pasado a la segunda, sin borrar lo que hubiera', () => {
  const resumen = acabarCon(
    crearPrueba('abre el panel', 'flaky'),
    crearPrueba('cierra el panel', 'expected'),
    crearPrueba('entra', 'unexpected'),
  );

  expect(resumen).toBe(
    'Lo de antes\n### Pruebas que han pasado a la segunda\n\n' +
      '- webkit › recorridos.spec.ts › abre el panel\n\n',
  );
});

it('si todas pasan a la primera, no añade nada', () => {
  expect(acabarCon(crearPrueba('entra', 'expected'))).toBe('Lo de antes\n');
});

it('fuera de GitHub no hay resumen que escribir', () => {
  vi.stubEnv('GITHUB_STEP_SUMMARY', undefined);

  expect(acabarCon(crearPrueba('entra', 'flaky'))).toBe('Lo de antes\n');
});

it('no escribe en la terminal, para que se siga viendo la lista', () => {
  expect(new ApuntarRepetidas().printsToStdio()).toBe(false);
});
