import { vi } from 'vitest';

const estilos = document.createElement('style');

export function simularVentanaDeOrdenador() {
  estilos.textContent = String.raw`.md\:hidden { display: none; }`;
  document.head.append(estilos);
}

export function simularVentanaEstrecha() {
  estilos.textContent = String.raw`.max-md\:hidden { display: none; }`;
  vi.stubGlobal('matchMedia', (consulta: string) =>
    Object.assign(new EventTarget(), { matches: consulta.includes('max-width') }),
  );
}
