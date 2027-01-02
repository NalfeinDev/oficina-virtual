import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { decidirCuantasALaVez } from '../cuantas-a-la-vez.ts';
import { ejecutar } from '../ejecutar.ts';
import { escribir } from '../escribir.ts';
import type { Parte } from '../partes.ts';
import { avisarSiTardaDemasiado } from './contar-tiempos.ts';
import { crearPartesMedidas } from './partes-medidas.ts';
import { verificarConTiempos } from './verificar-con-tiempos.ts';

vi.mock(import('../ejecutar.ts'), async (original) => ({
  ...(await original()),
  ejecutar: vi.fn<typeof ejecutar>(() => Promise.resolve({ codigo: 0, salida: '' })),
}));
vi.mock(import('../escribir.ts'), () => ({ escribir: vi.fn<typeof escribir>() }));
vi.mock(import('../cuantas-a-la-vez.ts'), () => ({
  decidirCuantasALaVez: vi.fn<typeof decidirCuantasALaVez>(() => 1),
}));
vi.mock(import('./contar-tiempos.ts'), async (original) => ({
  ...(await original()),
  avisarSiTardaDemasiado: vi.fn<typeof avisarSiTardaDemasiado>(),
}));

const carpeta = mkdtempSync(path.join(tmpdir(), 'oficina-'));
afterAll(() => rmSync(carpeta, { recursive: true }));
beforeEach(() => vi.clearAllMocks());

const DE_LA_API = { nombre: 'Api', paquete: '@oficina/api', orden: 'test:api', despuesDe: [] };
const DE_LA_WEB = { nombre: 'Web', paquete: '@oficina/web', orden: 'test:e2e', despuesDe: ['Api'] };

const PARTE: Parte = {
  nombre: 'Algo',
  ejecutar: () => Promise.resolve({ codigo: 0, salida: '' }),
};
const leerPantalla = () =>
  vi
    .mocked(escribir)
    .mock.calls.map(([texto]) => texto)
    .join('\n');

describe('crearPartesMedidas', () => {
  it('a Vitest le pide el informe aparte y le pasa los archivos', async () => {
    const parte = crearPartesMedidas(carpeta).deVitest({ ...DE_LA_API, archivos: ['a.spec.ts'] });
    await parte.ejecutar();

    const argumentos = vi.mocked(ejecutar).mock.calls[0]?.[1];
    expect(argumentos?.slice(0, 3)).toEqual(['--filter', '@oficina/api', 'test:api']);
    expect(argumentos).toContain(`--outputFile.json=${path.join(carpeta, '0.json')}`);
    expect(argumentos?.at(-1)).toBe('a.spec.ts');
  });

  it('a Playwright le dice dónde dejar el informe, sin perder las demás variables', async () => {
    const partes = crearPartesMedidas(carpeta);
    partes.deVitest(DE_LA_API);
    const parte = partes.dePlaywright({ ...DE_LA_WEB, variables: { CARRILES: '2' } });
    await parte.ejecutar();

    expect(parte.despuesDe).toEqual(['Api']);
    expect(vi.mocked(ejecutar).mock.calls[0]?.[1]).toContainEqual(
      expect.stringMatching(/^--reporter=list,json,.*apuntar-repetidas\.ts$/),
    );
    expect(vi.mocked(ejecutar).mock.calls[0]?.[2]).toEqual({
      variables: { CARRILES: '2', PLAYWRIGHT_JSON_OUTPUT_FILE: path.join(carpeta, '1.json') },
    });
  });

  it('lee los tiempos de las partes que han dejado informe', () => {
    const partes = crearPartesMedidas(carpeta);
    partes.deVitest(DE_LA_API);
    partes.dePlaywright(DE_LA_WEB);
    writeFileSync(
      path.join(carpeta, '0.json'),
      JSON.stringify({
        testResults: [
          { name: '/a.spec.ts', assertionResults: [{ fullName: 'suma', duration: 1500 }] },
        ],
      }),
    );

    expect(partes.leerTiempos()).toMatchObject([{ duracionEnMs: 1500 }]);
  });
});

describe('verificarConTiempos', () => {
  it.each([
    [1, 'De una en una.'],
    [2, 'Hasta 2 a la vez.'],
  ] as const)('con sitio para %i lo dice y lo cumple', async (aLaVez, texto) => {
    vi.mocked(decidirCuantasALaVez).mockReturnValueOnce(aLaVez);
    const elegir = vi.fn<() => Parte[]>(() => [PARTE]);

    await verificarConTiempos(elegir);

    expect(elegir).toHaveBeenCalledWith(expect.anything(), aLaVez);
    expect(leerPantalla()).toContain(texto);
  });

  it('si tarda demasiado avisa, sin fallar', async () => {
    vi.mocked(avisarSiTardaDemasiado).mockReturnValueOnce('Ha tardado mucho');

    await verificarConTiempos(() => [PARTE]);

    expect(leerPantalla()).toContain('Ha tardado mucho');
    expect(process.exitCode).toBeUndefined();
  });
});
