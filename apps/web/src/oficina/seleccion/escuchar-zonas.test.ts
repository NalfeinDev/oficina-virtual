import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PuntoDePantalla } from '../camara/suelo';
import { escucharZonas } from './escuchar-zonas';

const BORDE_DE_LA_ZONA = 200;
const buscarZona = (punto: PuntoDePantalla): Departamento | undefined =>
  punto.x < BORDE_DE_LA_ZONA ? 'salud' : undefined;
const senialar = vi.fn<(departamento: Departamento | undefined) => void>();
const elegir = vi.fn<(departamento: Departamento | undefined) => void>();
let lienzo: HTMLElement;

beforeEach(() => {
  senialar.mockClear();
  elegir.mockClear();
  lienzo = document.createElement('div');
  escucharZonas(lienzo, { buscarZona, senialar, elegir });
});

function puntero(tipo: string, clientX: number, opciones: PointerEventInit = {}) {
  const comun = { pointerId: 1, pointerType: 'mouse', buttons: 1, clientX };
  lienzo.dispatchEvent(new PointerEvent(tipo, { ...comun, ...opciones }));
}

function clic(clientX: number, detail = 1) {
  lienzo.dispatchEvent(new MouseEvent('click', { clientX, detail }));
}

function pulsarYSoltar(x: number, detail = 1, recorrido: number[] = [], opciones = {}) {
  puntero('pointerdown', x, opciones);
  for (const paso of recorrido) puntero('pointermove', x + paso, opciones);
  const final = x + (recorrido.at(-1) ?? 0);
  puntero('pointerup', final, { ...opciones, buttons: 0 });
  clic(final, detail);
}

function dobleClic(primero: number, segundo = primero) {
  pulsarYSoltar(primero);
  pulsarYSoltar(segundo, 2);
  lienzo.dispatchEvent(new MouseEvent('dblclick', { clientX: segundo, detail: 2 }));
}

describe('elegir', () => {
  it('un clic elige la zona que hay debajo', () => {
    pulsarYSoltar(100);

    expect(elegir).toHaveBeenCalledExactlyOnceWith('salud');
  });

  it('un clic fuera de las zonas no hace nada', () => {
    pulsarYSoltar(300);

    expect(elegir).not.toHaveBeenCalled();
  });

  it('un temblor del ratón sigue siendo un clic', () => {
    pulsarYSoltar(100, 1, [2, 4]);

    expect(elegir).toHaveBeenCalledOnce();
  });

  it.each([
    ['arrastrar', [30], {}],
    ['arrastrar y volver al punto de partida', [30, 0], {}],
    ['arrastrar con el dedo', [30], { pointerType: 'touch' }],
    ['arrastrar con el dedo y volver', [30, 0], { pointerType: 'touch' }],
  ])('%s no elige', (_, recorrido, opciones) => {
    pulsarYSoltar(100, 1, recorrido, opciones);

    expect(elegir).not.toHaveBeenCalled();
  });

  it('un toque con el dedo elige aunque tiemble', () => {
    pulsarYSoltar(100, 1, [8], { pointerType: 'touch' });

    expect(elegir).toHaveBeenCalledOnce();
  });

  it('pellizcar con dos dedos no elige', () => {
    puntero('pointerdown', 100, { pointerType: 'touch' });
    puntero('pointerdown', 120, { pointerType: 'touch', pointerId: 2 });
    puntero('pointerup', 120, { pointerType: 'touch', pointerId: 2, buttons: 0 });
    puntero('pointerup', 100, { pointerType: 'touch', buttons: 0 });
    clic(100);

    expect(elegir).not.toHaveBeenCalled();
  });

  it('un gesto que corta el sistema no elige, y el siguiente clic sí', () => {
    puntero('pointerdown', 100);
    puntero('pointercancel', 100);
    clic(100);
    expect(elegir).not.toHaveBeenCalled();

    pulsarYSoltar(100);
    expect(elegir).toHaveBeenCalledOnce();
  });
});

describe('doble clic', () => {
  it('en el suelo quita la selección', () => {
    dobleClic(300);

    expect(elegir).toHaveBeenCalledExactlyOnceWith(undefined);
  });

  it('en una zona solo la elige, aunque la cámara ya se haya movido', () => {
    dobleClic(100, 300);

    expect(elegir).toHaveBeenCalledExactlyOnceWith('salud');
  });
});

describe('pasar por encima', () => {
  it('señala la zona, y deja de hacerlo al salir', () => {
    puntero('pointermove', 100, { buttons: 0 });
    expect(senialar).toHaveBeenLastCalledWith('salud');
    puntero('pointermove', 300, { buttons: 0 });
    expect(senialar).toHaveBeenLastCalledWith(undefined);
    puntero('pointermove', 100, { buttons: 0 });
    puntero('pointerleave', 100, { buttons: 0 });
    expect(senialar).toHaveBeenLastCalledWith(undefined);
  });

  it('al arrastrar no señala nada', () => {
    pulsarYSoltar(100, 1, [30, 40]);

    expect(senialar).not.toHaveBeenCalledWith('salud');
  });

  it('un dedo no deja la zona señalada', () => {
    puntero('pointermove', 100, { buttons: 0, pointerType: 'touch' });

    expect(senialar).not.toHaveBeenCalled();
  });
});
