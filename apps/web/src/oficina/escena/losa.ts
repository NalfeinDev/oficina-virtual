import { ExtrudeGeometry, Shape } from 'three';

import { RADIO_DE_ESQUINA } from '../configuracion/medidas';

const SEGMENTOS_DE_CURVA = 8;

/** Placa cuadrada con las esquinas redondeadas, tumbada y con la cara de arriba en `y = 0`. */
export function crearGeometriaDeLosa(lado: number, alto: number): ExtrudeGeometry {
  const geometria = new ExtrudeGeometry(dibujarCuadradoRedondeado(lado, RADIO_DE_ESQUINA), {
    depth: alto,
    bevelEnabled: false,
    curveSegments: SEGMENTOS_DE_CURVA,
  });
  geometria.rotateX(-Math.PI / 2);
  geometria.translate(0, -alto, 0);
  return geometria;
}

function dibujarCuadradoRedondeado(lado: number, radio: number): Shape {
  const borde = lado / 2;
  const recto = borde - radio;

  return new Shape()
    .moveTo(-recto, -borde)
    .lineTo(recto, -borde)
    .absarc(recto, -recto, radio, -Math.PI / 2, 0, false)
    .lineTo(borde, recto)
    .absarc(recto, recto, radio, 0, Math.PI / 2, false)
    .lineTo(-recto, borde)
    .absarc(-recto, recto, radio, Math.PI / 2, Math.PI, false)
    .lineTo(-borde, -recto)
    .absarc(-recto, -recto, radio, Math.PI, Math.PI * 1.5, false);
}
