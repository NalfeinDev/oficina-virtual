import { z } from 'zod';

/** Permanentes: salen en las direcciones y en la base de datos. El nombre visible va aparte. */
export const esquemaDepartamento = z.enum([
  'coordinacion',
  'salud',
  'estudios',
  'correo',
  'gestiones',
  'hogar',
  'gastos',
  'creativos',
  'mascota',
]);

export type Departamento = z.infer<typeof esquemaDepartamento>;

export const DEPARTAMENTOS = esquemaDepartamento.options;
