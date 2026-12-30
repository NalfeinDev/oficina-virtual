import type { Departamento } from '@oficina/contratos/departamentos/departamento';

interface FichaDeDepartamento {
  nombre: string;
  avatar: string;
}

export const FICHAS_DE_DEPARTAMENTOS = {
  coordinacion: { nombre: 'Coordinación de mi vida', avatar: 'Kiro' },
  salud: { nombre: 'Salud y bienestar', avatar: 'Emma' },
  estudios: { nombre: 'UOC y entregas', avatar: 'Ada' },
  correo: { nombre: 'Correo personal', avatar: 'Clara' },
  gestiones: { nombre: 'WhatsApp y gestiones', avatar: 'Hugo' },
  hogar: { nombre: 'Agenda y hogar', avatar: 'Vera' },
  gastos: { nombre: 'Gastos y ahorro', avatar: 'Leo' },
  creativos: { nombre: 'Proyectos creativos', avatar: 'Nora' },
  mascota: { nombre: 'Pluto y planes', avatar: 'Milo' },
} as const satisfies Record<Departamento, FichaDeDepartamento>;
