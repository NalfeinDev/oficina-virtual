import { comprobarComentarios } from './comentarios/comentarios-prohibidos.ts';
import { type Parte, parteDePnpm } from './partes.ts';
import type { crearPartesMedidas } from './tiempos/partes-medidas.ts';

const PREPARACION = 'Contratos y cliente';
const COMPILACION = 'Compilación';

type PartesMedidas = ReturnType<typeof crearPartesMedidas>;

export const prepararYCompilar = (): Parte[] => [
  { nombre: 'Comentarios', ejecutar: comprobarComentarios },
  parteDePnpm(PREPARACION, ['preparar']),
  parteDePnpm(COMPILACION, ['-r', 'compilar:pruebas'], [PREPARACION]),
  parteDePnpm('Lint, formato y límites', ['revisar'], [PREPARACION]),
  parteDePnpm('Tipos', ['-r', '--workspace-concurrency=1', 'tipos'], [PREPARACION]),
];

export const unitarias = ({ deVitest }: PartesMedidas): Parte[] =>
  [
    { nombre: 'Unitarias de la web', paquete: '@oficina/web' },
    { nombre: 'Unitarias de la API', paquete: '@oficina/api' },
    { nombre: 'Unitarias de contratos', paquete: '@oficina/contratos' },
    { nombre: 'Unitarias de herramientas', paquete: '@oficina/herramientas' },
  ].map((parte) => deVitest({ ...parte, orden: 'test', despuesDe: [PREPARACION] }));

export const integracion = ({ deVitest }: PartesMedidas, archivos: string[] = []): Parte =>
  deVitest({
    nombre: 'Integración y seguridad',
    paquete: '@oficina/api',
    orden: 'test:api',
    despuesDe: [PREPARACION],
    archivos,
  });

export const extremoAExtremo = (
  { dePlaywright }: PartesMedidas,
  carriles: number,
  archivos: string[] = [],
): Parte =>
  dePlaywright({
    nombre: 'Extremo a extremo',
    paquete: '@oficina/web',
    orden: 'test:e2e',
    despuesDe: [COMPILACION],
    archivos,
    variables: { CARRILES: String(carriles) },
  });
