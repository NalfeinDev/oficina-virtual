import { MeshLambertMaterial } from 'three';

const OPACIDAD_DEL_CRISTAL = 0.45;

const materiales = new Map<string, MeshLambertMaterial>();

export function pedirMaterialCompartido(color: string, esCristal = false): MeshLambertMaterial {
  const clave = `${color}-${esCristal}`;
  const guardado = materiales.get(clave);
  if (guardado) return guardado;

  const material = new MeshLambertMaterial({
    color,
    transparent: esCristal,
    opacity: esCristal ? OPACIDAD_DEL_CRISTAL : 1,
    depthWrite: !esCristal,
  });
  materiales.set(clave, material);
  return material;
}
