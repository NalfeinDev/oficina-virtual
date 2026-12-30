import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { type BufferGeometry, Mesh, MeshLambertMaterial, type Object3D } from 'three';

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

type Plataforma = Mesh<BufferGeometry, MeshLambertMaterial>;

function aclararPlataforma(escena: Object3D, departamento: Departamento): () => void {
  const deshacer: (() => void)[] = [];
  escena.getObjectByName(departamento)?.traverse((objeto) => {
    if (!esPlataforma(objeto)) return;
    const { material } = objeto;
    objeto.material = pedirMaterialCompartido(suavizarColor(`#${material.color.getHexString()}`));
    deshacer.push(() => {
      objeto.material = material;
    });
  });
  return () => deshacer.forEach((volver) => volver());
}

function esPlataforma(objeto: Object3D): objeto is Plataforma {
  return (
    objeto.name === 'plataforma' &&
    objeto instanceof Mesh &&
    objeto.material instanceof MeshLambertMaterial
  );
}
