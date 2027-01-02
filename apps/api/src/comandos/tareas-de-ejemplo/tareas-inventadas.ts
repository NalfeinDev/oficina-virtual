import { randomUUID } from 'node:crypto';

import { sumarDias } from '@oficina/contratos/comun/dias';
import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { juntarId } from '@oficina/contratos/tareas/id-de-tarea';
import type { Repeticion } from '@oficina/contratos/tareas/repeticion';
import type { TareaGuardada } from '@oficina/contratos/tareas/tarea';

interface Inventada {
  de: Departamento;
  texto: string;
  en?: number;
  hora?: string;
  duracion?: number;
  repeticion?: Repeticion;
  hecha?: string;
  descripcion?: string;
}

const DIAS_DESDE_QUE_SE_APUNTO = 5;

const INVENTADAS: Inventada[] = [
  {
    de: 'hogar',
    texto: 'Regar las plantas',
    en: 0,
    hora: '09:00',
    repeticion: 'semana',
  },
  { de: 'correo', texto: 'Contestar el correo de la biblioteca', en: 0, hecha: '10:20' },
  {
    de: 'estudios',
    texto: 'Repasar los apuntes del tema 3',
    en: 0,
    hora: '12:30',
    duracion: 90,
    descripcion:
      'Solo los esquemas de las páginas 40 a 52.\nLuego, los ejercicios: https://ejemplo.test/tema-3',
  },
  {
    de: 'salud',
    texto: 'Dentista',
    en: 0,
    hora: '17:00',
    duracion: 60,
    descripcion: 'Llevar la radiografía.',
  },
  {
    de: 'mascota',
    texto: 'Paseo largo con Pluto',
    en: 0,
    hora: '19:30',
    duracion: 75,
    repeticion: 'semana',
  },
  { de: 'gastos', texto: 'Revisar el recibo del agua', en: 0 },
  { de: 'hogar', texto: 'La revisión de la caldera', en: -2 },
  { de: 'coordinacion', texto: 'Elegir las tres cosas de la semana', en: -5, hecha: '19:05' },
  { de: 'estudios', texto: 'Ordenar la bibliografía', en: -4, hecha: '13:40' },
  { de: 'salud', texto: 'Clase de yoga', en: -4, hora: '18:00', hecha: '18:55' },
  { de: 'creativos', texto: 'Boceto de la postal', en: -3, hecha: '17:30' },
  { de: 'gestiones', texto: 'Mandar el formulario del padrón', en: -1, hecha: '09:15' },
  {
    de: 'gastos',
    texto: 'Apuntar los gastos de la semana',
    en: -1,
    repeticion: 'semana',
    hecha: '20:10',
  },
  { de: 'creativos', texto: 'Escoger lana para la bufanda', en: 1, hora: '11:00', duracion: 60 },
  { de: 'estudios', texto: 'Entregar el borrador del trabajo', en: 3, hora: '23:00' },
  { de: 'salud', texto: 'Recoger las gafas', en: 4, hora: '18:30' },
  { de: 'mascota', texto: 'Comprar entradas para el museo', en: 4, hora: '18:45' },
  { de: 'gestiones', texto: 'Renovar el carnet de la biblioteca', en: 6 },
  { de: 'gastos', texto: 'Pagar el curso de cerámica', en: 9, repeticion: 'mes' },
  { de: 'correo', texto: 'Limpiar la bandeja de entrada', en: 10 },
  { de: 'coordinacion', texto: 'Preparar el mes que viene', en: 12 },
  { de: 'hogar', texto: 'Cambiar las sábanas', en: 2, repeticion: 'semana' },
  { de: 'creativos', texto: 'Hacer un álbum con las fotos del verano' },
  { de: 'hogar', texto: 'Ordenar el armario del pasillo' },
  { de: 'mascota', texto: 'Buscar una ruta de montaña fácil' },
  { de: 'coordinacion', texto: 'Pensar en las vacaciones' },
];

export function crearTareasInventadas(hoy: string): TareaGuardada[] {
  return INVENTADAS.flatMap((inventada) => {
    const { de, texto, en, hora, duracion, repeticion, hecha, descripcion = '' } = inventada;
    const dia = en === undefined ? undefined : sumarDias(hoy, en);
    const tarea = {
      id: randomUUID(),
      version: 0,
      texto,
      descripcion,
      departamento: de,
      dia,
      hora,
      duracion,
      apuntadaEl: sumarDias(hoy, Math.min(en ?? 0, 0) - DIAS_DESDE_QUE_SE_APUNTO),
    };
    const yaHecha = { ...tarea, hechaEl: hecha && dia, hechaALas: hecha };
    if (!repeticion || !dia) return [yaHecha];
    const serie = { ...tarea, repeticion, repiteDesde: dia };
    return hecha ? [serie, { ...yaHecha, id: juntarId(tarea.id, dia) }] : [serie];
  });
}
