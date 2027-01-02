import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { describe, expect, it } from 'vitest';

import tema from '../../estilos/tema.css?raw';
import { compararLuces, leerColorHexadecimal, pasarALuz } from '../../pruebas/contraste';
import { pedirColorSuave } from './colores';

const CONTRASTE_PARA_TEXTO = 4.5;

const leerCanales = (nombre: string) => pasarALuz(leerColorHexadecimal(tema, nombre));

describe.each(DEPARTAMENTOS)('color de %s', (id) => {
  const color = leerCanales(`departamento-${id}`);

  it('el texto se lee sobre la cabecera del panel', () => {
    const proporcion = Number(/ (\d+)%/.exec(pedirColorSuave(id))?.[1]) / 100;
    const suave = color.map((canal) => canal * proporcion + (1 - proporcion));

    expect(compararLuces(leerCanales('tinta'), suave)).toBeGreaterThan(CONTRASTE_PARA_TEXTO);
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
  expect(compararLuces(leerCanales(texto), leerCanales(fondo))).toBeGreaterThan(
    CONTRASTE_PARA_TEXTO,
  );
});

it.each(['superficie', 'fondo'])('el texto secundario se lee sobre %s', (fondo) => {
  expect(compararLuces(leerCanales('tinta-suave'), leerCanales(fondo))).toBeGreaterThan(
    CONTRASTE_PARA_TEXTO,
  );
});
