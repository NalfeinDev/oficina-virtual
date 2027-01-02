import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { aplicarTema } from '../../arranque/aplicar-tema';
import { elegirTema, seguirElTema, useTema } from './tema';

const leerLoAplicado = () => [
  document.documentElement.dataset['tema'],
  document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
];

function simularDispositivo(esOscuro: boolean) {
  const dispositivo = Object.assign(new EventTarget(), { matches: esOscuro });
  vi.stubGlobal('matchMedia', () => dispositivo);
  return dispositivo;
}

beforeEach(() => {
  document.head.innerHTML = '<meta name="theme-color" data-claro="#ffffff" data-oscuro="#000000">';
});
afterEach(() => {
  localStorage.clear();
  document.head.innerHTML = '';
  delete document.documentElement.dataset['tema'];
});

describe('al cargar', () => {
  it.each([
    [undefined, true, 'claro', '#ffffff'],
    ['claro', true, 'claro', '#ffffff'],
    ['oscuro', false, 'oscuro', '#000000'],
    ['dispositivo', true, 'oscuro', '#000000'],
    ['dispositivo', false, 'claro', '#ffffff'],
    ['otra cosa', true, 'claro', '#ffffff'],
  ])(
    'con %s guardado y el dispositivo en oscuro (%s) sale en %s',
    (guardado, enOscuro, ...sale) => {
      simularDispositivo(enOscuro);
      if (guardado) localStorage.setItem('tema', guardado);

      aplicarTema();

      expect(leerLoAplicado()).toEqual(sale);
    },
  );
});

describe('al elegir', () => {
  it('se aplica al momento y se guarda', () => {
    const { result } = renderHook(useTema);
    expect(result.current).toBe('claro');

    act(() => elegirTema('oscuro'));

    expect(result.current).toBe('oscuro');
    expect(leerLoAplicado()).toEqual(['oscuro', '#000000']);
    expect(localStorage.getItem('tema')).toBe('oscuro');
  });

  it('sigue al dispositivo y a las demás pestañas, hasta que se deja de seguir', () => {
    const dispositivo = simularDispositivo(false);
    const dejarDeSeguir = seguirElTema();
    elegirTema('dispositivo');
    dispositivo.matches = true;
    dispositivo.dispatchEvent(new Event('change'));
    expect(leerLoAplicado()).toEqual(['oscuro', '#000000']);

    localStorage.setItem('tema', 'claro');
    dispatchEvent(new Event('storage'));
    expect(leerLoAplicado()).toEqual(['claro', '#ffffff']);

    dejarDeSeguir();
    localStorage.setItem('tema', 'oscuro');
    dispatchEvent(new Event('storage'));
    expect(leerLoAplicado()).toEqual(['claro', '#ffffff']);
  });
});
