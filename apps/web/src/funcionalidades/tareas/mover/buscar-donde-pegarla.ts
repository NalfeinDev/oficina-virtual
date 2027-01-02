import type { Tarea } from '../tarea';
import type { Hecho } from './lo-hecho';

export function buscarDondePegarla(
  zona: HTMLElement | null,
  tarea: Tarea | undefined,
  hecho: Hecho | undefined,
): DOMRect {
  const sitios = [
    '[data-slot="ficha"]',
    tarea && `[data-tarea="${tarea.id}"]`,
    tarea?.dia && `[data-dia="${tarea.dia}"]`,
    hecho?.idDeAntes && `[data-tarea="${hecho.idDeAntes}"]`,
  ].filter((sitio) => typeof sitio === 'string');
  for (const sitio of sitios) {
    const visible = [...(zona?.querySelectorAll(sitio) ?? [])].find(seVe);
    if (visible) return medirALoAnchoDelPanel(visible);
  }
  return zona?.getBoundingClientRect() ?? new DOMRect();
}

export function medirALoAnchoDelPanel(elemento: Element): DOMRect {
  const suya = elemento.getBoundingClientRect();
  const panel = elemento.closest('[data-slot="sheet-content"]')?.getBoundingClientRect();
  return panel ? new DOMRect(panel.x, suya.y, panel.width, suya.height) : suya;
}

function seVe(elemento: Element): boolean {
  return elemento.getClientRects().length > 0;
}
