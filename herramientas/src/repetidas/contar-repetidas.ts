export interface PruebaDeNavegador {
  outcome: () => string;
  titlePath: () => string[];
}

const PASO_A_LA_SEGUNDA = 'flaky';

export function contarRepetidas(pruebas: PruebaDeNavegador[]): string {
  const nombres = pruebas
    .filter((prueba) => prueba.outcome() === PASO_A_LA_SEGUNDA)
    .map((prueba) => `- ${prueba.titlePath().filter(Boolean).join(' › ')}`);
  if (nombres.length === 0) return '';

  return `### Pruebas que han pasado a la segunda\n\n${nombres.join('\n')}\n\n`;
}
