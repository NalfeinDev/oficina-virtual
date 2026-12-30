import { beforeEach, describe, expect, it } from 'vitest';

import { type CamaraDePrueba, montarCamaraDePrueba, VENTANA } from '../../pruebas/camara-de-prueba';
import { calcularZoomCompleto, calcularZoomMaximo } from './encaje';
import { escucharTeclado } from './escuchar-teclado';
import { GIRO_DE_FRENTE, GIRO_MAXIMO } from './limites';
import { crearTeclado, type Teclado } from './teclado';

let prueba: CamaraDePrueba;
let teclado: Teclado;
let zona: HTMLElement;
let antes: CamaraDePrueba['camara'];

beforeEach(() => {
  prueba = montarCamaraDePrueba();
  teclado = crearTeclado(prueba.vista);
  zona = document.createElement('div');
  escucharTeclado(zona, teclado, {
    verTodo: () => prueba.vista.verTodo(),
    pedirFotograma: () => {},
  });
});

function pulsar(key: string, opciones: KeyboardEventInit = {}) {
  zona.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, ...opciones }));
}

function soltar(key: string) {
  zona.dispatchEvent(new KeyboardEvent('keyup', { key, code: key }));
}

function pasar(segundos: number, porSegundo = 60) {
  for (let i = 0; i < Math.round(segundos * porSegundo); i++) {
    teclado.avanzar(1 / porSegundo);
    prueba.avanzar(1 / porSegundo);
  }
}

function mantener(key: string, segundos: number, opciones?: KeyboardEventInit) {
  pulsar(key, opciones);
  pasar(segundos);
  soltar(key);
  pasar(3);
}

function dondeQuedaElCentro() {
  const { x, y } = prueba.buscarPuntoDelSuelo({ clientX: 720, clientY: 450 }).project(antes);
  return { x, y };
}

function acercarse() {
  prueba.vista.acercar(1, { x: 0, y: 0 });
  prueba.dejarQuieta();
  antes = prueba.camara.clone();
}

describe('desplazarse', () => {
  it.each([
    ['ArrowRight', 1, 0],
    ['ArrowLeft', -1, 0],
    ['ArrowUp', 0, 1],
    ['ArrowDown', 0, -1],
  ])('%s lleva la vista hacia ese lado', (tecla, x, y) => {
    acercarse();
    mantener(tecla, 0.2);
    const centro = dondeQuedaElCentro();

    expect(Math.abs(centro.x) > 0.05 ? Math.sign(centro.x) : 0).toBe(x);
    expect(Math.abs(centro.y) > 0.05 ? Math.sign(centro.y) : 0).toBe(y);
  });

  it('dos flechas a la vez van en diagonal', () => {
    acercarse();
    pulsar('ArrowRight');
    mantener('ArrowUp', 0.2);
    const { x, y } = dondeQuedaElCentro();

    expect(x).toBeGreaterThan(0.05);
    expect(y).toBeGreaterThan(0.05);
  });

  it('mantener la tecla mueve a velocidad constante, sin tirones', () => {
    acercarse();
    pulsar('ArrowRight');
    pasar(0.3);
    const pasos = Array.from({ length: 12 }, () => {
      const anterior = prueba.camara.position.x;
      pulsar('ArrowRight', { repeat: true });
      pasar(1 / 60);
      return prueba.camara.position.x - anterior;
    });

    expect(Math.min(...pasos)).toBeGreaterThan(0);
    expect(Math.max(...pasos) / Math.min(...pasos)).toBeLessThan(1.05);
  });

  it('recorre lo mismo a 30 que a 120 fotogramas por segundo', () => {
    const recorridos = [30, 120].map((porSegundo) => {
      prueba.vista.verTodo();
      prueba.dejarQuieta();
      acercarse();
      const desde = prueba.camara.position.x;
      pulsar('ArrowRight');
      pasar(0.3, porSegundo);
      const recorrido = prueba.camara.position.x - desde;
      soltar('ArrowRight');
      pasar(3);
      return recorrido;
    });

    const diferencia = (recorridos[0] ?? NaN) / (recorridos[1] ?? NaN) - 1;
    expect(Math.abs(diferencia)).toBeLessThan(0.1);
  });

  it('con la oficina completa no hay adónde ir, igual que con el ratón', () => {
    const { x, z } = prueba.camara.position;
    mantener('ArrowRight', 1);

    expect(prueba.camara.position.x).toBeCloseTo(x);
    expect(prueba.camara.position.z).toBeCloseTo(z);
  });
});

describe('zoom y giro', () => {
  it('más y menos llegan a los mismos topes que la rueda', () => {
    mantener('+', 4);
    expect(prueba.camara.zoom).toBeCloseTo(calcularZoomMaximo(VENTANA));

    mantener('-', 4);
    expect(prueba.camara.zoom).toBeCloseTo(calcularZoomCompleto(VENTANA));
  });

  it.each([
    ['ArrowRight', GIRO_DE_FRENTE + GIRO_MAXIMO],
    ['ArrowLeft', GIRO_DE_FRENTE - GIRO_MAXIMO],
  ])('Mayús y %s gira hasta el tope del ratón', (tecla, giro) => {
    mantener(tecla, 3, { shiftKey: true });
    const haciaDelante = prueba.camara.getWorldDirection(prueba.camara.position.clone());

    expect(Math.atan2(-haciaDelante.x, -haciaDelante.z)).toBeCloseTo(giro);
  });

  it('Inicio vuelve a la vista completa', () => {
    const deFrente = prueba.camara.position.clone();
    mantener('ArrowRight', 1, { shiftKey: true });
    mantener('+', 1);

    pulsar('Home');
    prueba.dejarQuieta();

    expect(prueba.camara.position.distanceTo(deFrente)).toBeLessThan(0.01);
    expect(prueba.camara.zoom).toBeCloseTo(calcularZoomCompleto(VENTANA));
  });
});

it('soltar una tecla que se pulsó fuera de la escena no mueve nada', () => {
  acercarse();
  const { x, z } = prueba.camara.position;
  soltar('ArrowRight');

  expect(teclado.avanzar(1 / 60)).toBe(false);
  pasar(0.3);
  expect(prueba.camara.position).toMatchObject({ x, z });
});
