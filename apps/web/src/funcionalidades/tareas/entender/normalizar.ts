const TILDES = /\p{Diacritic}/gu;

export function normalizar(texto: string): string {
  return Array.from(texto, simplificarLetra).join('');
}

function simplificarLetra(letra: string): string {
  const simple = letra.normalize('NFD').replace(TILDES, '').toLowerCase();
  return simple.length === letra.length ? simple : letra;
}
