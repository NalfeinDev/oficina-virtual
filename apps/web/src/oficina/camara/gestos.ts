import { calcularAcercamientoDeDedos, calcularAcercamientoDeRueda } from './acercamiento';
import type { PuntoDePantalla } from './suelo';
import type { VistaDeLaOficina } from './vista';

const GIRO_POR_PIXEL = 0.002;

const BOTON_IZQUIERDO = 1;
const BOTON_DERECHO = 2;

interface Lienzo {
  elemento: HTMLElement;
  leerRecuadro: () => { top: number; left: number; width: number; height: number };
}

export function escucharGestos(
  { elemento, leerRecuadro }: Lienzo,
  vista: Pick<VistaDeLaOficina, 'acercar' | 'desplazar' | 'girar'>,
  alMover: () => void,
): () => void {
  const punteros = new Map<number, PuntoDePantalla>();
  const controlador = new AbortController();
  const { signal } = controlador;

  function medirDesdeElCentro({ x, y }: PuntoDePantalla): PuntoDePantalla {
    const { left, top, width, height } = leerRecuadro();
    return { x: x - left - width / 2, y: y - top - height / 2 };
  }

  function alUsarLaRueda(evento: WheelEvent) {
    evento.preventDefault();
    const cursor = { x: evento.clientX, y: evento.clientY };
    vista.acercar(calcularAcercamientoDeRueda(evento), medirDesdeElCentro(cursor));
    alMover();
  }

  function alPulsar({ pointerId, clientX, clientY }: PointerEvent) {
    punteros.set(pointerId, { x: clientX, y: clientY });
    elemento.setPointerCapture(pointerId);
  }

  function alMoverElPuntero({ pointerId, clientX, clientY, buttons }: PointerEvent) {
    const antes = punteros.get(pointerId);
    if (!antes) return;
    const ahora = { x: clientX, y: clientY };
    punteros.set(pointerId, ahora);
    const otroDedo = [...punteros].find(([id]) => id !== pointerId)?.[1];

    if (otroDedo) {
      const enMedio = { x: (ahora.x + otroDedo.x) / 2, y: (ahora.y + otroDedo.y) / 2 };
      vista.acercar(
        calcularAcercamientoDeDedos(antes, ahora, otroDedo),
        medirDesdeElCentro(enMedio),
      );
      vista.desplazar((ahora.x - antes.x) / 2, (ahora.y - antes.y) / 2);
    } else if (buttons & BOTON_DERECHO) {
      vista.girar((antes.x - ahora.x) * GIRO_POR_PIXEL);
    } else if (buttons & BOTON_IZQUIERDO) {
      vista.desplazar(ahora.x - antes.x, ahora.y - antes.y);
    }
    alMover();
  }

  const alSoltar = ({ pointerId }: PointerEvent) => punteros.delete(pointerId);

  elemento.addEventListener('wheel', alUsarLaRueda, { signal, passive: false });
  elemento.addEventListener('pointerdown', alPulsar, { signal });
  elemento.addEventListener('pointermove', alMoverElPuntero, { signal });
  elemento.addEventListener('pointerup', alSoltar, { signal });
  elemento.addEventListener('pointercancel', alSoltar, { signal });
  elemento.addEventListener('contextmenu', (evento) => evento.preventDefault(), { signal });
  return () => controlador.abort();
}
