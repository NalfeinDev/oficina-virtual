export function leerCookie(cabecera: string | undefined, nombre: string): string | undefined {
  const inicio = `${nombre}=`;
  return cabecera
    ?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(inicio))
    ?.slice(inicio.length);
}
