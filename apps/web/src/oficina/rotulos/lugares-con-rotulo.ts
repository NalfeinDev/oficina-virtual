import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../compartido/departamentos/departamentos';
import { ANCHO_DE_ZONA_COMUN, FONDO_DE_ZONA_COMUN, LADO_DE_ZONA } from '../configuracion/medidas';
import { calcularCentroDeZona } from '../configuracion/plano';
import { ZONAS_COMUNES } from '../zonas-comunes/zonas-comunes';

interface Esquina {
  x: number;
  z: number;
}

export interface LugarConRotulo {
  id: string;
  nombre: string;
  avatar?: string;
  esquinaDelantera: Esquina;
}

const departamentos = DEPARTAMENTOS.map((id): LugarConRotulo => {
  const { x, z } = calcularCentroDeZona(id);
  const esquinaDelantera = { x: x + LADO_DE_ZONA / 2, z: z + LADO_DE_ZONA / 2 };
  return { id, ...FICHAS_DE_DEPARTAMENTOS[id], esquinaDelantera };
});

const comunes = ZONAS_COMUNES.map(({ id, nombre, centro }): LugarConRotulo => {
  const esquinaDelantera = {
    x: centro.x + ANCHO_DE_ZONA_COMUN / 2,
    z: centro.z + FONDO_DE_ZONA_COMUN / 2,
  };
  return { id, nombre, esquinaDelantera };
});

export const LUGARES_CON_ROTULO: readonly LugarConRotulo[] = [...departamentos, ...comunes];
