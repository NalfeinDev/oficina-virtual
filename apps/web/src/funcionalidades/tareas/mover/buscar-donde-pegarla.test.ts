import { beforeEach, expect, it, vi } from 'vitest';

import { crear } from '../../../pruebas/tareas-de-prueba';
import { SIN_TAREAS } from '../datos/guardadas';
import { buscarDondePegarla } from './buscar-donde-pegarla';

const TAREA = crear('Regar');

function montar(html: string) {
  document.body.innerHTML = html;
  for (const caja of document.querySelectorAll<HTMLElement>('[data-caja]')) {
    const [x, y, ancho, alto] = (caja.dataset.caja ?? '').split(' ').map(Number);
    vi.spyOn(caja, 'getBoundingClientRect').mockReturnValue(new DOMRect(x, y, ancho, alto));
    const seVe = caja.dataset.oculta === undefined ? [new DOMRect()] : [];
    vi.spyOn(caja, 'getClientRects').mockReturnValue(Object.assign(seVe, { item: () => null }));
  }
  return document.querySelector<HTMLElement>('main');
}

beforeEach(() => {
  document.body.innerHTML = '';
});

it('va junto a la tarea, a lo ancho del panel', () => {
  const zona = montar(
    `<div data-slot="sheet-content" data-caja="700 0 400 900"><main>
      <p data-tarea="${TAREA.id}" data-caja="720 300 360 40"></p></main></div>`,
  );
  expect(buscarDondePegarla(zona, TAREA, undefined)).toEqual(new DOMRect(700, 300, 400, 40));
});

it('si la tarea no se ve, junto a su día; y fuera de un panel, con su ancho', () => {
  const zona = montar(
    `<main><p data-tarea="${TAREA.id}" data-caja="0 0 0 0" data-oculta></p>
      <p data-dia="${TAREA.dia}" data-caja="10 20 30 40"></p></main>`,
  );
  expect(buscarDondePegarla(zona, TAREA, undefined)).toEqual(new DOMRect(10, 20, 30, 40));
});

it('si ya no está, donde estaba; y si no, en la zona', () => {
  const hecho = {
    antes: [],
    despues: [],
    deAntes: SIN_TAREAS,
    deDespues: SIN_TAREAS,
    marca: '',
    clave: '',
    idDeAntes: 'otra',
  };
  const zona = montar(
    '<main data-caja="1 2 3 4"><p data-tarea="otra" data-caja="5 6 7 8"></p></main>',
  );
  expect(buscarDondePegarla(zona, undefined, hecho)).toEqual(new DOMRect(5, 6, 7, 8));
  expect(buscarDondePegarla(zona, undefined, undefined)).toEqual(new DOMRect(1, 2, 3, 4));
  expect(buscarDondePegarla(null, undefined, undefined)).toEqual(new DOMRect());
});
