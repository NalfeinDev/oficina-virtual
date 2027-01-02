import type { Parte } from '../partes.ts';
import type { Eleccion } from './elegir-pruebas.ts';

export function soloLoCambiado(
  eleccion: Eleccion,
  crearParte: (archivos: string[]) => Parte,
): Parte[] {
  if (eleccion === 'todas') return [crearParte([])];
  return eleccion.length > 0 ? [crearParte(eleccion)] : [];
}

export function contarEleccion(nombre: string, eleccion: Eleccion): string {
  if (eleccion === 'todas') return `${nombre}: todas`;
  if (eleccion.length === 0) return `${nombre}: ninguna, lo cambiado no las toca`;
  return [`${nombre}:`, ...eleccion.map((archivo) => `  ${archivo}`)].join('\n');
}
