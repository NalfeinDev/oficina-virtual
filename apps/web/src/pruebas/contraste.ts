export function leerColorHexadecimal(css: string, nombre: string): number[] {
  const color = new RegExp(`--color-${nombre}: #([\\da-f]{6});`).exec(css)?.[1];
  if (!color) throw new Error(`Falta el color ${nombre}`);
  return [0, 2, 4].map((inicio) => parseInt(color.slice(inicio, inicio + 2), 16));
}

export function pasarALuz(canales: number[]): number[] {
  return canales.map((valor) => {
    const canal = valor / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
}

export function mezclar(encima: number[], debajo: number[], proporcion: number): number[] {
  return encima.map((canal, i) => canal * proporcion + (debajo[i] ?? 0) * (1 - proporcion));
}

export function medirContraste(uno: number[], otro: number[]): number {
  return compararLuces(pasarALuz(uno), pasarALuz(otro));
}

export function compararLuces(una: number[], otra: number[]): number {
  const [oscura = 0, clara = 0] = [sumarLuz(una), sumarLuz(otra)].toSorted((a, b) => a - b);
  return (clara + 0.05) / (oscura + 0.05);
}

function sumarLuz([rojo = 0, verde = 0, azul = 0]: number[]): number {
  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}
