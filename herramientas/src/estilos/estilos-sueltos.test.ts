import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterAll, describe, expect, it, vi } from 'vitest';

import { ejecutar, RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import { buscarEstilosSueltos, comprobarEstilos } from './estilos-sueltos.ts';

vi.mock(import('../ejecutar.ts'), () => ({
  RAIZ_DEL_REPOSITORIO: mkdtempSync(path.join(tmpdir(), 'oficina-')),
  ejecutar: vi.fn<typeof ejecutar>(),
}));

const COMPONENTE = 'apps/web/src/acceso/Una.tsx';
const CARTA = 'apps/api/src/infraestructura/correo-saliente/estilos.ts';
const buscar = (contenido: string, archivo = COMPONENTE) =>
  buscarEstilosSueltos(archivo, contenido).map(({ texto }) => texto);

describe('estilos sueltos en la web', () => {
  it.each([
    'gap-3',
    '-mx-5',
    'mt-0.5',
    'p-[13px]',
    'space-y-7',
    'rounded',
    'rounded-lg',
    'rounded-t-[10px]',
    'text-4xl',
    'text-[2.125rem]',
    'bg-black',
    'text-white',
    'border-red-500',
    'bg-[#fff]',
    'strokeWidth=',
  ])('avisa de %s', (clase) => {
    expect(buscar(`<p className="flex ${clase} grow" />`)).toEqual([clase]);
  });

  it('avisa aunque la clase dependa del tamaño de la pantalla', () => {
    expect(buscar('className="lateral:p-3 dark:hover:bg-black/45"')).toEqual(['p-3', 'bg-black']);
  });

  it('avisa de un color escrito a mano', () => {
    expect(buscar("const COLOR = '#ff0000';")).toEqual(["'#ff0000'"]);
    expect(buscar('const COLOR = "rgb(0 0 0 / 0.5)";')).toEqual(['"rgb(0 0 0 / 0.5)"']);
  });

  it.each([
    'gap-1 gap-2 p-4 px-6 py-8 mt-12 m-0 mx-auto p-margen',
    'rounded-base rounded-t-cristal rounded-full',
    'text-detalle text-pagina text-xs text-base text-3xl text-tinta text-center',
    'bg-principal/45 border-filo fill-white fill-black',
    'grid-rows-[0_2rem_auto] top-24 w-72 pulsar-3',
  ])('deja pasar %s', (clases) => {
    expect(buscar(`className="${clases}"`)).toEqual([]);
  });

  it('dice la línea', () => {
    expect(buscarEstilosSueltos(COMPONENTE, 'uno\ndos\n"gap-3"')).toEqual([
      { linea: 3, texto: 'gap-3' },
    ]);
  });

  it('los colores de la luz de la escena van con la escena', () => {
    expect(buscar("const LUZ = '#fff0dc';", 'apps/web/src/oficina/escena/Luces.tsx')).toEqual([]);
  });
});

describe('estilos sueltos en los correos', () => {
  it('avisa de los espacios y los radios', () => {
    expect(buscar("'padding:14px 16px;margin:0 0 10px;border-radius:14px'", CARTA)).toEqual([
      'padding:14px 16px',
      'margin:0 0 10px',
      'border-radius:14px',
    ]);
  });

  it('deja pasar los múltiplos de 8', () => {
    expect(buscar("'padding:0 0 16px;margin:0 auto;border-radius:16px'", CARTA)).toEqual([]);
  });
});

describe('repaso de todo el repositorio', () => {
  const listar = vi.mocked(ejecutar);
  mkdirSync(path.join(RAIZ_DEL_REPOSITORIO, 'apps/web/src/acceso'), { recursive: true });
  writeFileSync(path.join(RAIZ_DEL_REPOSITORIO, COMPONENTE), '"gap-3"');
  afterAll(() => rmSync(RAIZ_DEL_REPOSITORIO, { recursive: true }));

  it('dice dónde está cada uno y qué hacer', async () => {
    listar.mockResolvedValue({ codigo: 0, salida: `${COMPONENTE}\0README.md\0` });
    const { codigo, salida } = await comprobarEstilos();

    expect(codigo).toBe(1);
    expect(salida).toContain(`${COMPONENTE}:1: gap-3\n\nLos espacios van de 8 en 8`);
  });

  it('las pruebas pueden usar lo que quieran', async () => {
    listar.mockResolvedValue({ codigo: 0, salida: 'apps/web/src/acceso/Una.test.tsx\0' });

    expect((await comprobarEstilos()).codigo).toBe(0);
  });
});
