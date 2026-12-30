import ts from 'typescript';

import { type Comentario, contarLinea } from './tipos.ts';

export function buscarEnTypeScript(archivo: string, contenido: string): Comentario[] {
  const fuente = ts.createSourceFile(archivo, contenido, ts.ScriptTarget.Latest, true);
  const finPorInicio = new Map<number, number>();

  recorrerPiezas(fuente, fuente, (inicio) => {
    const rangos = [
      ...(ts.getLeadingCommentRanges(contenido, inicio) ?? []),
      ...(ts.getTrailingCommentRanges(contenido, inicio) ?? []),
    ];
    for (const { pos, end } of rangos) finPorInicio.set(pos, end);
  });

  return [...finPorInicio]
    .toSorted(([una], [otra]) => una - otra)
    .map(([inicio, fin]) => ({
      linea: contarLinea(contenido, inicio),
      texto: contenido.slice(inicio, fin),
    }));
}

function recorrerPiezas(
  nodo: ts.Node,
  fuente: ts.SourceFile,
  alLlegar: (inicio: number) => void,
): void {
  if (ts.isJSDoc(nodo) || ts.isJsxText(nodo)) return;
  const hijos = nodo.getChildren(fuente);
  if (hijos.length === 0) alLlegar(nodo.getFullStart());
  for (const hijo of hijos) recorrerPiezas(hijo, fuente, alLlegar);
}
