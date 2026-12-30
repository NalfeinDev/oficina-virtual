import { beforeEach, expect, it } from 'vitest';

import {
  type CamaraDePrueba,
  montarCamaraDePrueba,
  DERECHO,
  IZQUIERDO,
  UN_FOTOGRAMA,
  VENTANA,
} from '../../pruebas/camara-de-prueba';
import { calcularZoomCompleto } from './encaje';

let prueba: CamaraDePrueba;

beforeEach(() => {
  prueba = montarCamaraDePrueba();
});

it('volver a la vista completa deshace zoom, desplazamiento y giro', () => {
  const antes = prueba.camara.matrixWorld.toArray();
  const zoomAntes = prueba.camara.zoom;
  for (let i = 0; i < 6; i++) prueba.rueda(-120, { clientX: 300, clientY: 500 });
  prueba.arrastrar(DERECHO, 200, 0);
  prueba.dejarQuieta();
  prueba.arrastrar(IZQUIERDO, 100, 100);
  prueba.dejarQuieta();
  expect(prueba.camara.matrixWorld.toArray()).not.toEqual(antes);

  prueba.vista.verTodo();
  prueba.dejarQuieta();

  expect(prueba.camara.zoom).toBeCloseTo(zoomAntes);
  for (const [i, valor] of prueba.camara.matrixWorld.toArray().entries()) {
    expect(valor).toBeCloseTo(antes[i] ?? NaN, 2);
  }
});

it('sin inercia, llega en el primer fotograma', () => {
  prueba.rueda(-120);
  prueba.arrastrar(DERECHO, 100, 0);

  expect(prueba.vista.avanzar(UN_FOTOGRAMA, false)).toBe(false);
  prueba.vista.colocar(prueba.camara);
  const primero = prueba.camara.zoom;
  prueba.dejarQuieta();

  expect(primero).toBeGreaterThan(calcularZoomCompleto(VENTANA));
  expect(prueba.camara.zoom).toBe(primero);
});

it('pide fotogramas hasta pararse del todo, y ni uno más', () => {
  prueba.rueda(-120);
  expect(prueba.alMover).toHaveBeenCalledOnce();
  let fotogramas = 1;
  while (prueba.avanzar()) fotogramas++;
  const parada = prueba.camara.matrixWorld.toArray();

  expect(fotogramas).toBeGreaterThan(30);
  expect(fotogramas).toBeLessThan(150);
  expect(prueba.avanzar()).toBe(false);
  expect(prueba.camara.matrixWorld.toArray()).toEqual(parada);
});

it('al cambiar la ventana conserva lo cerca que se estaba', () => {
  prueba.rueda(-120);
  prueba.dejarQuieta();
  const cercania = prueba.camara.zoom / calcularZoomCompleto(VENTANA);
  const pequenia = { width: 1000, height: 700 };

  prueba.vista.adaptarALaVentana(pequenia);
  prueba.dejarQuieta();

  expect(prueba.camara.zoom / calcularZoomCompleto(pequenia)).toBeCloseTo(cercania);
});
