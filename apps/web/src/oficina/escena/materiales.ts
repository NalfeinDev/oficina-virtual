import { MeshLambertMaterial } from 'three';

const OPACIDAD_DEL_CRISTAL = 0.45;

const materiales = new Map<string, MeshLambertMaterial>();

/** Uno por color, compartido por todo lo que se pinta igual. */
export function pedirMaterial(color: string, esCristal = false): MeshLambertMaterial {
  const clave = `${color}-${esCristal}`;
  const guardado = materiales.get(clave);
  if (guardado) return guardado;

  const material = new MeshLambertMaterial({
    color,
    transparent: esCristal,
    opacity: esCristal ? OPACIDAD_DEL_CRISTAL : 1,
    // Si no, una caja de cristal borra lo que tiene detrás.
    depthWrite: !esCristal,
  });
  materiales.set(clave, material);
  return material;
}
