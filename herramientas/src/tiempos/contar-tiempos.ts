import { enSegundos } from '../partes.ts';
import type { PruebaMedida } from './pruebas-medidas.ts';

const CUANTAS_LENTAS = 10;
const MS_POR_MINUTO = 60_000;
const MINUTOS_PARA_AVISAR = 20;

export function redactarLasMasLentas(pruebas: PruebaMedida[]): string {
  if (pruebas.length === 0) return 'No hay tiempos de ninguna prueba.';
  const lentas = pruebas
    .toSorted((una, otra) => otra.duracionEnMs - una.duracionEnMs)
    .slice(0, CUANTAS_LENTAS)
    .map(
      ({ nombre, donde, duracionEnMs }) => `  ${enSegundos(duracionEnMs)}  ${nombre} (${donde})`,
    );
  return ['Las pruebas más lentas', ...lentas].join('\n');
}

export function avisarSiTardaDemasiado(totalEnMs: number): string | undefined {
  if (totalEnMs <= MINUTOS_PARA_AVISAR * MS_POR_MINUTO) return undefined;
  const minutos = Math.round(totalEnMs / MS_POR_MINUTO);
  return `Aviso: ha tardado ${minutos} minutos, más de los ${MINUTOS_PARA_AVISAR} previstos.`;
}
