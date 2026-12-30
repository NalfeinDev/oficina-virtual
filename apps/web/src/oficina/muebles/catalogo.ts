import type { Tono } from '../configuracion/colores';

interface FichaDeMueble {
  medidas: readonly [ancho: number, alto: number, fondo: number];
  tono: Tono;
}

export const CATALOGO = {
  aparador: { medidas: [1.1, 1.3, 0.7], tono: 'madera' },
  archivador: { medidas: [1.2, 1.3, 0.7], tono: 'zona' },
  banco: { medidas: [1.7, 0.5, 0.5], tono: 'madera' },
  barra: { medidas: [3.2, 1.1, 0.7], tono: 'madera' },
  caballete: { medidas: [0.9, 1.8, 0.6], tono: 'claro' },
  cafetera: { medidas: [0.6, 0.5, 0.5], tono: 'claro' },
  camaDePerro: { medidas: [1.1, 0.25, 0.9], tono: 'claro' },
  caseta: { medidas: [1.3, 1.3, 1.3], tono: 'zona' },
  casillero: { medidas: [1.7, 2, 0.6], tono: 'zona' },
  contrabarra: { medidas: [3.4, 1.5, 0.55], tono: 'madera' },
  corcho: { medidas: [2.8, 1.9, 0.2], tono: 'madera' },
  dispensadorDeAgua: { medidas: [0.6, 1.3, 0.6], tono: 'claro' },
  escritorio: { medidas: [2.3, 0.8, 1], tono: 'claro' },
  escritorioDeDespacho: { medidas: [2.6, 0.85, 1.1], tono: 'madera' },
  estanteria: { medidas: [1.4, 1.8, 0.5], tono: 'madera' },
  esterilla: { medidas: [2.3, 0.06, 1], tono: 'zona' },
  futbolin: { medidas: [1.6, 0.9, 1], tono: 'zona' },
  hucha: { medidas: [0.5, 0.4, 0.4], tono: 'zona' },
  invernadero: { medidas: [2.2, 1.9, 1.5], tono: 'cristal' },
  jardinera: { medidas: [2.2, 0.9, 0.7], tono: 'planta' },
  lampara: { medidas: [0.5, 1.7, 0.5], tono: 'claro' },
  libreria: { medidas: [2, 2.1, 0.6], tono: 'zona' },
  libreriaBaja: { medidas: [1.7, 1.5, 0.6], tono: 'zona' },
  mesaAlta: { medidas: [1, 0.85, 1], tono: 'madera' },
  mesaBaja: { medidas: [1.3, 0.4, 0.9], tono: 'madera' },
  mesaDeBandejas: { medidas: [3, 1.1, 0.8], tono: 'claro' },
  mesaDeDibujo: { medidas: [2, 0.8, 1.1], tono: 'madera' },
  nevera: { medidas: [0.9, 2, 0.8], tono: 'claro' },
  pantalla: { medidas: [2.2, 1.6, 0.2], tono: 'claro' },
  planta: { medidas: [0.7, 1.3, 0.7], tono: 'planta' },
  puf: { medidas: [1.3, 0.8, 1.3], tono: 'zona' },
  recreativa: { medidas: [0.9, 1.8, 0.9], tono: 'zona' },
  silla: { medidas: [0.7, 0.95, 0.7], tono: 'zona' },
  sillon: { medidas: [1.1, 0.9, 1.1], tono: 'zona' },
  sofa: { medidas: [2.6, 0.9, 1.1], tono: 'zona' },
  taburete: { medidas: [0.45, 0.6, 0.45], tono: 'zona' },
  telefono: { medidas: [0.4, 0.3, 0.3], tono: 'zona' },
  vitrina: { medidas: [1.5, 1.3, 0.8], tono: 'cristal' },
} as const satisfies Record<string, FichaDeMueble>;

export type TipoDeMueble = keyof typeof CATALOGO;
