import { useSyncExternalStore } from 'react';

import { aplicarTema } from '../../arranque/aplicar-tema';

export const TEMAS = ['claro', 'oscuro', 'dispositivo'] as const;
export type Tema = (typeof TEMAS)[number];

const DONDE_SE_GUARDA = 'tema';
const PREFIERE_OSCURO = '(prefers-color-scheme: dark)';
const pendientes = new Set<() => void>();

export function useTema(): Tema {
  return useSyncExternalStore(suscribirse, leerTema);
}

export function elegirTema(tema: Tema): void {
  localStorage.setItem(DONDE_SE_GUARDA, tema);
  actualizar();
}

export function seguirElTema(): () => void {
  const dispositivo = matchMedia(PREFIERE_OSCURO);
  dispositivo.addEventListener('change', actualizar);
  addEventListener('storage', actualizar);
  return () => {
    dispositivo.removeEventListener('change', actualizar);
    removeEventListener('storage', actualizar);
  };
}

function leerTema(): Tema {
  const guardado = localStorage.getItem(DONDE_SE_GUARDA);
  return TEMAS.find((tema) => tema === guardado) ?? 'claro';
}

function actualizar(): void {
  aplicarTema();
  for (const avisar of pendientes) avisar();
}

function suscribirse(avisar: () => void): () => void {
  pendientes.add(avisar);
  return () => pendientes.delete(avisar);
}
