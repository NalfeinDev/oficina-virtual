import { ejecutar } from './ejecutar.ts';
import { escribir } from './escribir.ts';

export interface Parte {
  nombre: string;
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

export function parteDePnpm(
  nombre: string,
  argumentos: string[],
  despuesDe: string[] = [],
  variables: Record<string, string> = {},
): Parte {
  return { nombre, despuesDe, ejecutar: () => ejecutar('pnpm', argumentos, { variables }) };
}

export async function ejecutarYContar(partes: Parte[], aLaVez = 1): Promise<number> {
  const inicio = performance.now();
  const terminadas = await ejecutarPartes(partes, contar, aLaVez);
  const totalEnMs = performance.now() - inicio;
  escribir(`\n${redactarResumen(terminadas, totalEnMs)}`);
  if (terminadas.some(({ estado }) => estado !== 'bien')) process.exitCode = 1;
  return totalEnMs;
}

function contar({ nombre, estado, salida }: ParteTerminada): void {
  if (estado === 'bien') escribir(`✔ ${nombre}`);
  else escribir(`\n✖ ${nombre}\n${salida}\n`);
}

export async function ejecutarPartes(
  partes: Parte[],
  alTerminar: (parte: ParteTerminada) => void,
  aLaVez = 1,
): Promise<ParteTerminada[]> {
  comprobarElOrden(partes);
  const turnos = repartirTurnos(aLaVez);
  const enMarcha = new Map<string, Promise<ParteTerminada>>();
  for (const parte of partes) {
    const previas = (parte.despuesDe ?? []).flatMap((nombre) => enMarcha.get(nombre) ?? []);
    enMarcha.set(
      parte.nombre,
      Promise.all(previas).then((hechas) =>
        hechas.every(({ estado }) => estado === 'bien')
          ? turnos(() => ejecutarParte(parte, alTerminar))
          : { nombre: parte.nombre, estado: 'sin ejecutar', duracionEnMs: 0, salida: '' },
      ),
    );
  }
  return Promise.all(enMarcha.values());
}

function comprobarElOrden(partes: Parte[]): void {
  const anteriores = new Set<string>();
  for (const { nombre, despuesDe = [] } of partes) {
    const queFalta = despuesDe.find((previa) => !anteriores.has(previa));
    if (queFalta) throw new Error(`"${nombre}" depende de "${queFalta}", que no va antes.`);
    anteriores.add(nombre);
  }
}

function repartirTurnos(aLaVez: number) {
  let libres = aLaVez;
  const cola: (() => void)[] = [];

  return async <T>(tarea: () => Promise<T>): Promise<T> => {
    if (libres === 0) await new Promise<void>((avanzar) => cola.push(avanzar));
    else libres -= 1;
    try {
      return await tarea();
    } finally {
      const siguiente = cola.shift();
      if (siguiente) siguiente();
      else libres += 1;
    }
  };
}

async function ejecutarParte(
  { nombre, ejecutar: lanzar }: Parte,
  alTerminar: (parte: ParteTerminada) => void,
): Promise<ParteTerminada> {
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

export function enSegundos(ms: number): string {
  return `${(ms / MS_POR_SEGUNDO).toFixed(1).replace('.', ',')} s`;
}
