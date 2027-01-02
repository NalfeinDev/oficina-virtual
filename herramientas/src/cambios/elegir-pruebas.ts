import { buscarPaginas, buscarQuienLoUsa, type Modulo } from './dependencias.ts';

export type Eleccion = 'todas' | string[];

export interface PruebasElegidas {
  integracion: Eleccion;
  recorridos: Eleccion;
}

export interface LoQueSeSabe {
  modulos: Modulo[];
  paginasDeCadaRecorrido: Record<string, string[]>;
}

const NO_CAMBIAN_LO_QUE_SE_EJECUTA = [
  /\.md$/,
  /^imagenes\//,
  /^\.git(hub|hooks)\//,
  /^(\.gitignore|\.prettier\w+(\.json)?|\.oxlintrc\.json|\.dependency-cruiser\.js|package\.json)$/,
  /^(apps|packages)\/\w+\/src\/.+\.(test|spec)\.tsx?$/,
  /\/vitest\.config\.ts$/,
];
const HERRAMIENTAS = /^herramientas\//;
const HERRAMIENTAS_QUE_USAN_LAS_PRUEBAS = [
  'herramientas/src/prisma.ts',
  'herramientas/src/generar-cliente.ts',
];
const WEB = /^apps\/web\//;
const CODIGO_DE_LA_WEB = /^apps\/web\/src\//;
const PRUEBA_DE_INTEGRACION = /^apps\/api\/(pruebas\/(?:integracion|seguridad)\/.+\.spec\.ts)$/;
const PRUEBAS_DE_LA_API = /^apps\/api\/pruebas\//;
const RECORRIDO = /^apps\/web\/(e2e\/[^/]+\.spec\.ts)$/;
const APOYO_DE_LOS_RECORRIDOS = /^apps\/web\/e2e\/apoyo\/.+\.ts$/;

export function elegirPruebas(cambios: string[], loQueSeSabe: LoQueSeSabe): PruebasElegidas {
  const conEfecto = cambios.filter((archivo) => puedeCambiarAlgo(archivo, loQueSeSabe));
  return {
    integracion: juntar(conEfecto.map(elegirIntegracion)),
    recorridos: juntar(conEfecto.map((archivo) => elegirRecorridos(archivo, loQueSeSabe))),
  };
}

function puedeCambiarAlgo(archivo: string, { modulos }: LoQueSeSabe): boolean {
  if (NO_CAMBIAN_LO_QUE_SE_EJECUTA.some((patron) => patron.test(archivo))) return false;
  if (!HERRAMIENTAS.test(archivo)) return true;
  const quienLoUsa = buscarQuienLoUsa(archivo, modulos);
  return HERRAMIENTAS_QUE_USAN_LAS_PRUEBAS.some((herramienta) => quienLoUsa.has(herramienta));
}

function elegirIntegracion(archivo: string): Eleccion {
  if (WEB.test(archivo)) return [];
  const prueba = PRUEBA_DE_INTEGRACION.exec(archivo)?.[1];
  return prueba ? [prueba] : 'todas';
}

function elegirRecorridos(archivo: string, loQueSeSabe: LoQueSeSabe): Eleccion {
  if (PRUEBAS_DE_LA_API.test(archivo)) return [];
  const recorrido = RECORRIDO.exec(archivo)?.[1];
  if (recorrido) return [recorrido];
  if (APOYO_DE_LOS_RECORRIDOS.test(archivo)) return elegirPorSuApoyo(archivo, loQueSeSabe);
  if (CODIGO_DE_LA_WEB.test(archivo)) return elegirPorSusPaginas(archivo, loQueSeSabe);
  return 'todas';
}

function elegirPorSuApoyo(archivo: string, { modulos }: LoQueSeSabe): Eleccion {
  const quienLoUsa = [...buscarQuienLoUsa(archivo, modulos)];
  const recorridos = quienLoUsa.flatMap((usa) => RECORRIDO.exec(usa)?.[1] ?? []);
  return recorridos.length > 0 ? recorridos : 'todas';
}

function elegirPorSusPaginas(archivo: string, loQueSeSabe: LoQueSeSabe): Eleccion {
  const { modulos, paginasDeCadaRecorrido } = loQueSeSabe;
  const paginas = buscarPaginas(archivo, modulos);
  if (paginas === 'todas') return 'todas';
  if (paginas.length === 0) return [];
  return modulos.flatMap(({ source }) => {
    const recorrido = RECORRIDO.exec(source)?.[1];
    if (!recorrido) return [];
    const visitadas = paginasDeCadaRecorrido[recorrido.replace('e2e/', '')];
    return !visitadas || visitadas.some((pagina) => paginas.includes(pagina)) ? [recorrido] : [];
  });
}

function juntar(elecciones: Eleccion[]): Eleccion {
  const archivos = new Set<string>();
  for (const eleccion of elecciones) {
    if (eleccion === 'todas') return 'todas';
    for (const archivo of eleccion) archivos.add(archivo);
  }
  return [...archivos].toSorted();
}
