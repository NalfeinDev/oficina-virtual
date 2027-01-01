export type Movil = 'apple' | 'android';
export type Dispositivo = Movil | 'ordenador';

interface Navegador {
  userAgent: string;
  maxTouchPoints: number;
}

const MOVIL_DE_APPLE = /iPhone|iPad|iPod/;
const ORDENADOR_DE_APPLE = /Macintosh/;

export function reconocerDispositivo({ userAgent, maxTouchPoints }: Navegador): Dispositivo {
  if (userAgent.includes('Android')) return 'android';
  const esUnIPadDisfrazado = ORDENADOR_DE_APPLE.test(userAgent) && maxTouchPoints > 1;
  if (MOVIL_DE_APPLE.test(userAgent) || esUnIPadDisfrazado) return 'apple';
  return 'ordenador';
}
