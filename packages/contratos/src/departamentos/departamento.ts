import { z } from 'zod';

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
