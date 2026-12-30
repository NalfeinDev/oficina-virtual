import { Cubo } from '../escena/Cubo';
import { calcularCajaDePersonaje } from '../zonas/cajas';
import type { Lugar } from '../zonas/composiciones';

/** De momento, un cubo de su altura para ver las proporciones. */
export function Avatar({ lugar, color }: { lugar: Lugar; color: string }) {
  return <Cubo nombre="personaje" caja={calcularCajaDePersonaje(lugar)} color={color} />;
}
