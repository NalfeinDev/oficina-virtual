import path from 'node:path';

const BLOQUE_DE_CODIGO = /^(```|~~~)[\s\S]*?^\1/gm;
const CODIGO_EN_LINEA = /`[^`\n]*`/g;
const ENLACE = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const ENLACE_EN_HTML = /\b(?:href|src)="([^"]*)"/g;
const TITULO = /^#{1,6}\s+(.+?)\s*#*$/gm;
const ENLACE_DENTRO_DE_UN_TITULO = /\[([^\]]*)\]\([^)]*\)/g;
const NO_VA_EN_EL_ANCLA = /[^\p{L}\p{N}\p{M}\p{Pc} -]/gu;
const DE_FUERA = /^[a-z][a-z+.-]*:/i;

export interface Repositorio {
  existe: (archivo: string) => boolean;
  leer: (archivo: string) => string | undefined;
}

export function buscarEnlacesRotos(
  documento: string,
  contenido: string,
  repositorio: Repositorio,
): { linea: number; texto: string }[] {
  const sinCodigo = contenido.replace(BLOQUE_DE_CODIGO, taparSinMoverLineas);
  return sinCodigo.split('\n').flatMap((texto, indice) =>
    leerEnlaces(texto)
      .filter((enlace) => estaRoto(documento, enlace, repositorio))
      .map((enlace) => ({ linea: indice + 1, texto: enlace })),
  );
}

function taparSinMoverLineas(bloque: string): string {
  return bloque.replaceAll(/[^\n]/g, ' ');
}

function leerEnlaces(linea: string): string[] {
  const texto = linea.replaceAll(CODIGO_EN_LINEA, '');
  return [...texto.matchAll(ENLACE), ...texto.matchAll(ENLACE_EN_HTML)].map(
    ([, enlace = '']) => enlace,
  );
}

function estaRoto(documento: string, enlace: string, { existe, leer }: Repositorio): boolean {
  if (DE_FUERA.test(enlace)) return !URL.canParse(enlace);
  const [ruta = '', ancla] = enlace.split('#').map(descifrar);
  const destino = ruta ? path.posix.join(path.posix.dirname(documento), ruta) : documento;
  if (!existe(destino)) return true;
  return ancla !== undefined && !leerAnclas(leer(destino) ?? '').has(ancla);
}

function descifrar(texto: string): string {
  try {
    return decodeURIComponent(texto);
  } catch {
    return texto;
  }
}

function leerAnclas(contenido: string): Set<string> {
  const anclas = new Set<string>();
  const veces = new Map<string, number>();
  for (const [, titulo = ''] of contenido.replace(BLOQUE_DE_CODIGO, '').matchAll(TITULO)) {
    const ancla = titulo
      .replaceAll(ENLACE_DENTRO_DE_UN_TITULO, '$1')
      .toLowerCase()
      .replaceAll(NO_VA_EN_EL_ANCLA, '')
      .replaceAll(' ', '-');
    const repetida = veces.get(ancla) ?? 0;
    veces.set(ancla, repetida + 1);
    anclas.add(repetida ? `${ancla}-${repetida}` : ancla);
  }
  return anclas;
}
