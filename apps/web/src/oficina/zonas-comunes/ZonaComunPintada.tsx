import type { ColoresDeLaEscena } from '../configuracion/colores';
import {
  ALTO_DE_PLATAFORMA,
  ANCHO_DE_ZONA_COMUN,
  FONDO_DE_ZONA_COMUN,
} from '../configuracion/medidas';
import { crearGeometriaDeLosa } from '../escena/losa';
import { Plataforma } from '../escena/Plataforma';
import { Mueble } from '../muebles/Mueble';
import type { ZonaComun } from './zonas-comunes';

const GEOMETRIA_COMPARTIDA = crearGeometriaDeLosa({
  ancho: ANCHO_DE_ZONA_COMUN,
  fondo: FONDO_DE_ZONA_COMUN,
  alto: ALTO_DE_PLATAFORMA,
});

interface PropiedadesZonaComunPintada {
  zona: ZonaComun;
  colores: ColoresDeLaEscena;
}

export function ZonaComunPintada({ zona, colores }: PropiedadesZonaComunPintada) {
  const { id, centro, piezas } = zona;

  return (
    <group name={id} position={[centro.x, ALTO_DE_PLATAFORMA, centro.z]}>
      <Plataforma geometria={GEOMETRIA_COMPARTIDA} color={colores.comunes.plataforma} />
      {piezas.map((pieza) => (
        <Mueble
          key={`${pieza.tipo}-${pieza.x}-${pieza.z}`}
          {...pieza}
          colorDeZona={colores.comunes.muebles}
          colores={colores.muebles}
        />
      ))}
    </group>
  );
}
