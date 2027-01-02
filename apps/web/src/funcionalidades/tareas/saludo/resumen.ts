import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { nombrarEnUnaFrase } from '../contar-tarea';
import type { ElDia } from '../datos/repartir';
import { FRASES_DE_LOS_AGENTES } from '../vacio/frases';

const SALUDOS = [
  { hasta: '06:00', saludo: 'Buenas noches' },
  { hasta: '14:00', saludo: 'Buenos días' },
  { hasta: '21:00', saludo: 'Buenas tardes' },
];
const CUANTAS = [
  'ninguna',
  'una',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
];

export function saludar(hora: string, departamento: Departamento): string {
  const saludo = SALUDOS.find(({ hasta }) => hora < hasta)?.saludo ?? 'Buenas noches';
  if (departamento === 'coordinacion') return saludo;
  return `${saludo}, soy ${FICHAS_DE_DEPARTAMENTOS[departamento].avatar}`;
}

export function resumirHoy({ pendientes, cuantasHechas }: ElDia, departamento: Departamento) {
  const [primera] = pendientes;
  if (!primera) return FRASES_DE_LOS_AGENTES[departamento][cuantasHechas ? 'todoHecho' : 'hoy'];

  const cual = nombrarEnUnaFrase(primera, departamento);
  const quedaUna = pendientes.length === 1;
  const quedan = escribirCuantas(pendientes.length);
  if (cuantasHechas === 0) {
    return quedaUna
      ? `Hoy tienes una cosa: ${cual}.`
      : `Hoy tienes ${quedan} cosas. La primera, ${cual}.`;
  }
  const llevas = `Ya llevas ${escribirCuantas(cuantasHechas)}`;
  return quedaUna
    ? `${llevas}. Solo te queda ${cual}.`
    : `${llevas} y te quedan ${quedan}. Lo siguiente, ${cual}.`;
}

export function escribirCosas(cuantas: number): string {
  return `${escribirCuantas(cuantas)} ${cuantas === 1 ? 'cosa' : 'cosas'}`;
}

function escribirCuantas(cuantas: number): string {
  return CUANTAS[cuantas] ?? String(cuantas);
}
