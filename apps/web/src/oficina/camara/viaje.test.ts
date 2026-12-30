import { type Departamento, DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Vector3 } from 'three';
import { beforeEach, describe, expect, it } from 'vitest';

import { calcularHuecoDelPanel } from '../../compartido/panel/medidas-del-panel';
import {
  type CamaraDePrueba,
  DERECHO,
  IZQUIERDO,
  montarCamaraDePrueba,
  VENTANA,
} from '../../pruebas/camara-de-prueba';
import { ALTO_MAXIMO_SOBRE_LA_PLATAFORMA, CENTRO_DEL_SUELO } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { calcularZoomCompleto } from './encaje';

const ESTRECHA = { width: 700, height: 900 };
const ANCHO_LIBRE = VENTANA.width - calcularHuecoDelPanel(VENTANA).derecha;
const ALTO_LIBRE_EN_LA_ESTRECHA = ESTRECHA.height - calcularHuecoDelPanel(ESTRECHA).abajo;
const MEDIA_ZONA = 3.5;
let prueba: CamaraDePrueba;

beforeEach(() => {
  prueba = montarCamaraDePrueba();
});

function situar(x: number, y: number, z: number) {
  const punto = new Vector3(x, y, z).project(prueba.camara);
  return {
    x: ((punto.x + 1) / 2) * VENTANA.width,
    y: ((1 - punto.y) / 2) * VENTANA.height,
  };
}

function situarEnLaEstrecha(id: Departamento) {
  const { width, height } = ESTRECHA;
  const { x, z } = calcularCentroDeZona(id);
  const camara = prueba.camara.clone();
  camara.left = -width / 2;
  camara.right = width / 2;
  camara.updateProjectionMatrix();
  const medio = new Vector3(x, ALTO_MAXIMO_SOBRE_LA_PLATAFORMA / 2, z).project(camara);

  return { x: ((medio.x + 1) / 2) * width, y: ((1 - medio.y) / 2) * height };
}

describe('viaje a una zona', () => {
  it.each(DEPARTAMENTOS)('%s queda centrada y entera en el hueco que deja el panel', (id) => {
    const { x, z } = calcularCentroDeZona(id);
    prueba.vista.enfocar({ x, z });
    prueba.dejarQuieta();
    const medio = situar(x, ALTO_MAXIMO_SOBRE_LA_PLATAFORMA / 2, z);

    expect(medio.x).toBeCloseTo(ANCHO_LIBRE / 2, 0);
    expect(medio.y).toBeCloseTo(VENTANA.height / 2, 0);
    for (const [i, k] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ] as const) {
      const esquina = situar(x + i * MEDIA_ZONA, 0, z + k * MEDIA_ZONA);
      expect(esquina.x).toBeGreaterThan(0);
      expect(esquina.x).toBeLessThan(ANCHO_LIBRE);
      expect(esquina.y).toBeGreaterThan(0);
      expect(esquina.y).toBeLessThan(VENTANA.height);
    }
  });

  it.each([
    ['arrastrar', () => prueba.arrastrar(IZQUIERDO, 5, 0)],
    ['girar', () => prueba.arrastrar(DERECHO, 5, 0)],
    ['la rueda', () => prueba.rueda(-1)],
  ])('%s a medio camino lo interrumpe sin saltos ni rebote', (_, gesto) => {
    prueba.vista.enfocar(calcularCentroDeZona('salud'));
    for (let i = 0; i < 12; i++) prueba.avanzar();
    const zooms = [prueba.camara.zoom];
    gesto();
    while (prueba.avanzar()) zooms.push(prueba.camara.zoom);
    const alPararse = prueba.camara.zoom;
    prueba.vista.enfocar(calcularCentroDeZona('salud'));
    prueba.dejarQuieta();

    expect(zooms).toEqual(zooms.toSorted((uno, otro) => uno - otro));
    expect(alPararse).toBeLessThan(prueba.camara.zoom * 0.9);
  });

  it('al llegar, moverse un poco no tira de la cámara hacia el centro', () => {
    prueba.vista.enfocar(calcularCentroDeZona('salud'));
    prueba.dejarQuieta();
    const antes = prueba.camara.position.clone();
    prueba.arrastrar(IZQUIERDO, 3, 0);
    prueba.dejarQuieta();

    expect(prueba.camara.position.distanceTo(antes)).toBeLessThan(0.1);
  });

  it('desde una zona, al alejarse del todo vuelve al centro', () => {
    const completa = prueba.camara.position.clone();
    prueba.vista.enfocar(calcularCentroDeZona('mascota'));
    prueba.dejarQuieta();
    for (let i = 0; i < 12; i++) prueba.rueda(120);
    prueba.dejarQuieta();

    expect(prueba.camara.zoom).toBeCloseTo(calcularZoomCompleto(VENTANA));
    expect(prueba.camara.position.distanceTo(completa)).toBeLessThan(0.01);
  });

  it('en una ventana estrecha queda centrada por encima del panel', () => {
    prueba.vista.adaptarALaVentana(ESTRECHA);
    prueba.vista.enfocar(calcularCentroDeZona('gastos'));
    prueba.dejarQuieta();

    const { x, y } = situarEnLaEstrecha('gastos');
    expect(x).toBeCloseTo(ESTRECHA.width / 2, 0);
    expect(y).toBeCloseTo(ALTO_LIBRE_EN_LA_ESTRECHA / 2, 0);
  });

  it('si ya se ha movido la cámara a mano, cambiar la ventana no la devuelve a la zona', () => {
    prueba.vista.enfocar(calcularCentroDeZona('coordinacion'));
    prueba.dejarQuieta();
    prueba.arrastrar(IZQUIERDO, 200, 0);
    prueba.dejarQuieta();
    const dondeLaDejaron = prueba.camara.position.clone();
    prueba.vista.adaptarALaVentana({ ...VENTANA, height: VENTANA.height + 1 });
    prueba.dejarQuieta();

    expect(prueba.camara.position.distanceTo(dondeLaDejaron)).toBeLessThan(0.1);
  });

  it('si la ventana se estrecha, la zona se vuelve a centrar, y al ensancharla vuelve igual', () => {
    prueba.vista.enfocar(calcularCentroDeZona('hogar'));
    prueba.dejarQuieta();
    const { zoom } = prueba.camara;
    const posicion = prueba.camara.position.clone();
    prueba.vista.adaptarALaVentana(ESTRECHA);
    prueba.dejarQuieta();
    const { x, y } = situarEnLaEstrecha('hogar');
    expect(x).toBeCloseTo(ESTRECHA.width / 2, 0);
    expect(y).toBeCloseTo(ALTO_LIBRE_EN_LA_ESTRECHA / 2, 0);

    prueba.vista.adaptarALaVentana(VENTANA);
    prueba.dejarQuieta();
    expect(prueba.camara.zoom).toBeCloseTo(zoom);
    expect(prueba.camara.position.distanceTo(posicion)).toBeLessThan(0.01);
  });
});

describe('lista abierta a la izquierda', () => {
  const TAPADO = 288;

  it.each([undefined, 'hogar'] as const)('la cámara se aparta sin saltos (%s)', (elegida) => {
    if (elegida) prueba.vista.enfocar(calcularCentroDeZona(elegida));
    prueba.dejarQuieta();
    const { x, z } = elegida ? calcularCentroDeZona(elegida) : CENTRO_DEL_SUELO;
    const antes = situar(x, 0, z).x;
    prueba.vista.adaptarALaVentana(VENTANA, TAPADO);

    const pasos: number[] = [];
    let anterior = antes;
    while (prueba.avanzar()) {
      const ahora = situar(x, 0, z).x;
      pasos.push(ahora - anterior);
      anterior = ahora;
    }
    expect(anterior - antes).toBeGreaterThan(50);
    expect(Math.min(...pasos)).toBeGreaterThan(-0.1);
    expect(Math.max(...pasos)).toBeLessThan((anterior - antes) / 8);
  });

  it('la oficina completa cabe en lo que queda libre, y al plegarla vuelve igual', () => {
    const { zoom } = prueba.camara;
    const posicion = prueba.camara.position.clone();
    prueba.vista.adaptarALaVentana(VENTANA, TAPADO);
    prueba.dejarQuieta();

    expect(prueba.camara.zoom).toBeCloseTo(
      calcularZoomCompleto({ ...VENTANA, width: VENTANA.width - TAPADO }),
    );
    expect(situar(CENTRO_DEL_SUELO.x, 0, CENTRO_DEL_SUELO.z).x).toBeCloseTo(
      TAPADO + (VENTANA.width - TAPADO) / 2,
    );
    prueba.vista.adaptarALaVentana(VENTANA);
    prueba.dejarQuieta();
    expect(prueba.camara.zoom).toBeCloseTo(zoom);
    expect(prueba.camara.position.distanceTo(posicion)).toBeLessThan(0.01);
  });

  it('la rueda sigue yendo hacia el cursor', () => {
    prueba.vista.adaptarALaVentana(VENTANA, TAPADO);
    prueba.vista.enfocar(calcularCentroDeZona('coordinacion'));
    prueba.dejarQuieta();
    const cursor = { clientX: 700, clientY: 500 };
    const antes = prueba.buscarPuntoDelSuelo(cursor);
    prueba.rueda(-100, cursor);
    prueba.dejarQuieta();

    expect(prueba.buscarPuntoDelSuelo(cursor).distanceTo(antes)).toBeLessThan(0.01);
  });
});
