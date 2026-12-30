import { ExtrudeGeometry, type Path, Shape } from 'three';

import { RADIO_DE_ESQUINA } from '../configuracion/medidas';

const SEGMENTOS_DE_CURVA = 8;

interface MedidasDeLosa {
  ancho: number;
  fondo: number;
  alto: number;
}

export function crearGeometriaDeLosa({ ancho, fondo, alto }: MedidasDeLosa): ExtrudeGeometry {
  return levantar(dibujarRectanguloRedondeado(ancho, fondo, RADIO_DE_ESQUINA), alto);
}

export function crearGeometriaDeMarco(
  { ancho, fondo, alto }: MedidasDeLosa,
  grosor: number,
): ExtrudeGeometry {
  const forma = dibujarRectanguloRedondeado(
    ancho + grosor * 2,
    fondo + grosor * 2,
    RADIO_DE_ESQUINA + grosor,
  );
  const hueco: Path = dibujarRectanguloRedondeado(ancho, fondo, RADIO_DE_ESQUINA);
  forma.holes.push(hueco);
  return levantar(forma, alto);
}

function levantar(forma: Shape, alto: number): ExtrudeGeometry {
  const geometria = new ExtrudeGeometry(forma, {
    depth: alto,
    bevelEnabled: false,
    curveSegments: SEGMENTOS_DE_CURVA,
  });
  geometria.rotateX(-Math.PI / 2);
  geometria.translate(0, -alto, 0);
  return geometria;
}

function dibujarRectanguloRedondeado(ancho: number, fondo: number, radio: number): Shape {
  const x = ancho / 2;
  const y = fondo / 2;

  return new Shape()
    .moveTo(-x + radio, -y)
    .lineTo(x - radio, -y)
    .absarc(x - radio, -y + radio, radio, -Math.PI / 2, 0, false)
    .lineTo(x, y - radio)
    .absarc(x - radio, y - radio, radio, 0, Math.PI / 2, false)
    .lineTo(-x + radio, y)
    .absarc(-x + radio, y - radio, radio, Math.PI / 2, Math.PI, false)
    .lineTo(-x, -y + radio)
    .absarc(-x + radio, -y + radio, radio, Math.PI, Math.PI * 1.5, false);
}
