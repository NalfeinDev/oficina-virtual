import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import type { ElDia } from '../datos/repartir';

export const BIENVENIDA = {
  saludo: 'Hola, soy Kiro',
  frase: 'Aquí empieza tu oficina. ¿Qué es lo primero que te ronda la cabeza?',
} as const;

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

export function resumirHoy({ pendientes, pasadas, cuantasHechas }: ElDia): string {
  if (pendientes.length === 0) {
    if (pasadas.length > 0) return contarLoPendiente(pasadas.length);
    return cuantasHechas > 0 ? 'Lo de hoy, todo hecho.' : 'Hoy no tienes nada apuntado.';
  }
  if (cuantasHechas === 0) return `Hoy tienes ${escribirCosas(pendientes.length)}.`;
  const quedan = pendientes.length === 1 ? 'queda' : 'quedan';
  return `Ya llevas ${escribirCuantas(cuantasHechas)} y te ${quedan} ${escribirCuantas(pendientes.length)}.`;
}

export function escribirCosas(cuantas: number): string {
  return `${escribirCuantas(cuantas)} ${cuantas === 1 ? 'cosa' : 'cosas'}`;
}

function contarLoPendiente(cuantas: number): string {
  return `${cuantas === 1 ? 'Queda' : 'Quedan'} ${escribirCosas(cuantas)} de otros días.`;
}

function escribirCuantas(cuantas: number): string {
  return CUANTAS[cuantas] ?? String(cuantas);
}
