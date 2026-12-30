import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { OrthographicCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';

import { ALTO_DE_PLATAFORMA, ALTO_DEL_SUELO, SUELO } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';
import { type Caja, calcularCajaDePared, calcularCajaDePieza } from '../zonas/cajas';
import { COMPOSICIONES } from '../zonas/composiciones';
import { GIRO_MAXIMO } from './limites';
import { VistaDeLaOficina } from './vista';

const VENTANAS = [
  [1600, 900],
  [1440, 900],
  [600, 900],
  [1800, 500],
] as const;

function listarEsquinas({
  centroDeLaBase: [x, y, z],
  medidas: [ancho, alto, fondo],
}: Caja): Vector3[] {
  return [-0.5, 0.5].flatMap((i) =>
    [-0.5, 0.5].flatMap((k) =>
      [0, 1].map((j) => new Vector3(x + i * ancho, y + j * alto, z + k * fondo)),
    ),
  );
}

const ESQUINAS_DEL_SUELO = [SUELO.fondo.x, SUELO.frente.x].flatMap((x) =>
  [SUELO.fondo.z, SUELO.frente.z].map((z) => new Vector3(x, -ALTO_DEL_SUELO, z)),
);

const ESQUINAS_DE_MUEBLES_Y_PAREDES = DEPARTAMENTOS.flatMap((id) => {
  const { x, z } = calcularCentroDeZona(id);
  const { piezas, paredes } = COMPOSICIONES[id];
  return [...piezas.map(calcularCajaDePieza), ...paredes.map(calcularCajaDePared)]
    .flatMap(listarEsquinas)
    .map((esquina) => esquina.add(new Vector3(x, ALTO_DE_PLATAFORMA, z)));
});

const ESQUINAS_DE_ZONAS_COMUNES = ZONAS_COMUNES.flatMap(({ centro, piezas }) =>
  piezas
    .map(calcularCajaDePieza)
    .flatMap(listarEsquinas)
    .map((esquina) => esquina.add(new Vector3(centro.x, ALTO_DE_PLATAFORMA, centro.z))),
);

const TODAS_LAS_ESQUINAS = [
  ...ESQUINAS_DEL_SUELO,
  ...ESQUINAS_DE_MUEBLES_Y_PAREDES,
  ...ESQUINAS_DE_ZONAS_COMUNES,
];

const GIROS = [-GIRO_MAXIMO, 0, GIRO_MAXIMO];

function crearCamaraDe(vista: VistaDeLaOficina, width: number, height: number) {
  const camara = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 0.1, 1000);
  vista.adaptarALaVentana({ width, height });
  vista.avanzar(0, false);
  vista.colocar(camara);
  camara.updateMatrixWorld();
  return camara;
}

it.each(VENTANAS)('en %i × %i se ve la oficina entera, girada o no', (ancho, alto) => {
  for (const giro of GIROS) {
    const vista = new VistaDeLaOficina();
    vista.girar(giro);
    const camara = crearCamaraDe(vista, ancho, alto);
    for (const esquina of TODAS_LAS_ESQUINAS) {
      const { x, y } = esquina.clone().project(camara);
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    }
  }
});

it('desde la esquina más lejana y de cerca, ningún mueble llega a la cámara', () => {
  const vista = new VistaDeLaOficina();
  crearCamaraDe(vista, 1440, 900);
  vista.acercar(9, { x: 0, y: 0 });
  vista.avanzar(0, false);
  vista.desplazar(0, 9000);
  const camara = crearCamaraDe(vista, 1440, 900);

  for (const esquina of TODAS_LAS_ESQUINAS) {
    expect(Math.abs(esquina.clone().project(camara).z)).toBeLessThan(1);
  }
});
