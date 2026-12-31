import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import tema from '../../estilos/tema.css?raw';
import { pedirColorSuave } from './colores';

const CONTRASTE_PARA_TEXTO = 4.5;
const CONTRASTE_PARA_ICONOS = 3;

function leerCanales(nombre: string): number[] {
  const color = new RegExp(`--color-${nombre}: #([\\da-f]{6});`).exec(tema)?.[1];
  if (!color) throw new Error(`Falta el color ${nombre}`);
  return [0, 2, 4].map((inicio) => {
    const canal = parseInt(color.slice(inicio, inicio + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
}

function medirLuz([rojo = 0, verde = 0, azul = 0]: number[]): number {
  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

function medirContraste(uno: number[], otro: number[]): number {
  const [oscuro = 0, claro = 0] = [medirLuz(uno), medirLuz(otro)].toSorted((a, b) => a - b);
  return (claro + 0.05) / (oscuro + 0.05);
}

describe.each(DEPARTAMENTOS)('color de %s', (id) => {
  const color = leerCanales(`departamento-${id}`);

  it('el texto se lee sobre la cabecera del panel', () => {
    const proporcion = Number(/ (\d+)%/.exec(pedirColorSuave(id))?.[1]) / 100;
    const suave = color.map((canal) => canal * proporcion + (1 - proporcion));

    expect(medirContraste(leerCanales('tinta'), suave)).toBeGreaterThan(CONTRASTE_PARA_TEXTO);
  });

  it('el icono se distingue sobre su cuadro', () => {
    expect(medirContraste(leerCanales('tinta'), color)).toBeGreaterThan(CONTRASTE_PARA_ICONOS);
  });
});

it.each([
  ['tinta', 'campo'],
  ['tinta', 'campo-encima'],
  ['principal', 'campo'],
  ['superficie', 'principal'],
  ['principal', 'superficie'],
  ['principal', 'principal-suave'],
  ['tinta-suave', 'apagado'],
])('el texto de color %s se lee sobre %s', (texto, fondo) => {
  expect(medirContraste(leerCanales(texto), leerCanales(fondo))).toBeGreaterThan(
    CONTRASTE_PARA_TEXTO,
  );
});

it.each(['superficie', 'fondo'])('el texto secundario se lee sobre %s', (fondo) => {
  expect(medirContraste(leerCanales('tinta-suave'), leerCanales(fondo))).toBeGreaterThan(
    CONTRASTE_PARA_TEXTO,
  );
});
