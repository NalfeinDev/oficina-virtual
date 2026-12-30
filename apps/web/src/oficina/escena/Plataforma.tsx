import { ALTO_DE_PLATAFORMA, LADO_DE_ZONA } from '../configuracion/medidas';
import { crearGeometriaDeLosa } from './losa';
import { pedirMaterialCompartido } from './materiales';

const GEOMETRIA_COMPARTIDA = crearGeometriaDeLosa(LADO_DE_ZONA, ALTO_DE_PLATAFORMA);

export function Plataforma({ color }: { color: string }) {
  return (
    <mesh
      name="plataforma"
      geometry={GEOMETRIA_COMPARTIDA}
      material={pedirMaterialCompartido(color)}
    />
  );
}
