import { act, fireEvent, waitFor } from '@testing-library/react';

interface Punto {
  clientX: number;
  clientY: number;
}

const ORIGEN: Punto = { clientX: 0, clientY: 0 };

const crearTraslado = () => ({
  types: [] as string[],
  items: [],
  setData: () => {},
  getData: () => '',
  setDragImage: () => {},
});

function lanzar(elemento: Element, tipo: string, punto: Punto) {
  const evento = new MouseEvent(tipo, { bubbles: true, cancelable: true, ...punto });
  fireEvent(elemento, Object.assign(evento, { dataTransfer: crearTraslado() }));
}

const esperarUnFotograma = () =>
  act(async () => {
    await new Promise((seguir) => requestAnimationFrame(seguir));
  });

export async function coger(elemento: HTMLElement) {
  await waitFor(() => {
    if (!elemento.draggable) throw new Error('Todavía no se puede coger');
  });
  lanzar(elemento, 'dragstart', ORIGEN);
  await esperarUnFotograma();
}

export async function llevarA(elemento: HTMLElement, punto = ORIGEN) {
  lanzar(elemento, 'dragenter', punto);
  lanzar(elemento, 'dragover', punto);
  await esperarUnFotograma();
}

export async function soltarEn(elemento: HTMLElement) {
  Object.assign(document, { elementsFromPoint: () => [elemento] });
  await llevarA(elemento);
  lanzar(elemento, 'drop', ORIGEN);
  await esperarUnFotograma();
}
