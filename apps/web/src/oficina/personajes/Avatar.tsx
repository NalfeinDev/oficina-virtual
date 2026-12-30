import { Cubo } from '../escena/Cubo';
import { calcularCajaDePersonaje } from '../zonas/cajas';
import type { LugarEnLaZona } from '../zonas/composiciones';

export function Avatar({ lugar, color }: { lugar: LugarEnLaZona; color: string }) {
  return <Cubo nombre="personaje" caja={calcularCajaDePersonaje(lugar)} color={color} />;
}
