import { existsSync } from 'node:fs';
import path from 'node:path';

import { PAGINAS_DE_CADA_RECORRIDO } from '../../../apps/web/e2e/apoyo/paginas-de-cada-recorrido.ts';
import { RAIZ_DEL_REPOSITORIO } from '../ejecutar.ts';
import { leerDependencias } from './dependencias.ts';
import { type Eleccion, elegirPruebas, type PruebasElegidas } from './elegir-pruebas.ts';
import { listarCambios } from './listar-cambios.ts';

const TODAS: PruebasElegidas = { integracion: 'todas', recorridos: 'todas' };

export async function elegirLoCambiado(): Promise<PruebasElegidas> {
  const [cambios, modulos] = await Promise.all([listarCambios(), leerDependencias()]);
  if (!cambios || !modulos) return TODAS;

  const { integracion, recorridos } = elegirPruebas(cambios, {
    modulos,
    paginasDeCadaRecorrido: PAGINAS_DE_CADA_RECORRIDO,
  });
  return {
    integracion: quitarBorradas('apps/api', integracion),
    recorridos: quitarBorradas('apps/web', recorridos),
  };
}

function quitarBorradas(carpeta: string, eleccion: Eleccion): Eleccion {
  if (eleccion === 'todas') return eleccion;
  return eleccion.filter((archivo) =>
    existsSync(path.join(RAIZ_DEL_REPOSITORIO, carpeta, archivo)),
  );
}
