import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { PuntoDePantalla } from '../camara/suelo';
import { crearDetectorDeClic } from './detector-de-clic';

interface AlUsarElPuntero {
  buscarZona: (punto: PuntoDePantalla) => Departamento | undefined;
  senialar: (departamento: Departamento | undefined) => void;
  elegir: (departamento: Departamento | undefined) => void;
}

export function escucharZonas(
  lienzo: HTMLElement,
  { buscarZona, senialar, elegir }: AlUsarElPuntero,
): () => void {
  const detector = crearDetectorDeClic();
  const controlador = new AbortController();
  const { signal } = controlador;
  let elPrimerClicEligio = false;

  const buscarBajo = ({ clientX, clientY }: MouseEvent) => buscarZona({ x: clientX, y: clientY });

  function alMover(evento: PointerEvent) {
    if (evento.buttons === 0) {
      if (evento.pointerType !== 'touch') senialar(buscarBajo(evento));
      return;
    }
    detector.mover(evento);
    if (!detector.haSidoClic()) senialar(undefined);
  }

  function alHacerClic(evento: MouseEvent) {
    const esElSegundoDeUnDobleClic = evento.detail > 1;
    if (esElSegundoDeUnDobleClic || !detector.haSidoClic()) return;
    const zona = buscarBajo(evento);
    elPrimerClicEligio = zona !== undefined;
    if (!zona) return;
    senialar(undefined);
    elegir(zona);
  }

  function alHacerDobleClic(evento: MouseEvent) {
    if (!elPrimerClicEligio && detector.haSidoClic() && !buscarBajo(evento)) elegir(undefined);
  }

  lienzo.addEventListener('pointerdown', (evento) => detector.pulsar(evento), { signal });
  lienzo.addEventListener('pointermove', alMover, { signal });
  lienzo.addEventListener('pointerup', (evento) => detector.soltar(evento), { signal });
  lienzo.addEventListener('pointercancel', (evento) => detector.cancelar(evento), { signal });
  lienzo.addEventListener('pointerleave', () => senialar(undefined), { signal });
  lienzo.addEventListener('click', alHacerClic, { signal });
  lienzo.addEventListener('dblclick', alHacerDobleClic, { signal });
  return () => controlador.abort();
}
