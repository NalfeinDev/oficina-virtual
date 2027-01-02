import { normalizar } from '../entender/normalizar';
import { PALABRAS_SIN_PISTA } from './palabras';

const PALABRA = /[\p{L}\d]+(?:-[\p{L}\d]+)*/gu;
const LARGO_PARA_QUITAR_EL_PLURAL = 4;
const LARGO_PARA_ADMITIR_ERRATAS = 6;
const SIN_PISTA = new Set(PALABRAS_SIN_PISTA);

export function sacarRaices(texto: string): string[] {
  const palabras = normalizar(texto.normalize('NFC')).match(PALABRA) ?? [];
  return palabras.filter((palabra) => !SIN_PISTA.has(palabra)).map(sacarRaiz);
}

export function sacarRaiz(palabra: string): string {
  if (palabra.length < LARGO_PARA_QUITAR_EL_PLURAL) return palabra;
  return palabra.replace(/ces$/, 'z').replace(/s$/, '').replace(/e$/, '');
}

export function seParecen(escrita: string, buena: string): boolean {
  if (escrita === buena) return true;
  const masCorta = Math.min(escrita.length, buena.length);
  if (masCorta < LARGO_PARA_ADMITIR_ERRATAS || escrita[0] !== buena[0]) return false;
  return hayUnaSolaErrata(escrita, buena);
}

function hayUnaSolaErrata(una: string, otra: string): boolean {
  const [corta, larga] = una.length <= otra.length ? [una, otra] : [otra, una];
  if (larga.length - corta.length > 1) return false;
  const primera = Array.from(larga).findIndex((letra, posicion) => letra !== corta[posicion]);
  const restoDeLaLarga = larga.slice(primera + 1);
  if (larga.length > corta.length) return restoDeLaLarga === corta.slice(primera);

  const estanCambiadas =
    larga[primera] === corta[primera + 1] && larga[primera + 1] === corta[primera];
  return (
    restoDeLaLarga === corta.slice(primera + 1) ||
    (estanCambiadas && larga.slice(primera + 2) === corta.slice(primera + 2))
  );
}
