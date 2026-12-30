import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type CamaraDePrueba, montarCamaraDePrueba } from '../../pruebas/camara-de-prueba';
import { escucharTeclado } from './escuchar-teclado';
import { crearTeclado, type Teclado } from './teclado';

const pedirFotograma = vi.fn<() => void>();
let prueba: CamaraDePrueba;
let teclado: Teclado;
let zona: HTMLElement;

beforeEach(() => {
  pedirFotograma.mockClear();
  prueba = montarCamaraDePrueba();
  teclado = crearTeclado(prueba.vista);
  zona = document.createElement('div');
  escucharTeclado(zona, teclado, { verTodo: () => prueba.vista.verTodo(), pedirFotograma });
});

function pulsar(key: string, opciones: KeyboardEventInit = {}) {
  const evento = new KeyboardEvent('keydown', { key, code: key, cancelable: true, ...opciones });
  zona.dispatchEvent(evento);
  return evento;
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

describe('soltar', () => {
  it('un toque más corto que un fotograma también mueve', () => {
    const zoom = prueba.camara.zoom;
    pulsar('+');
    soltar('+');
    pasar(1);

    expect(prueba.camara.zoom).toBeGreaterThan(zoom * 1.05);
    expect(teclado.avanzar(1 / 60)).toBe(false);
  });

  it('una pausa antes de pulsar no cuenta como tiempo pulsada', () => {
    const zoom = prueba.camara.zoom;
    pulsar('+');
    teclado.avanzar(30);
    prueba.dejarQuieta();

    expect(prueba.camara.zoom).toBeLessThan(zoom * 1.05);
  });

  it('al perder el foco se para, aunque la tecla siga pulsada', () => {
    pulsar('+');
    zona.dispatchEvent(new FocusEvent('blur'));

    expect(teclado.avanzar(1 / 60)).toBe(false);
  });
});

describe('lo que no es suyo', () => {
  it.each(['ctrlKey', 'altKey', 'metaKey'])('con %s deja actuar al navegador', (modificador) => {
    for (const tecla of ['+', '-', 'ArrowLeft', 'Home']) {
      expect(pulsar(tecla, { [modificador]: true }).defaultPrevented).toBe(false);
    }
    expect(pedirFotograma).not.toHaveBeenCalled();
  });

  it.each(['Tab', 'Escape', 'n', 'F5', 'Enter'])('no toca %s', (tecla) => {
    expect(pulsar(tecla).defaultPrevented).toBe(false);
    expect(pedirFotograma).not.toHaveBeenCalled();
  });

  it('no se entera de lo que se escribe en un campo', () => {
    const campo = document.createElement('input');
    document.body.append(zona, campo);
    const evento = new KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true });
    campo.dispatchEvent(evento);

    expect(evento.defaultPrevented).toBe(false);
    expect(pedirFotograma).not.toHaveBeenCalled();
    zona.remove();
    campo.remove();
  });
});
