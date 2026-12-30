import type { VistaDeLaOficina } from './vista';

const PIXELES_POR_SEGUNDO = 700;
const ACERCAMIENTO_POR_SEGUNDO = 1.2;
const GIRO_POR_SEGUNDO = 0.5;
const CENTRO_DE_LA_VENTANA = { x: 0, y: 0 };

export type VistaConTeclas = Pick<VistaDeLaOficina, 'acercar' | 'desplazar' | 'girar'>;
export type Movimiento = (vista: VistaConTeclas, segundos: number) => void;

const desplazarHacia =
  (x: number, y: number): Movimiento =>
  (vista, segundos) =>
    vista.desplazar(-x * PIXELES_POR_SEGUNDO * segundos, -y * PIXELES_POR_SEGUNDO * segundos);

const acercarHacia =
  (sentido: number): Movimiento =>
  (vista, segundos) =>
    vista.acercar(sentido * ACERCAMIENTO_POR_SEGUNDO * segundos, CENTRO_DE_LA_VENTANA);

const girarHacia =
  (sentido: number): Movimiento =>
  (vista, segundos) =>
    vista.girar(sentido * GIRO_POR_SEGUNDO * segundos);

const MOVIMIENTOS = new Map([
  ['ArrowLeft', desplazarHacia(-1, 0)],
  ['ArrowRight', desplazarHacia(1, 0)],
  ['ArrowUp', desplazarHacia(0, -1)],
  ['ArrowDown', desplazarHacia(0, 1)],
  ['+', acercarHacia(1)],
  ['-', acercarHacia(-1)],
]);

const MOVIMIENTOS_CON_MAYUSCULAS = new Map([
  ['ArrowLeft', girarHacia(-1)],
  ['ArrowRight', girarHacia(1)],
]);

type Tecla = Pick<KeyboardEvent, 'key' | 'shiftKey'>;

export function buscarMovimiento({ key, shiftKey }: Tecla): Movimiento | undefined {
  return (shiftKey ? MOVIMIENTOS_CON_MAYUSCULAS.get(key) : undefined) ?? MOVIMIENTOS.get(key);
}
