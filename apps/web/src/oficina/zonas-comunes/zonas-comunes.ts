import {
  ANCHO_DE_PASILLO,
  ANCHO_DE_ZONA_COMUN,
  Z_DE_LAS_ZONAS_COMUNES,
} from '../configuracion/medidas';
import type { Pieza } from '../zonas/composiciones';

export interface ZonaComun {
  id: string;
  nombre: string;
  centro: { x: number; z: number };
  piezas: readonly Pieza[];
}

const DEL_CENTRO_A_CADA_ZONA = (ANCHO_DE_ZONA_COMUN + ANCHO_DE_PASILLO) / 2;

export const ZONAS_COMUNES: readonly ZonaComun[] = [
  {
    id: 'cafeteria',
    nombre: 'Cafetería',
    centro: { x: -DEL_CENTRO_A_CADA_ZONA, z: Z_DE_LAS_ZONAS_COMUNES },
    piezas: [
      { tipo: 'barra', x: -2.6, z: -1.5 },
      { tipo: 'cafetera', x: -3.4, z: -1.5, alturaDeApoyo: 1.1 },
      { tipo: 'planta', x: -5.2, z: -1.8 },
      { tipo: 'mesaAlta', x: 0.4, z: 0.8 },
      { tipo: 'taburete', x: -0.6, z: 0.8 },
      { tipo: 'taburete', x: 1.4, z: 0.8 },
      { tipo: 'mesaAlta', x: 3, z: -1.3 },
      { tipo: 'taburete', x: 2, z: -1.3 },
      { tipo: 'taburete', x: 4, z: -1.3 },
    ],
  },
  {
    id: 'juegos',
    nombre: 'Sala de juegos',
    centro: { x: DEL_CENTRO_A_CADA_ZONA, z: Z_DE_LAS_ZONAS_COMUNES },
    piezas: [
      { tipo: 'futbolin', x: -3.4, z: 0 },
      { tipo: 'pantalla', x: 0.5, z: -2.2 },
      { tipo: 'sofa', x: 0.5, z: 0.3 },
      { tipo: 'recreativa', x: 4.2, z: -1.7 },
    ],
  },
];
