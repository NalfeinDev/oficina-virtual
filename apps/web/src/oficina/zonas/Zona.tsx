import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { type ColoresDeLaEscena, suavizarColor } from '../configuracion/colores';
import { ALTO_DE_PLATAFORMA, LADO_DE_ZONA } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { Cubo } from '../escena/Cubo';
import { crearGeometriaDeLosa } from '../escena/losa';
import { Plataforma } from '../escena/Plataforma';
import { Mueble } from '../muebles/Mueble';
import { Avatar } from '../personajes/Avatar';
import { calcularCajaDePared } from './cajas';
import { COMPOSICIONES } from './composiciones';

const GEOMETRIA_COMPARTIDA = crearGeometriaDeLosa({
  ancho: LADO_DE_ZONA,
  fondo: LADO_DE_ZONA,
  alto: ALTO_DE_PLATAFORMA,
});

interface PropiedadesZona {
  departamento: Departamento;
  colores: ColoresDeLaEscena;
}

export function Zona({ departamento, colores }: PropiedadesZona) {
  const { x, z } = calcularCentroDeZona(departamento);
  const { piezas, personaje, paredes } = COMPOSICIONES[departamento];
  const colorDeZona = colores.zonas[departamento];

  return (
    <group name={departamento} position={[x, ALTO_DE_PLATAFORMA, z]}>
      <Plataforma geometria={GEOMETRIA_COMPARTIDA} color={suavizarColor(colorDeZona)} />
      {paredes.map((pared) => (
        <Cubo
          key={pared.lado}
          nombre="pared"
          caja={calcularCajaDePared(pared)}
          color={pared.tono === 'zona' ? colorDeZona : colores.muebles.cristal}
          esCristal={pared.tono === 'cristal'}
        />
      ))}
      {piezas.map((pieza) => (
        <Mueble
          key={`${pieza.tipo}-${pieza.x}-${pieza.z}`}
          {...pieza}
          colorDeZona={colorDeZona}
          colores={colores.muebles}
        />
      ))}
      <Avatar lugar={personaje} color={colores.personaje} />
    </group>
  );
}
