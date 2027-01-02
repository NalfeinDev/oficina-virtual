import { fileURLToPath } from 'node:url';

import ts from 'typescript';
import { expect, it } from 'vitest';

const CARPETA_API = fileURLToPath(new URL('../../', import.meta.url));
const EJEMPLOS = /\/comandos\/(?:correos|tareas)-de-ejemplo\//;

function listarLoQueCompila(configuracion: string): string[] {
  const { config } = ts.readConfigFile(`${CARPETA_API}${configuracion}`, (archivo) =>
    ts.sys.readFile(archivo),
  );
  const { fileNames, options } = ts.parseJsonConfigFileContent(config, ts.sys, CARPETA_API);
  return ts
    .createProgram(fileNames, options)
    .getSourceFiles()
    .map(({ fileName }) => fileName);
}

const deEjemplo = (configuracion: string) =>
  listarLoQueCompila(configuracion).filter((archivo) => EJEMPLOS.test(archivo));

it('los correos y las tareas de ejemplo se compilan en desarrollo, y nunca con lo de producción', () => {
  expect(deEjemplo('tsconfig.build.json')).toEqual([]);
  expect(deEjemplo('tsconfig.desarrollo.json')).toEqual(
    expect.arrayContaining([
      expect.stringContaining('correos-de-ejemplo/main.ts'),
      expect.stringContaining('tareas-de-ejemplo/main.ts'),
    ]),
  );
}, 30_000);
