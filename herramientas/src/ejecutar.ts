import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const RAIZ_DEL_REPOSITORIO = fileURLToPath(new URL('../../', import.meta.url));

export interface Resultado {
  codigo: number | null;
  salida: string;
}

export function ejecutar(
  programa: string,
  argumentos: string[],
  opciones: { limiteEnMs?: number } = {},
): Promise<Resultado> {
  return new Promise((resolver) => {
    const proceso = spawn(programa, argumentos, {
      cwd: RAIZ_DEL_REPOSITORIO,
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: opciones.limiteEnMs,
    });
    let salida = '';
    const guardar = (trozo: string) => {
      salida += trozo;
    };
    proceso.stdout.setEncoding('utf8').on('data', guardar);
    proceso.stderr.setEncoding('utf8').on('data', guardar);
    proceso.on('error', (error) => resolver({ codigo: null, salida: error.message }));
    proceso.on('close', (codigo) => resolver({ codigo, salida: salida.trim() }));
  });
}
