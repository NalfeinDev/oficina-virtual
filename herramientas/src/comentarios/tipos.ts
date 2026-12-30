export interface Comentario {
  linea: number;
  texto: string;
}

export function contarLinea(contenido: string, posicion: number): number {
  return contenido.slice(0, posicion).split('\n').length;
}
