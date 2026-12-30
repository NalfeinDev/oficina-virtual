import { describe, expect, it } from 'vitest';

import { calcularAcercamientoDeDedos, calcularAcercamientoDeRueda } from './acercamiento';

const { DOM_DELTA_LINE, DOM_DELTA_PAGE, DOM_DELTA_PIXEL } = WheelEvent;

function rueda(deltaY: number, deltaMode: number = DOM_DELTA_PIXEL, ctrlKey = false) {
  return calcularAcercamientoDeRueda({ deltaY, deltaMode, ctrlKey });
}

describe('rueda', () => {
  it('hacia delante acerca y hacia atrás aleja lo mismo', () => {
    expect(rueda(-120)).toBeCloseTo(0.204);
    expect(rueda(120)).toBeCloseTo(-0.204);
    expect(rueda(0)).toBeCloseTo(0);
  });

  it('un paso vale lo mismo si el navegador lo cuenta en líneas', () => {
    expect(rueda(-3, DOM_DELTA_LINE)).toBeCloseTo(rueda(-120));
  });

  it('un paso enorme no pasa del máximo', () => {
    expect(rueda(-9000)).toBe(0.21);
    expect(rueda(1, DOM_DELTA_PAGE)).toBe(-0.21);
  });

  it('el pellizco del panel táctil llega con Ctrl y pasos pequeños: cuentan más', () => {
    expect(rueda(-5, DOM_DELTA_PIXEL, true)).toBeCloseTo(0.05);
  });
});

describe('dos dedos', () => {
  const quieto = { x: 0, y: 0 };

  it('separarlos al doble acerca al doble', () => {
    const cuanto = calcularAcercamientoDeDedos({ x: 100, y: 0 }, { x: 0, y: 200 }, quieto);

    expect(Math.exp(cuanto)).toBeCloseTo(2);
  });

  it('juntarlos del todo no da un valor infinito', () => {
    expect(calcularAcercamientoDeDedos({ x: 100, y: 0 }, quieto, quieto)).toBeCloseTo(
      -Math.log(100),
    );
  });
});
