import type { Movimiento, VistaConTeclas } from './teclas';
import { SEGUNDOS_DEL_PRIMER_FOTOGRAMA } from './vista';

const SEGUNDOS_DE_UN_TOQUE = 0.1;

interface Pulsacion {
  mover: Movimiento;
  segundos: number;
  estaSoltada: boolean;
}

export type Teclado = ReturnType<typeof crearTeclado>;

export function crearTeclado(vista: VistaConTeclas) {
  const pulsaciones = new Map<string, Pulsacion>();

  return {
    pulsar(tecla: string, mover: Movimiento) {
      const pulsacion = pulsaciones.get(tecla);
      if (pulsacion && !pulsacion.estaSoltada) return;
      pulsaciones.set(tecla, { mover, segundos: 0, estaSoltada: false });
    },
    soltar(tecla: string) {
      const pulsacion = pulsaciones.get(tecla);
      if (pulsacion) pulsacion.estaSoltada = true;
    },
    soltarTodas: () => pulsaciones.clear(),
    avanzar(segundos: number): boolean {
      for (const [tecla, pulsacion] of pulsaciones) {
        if (pulsacion.estaSoltada && pulsacion.segundos >= SEGUNDOS_DE_UN_TOQUE) {
          pulsaciones.delete(tecla);
          continue;
        }
        const transcurrido = pulsacion.segundos === 0 ? SEGUNDOS_DEL_PRIMER_FOTOGRAMA : segundos;
        pulsacion.mover(vista, transcurrido);
        pulsacion.segundos += transcurrido;
      }
      return pulsaciones.size > 0;
    },
  };
}
