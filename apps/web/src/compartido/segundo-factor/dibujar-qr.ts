import { encode } from 'uqr';

const MARGEN = 2;

interface QrDibujado {
  lado: number;
  trazo: string;
}

export function dibujarQr(texto: string): QrDibujado {
  const { data, size } = encode(texto, { border: MARGEN });
  const trazo = data
    .flatMap((fila, y) => fila.map((esOscuro, x) => (esOscuro ? `M${x} ${y}h1v1h-1z` : '')))
    .join('');
  return { lado: size, trazo };
}
