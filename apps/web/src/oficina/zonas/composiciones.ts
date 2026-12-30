import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { TipoDeMueble } from '../muebles/catalogo';

/** Metros desde el centro de la zona. Lo que va hacia la cámara tiene `x` y `z` positivos. */
export interface Lugar {
  x: number;
  z: number;
}

export interface Pieza extends Lugar {
  tipo: TipoDeMueble;
  /** A lo largo de `z` en vez de `x`. */
  girada?: true;
  /** Lo que está encima de otro mueble. */
  altura?: number;
}

export interface Pared {
  /** Vistos desde la cámara. No hay más: por delante taparían la zona. */
  lado: 'fondo-izquierdo' | 'fondo-derecho';
  alto: number;
  tono: 'zona' | 'cristal';
}

export interface Composicion {
  piezas: readonly Pieza[];
  personaje: Lugar;
  paredes: readonly Pared[];
}

export const COMPOSICIONES: Record<Departamento, Composicion> = {
  creativos: {
    piezas: [
      { tipo: 'corcho', x: -3.2, z: 0.2, girada: true },
      { tipo: 'caballete', x: -0.6, z: -2.7 },
      { tipo: 'estanteria', x: 2.4, z: -3 },
      { tipo: 'mesaDeDibujo', x: -1.3, z: 1.3 },
      { tipo: 'mesaDeDibujo', x: 1.4, z: -1.1 },
      { tipo: 'planta', x: -2.8, z: -2.7 },
    ],
    personaje: { x: -1, z: -0.7 },
    paredes: [],
  },
  correo: {
    piezas: [
      { tipo: 'mesaDeBandejas', x: -2.8, z: -0.6, girada: true },
      { tipo: 'casillero', x: -0.8, z: -3 },
      { tipo: 'planta', x: 0.9, z: -3 },
      { tipo: 'archivador', x: 2.3, z: -2.9 },
      { tipo: 'escritorio', x: 1.6, z: -0.5 },
    ],
    personaje: { x: 0.8, z: -1.7 },
    paredes: [{ lado: 'fondo-izquierdo', alto: 1.3, tono: 'zona' }],
  },
  mascota: {
    piezas: [
      { tipo: 'jardinera', x: -1.4, z: -2.9 },
      { tipo: 'invernadero', x: 2, z: -2.5 },
      { tipo: 'caseta', x: -2.4, z: -0.4 },
      { tipo: 'camaDePerro', x: -2.5, z: 2 },
      { tipo: 'banco', x: 2.9, z: -0.4, girada: true },
    ],
    personaje: { x: 0.2, z: -1.3 },
    paredes: [],
  },
  estudios: {
    piezas: [
      { tipo: 'libreria', x: -3, z: 1.6, girada: true },
      { tipo: 'libreria', x: -3, z: -1.1, girada: true },
      { tipo: 'escritorio', x: 0.7, z: -2.3 },
      { tipo: 'lampara', x: 2.7, z: -2.6 },
      { tipo: 'sillon', x: -1.4, z: 1.3 },
      { tipo: 'planta', x: -1.4, z: -2.9 },
    ],
    personaje: { x: 0.5, z: -1 },
    paredes: [],
  },
  coordinacion: {
    piezas: [
      { tipo: 'contrabarra', x: -0.4, z: -3 },
      { tipo: 'barra', x: -0.6, z: -0.8 },
      { tipo: 'vitrina', x: 1.9, z: -1.2, girada: true },
      { tipo: 'mesaAlta', x: -2.4, z: 1.5 },
      { tipo: 'planta', x: -2.9, z: 2.8 },
      { tipo: 'planta', x: 3, z: -2.7 },
    ],
    personaje: { x: -0.4, z: -1.9 },
    paredes: [
      { lado: 'fondo-izquierdo', alto: 2.2, tono: 'zona' },
      { lado: 'fondo-derecho', alto: 2.2, tono: 'zona' },
    ],
  },
  gastos: {
    piezas: [
      { tipo: 'escritorioDeDespacho', x: 0.1, z: -0.6 },
      { tipo: 'hucha', x: -0.7, z: -0.6, altura: 0.85 },
      { tipo: 'archivador', x: 2.5, z: -2.8 },
      { tipo: 'planta', x: -2.6, z: -2.6 },
      { tipo: 'planta', x: -2.8, z: 2.6 },
      { tipo: 'silla', x: -1.4, z: 1.1 },
    ],
    personaje: { x: 0.2, z: -1.8 },
    paredes: [
      { lado: 'fondo-izquierdo', alto: 1.8, tono: 'cristal' },
      { lado: 'fondo-derecho', alto: 1.8, tono: 'cristal' },
    ],
  },
  hogar: {
    piezas: [
      { tipo: 'sofa', x: -2.8, z: 0, girada: true },
      { tipo: 'mesaBaja', x: -0.9, z: 0.4 },
      { tipo: 'nevera', x: -0.8, z: -2.9 },
      { tipo: 'aparador', x: 0.6, z: -2.9 },
      { tipo: 'dispensadorDeAgua', x: 1.9, z: -2.9 },
      { tipo: 'sillon', x: 2, z: -1 },
    ],
    personaje: { x: 0.2, z: -1.4 },
    paredes: [],
  },
  gestiones: {
    piezas: [
      { tipo: 'libreriaBaja', x: -3, z: 0.9, girada: true },
      { tipo: 'escritorio', x: -0.7, z: -1 },
      { tipo: 'escritorio', x: 1.8, z: -1 },
      { tipo: 'telefono', x: -1.3, z: -0.9, altura: 0.8 },
      { tipo: 'silla', x: 1.8, z: -2.2 },
    ],
    personaje: { x: -0.6, z: -2.2 },
    paredes: [{ lado: 'fondo-derecho', alto: 1.7, tono: 'zona' }],
  },
  salud: {
    piezas: [
      { tipo: 'puf', x: -2.5, z: -0.7 },
      { tipo: 'puf', x: -2.4, z: 1.7 },
      { tipo: 'mesaBaja', x: -0.4, z: 0 },
      { tipo: 'esterilla', x: 0.6, z: -2.6 },
      { tipo: 'planta', x: -2.6, z: -2.7 },
      { tipo: 'planta', x: 2.9, z: -2.6 },
    ],
    personaje: { x: 1.6, z: -1 },
    paredes: [],
  },
};
