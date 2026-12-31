const LETRAS_PARA_BUSCAR_DENTRO = 4;
const TILDES = /\p{Mark}/gu;
const SEPARACIONES = /[^\p{Letter}\p{Number}]+/u;

export interface DatosPropios {
  correo: string;
  nombre: string;
}

export function llevaSusDatos(contrasena: string, { correo, nombre }: DatosPropios): boolean {
  const texto = simplificar(contrasena);
  const palabras = new Set(separar(texto));
  const usuario = correo.slice(0, correo.lastIndexOf('@'));
  const prohibidas = [usuario, nombre].flatMap((dato) => [
    simplificar(dato),
    ...separar(simplificar(dato)),
  ]);
  return prohibidas.some((dato) =>
    dato.length >= LETRAS_PARA_BUSCAR_DENTRO ? texto.includes(dato) : palabras.has(dato),
  );
}

function simplificar(texto: string): string {
  return texto.normalize('NFD').replaceAll(TILDES, '').toLowerCase().trim();
}

function separar(texto: string): string[] {
  return texto.split(SEPARACIONES).filter(Boolean);
}
