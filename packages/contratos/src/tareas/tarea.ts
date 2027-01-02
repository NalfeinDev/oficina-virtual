import { z } from 'zod';

import { esquemaDia, esquemaHora } from '../comun/dia.js';
import { contarDiasEntre } from '../comun/dias.js';
import { esquemaDepartamento } from '../departamentos/departamento.js';
import { esquemaIdDeTarea, separarId } from './id-de-tarea.js';
import { esquemaPauta, esquemaRepeticion } from './repeticion.js';

export const MAXIMO_DEL_TEXTO = 200;
export const MAXIMO_DE_LA_DESCRIPCION = 500;
export const MAXIMO_POR_LOTE = 100;
export const MAXIMO_DE_DIAS_QUE_SE_PIDEN = 400;
const MINUTOS_DE_UN_DIA = 24 * 60;

const esquemaVersion = z.int().min(0);

export const esquemaContenidoDeTarea = z.strictObject({
  id: esquemaIdDeTarea,
  texto: z
    .string()
    .max(MAXIMO_DEL_TEXTO)
    .refine((texto) => texto.trim() !== '', 'Escribe qué hay que hacer.'),
  descripcion: z.string().max(MAXIMO_DE_LA_DESCRIPCION),
  departamento: esquemaDepartamento,
  dia: esquemaDia.optional(),
  hora: esquemaHora.optional(),
  duracion: z
    .int()
    .min(1)
    .max(MINUTOS_DE_UN_DIA - 1)
    .optional(),
  repeticion: esquemaRepeticion.optional(),
  pauta: esquemaPauta.optional(),
  repiteDesde: esquemaDia.optional(),
  apuntadaEl: esquemaDia,
  hechaEl: esquemaDia.optional(),
  hechaALas: esquemaHora.optional(),
  estabaPara: esquemaDia.optional(),
});

export const esquemaTareaGuardada = z.strictObject({
  ...esquemaContenidoDeTarea.shape,
  version: esquemaVersion,
});

const esquemaTareaAGuardar = esquemaTareaGuardada
  .refine(({ duracion, hora }) => !duracion || hora, 'Sin hora de inicio no puede durar nada.')
  .refine(({ hechaALas, hechaEl }) => !hechaALas || hechaEl, 'Falta el día en que se hizo.')
  .refine(
    ({ repeticion, pauta, repiteDesde }) => repeticion || (!pauta && !repiteDesde),
    'No se repite, así que no lleva pauta.',
  )
  .refine(
    ({ id, repeticion, dia, repiteDesde, hechaEl }) =>
      !repeticion || (dia && repiteDesde && !hechaEl && !separarId(id).dia),
    'Lo que se repite necesita un día, y se completa día a día.',
  )
  .refine(
    ({ repeticion, pauta }) =>
      (!pauta?.dias || repeticion === 'semana') && (!pauta?.porSemana || repeticion === 'mes'),
    'Esa pauta no va con esa repetición.',
  );

export const esquemaVersionVista = z.strictObject({
  id: esquemaIdDeTarea,
  version: esquemaVersion,
});

export const esquemaTareas = z.strictObject({
  tareas: z.array(esquemaTareaGuardada),
  diasBorrados: z.array(esquemaVersionVista),
});

export const esquemaCambiosDeTareas = z
  .strictObject({
    guardar: z.array(esquemaTareaAGuardar),
    quitar: z.array(esquemaVersionVista),
    soltar: z.array(
      esquemaVersionVista.refine(({ id }) => separarId(id).dia, 'Solo se suelta un día suelto.'),
    ),
  })
  .refine(({ guardar, quitar, soltar }) => {
    const ids = [...guardar, ...quitar, ...soltar].map(({ id }) => id);
    return ids.length > 0 && ids.length <= MAXIMO_POR_LOTE && new Set(ids).size === ids.length;
  }, 'Son demasiados cambios a la vez, o hay alguno repetido.');

export const esquemaCambiosGuardados = z.strictObject({
  versiones: z.array(esquemaVersionVista),
  cambiadasEnOtroSitio: z.array(esquemaIdDeTarea),
});

export const esquemaRangoDeTareas = z
  .strictObject({ desde: esquemaDia, hasta: esquemaDia })
  .refine(({ desde, hasta }) => {
    const dias = contarDiasEntre(desde, hasta);
    return dias >= 0 && dias <= MAXIMO_DE_DIAS_QUE_SE_PIDEN;
  }, 'Ese tramo de días no es válido.');

export type ContenidoDeTarea = z.infer<typeof esquemaContenidoDeTarea>;
export type TareaGuardada = z.infer<typeof esquemaTareaGuardada>;
export type VersionVista = z.infer<typeof esquemaVersionVista>;
export type Tareas = z.infer<typeof esquemaTareas>;
export type CambiosDeTareas = z.infer<typeof esquemaCambiosDeTareas>;
export type CambiosGuardados = z.infer<typeof esquemaCambiosGuardados>;
export type RangoDeTareas = z.infer<typeof esquemaRangoDeTareas>;
