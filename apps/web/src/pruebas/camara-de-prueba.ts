import * as THREE from 'three';
import { vi } from 'vitest';

import { ALTURA_DE_LA_MIRADA } from '../oficina/camara/encaje';
import { escucharGestos } from '../oficina/camara/gestos';
import { VistaDeLaOficina } from '../oficina/camara/vista';

export const VENTANA = { left: 0, top: 0, width: 1440, height: 900 };
export const CENTRO = { clientX: VENTANA.width / 2, clientY: VENTANA.height / 2 };
export const UN_FOTOGRAMA = 1 / 60;
export const IZQUIERDO = 1;
export const DERECHO = 2;

export type CamaraDePrueba = ReturnType<typeof montarCamaraDePrueba>;

export function montarCamaraDePrueba() {
  const { width, height } = VENTANA;
  const camara = new THREE.OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    0.1,
    1000,
  );
  const vista = new VistaDeLaOficina();
  vista.adaptarALaVentana(VENTANA);
  const elemento = document.createElement('div');
  elemento.setPointerCapture = vi.fn<Element['setPointerCapture']>();
  const alMover = vi.fn<() => void>();
  escucharGestos({ elemento, leerRecuadro: () => VENTANA }, vista, alMover);

  function avanzar(segundos = UN_FOTOGRAMA) {
    const sigue = vista.avanzar(segundos);
    vista.colocar(camara);
    camara.updateMatrixWorld();
    return sigue;
  }

  function dejarQuieta() {
    for (let i = 0; i < 300; i++) avanzar();
  }

  dejarQuieta();
  return {
    alMover,
    avanzar,
    camara,
    dejarQuieta,
    elemento,
    vista,
    arrastrar: (boton: number, x: number, y: number) => arrastrar(elemento, boton, x, y),
    buscarPuntoDelSuelo: (donde: typeof CENTRO) => buscarPuntoDelSuelo(camara, donde),
    rueda: (deltaY: number, donde = CENTRO, ctrlKey = false) =>
      rueda(elemento, deltaY, donde, ctrlKey),
    tocar: (tipo: string, pointerId: number, clientX: number) =>
      tocar(elemento, tipo, pointerId, clientX),
  };
}

function rueda(elemento: HTMLElement, deltaY: number, donde: typeof CENTRO, ctrlKey: boolean) {
  const evento = new WheelEvent('wheel', { deltaY, ctrlKey, cancelable: true, ...donde });
  elemento.dispatchEvent(evento);
  return evento;
}

function arrastrar(elemento: HTMLElement, buttons: number, x: number, y: number) {
  const comun = { pointerType: 'mouse', pointerId: 1, bubbles: true, cancelable: true };
  const { clientX, clientY } = CENTRO;
  const mover = { ...comun, buttons, clientX: clientX + x, clientY: clientY + y };
  elemento.dispatchEvent(new PointerEvent('pointerdown', { ...comun, buttons, ...CENTRO }));
  elemento.dispatchEvent(new PointerEvent('pointermove', mover));
  elemento.dispatchEvent(new PointerEvent('pointerup', { ...comun, ...CENTRO }));
}

function tocar(elemento: HTMLElement, tipo: string, pointerId: number, clientX: number) {
  const comun = { pointerType: 'touch', buttons: 1, clientY: CENTRO.clientY };
  elemento.dispatchEvent(new PointerEvent(tipo, { ...comun, pointerId, clientX }));
}

function buscarPuntoDelSuelo(camara: THREE.Camera, { clientX, clientY }: typeof CENTRO) {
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
