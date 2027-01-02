import { describe, expect, it } from 'vitest';

import tema from '../../estilos/tema.css?raw';
import { leerColorHexadecimal, medirContraste, mezclar } from '../../pruebas/contraste';
import { CRISTAL, VELO } from './cristal';

const CONTRASTE_PARA_TEXTO = 4.5;
const CONTRASTE_PARA_CAMPOS = 3;
const NEGRO = [0, 0, 0];
const BLANCO = [255, 255, 255];

const utilidad = /@utility sobre-cristal \{([^]*?)\n\}/.exec(tema)?.[1] ?? '';
const [soloEnClaro = '', soloEnOscuro = ''] = utilidad.split(':root[');
const enClaro = soloEnClaro + tema;
const enOscuro = soloEnOscuro + enClaro;

function leerOpacidad(clases: string, clase: string): number {
  const opacidad = clases.split(' ').find((una) => una.startsWith(`${clase}/`));
  return Number(opacidad?.slice(clase.length + 1)) / 100;
}

const aclarar = (fondo: number[]) =>
  mezclar(leerColorHexadecimal(enClaro, 'pared'), fondo, leerOpacidad(VELO, 'bg-pared'));
const anochecer = (fondo: number[]) =>
  leerColorHexadecimal(enOscuro, 'pared').map((canal, i) => (canal * (fondo[i] ?? 0)) / 255);

describe.each([
  ['claro', enClaro, aclarar, 'bg-superficie'],
  ['oscuro', enOscuro, anochecer, 'dark:bg-superficie'],
])('tema %s', (_, css, ponerVelo, clase) => {
  const color = (nombre: string) => leerColorHexadecimal(css, nombre);

  describe.each([
    ['más oscura', NEGRO],
    ['más clara', BLANCO],
  ])('sobre la zona %s que puede haber detrás', (__, fondo) => {
    const opacidad = leerOpacidad(CRISTAL, clase);
    const cristal = mezclar(color('superficie'), ponerVelo(fondo), opacidad);

    it.each(['tinta', 'tinta-suave', 'principal'])('se lee el texto de color %s', (texto) => {
      expect(medirContraste(color(texto), cristal)).toBeGreaterThan(CONTRASTE_PARA_TEXTO);
    });

    it('el borde de los campos se distingue del cristal', () => {
      expect(medirContraste(color('borde-campo'), cristal)).toBeGreaterThan(CONTRASTE_PARA_CAMPOS);
    });
  });

  it.each([
    ['superficie', 'principal'],
    ['superficie', 'principal-encima'],
    ['superficie', 'principal-pulsado'],
    ['principal', 'principal-suave'],
    ['tinta-suave', 'apagado'],
    ['tinta', 'campo'],
    ['tinta', 'campo-encima'],
    ['principal', 'campo'],
  ])('se lee %s sobre %s', (texto, fondo) => {
    expect(medirContraste(color(texto), color(fondo))).toBeGreaterThan(CONTRASTE_PARA_TEXTO);
  });

  it.each(['campo', 'campo-encima'])('el borde se distingue de %s', (fondo) => {
    expect(medirContraste(color('borde-campo'), color(fondo))).toBeGreaterThan(
      CONTRASTE_PARA_CAMPOS,
    );
  });
});
