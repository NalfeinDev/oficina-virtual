import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { Mesh, MeshLambertMaterial, type Object3D } from 'three';

import { suavizarColor } from '../configuracion/colores';
import { pedirMaterialCompartido } from '../escena/materiales';

interface Lugar {
  escena: Object3D;
  lienzo: HTMLElement;
  pedirFotograma: () => void;
}

export function crearSenialDeZona({ escena, lienzo, pedirFotograma }: Lugar) {
  let senialada: Departamento | undefined;
  let dejarComoEstaba: (() => void) | undefined;

  return (departamento: Departamento | undefined) => {
    if (departamento === senialada) return;
    dejarComoEstaba?.();
    senialada = departamento;
    dejarComoEstaba = departamento && aclararPlataforma(escena, departamento);
    lienzo.style.cursor = departamento ? 'pointer' : '';
    pedirFotograma();
  };
}

function aclararPlataforma(escena: Object3D, departamento: Departamento): (() => void) | undefined {
  const plataforma = escena.getObjectByName(departamento)?.getObjectByName('plataforma');
  if (!(plataforma instanceof Mesh)) return undefined;
  const { material } = plataforma;
  if (!(material instanceof MeshLambertMaterial)) return undefined;

  plataforma.material = pedirMaterialCompartido(suavizarColor(`#${material.color.getHexString()}`));
  return () => {
    plataforma.material = material;
  };
}
