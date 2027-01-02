const MS_POR_SEGUNDO = 1000;
const SEGUNDOS_POR_MINUTO = 60;
const MINUTOS_POR_HORA = 60;
const SEGUNDOS_POR_HORA = MINUTOS_POR_HORA * SEGUNDOS_POR_MINUTO;

export function calcularSegundosRestantes(terminaEn: number, ahora: number): number {
  return Math.max(0, Math.ceil((terminaEn - ahora) / MS_POR_SEGUNDO));
}

export function redactarEspera(segundosDeEspera: number): string {
  if (segundosDeEspera >= SEGUNDOS_POR_HORA) {
    const minutos = Math.ceil(segundosDeEspera / SEGUNDOS_POR_MINUTO);
    return juntar(
      contar(Math.floor(minutos / MINUTOS_POR_HORA), 'hora'),
      contar(minutos % MINUTOS_POR_HORA, 'minuto'),
    );
  }
  return juntar(
    contar(Math.floor(segundosDeEspera / SEGUNDOS_POR_MINUTO), 'minuto'),
    contar(segundosDeEspera % SEGUNDOS_POR_MINUTO, 'segundo'),
  );
}

function contar(cantidad: number, unidad: string): string {
  if (cantidad === 0) return '';
  return `${cantidad} ${unidad}${cantidad === 1 ? '' : 's'}`;
}

function juntar(...partes: string[]): string {
  return partes.filter(Boolean).join(' y ');
}
