import { ejecutar } from '../ejecutar.ts';

export interface Modulo {
  source: string;
  dependencies: { resolved: string; dynamic: boolean }[];
}

const ENTRADA_DE_LA_WEB = 'apps/web/src/main.tsx';
const CODIGO_DE_LA_WEB = 'apps/web/src/';
const ES_UNA_PAGINA = /\/(Pagina\w+)\.tsx$/;
const ES_UNA_PRUEBA = /\.(test|spec)\.tsx?$/;
const LEER_DEPENDENCIAS = ['exec', 'depcruise', '--output-type', 'json'];
const DONDE = ['apps', 'packages', 'herramientas'];

export async function leerDependencias(): Promise<Modulo[] | undefined> {
  const { codigo, salida } = await ejecutar('pnpm', [...LEER_DEPENDENCIAS, ...DONDE]);
  if (codigo !== 0) return undefined;
  const { modules }: { modules: Modulo[] } = JSON.parse(salida);
  return modules;
}

export function buscarQuienLoUsa(archivo: string, modulos: Modulo[]): Set<string> {
  const usan = new Set([archivo]);
  for (const usado of usan) {
    for (const { source, dependencies } of modulos) {
      if (dependencies.some(({ resolved }) => resolved === usado)) usan.add(source);
    }
  }
  return usan;
}

export function buscarPaginas(archivo: string, modulos: Modulo[]): string[] | 'todas' {
  if (!modulos.some(({ source }) => source === archivo)) return 'todas';
  const paginas = new Set<string>();
  const usan = new Set([archivo]);
  for (const usado of usan) {
    if (usado === ENTRADA_DE_LA_WEB || !usado.startsWith(CODIGO_DE_LA_WEB)) return 'todas';
    for (const { source, dependencies } of modulos) {
      const uso = dependencies.find(({ resolved }) => resolved === usado);
      if (!uso || ES_UNA_PRUEBA.test(source)) continue;
      const pagina = uso.dynamic ? ES_UNA_PAGINA.exec(usado)?.[1] : undefined;
      if (pagina) paginas.add(pagina);
      else usan.add(source);
    }
  }
  return [...paginas];
}
