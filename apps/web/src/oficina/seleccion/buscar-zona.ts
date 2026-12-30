import {
  type Departamento,
  esquemaDepartamento,
} from '@oficina/contratos/departamentos/departamento';
import { type Camera, type Object3D, Raycaster, Vector2 } from 'three';

import type { PuntoDePantalla } from '../camara/suelo';
import { LUGARES_CON_ROTULO } from '../rotulos/lugares-con-rotulo';

interface Recuadro {
  left: number;
  top: number;
  width: number;
  height: number;
}

const rayo = new Raycaster();
const enElLienzo = new Vector2();

export function buscarZonaEnLaEscena(
  { escena, camara, recuadro }: { escena: Object3D; camara: Camera; recuadro: Recuadro },
  { x, y }: PuntoDePantalla,
): Departamento | undefined {
  enElLienzo.set(
    ((x - recuadro.left) / recuadro.width) * 2 - 1,
    1 - ((y - recuadro.top) / recuadro.height) * 2,
  );
  rayo.setFromCamera(enElLienzo, camara);
  let objeto: Object3D | null = rayo.intersectObject(escena)[0]?.object ?? null;
  while (objeto) {
    const departamento = esquemaDepartamento.safeParse(objeto.name).data;
    if (departamento) return departamento;
    objeto = objeto.parent;
  }
  return undefined;
}

export function buscarRotulo(
  contenedor: HTMLElement,
  { x, y }: PuntoDePantalla,
): Departamento | undefined {
  const lugar = LUGARES_CON_ROTULO.find((_, indice) => {
    const rotulo = contenedor.children[indice];
    if (!rotulo?.hasAttribute('data-formato')) return false;
    const { left, right, top, bottom } = rotulo.getBoundingClientRect();
    return x >= left && x <= right && y >= top && y <= bottom;
  });
  return esquemaDepartamento.safeParse(lugar?.id).data;
}
