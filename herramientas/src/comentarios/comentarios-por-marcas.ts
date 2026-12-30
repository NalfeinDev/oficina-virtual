import { type Comentario, contarLinea } from './tipos.ts';

export interface Marcas {
  deLinea?: string;
  deBloque?: readonly [apertura: string, cierre: string];
  comillas: string;
  dondeEmpieza: 'cualquier sitio' | 'principio de palabra' | 'principio de línea';
}

interface Tramo {
  fin: number;
  esComentario: boolean;
}

export function buscarPorMarcas(contenido: string, marcas: Marcas): Comentario[] {
  const encontrados: Comentario[] = [];
  let posicion = 0;
  while (posicion < contenido.length) {
    const tramo = leerTramo(contenido, posicion, marcas);
    if (tramo?.esComentario) {
      encontrados.push({
        linea: contarLinea(contenido, posicion),
        texto: contenido.slice(posicion, tramo.fin).trimEnd(),
      });
    }
    posicion = tramo?.fin ?? posicion + 1;
  }
  return encontrados;
}

function leerTramo(contenido: string, posicion: number, marcas: Marcas): Tramo | undefined {
  const { deLinea, deBloque, comillas } = marcas;
  if (contenido[posicion] === '\\') return { fin: posicion + 2, esComentario: false };

  if (deBloque && contenido.startsWith(deBloque[0], posicion)) {
    const cierre = contenido.indexOf(deBloque[1], posicion + deBloque[0].length);
    const fin = cierre === -1 ? contenido.length : cierre + deBloque[1].length;
    return { fin, esComentario: true };
  }
  if (
    deLinea &&
    contenido.startsWith(deLinea, posicion) &&
    puedeEmpezar(contenido, posicion, marcas)
  ) {
    return { fin: buscarFinDeLinea(contenido, posicion), esComentario: true };
  }
  if (comillas.includes(contenido.charAt(posicion)) && !vaTrasUnaLetra(contenido, posicion)) {
    const fin = buscarCierreDeComillas(contenido, posicion);
    return fin === undefined ? undefined : { fin, esComentario: false };
  }
  return undefined;
}

function puedeEmpezar(contenido: string, posicion: number, { dondeEmpieza }: Marcas): boolean {
  if (posicion === 0 || dondeEmpieza === 'cualquier sitio') return true;
  if (dondeEmpieza === 'principio de palabra') return /\s/.test(contenido.charAt(posicion - 1));
  const inicioDeLinea = contenido.lastIndexOf('\n', posicion - 1) + 1;
  return contenido.slice(inicioDeLinea, posicion).trim() === '';
}

function vaTrasUnaLetra(contenido: string, posicion: number): boolean {
  return /[\p{L}\d]/u.test(contenido.charAt(posicion - 1));
}

function buscarFinDeLinea(contenido: string, desde: number): number {
  const salto = contenido.indexOf('\n', desde);
  return salto === -1 ? contenido.length : salto;
}

function buscarCierreDeComillas(contenido: string, apertura: number): number | undefined {
  const comilla = contenido.charAt(apertura);
  const finDeLinea = buscarFinDeLinea(contenido, apertura);
  for (let posicion = apertura + 1; posicion < finDeLinea; posicion += 1) {
    if (contenido[posicion] === '\\' && comilla === '"') posicion += 1;
    else if (contenido[posicion] === comilla) return posicion + 1;
  }
  return undefined;
}
