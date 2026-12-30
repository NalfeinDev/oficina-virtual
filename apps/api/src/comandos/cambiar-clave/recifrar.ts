import type { Llavero } from '../../configuracion/entorno.js';
import {
  cifrar,
  type DatoCifrado,
  descifrar,
  leerVersionDeLaClave,
  type LugarDelDato,
} from '../../infraestructura/cifrado/cifrar-campo.js';
import type { ColumnaCifrada, FilaCifrada } from './columnas-cifradas.js';

export interface Recuento {
  alDia: number;
  cambiados: number;
  pendientes: number;
  ilegibles: number;
}

export async function recifrar(columnas: ColumnaCifrada[], llavero: Llavero): Promise<Recuento> {
  const recuento: Recuento = { alDia: 0, cambiados: 0, pendientes: 0, ilegibles: 0 };
  for (const columna of columnas) {
    for await (const fila of leerFilas(columna)) {
      recuento[await recifrarFila(columna, fila, llavero)] += 1;
    }
  }
  return recuento;
}

async function* leerFilas({ leerLote }: ColumnaCifrada): AsyncGenerator<FilaCifrada> {
  let lote = await leerLote();
  while (lote.length > 0) {
    yield* lote;
    lote = await leerLote(lote.at(-1)?.id);
  }
}

async function recifrarFila(
  { tabla, campo, sustituir }: ColumnaCifrada,
  { id, usuariaId, dato }: FilaCifrada,
  llavero: Llavero,
): Promise<keyof Recuento> {
  if (!dato || leerVersionDeLaClave(dato) === llavero.versionActual) return 'alDia';

  const lugar = { tabla, campo, registroId: id, usuariaId };
  const texto = descifrarSiSePuede(dato, lugar, llavero);
  if (texto === undefined) return 'ilegibles';

  const { count } = await sustituir(id, dato, cifrar(texto, lugar, llavero));
  return count === 1 ? 'cambiados' : 'pendientes';
}

function descifrarSiSePuede(
  dato: DatoCifrado,
  lugar: LugarDelDato,
  llavero: Llavero,
): string | undefined {
  try {
    return descifrar(dato, lugar, llavero);
  } catch {
    return undefined;
  }
}
