import type { Comentario } from './tipos.ts';

const DIRECTIVAS_DE_CODIGO = [
  /^\/\/\s*@ts-(expect-error|ignore|nocheck|check)\b/,
  /^\/\/\/\s*<reference\s/,
  /^(\/\/|\/\*)\s*oxlint-(disable|enable)(-next-line|-line)?\b/,
];
const DIRECTIVA_DE_PRETTIER = /^(\/\/|\/\*|#|<!--)\s*prettier-ignore\s*(\*\/|-->)?$/;
const ARCHIVO_DE_CODIGO = /\.[cm]?[jt]sx?$/;

const FLUJO_DE_GITHUB = /(^|\/)\.github\/(workflows|actions)\/.+\.ya?ml$/;
const ACCION_CON_SHA_Y_VERSION = /^\s*(- )?uses: \S+@[\da-f]{40} # v\d+(\.\d+)*$/;

const EJEMPLO_DE_ENTORNO = /(^|\/)\.env\.example$/;
const VARIABLE_SIN_VALOR = /^\w+=$/;
const LARGO_MAXIMO_DE_UNA_LINEA_CORTA = 80;

export function esExcepcion(archivo: string, contenido: string, comentario: Comentario): boolean {
  const { linea, texto } = comentario;
  if (linea === 1 && contenido.startsWith('#!')) return true;
  if (DIRECTIVA_DE_PRETTIER.test(texto)) return true;
  if (ARCHIVO_DE_CODIGO.test(archivo)) return DIRECTIVAS_DE_CODIGO.some((d) => d.test(texto));

  if (FLUJO_DE_GITHUB.test(archivo))
    return ACCION_CON_SHA_Y_VERSION.test(leerLinea(contenido, linea));
  if (EJEMPLO_DE_ENTORNO.test(archivo)) return explicaUnaVariableSinValor(contenido, comentario);
  return false;
}

function explicaUnaVariableSinValor(contenido: string, { linea, texto }: Comentario): boolean {
  const esLineaPropia = leerLinea(contenido, linea) === texto;
  const anterior = leerLinea(contenido, linea - 1);
  const siguiente = leerLinea(contenido, linea + 1);
  return (
    esLineaPropia &&
    texto.length <= LARGO_MAXIMO_DE_UNA_LINEA_CORTA &&
    !anterior.startsWith('#') &&
    VARIABLE_SIN_VALOR.test(siguiente)
  );
}

function leerLinea(contenido: string, linea: number): string {
  return contenido.split('\n')[linea - 1] ?? '';
}
