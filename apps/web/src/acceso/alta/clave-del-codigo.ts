const ESQUEMA = /^otpauth:/;
const GRUPOS_DE_CUATRO = /.{4}(?!$)/g;
const SEPARADORES = /[\s-]/g;

export function prepararEnlaceDeApple(direccion: string): string {
  return direccion.replace(ESQUEMA, 'apple-otpauth:');
}

export function separarEnGrupos(clave: string): string {
  return clave.replaceAll(GRUPOS_DE_CUATRO, '$& ');
}

export function quitarSeparadores(codigo: string): string {
  return codigo.replaceAll(SEPARADORES, '');
}
