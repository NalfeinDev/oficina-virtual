import { CameraControlsImpl } from '@react-three/drei';
import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { ControlesDeLaOficina } from './controles';
import { ALTURA_DE_LA_MIRADA, calcularZoomCompleto, calcularZoomMaximo } from './encaje';
import { GIRO_DE_FRENTE, GIRO_MAXIMO } from './limites';

const VENTANA = { width: 1440, height: 900 };
const UN_FOTOGRAMA = 1 / 60;
const CENTRO = { clientX: VENTANA.width / 2, clientY: VENTANA.height / 2 };
const IZQUIERDO = 1;
const DERECHO = 2;

let elemento: HTMLElement;
let camara: THREE.OrthographicCamera;
let controles: ControlesDeLaOficina;

beforeEach(() => {
  CameraControlsImpl.install({ THREE });
  elemento = document.createElement('div');
  document.body.append(elemento);
  vi.spyOn(elemento, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, VENTANA.width, VENTANA.height),
  );
  const { width, height } = VENTANA;
  camara = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 1000);
  controles = new ControlesDeLaOficina(camara, elemento);
  controles.adaptarALaVentana(VENTANA);
  dejarQuieta();
});

afterEach(() => {
  controles.dispose();
  elemento.remove();
});

function dejarQuieta() {
  for (let i = 0; i < 300; i++) controles.update(UN_FOTOGRAMA);
  camara.updateMatrixWorld();
}

function rueda(deltaY: number, donde = CENTRO, ctrlKey = false) {
  const evento = new WheelEvent('wheel', { deltaY, ctrlKey, cancelable: true, ...donde });
  elemento.dispatchEvent(evento);
  return evento;
}

function acercarDuranteMedioSegundo(fotogramas: number) {
  controles.verTodo(false);
  controles.update(UN_FOTOGRAMA);
  rueda(-400);
  for (let i = 0; i < fotogramas; i++) controles.update(0.5 / fotogramas);
  return camara.zoom;
}

function arrastrar(buttons: number, x: number, y: number) {
  const comun = { pointerType: 'mouse', pointerId: 1, bubbles: true, cancelable: true };
  const { clientX, clientY } = CENTRO;
  const mover = { ...comun, buttons, clientX: clientX + x, clientY: clientY + y };
  elemento.dispatchEvent(new PointerEvent('pointerdown', { ...comun, buttons, ...CENTRO }));
  document.dispatchEvent(new PointerEvent('pointermove', mover));
  document.dispatchEvent(new PointerEvent('pointerup', { ...comun, ...CENTRO }));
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

    rueda(-400, cursor);
    dejarQuieta();

    expect(camara.zoom).toBeGreaterThan(calcularZoomCompleto(VENTANA) * 1.5);
    expect(buscarPuntoDelSuelo(cursor).distanceTo(antes)).toBeLessThan(0.1);
  });

  it('se queda entre la oficina completa y un escritorio de cerca', () => {
    rueda(-9000);
    dejarQuieta();
    expect(camara.zoom).toBeCloseTo(calcularZoomMaximo(VENTANA));

    rueda(9000);
    dejarQuieta();
    expect(camara.zoom).toBeCloseTo(calcularZoomCompleto(VENTANA));
  });

  it('es suave, también tras un rato sin tocar nada', () => {
    const antes = camara.zoom;
    rueda(-400);
    controles.update(10);
    const primero = camara.zoom;
    dejarQuieta();

    expect(primero).toBeGreaterThan(antes);
    expect(primero - antes).toBeLessThan((camara.zoom - antes) / 2);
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
    rueda(-600);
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
    rueda(-9000);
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
    rueda(-9000);
    dejarQuieta();
    arrastrar(IZQUIERDO, 9000, 0);
    dejarQuieta();
    rueda(9000);
    dejarQuieta();

    const { x, z } = buscarPuntoDelSuelo(CENTRO);
    expect(x).toBeCloseTo(CENTRO_DEL_SUELO.x, 2);
    expect(z).toBeCloseTo(CENTRO_DEL_SUELO.z, 2);
  });
});

describe('giro', () => {
  it.each([
    [9000, -GIRO_MAXIMO],
    [-9000, GIRO_MAXIMO],
  ])('arrastrando %i con el botón derecho para a 25 grados, sin inclinarse', (x, giro) => {
    const inclinacion = controles.polarAngle;
    arrastrar(DERECHO, x, 500);
    dejarQuieta();

    expect(controles.azimuthAngle).toBeCloseTo(GIRO_DE_FRENTE + giro);
    expect(controles.polarAngle).toBeCloseTo(inclinacion);
  });
});

it('tarda lo mismo en un equipo lento que en uno rápido', () => {
  expect(acercarDuranteMedioSegundo(5) / acercarDuranteMedioSegundo(30)).toBeCloseTo(1, 1);
});

it('volver a la vista completa deshace zoom, desplazamiento y giro', () => {
  const antes = camara.matrixWorld.toArray();
  const zoomAntes = camara.zoom;
  rueda(-900, { clientX: 300, clientY: 500 });
  arrastrar(DERECHO, 200, 0);
  dejarQuieta();
  arrastrar(IZQUIERDO, 100, 100);
  dejarQuieta();
  expect(camara.matrixWorld.toArray()).not.toEqual(antes);

  controles.verTodo();
  dejarQuieta();

  expect(camara.zoom).toBeCloseTo(zoomAntes);
  for (const [i, valor] of camara.matrixWorld.toArray().entries()) {
    expect(valor).toBeCloseTo(antes[i] ?? NaN, 2);
  }
});

it('sin suavidad, llega en el primer fotograma', () => {
  controles.smoothTime = 0;
  controles.draggingSmoothTime = 0;
  rueda(-400);
  controles.update(UN_FOTOGRAMA);
  const primero = camara.zoom;
  dejarQuieta();

  expect(primero).toBeGreaterThan(calcularZoomCompleto(VENTANA));
  expect(primero).toBeCloseTo(camara.zoom);
});

it('al cambiar la ventana conserva lo cerca que se estaba', () => {
  rueda(-400);
  dejarQuieta();
  const cercania = camara.zoom / calcularZoomCompleto(VENTANA);
  const pequenia = { width: 1000, height: 700 };

  controles.adaptarALaVentana(pequenia);
  dejarQuieta();

  expect(camara.zoom / calcularZoomCompleto(pequenia)).toBeCloseTo(cercania);
});
