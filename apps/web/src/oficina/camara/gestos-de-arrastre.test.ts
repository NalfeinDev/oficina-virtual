import { beforeEach, describe, expect, it } from 'vitest';

import {
  type CamaraDePrueba,
  montarCamaraDePrueba,
  CENTRO,
  DERECHO,
  IZQUIERDO,
} from '../../pruebas/camara-de-prueba';
import { CENTRO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { GIRO_DE_FRENTE, GIRO_MAXIMO } from './limites';

const CENTRAL = 4;

let prueba: CamaraDePrueba;

beforeEach(() => {
  prueba = montarCamaraDePrueba();
});

describe('desplazamiento', () => {
  it('el suelo sigue al cursor', () => {
    for (let i = 0; i < 5; i++) prueba.rueda(-120);
    prueba.dejarQuieta();
    const agarrado = prueba.buscarPuntoDelSuelo(CENTRO);

    prueba.arrastrar(IZQUIERDO, 80, 60);
    prueba.dejarQuieta();

    const { clientX, clientY } = CENTRO;
    const soltado = prueba.buscarPuntoDelSuelo({ clientX: clientX + 80, clientY: clientY + 60 });
    expect(soltado.distanceTo(agarrado)).toBeLessThan(0.02);
  });

  it.each([
    [9000, 0],
    [-9000, 0],
    [0, 9000],
    [0, -9000],
  ])('arrastrando %i, %i el centro de la vista sigue en la oficina', (x, y) => {
    for (let i = 0; i < 20; i++) prueba.rueda(-120);
    prueba.dejarQuieta();
    prueba.arrastrar(IZQUIERDO, x, y);
    prueba.dejarQuieta();

    const centro = prueba.buscarPuntoDelSuelo(CENTRO);
    expect(centro.x).toBeGreaterThan(SUELO.fondo.x);
    expect(centro.x).toBeLessThan(SUELO.frente.x);
    expect(centro.z).toBeGreaterThan(SUELO.fondo.z);
    expect(centro.z).toBeLessThan(SUELO.frente.z);
  });

  it('al alejarse del todo vuelve al centro', () => {
    for (let i = 0; i < 20; i++) prueba.rueda(-120);
    prueba.dejarQuieta();
    prueba.arrastrar(IZQUIERDO, 9000, 0);
    prueba.dejarQuieta();
    for (let i = 0; i < 20; i++) prueba.rueda(120);
    prueba.dejarQuieta();

    const { x, z } = prueba.buscarPuntoDelSuelo(CENTRO);
    expect(x).toBeCloseTo(CENTRO_DEL_SUELO.x, 2);
    expect(z).toBeCloseTo(CENTRO_DEL_SUELO.z, 2);
  });
});

describe('límites', () => {
  it('frena sin rebotar', () => {
    for (let i = 0; i < 6; i++) prueba.rueda(-120);
    prueba.dejarQuieta();
    prueba.arrastrar(IZQUIERDO, -3000, 0);
    let anterior = prueba.camara.position.x;
    for (let i = 0; i < 120; i++) {
      prueba.avanzar();
      expect(prueba.camara.position.x).toBeGreaterThanOrEqual(anterior);
      anterior = prueba.camara.position.x;
    }
  });
});

describe('giro', () => {
  it.each([
    [9000, -GIRO_MAXIMO],
    [-9000, GIRO_MAXIMO],
  ])('arrastrando %i con el botón derecho para a 25 grados, sin inclinarse', (x, giro) => {
    const altura = prueba.camara.position.y;
    prueba.arrastrar(DERECHO, x, 500);
    prueba.dejarQuieta();

    const { x: haciaX, z: haciaZ } = prueba.camara.position
      .clone()
      .sub(prueba.buscarPuntoDelSuelo(CENTRO));
    expect(Math.atan2(haciaX, haciaZ)).toBeCloseTo(GIRO_DE_FRENTE + giro);
    expect(prueba.camara.position.y).toBeCloseTo(altura);
  });
});

describe('lo que no mueve la cámara', () => {
  it('arrastrar con el botón central', () => {
    for (let i = 0; i < 5; i++) prueba.rueda(-120);
    prueba.dejarQuieta();
    const antes = prueba.camara.position.clone();
    prueba.arrastrar(CENTRAL, 200, 100);
    prueba.dejarQuieta();

    expect(prueba.camara.position.distanceTo(antes)).toBeCloseTo(0);
  });

  it('el botón derecho no abre el menú del navegador, porque gira', () => {
    const menu = new MouseEvent('contextmenu', { cancelable: true });
    prueba.elemento.dispatchEvent(menu);

    expect(menu.defaultPrevented).toBe(true);
  });
});
