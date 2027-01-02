import { normalizar } from './normalizar';

const HUECO = '\n';
const ENLACE_SUELTO_AL_FINAL = /(?:\s+(?:para|el|la|a|de|en|y|desde|sobre|hacia)|\s*[,;:-])+\s*$/i;
const RESTOS_AL_PRINCIPIO = /^[\s,;:.-]+/;

type Grupos = Record<string, string | undefined>;

export interface Lectura {
  leer: <T>(patron: RegExp, interpretar: (grupos: Grupos) => T | undefined) => T | undefined;
  contiene: (patron: RegExp) => boolean;
  pedirElResto: () => string;
}

export function crearLectura(frase: string): Lectura {
  const original = Array.from(frase.normalize('NFC'));
  let porLeer = normalizar(original.join(''));
  let resto = original.join('');

  return {
    leer: (patron, interpretar) => {
      const encontrado = patron.exec(porLeer);
      if (!encontrado) return undefined;
      const valor = interpretar(encontrado.groups ?? {});
      if (valor === undefined) return undefined;
      porLeer = quitar(porLeer, encontrado.index, encontrado[0].length);
      resto = quitar(resto, encontrado.index, encontrado[0].length);
      return valor;
    },
    contiene: (patron) => patron.test(porLeer),
    pedirElResto: () => ordenar(resto),
  };
}

function quitar(texto: string, desde: number, largo: number): string {
  return texto.slice(0, desde) + HUECO.repeat(largo) + texto.slice(desde + largo);
}

function ordenar(resto: string): string {
  const acababaEnHueco = resto.trimEnd() !== resto.replace(/[ \t]+$/, '');
  const seguido = resto.replace(/\s+/g, ' ').trim();
  const limpio = (acababaEnHueco ? seguido.replace(ENLACE_SUELTO_AL_FINAL, '') : seguido)
    .replace(RESTOS_AL_PRINCIPIO, '')
    .replace(/ ([,.;])/g, '$1');
  return limpio.charAt(0).toUpperCase() + limpio.slice(1);
}
