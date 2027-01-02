import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import {
  type Bloque,
  type ContenidoDeLaCarta,
  SI_NO_HAS_SIDO_TU,
} from './contenido-de-la-carta.js';
import { FIRMANTES } from './firmantes.js';

export function escribirEnTexto(carta: ContenidoDeLaCarta): string {
  const { nombre, puesto } = FIRMANTES[carta.firma];
  return [
    carta.titulo,
    ...carta.bloques.map(escribirBloque),
    `${carta.despedida}\n${nombre}\n${puesto}\n${NOMBRE_APLICACION}`,
    carta.pie.join('\n'),
  ]
    .filter(Boolean)
    .join('\n\n');
}

function escribirBloque(bloque: Bloque): string {
  if (bloque.tipo === 'frase') return bloque.texto;
  if (bloque.tipo === 'siNoHasSidoTu') return `${SI_NO_HAS_SIDO_TU} ${bloque.texto}`;
  if (bloque.tipo === 'recuadro') {
    return [...bloque.lineas, bloque.nota].filter(Boolean).join('\n');
  }
  return [`${bloque.texto}:`, bloque.enlace, bloque.nota].filter(Boolean).join('\n');
}
