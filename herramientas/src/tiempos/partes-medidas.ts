import path from 'node:path';

import { RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import { leerSiExiste } from '../leer-si-existe.ts';
import { type Parte, parteDePnpm } from '../partes.ts';
import { type Formato, leerPruebasMedidas, type PruebaMedida } from './pruebas-medidas.ts';

const APUNTAR_REPETIDAS = path.join(
  RAIZ_DEL_REPOSITORIO,
  'herramientas/src/repetidas/apuntar-repetidas.ts',
);

interface ParteMedida {
  nombre: string;
  paquete: string;
  orden: string;
  despuesDe: string[];
  archivos?: string[];
  variables?: Record<string, string>;
}

export function crearPartesMedidas(carpeta: string) {
  const informes: { formato: Formato; archivo: string }[] = [];

  const apuntarInforme = (formato: Formato): string => {
    const archivo = path.join(carpeta, `${informes.length}.json`);
    informes.push({ formato, archivo });
    return archivo;
  };

  return {
    deVitest: ({ nombre, paquete, orden, despuesDe, archivos = [] }: ParteMedida): Parte => {
      const informe = ['--reporter=default', '--reporter=json'];
      const salida = `--outputFile.json=${apuntarInforme('vitest')}`;
      const argumentos = ['--filter', paquete, orden, ...informe, salida, ...archivos];
      return parteDePnpm(nombre, argumentos, despuesDe);
    },
    dePlaywright: (parte: ParteMedida): Parte => {
      const { nombre, paquete, orden, despuesDe, archivos = [], variables } = parte;
      return parteDePnpm(
        nombre,
        ['--filter', paquete, orden, `--reporter=list,json,${APUNTAR_REPETIDAS}`, ...archivos],
        despuesDe,
        { ...variables, PLAYWRIGHT_JSON_OUTPUT_FILE: apuntarInforme('playwright') },
      );
    },
    leerTiempos: (): PruebaMedida[] =>
      informes.flatMap(({ formato, archivo }) => {
        const texto = leerSiExiste(archivo);
        return texto ? leerPruebasMedidas(formato, texto, RAIZ_DEL_REPOSITORIO) : [];
      }),
  };
}
