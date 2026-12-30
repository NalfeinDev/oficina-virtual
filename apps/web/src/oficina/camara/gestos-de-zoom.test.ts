import { beforeEach, describe, expect, it } from 'vitest';

import {
  type CamaraDePrueba,
  montarCamaraDePrueba,
  CENTRO,
  VENTANA,
} from '../../pruebas/camara-de-prueba';
import { calcularZoomCompleto, calcularZoomMaximo } from './encaje';

let prueba: CamaraDePrueba;

beforeEach(() => {
  prueba = montarCamaraDePrueba();
});

describe('zoom', () => {
  it('va hacia el cursor: lo que hay debajo no se mueve', () => {
    const cursor = { clientX: 900, clientY: 300 };
    const antes = prueba.buscarPuntoDelSuelo(cursor);

    for (let i = 0; i < 4; i++) prueba.rueda(-120, cursor);
    prueba.dejarQuieta();

    expect(prueba.camara.zoom).toBeGreaterThan(calcularZoomCompleto(VENTANA) * 1.5);
    expect(prueba.buscarPuntoDelSuelo(cursor).distanceTo(antes)).toBeLessThan(0.1);
  });

  it('se queda entre la oficina completa y un escritorio de cerca', () => {
    for (let i = 0; i < 20; i++) prueba.rueda(-120);
    prueba.dejarQuieta();
    expect(prueba.camara.zoom).toBeCloseTo(calcularZoomMaximo(VENTANA));

    for (let i = 0; i < 20; i++) prueba.rueda(120);
    prueba.dejarQuieta();
    expect(prueba.camara.zoom).toBeCloseTo(calcularZoomCompleto(VENTANA));
  });

  it.each([0.05, 0.19, 10])('tras una pausa de %d s, arranca despacio', (pausa) => {
    const antes = prueba.camara.zoom;
    prueba.rueda(-120);
    prueba.avanzar(pausa);
    const primero = prueba.camara.zoom;
    prueba.dejarQuieta();

    expect(primero).toBeGreaterThan(antes);
    expect(primero - antes).toBeLessThan((prueba.camara.zoom - antes) / 10);
  });

  it.each([0, 1, 4, 30])('cinco pasos separados %i fotogramas llegan al mismo sitio', (entre) => {
    const antes = prueba.camara.zoom;
    for (let paso = 0; paso < 5; paso++) {
      prueba.rueda(-120);
      for (let i = 0; i < entre; i++) prueba.avanzar();
    }
    prueba.dejarQuieta();

    expect(Math.log(prueba.camara.zoom / antes)).toBeCloseTo(5 * 120 * 0.0017);
  });

  it('con pasos seguidos, la velocidad no da tirones', () => {
    const velocidades: number[] = [];
    for (let i = 0; i < 80; i++) {
      const antes = prueba.camara.zoom;
      if (i < 40 && i % 2 === 0) prueba.rueda(-12);
      prueba.avanzar();
      velocidades.push(Math.log(prueba.camara.zoom / antes));
    }
    const maxima = Math.max(...velocidades);
    const cambios = velocidades.slice(1).map((v, i) => Math.abs(v - (velocidades[i] ?? 0)));

    expect(Math.min(...velocidades)).toBeGreaterThan(0);
    expect(Math.max(...cambios) / maxima).toBeLessThan(0.15);
  });

  it.each([
    [WheelEvent.DOM_DELTA_LINE, 3],
    [WheelEvent.DOM_DELTA_PAGE, 1],
  ])('entiende la rueda en otras unidades (%i)', (deltaMode, deltaY) => {
    const antes = prueba.camara.zoom;
    prueba.elemento.dispatchEvent(
      new WheelEvent('wheel', { deltaMode, deltaY: -deltaY, ...CENTRO }),
    );
    prueba.dejarQuieta();

    expect(prueba.camara.zoom / antes).toBeGreaterThan(1.2);
    expect(prueba.camara.zoom / antes).toBeLessThan(1.25);
  });

  it('el pellizco, que llega como Ctrl y rueda, no deja que se amplíe la página', () => {
    const antes = prueba.camara.zoom;
    const evento = prueba.rueda(-100, CENTRO, true);
    prueba.dejarQuieta();

    expect(evento.defaultPrevented).toBe(true);
    expect(prueba.camara.zoom).toBeGreaterThan(antes);
  });
});

it('con dos dedos se acerca y se desplaza', () => {
  const antes = prueba.camara.zoom;
  prueba.tocar('pointerdown', 1, 700);
  prueba.tocar('pointerdown', 2, 800);
  prueba.tocar('pointermove', 2, 900);
  prueba.dejarQuieta();
  expect(prueba.camara.zoom / antes).toBeCloseTo(2);

  prueba.tocar('pointerup', 2, 900);
  prueba.tocar('pointermove', 2, 1000);
  prueba.dejarQuieta();
  expect(prueba.camara.zoom / antes).toBeCloseTo(2);
});
