import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { ALTURA_DE_LA_MIRADA, calcularZoomCompleto, calcularZoomMaximo } from './encaje';
import { escucharGestos } from './gestos';
import { GIRO_DE_FRENTE, GIRO_MAXIMO } from './limites';
import { VistaDeLaOficina } from './vista';

const VENTANA = { left: 0, top: 0, width: 1440, height: 900 };
const UN_FOTOGRAMA = 1 / 60;
const CENTRO = { clientX: VENTANA.width / 2, clientY: VENTANA.height / 2 };
const IZQUIERDO = 1;
const DERECHO = 2;

const alMover = vi.fn<() => void>();
let elemento: HTMLElement;
let camara: THREE.OrthographicCamera;
let vista: VistaDeLaOficina;
let dejarDeEscuchar: () => void;

beforeEach(() => {
  alMover.mockClear();
  elemento = document.createElement('div');
  elemento.setPointerCapture = vi.fn<Element['setPointerCapture']>();
  const { width, height } = VENTANA;
  camara = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 1000);
  vista = new VistaDeLaOficina();
  vista.adaptarALaVentana(VENTANA);
  dejarDeEscuchar = escucharGestos({ elemento, leerRecuadro: () => VENTANA }, vista, alMover);
  dejarQuieta();
});

afterEach(() => dejarDeEscuchar());

function avanzar(segundos = UN_FOTOGRAMA) {
  const sigue = vista.avanzar(segundos);
  vista.colocar(camara);
  camara.updateMatrixWorld();
  return sigue;
}

function dejarQuieta() {
  for (let i = 0; i < 300; i++) avanzar();
}

function rueda(deltaY: number, donde = CENTRO, ctrlKey = false) {
  const evento = new WheelEvent('wheel', { deltaY, ctrlKey, cancelable: true, ...donde });
  elemento.dispatchEvent(evento);
  return evento;
}

function arrastrar(buttons: number, x: number, y: number) {
  const comun = { pointerType: 'mouse', pointerId: 1, bubbles: true, cancelable: true };
  const { clientX, clientY } = CENTRO;
  const mover = { ...comun, buttons, clientX: clientX + x, clientY: clientY + y };
  elemento.dispatchEvent(new PointerEvent('pointerdown', { ...comun, buttons, ...CENTRO }));
  elemento.dispatchEvent(new PointerEvent('pointermove', mover));
  elemento.dispatchEvent(new PointerEvent('pointerup', { ...comun, ...CENTRO }));
}

function tocar(tipo: string, pointerId: number, clientX: number) {
  const comun = { pointerType: 'touch', buttons: 1, clientY: CENTRO.clientY };
  elemento.dispatchEvent(new PointerEvent(tipo, { ...comun, pointerId, clientX }));
}

function buscarPuntoDelSuelo({ clientX, clientY }: typeof CENTRO) {
  const enPantalla = new THREE.Vector2(
    (clientX / VENTANA.width) * 2 - 1,
    1 - (clientY / VENTANA.height) * 2,
  );
  const rayo = new THREE.Raycaster();
  rayo.setFromCamera(enPantalla, camara);
  const suelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), -ALTURA_DE_LA_MIRADA);
  const punto = rayo.ray.intersectPlane(suelo, new THREE.Vector3());
  if (!punto) throw new Error('La cámara no mira al suelo');
  return punto;
}

describe('zoom', () => {
  it('va hacia el cursor: lo que hay debajo no se mueve', () => {
    const cursor = { clientX: 900, clientY: 300 };
    const antes = buscarPuntoDelSuelo(cursor);

    for (let i = 0; i < 4; i++) rueda(-120, cursor);
    dejarQuieta();

    expect(camara.zoom).toBeGreaterThan(calcularZoomCompleto(VENTANA) * 1.5);
    expect(buscarPuntoDelSuelo(cursor).distanceTo(antes)).toBeLessThan(0.1);
  });

  it('se queda entre la oficina completa y un escritorio de cerca', () => {
    for (let i = 0; i < 20; i++) rueda(-120);
    dejarQuieta();
    expect(camara.zoom).toBeCloseTo(calcularZoomMaximo(VENTANA));

    for (let i = 0; i < 20; i++) rueda(120);
    dejarQuieta();
    expect(camara.zoom).toBeCloseTo(calcularZoomCompleto(VENTANA));
  });

  it.each([0.05, 0.19, 10])('tras una pausa de %d s, arranca despacio', (pausa) => {
    const antes = camara.zoom;
    rueda(-120);
    avanzar(pausa);
    const primero = camara.zoom;
    dejarQuieta();

    expect(primero).toBeGreaterThan(antes);
    expect(primero - antes).toBeLessThan((camara.zoom - antes) / 10);
  });

  it.each([0, 1, 4, 30])('cinco pasos separados %i fotogramas llegan al mismo sitio', (entre) => {
    const antes = camara.zoom;
    for (let paso = 0; paso < 5; paso++) {
      rueda(-120);
      for (let i = 0; i < entre; i++) avanzar();
    }
    dejarQuieta();

    expect(Math.log(camara.zoom / antes)).toBeCloseTo(5 * 120 * 0.0017);
  });

  it('con pasos seguidos, la velocidad no da tirones', () => {
    const velocidades: number[] = [];
    for (let i = 0; i < 80; i++) {
      const antes = camara.zoom;
      if (i < 40 && i % 2 === 0) rueda(-12);
      avanzar();
      velocidades.push(Math.log(camara.zoom / antes));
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
    const antes = camara.zoom;
    elemento.dispatchEvent(new WheelEvent('wheel', { deltaMode, deltaY: -deltaY, ...CENTRO }));
    dejarQuieta();

    expect(camara.zoom / antes).toBeGreaterThan(1.2);
    expect(camara.zoom / antes).toBeLessThan(1.25);
  });

  it('el pellizco, que llega como Ctrl y rueda, no deja que se amplíe la página', () => {
    const antes = camara.zoom;
    const evento = rueda(-100, CENTRO, true);
    dejarQuieta();

    expect(evento.defaultPrevented).toBe(true);
    expect(camara.zoom).toBeGreaterThan(antes);
  });
});

describe('desplazamiento', () => {
  it('el suelo sigue al cursor', () => {
    for (let i = 0; i < 5; i++) rueda(-120);
    dejarQuieta();
    const agarrado = buscarPuntoDelSuelo(CENTRO);

    arrastrar(IZQUIERDO, 80, 60);
    dejarQuieta();

    const { clientX, clientY } = CENTRO;
    const soltado = buscarPuntoDelSuelo({ clientX: clientX + 80, clientY: clientY + 60 });
    expect(soltado.distanceTo(agarrado)).toBeLessThan(0.02);
  });

  it.each([
    [9000, 0],
    [-9000, 0],
    [0, 9000],
    [0, -9000],
  ])('arrastrando %i, %i el centro de la vista sigue en la oficina', (x, y) => {
    for (let i = 0; i < 20; i++) rueda(-120);
    dejarQuieta();
    arrastrar(IZQUIERDO, x, y);
    dejarQuieta();

    const centro = buscarPuntoDelSuelo(CENTRO);
    expect(centro.x).toBeGreaterThan(SUELO.fondo.x);
    expect(centro.x).toBeLessThan(SUELO.frente.x);
    expect(centro.z).toBeGreaterThan(SUELO.fondo.z);
    expect(centro.z).toBeLessThan(SUELO.frente.z);
  });

  it('al alejarse del todo vuelve al centro', () => {
    for (let i = 0; i < 20; i++) rueda(-120);
    dejarQuieta();
    arrastrar(IZQUIERDO, 9000, 0);
    dejarQuieta();
    for (let i = 0; i < 20; i++) rueda(120);
    dejarQuieta();

    const { x, z } = buscarPuntoDelSuelo(CENTRO);
    expect(x).toBeCloseTo(CENTRO_DEL_SUELO.x, 2);
    expect(z).toBeCloseTo(CENTRO_DEL_SUELO.z, 2);
  });
});

describe('límites', () => {
  it('frena sin rebotar', () => {
    for (let i = 0; i < 6; i++) rueda(-120);
    dejarQuieta();
    arrastrar(IZQUIERDO, -3000, 0);
    let anterior = camara.position.x;
    for (let i = 0; i < 120; i++) {
      avanzar();
      expect(camara.position.x).toBeGreaterThanOrEqual(anterior);
      anterior = camara.position.x;
    }
  });
});

describe('giro', () => {
  it.each([
    [9000, -GIRO_MAXIMO],
    [-9000, GIRO_MAXIMO],
  ])('arrastrando %i con el botón derecho para a 25 grados, sin inclinarse', (x, giro) => {
    const altura = camara.position.y;
    arrastrar(DERECHO, x, 500);
    dejarQuieta();

    const { x: haciaX, z: haciaZ } = camara.position.clone().sub(buscarPuntoDelSuelo(CENTRO));
    expect(Math.atan2(haciaX, haciaZ)).toBeCloseTo(GIRO_DE_FRENTE + giro);
    expect(camara.position.y).toBeCloseTo(altura);
  });
});

it('con dos dedos se acerca y se desplaza', () => {
  const antes = camara.zoom;
  tocar('pointerdown', 1, 700);
  tocar('pointerdown', 2, 800);
  tocar('pointermove', 2, 900);
  dejarQuieta();
  expect(camara.zoom / antes).toBeCloseTo(2);

  tocar('pointerup', 2, 900);
  tocar('pointermove', 2, 1000);
  dejarQuieta();
  expect(camara.zoom / antes).toBeCloseTo(2);
});

it('volver a la vista completa deshace zoom, desplazamiento y giro', () => {
  const antes = camara.matrixWorld.toArray();
  const zoomAntes = camara.zoom;
  for (let i = 0; i < 6; i++) rueda(-120, { clientX: 300, clientY: 500 });
  arrastrar(DERECHO, 200, 0);
  dejarQuieta();
  arrastrar(IZQUIERDO, 100, 100);
  dejarQuieta();
  expect(camara.matrixWorld.toArray()).not.toEqual(antes);

  vista.verTodo();
  dejarQuieta();

  expect(camara.zoom).toBeCloseTo(zoomAntes);
  for (const [i, valor] of camara.matrixWorld.toArray().entries()) {
    expect(valor).toBeCloseTo(antes[i] ?? NaN, 2);
  }
});

it('sin inercia, llega en el primer fotograma', () => {
  rueda(-120);
  arrastrar(DERECHO, 100, 0);

  expect(vista.avanzar(UN_FOTOGRAMA, false)).toBe(false);
  vista.colocar(camara);
  const primero = camara.zoom;
  dejarQuieta();

  expect(primero).toBeGreaterThan(calcularZoomCompleto(VENTANA));
  expect(camara.zoom).toBe(primero);
});

it('pide fotogramas hasta pararse del todo, y ni uno más', () => {
  rueda(-120);
  expect(alMover).toHaveBeenCalledOnce();
  let fotogramas = 1;
  while (avanzar()) fotogramas++;
  const parada = camara.matrixWorld.toArray();

  expect(fotogramas).toBeGreaterThan(30);
  expect(fotogramas).toBeLessThan(150);
  expect(avanzar()).toBe(false);
  expect(camara.matrixWorld.toArray()).toEqual(parada);
});

it('al cambiar la ventana conserva lo cerca que se estaba', () => {
  rueda(-120);
  dejarQuieta();
  const cercania = camara.zoom / calcularZoomCompleto(VENTANA);
  const pequenia = { width: 1000, height: 700 };

  vista.adaptarALaVentana(pequenia);
  dejarQuieta();

  expect(camara.zoom / calcularZoomCompleto(pequenia)).toBeCloseTo(cercania);
});
