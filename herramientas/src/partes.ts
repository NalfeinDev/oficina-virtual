import { ejecutar } from './ejecutar.ts';

export interface Parte {
  nombre: string;
  /** Partes que tienen que haber pasado antes de empezar esta. */
  despuesDe?: string[];
  ejecutar: () => Promise<{ codigo: number | null; salida: string }>;
}

export interface ParteTerminada {
  nombre: string;
  estado: 'bien' | 'mal' | 'sin ejecutar';
  duracionEnMs: number;
  salida: string;
}

const MS_POR_SEGUNDO = 1000;
const SIMBOLOS = { bien: '✔', mal: '✖', 'sin ejecutar': '–' } as const;

/** Una parte que consiste en lanzar una orden de pnpm. */
export function orden(nombre: string, argumentos: string[], despuesDe: string[] = []): Parte {
  return { nombre, despuesDe, ejecutar: () => ejecutar('pnpm', argumentos) };
}

/** Lo ejecuta todo, enseña lo que falle y el resumen, y deja el código de salida. */
export async function ejecutarYContar(partes: Parte[]): Promise<void> {
  const inicio = performance.now();
  const terminadas = await ejecutarPartes(partes, contar);
  escribir(`\n${redactarResumen(terminadas, performance.now() - inicio)}`);
  if (terminadas.some(({ estado }) => estado !== 'bien')) process.exitCode = 1;
}

function contar({ nombre, estado, salida }: ParteTerminada): void {
  if (estado === 'bien') escribir(`✔ ${nombre}`);
  else escribir(`\n✖ ${nombre}\n${salida}\n`);
}

function escribir(texto: string): void {
  process.stdout.write(`${texto}\n`);
}

/** Lanza a la vez todo lo que no depende de otra parte. */
export function ejecutarPartes(
  partes: Parte[],
  alTerminar: (parte: ParteTerminada) => void,
): Promise<ParteTerminada[]> {
  const enCurso = new Map<string, Promise<ParteTerminada>>();
  for (const parte of partes) {
    const previas = (parte.despuesDe ?? []).map((nombre) => {
      const previa = enCurso.get(nombre);
      if (!previa) throw new Error(`"${parte.nombre}" depende de "${nombre}", que no va antes.`);
      return previa;
    });
    enCurso.set(parte.nombre, ejecutarParte(parte, previas, alTerminar));
  }
  return Promise.all(enCurso.values());
}

async function ejecutarParte(
  { nombre, ejecutar: lanzar }: Parte,
  previas: Promise<ParteTerminada>[],
  alTerminar: (parte: ParteTerminada) => void,
): Promise<ParteTerminada> {
  const hanPasado = (await Promise.all(previas)).every(({ estado }) => estado === 'bien');
  if (!hanPasado) return { nombre, estado: 'sin ejecutar', duracionEnMs: 0, salida: '' };

  const inicio = performance.now();
  const { codigo, salida } = await lanzar();
  const terminada: ParteTerminada = {
    nombre,
    estado: codigo === 0 ? 'bien' : 'mal',
    duracionEnMs: performance.now() - inicio,
    salida,
  };
  alTerminar(terminada);
  return terminada;
}

export function redactarResumen(partes: ParteTerminada[], totalEnMs: number): string {
  const ancho = Math.max(...partes.map(({ nombre }) => nombre.length));
  const lineas = partes.map(({ nombre, estado, duracionEnMs }) => {
    const detalle = estado === 'sin ejecutar' ? estado : enSegundos(duracionEnMs);
    return `  ${SIMBOLOS[estado]} ${nombre.padEnd(ancho)}  ${detalle}`;
  });
  const fallos = partes.filter(({ estado }) => estado !== 'bien').length;
  const final = fallos === 0 ? 'Todo en verde' : `No ha pasado: ${fallos} de ${partes.length}`;
  return ['Resumen', ...lineas, '', `${final} en ${enSegundos(totalEnMs)}`].join('\n');
}

function enSegundos(ms: number): string {
  return `${(ms / MS_POR_SEGUNDO).toFixed(1).replace('.', ',')} s`;
}
