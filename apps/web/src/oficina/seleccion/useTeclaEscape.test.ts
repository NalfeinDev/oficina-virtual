import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { useTeclaEscape } from './useTeclaEscape';

const alPulsar = vi.fn<() => void>();

beforeEach(() => {
  alPulsar.mockClear();
});
afterEach(() => {
  vi.restoreAllMocks();
});

it('Esc avisa, y las demás teclas no', () => {
  renderHook(() => useTeclaEscape(alPulsar));
  fireEvent.keyDown(document.body, { key: 'Enter' });
  expect(alPulsar).not.toHaveBeenCalled();

  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(alPulsar).toHaveBeenCalledOnce();
});

it('con la ayuda abierta, Esc solo cierra la ayuda', () => {
  const hidePopover = vi.fn<() => void>();
  const ayuda = Object.assign(document.createElement('div'), { hidePopover });
  vi.spyOn(document, 'querySelector').mockReturnValueOnce(ayuda);
  renderHook(() => useTeclaEscape(alPulsar));

  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(hidePopover).toHaveBeenCalledOnce();
  expect(alPulsar).not.toHaveBeenCalled();

  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(alPulsar).toHaveBeenCalledOnce();
});

it('al salir de la oficina deja de escuchar', () => {
  renderHook(() => useTeclaEscape(alPulsar)).unmount();
  fireEvent.keyDown(document.body, { key: 'Escape' });

  expect(alPulsar).not.toHaveBeenCalled();
});

function abrirVentana() {
  const ventana = document.createElement('dialog');
  document.body.append(ventana);
  ventana.showModal();
  return ventana;
}

function abrirDialogo() {
  const dialogo = document.createElement('div');
  dialogo.dataset['slot'] = 'dialog-content';
  document.body.append(dialogo);
  return dialogo;
}

it.each([
  ['una ventana', abrirVentana],
  ['un diálogo', abrirDialogo],
])('con %s encima de la oficina, Esc no llega a ella', (_, abrir) => {
  const capa = abrir();
  renderHook(() => useTeclaEscape(alPulsar));

  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(alPulsar).not.toHaveBeenCalled();

  capa.remove();
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(alPulsar).toHaveBeenCalledOnce();
});
