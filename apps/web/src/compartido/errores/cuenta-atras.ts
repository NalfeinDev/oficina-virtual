const MS_POR_SEGUNDO = 1000;
const SEGUNDOS_POR_MINUTO = 60;

export function calcularSegundosRestantes(terminaEn: number, ahora: number): number {
  return Math.max(0, Math.ceil((terminaEn - ahora) / MS_POR_SEGUNDO));
}

export function redactarEspera(segundosDeEspera: number): string {
  const minutos = Math.floor(segundosDeEspera / SEGUNDOS_POR_MINUTO);
  const segundos = segundosDeEspera % SEGUNDOS_POR_MINUTO;
  return [contar(minutos, 'minuto'), contar(segundos, 'segundo')].filter(Boolean).join(' y ');
}

function contar(cantidad: number, unidad: string): string {
  if (cantidad === 0) return '';
  return `${cantidad} ${unidad}${cantidad === 1 ? '' : 's'}`;
}
