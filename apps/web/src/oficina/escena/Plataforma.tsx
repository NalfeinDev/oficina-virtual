import { ALTO_DE_PLATAFORMA, LADO_DE_ZONA } from '../configuracion/medidas';
import { crearGeometriaDeLosa } from './losa';
import { pedirMaterial } from './materiales';

/** La misma para las nueve. */
const GEOMETRIA = crearGeometriaDeLosa(LADO_DE_ZONA, ALTO_DE_PLATAFORMA);

export function Plataforma({ color }: { color: string }) {
  return <mesh name="plataforma" geometry={GEOMETRIA} material={pedirMaterial(color)} />;
}
