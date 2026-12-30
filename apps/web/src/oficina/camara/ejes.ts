import { CENTRO_DEL_SUELO } from '../configuracion/medidas';
import { GIRO_DE_FRENTE } from './limites';
import {
  avanzarMuelle,
  crearMuelle,
  estaParado,
  frenarMuelle,
  llegarDeGolpe,
  type Muelle,
} from './muelle';

export const SUAVIDAD = { alVolar: 0.3, conRueda: 0.18, alArrastrar: 0.08 };
const MOVIMIENTO_INVISIBLE = 1e-4;

interface Eje extends Muelle {
  suavidad: number;
}

export type Ejes = ReturnType<typeof crearEjes>;

function crearEje(valor: number): Eje {
  return { ...crearMuelle(valor), suavidad: SUAVIDAD.alVolar };
}

export function crearEjes() {
  return {
    x: crearEje(CENTRO_DEL_SUELO.x),
    z: crearEje(CENTRO_DEL_SUELO.z),
    giro: crearEje(GIRO_DE_FRENTE),
    acercamiento: crearEje(0),
    parteTapada: crearEje(0),
  };
}

export function moverEje(eje: Eje, segundos: number, conInercia: boolean): void {
  if (conInercia) avanzarMuelle(eje, segundos, eje.suavidad);
  else llegarDeGolpe(eje);
}

export function prepararViaje(ejes: Ejes): void {
  for (const eje of Object.values(ejes)) eje.suavidad = SUAVIDAD.alVolar;
}

export function interrumpirViaje(ejes: Ejes): void {
  const { x, z, giro, acercamiento } = ejes;
  for (const eje of [x, z, giro, acercamiento]) frenarMuelle(eje, eje.suavidad);
}

export function dejarQuietosSiHanLlegado(ejes: Ejes): boolean {
  const hanLlegado = Object.values(ejes).every((eje) => estaParado(eje, MOVIMIENTO_INVISIBLE));
  if (hanLlegado) Object.values(ejes).forEach(llegarDeGolpe);
  return hanLlegado;
}
