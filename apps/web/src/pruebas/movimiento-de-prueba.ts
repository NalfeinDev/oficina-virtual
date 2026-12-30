import { vi } from 'vitest';

export function simularPreferenciaDeMovimiento(prefiereMenos: boolean) {
  const preferencia = Object.assign(new EventTarget(), { matches: prefiereMenos });
  vi.stubGlobal('matchMedia', () => preferencia);

  return {
    cambiar(nueva: boolean) {
      preferencia.matches = nueva;
      preferencia.dispatchEvent(new Event('change'));
    },
  };
}
