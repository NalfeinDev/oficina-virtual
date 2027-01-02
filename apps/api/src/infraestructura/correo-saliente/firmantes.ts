interface FichaDelFirmante {
  nombre: string;
  puesto: string;
  color: string;
}

export const FIRMANTES = {
  kiro: { nombre: 'Kiro', puesto: 'Coordinador de la oficina', color: '#8b6fe8' },
  emma: { nombre: 'Emma', puesto: 'Responsable de salud y bienestar', color: '#f0956b' },
  ada: { nombre: 'Ada', puesto: 'Responsable de estudios', color: '#5db4dd' },
  clara: { nombre: 'Clara', puesto: 'Responsable de correo', color: '#ec7fb0' },
  hugo: { nombre: 'Hugo', puesto: 'Responsable de gestiones', color: '#4c8fe0' },
  vera: { nombre: 'Vera', puesto: 'Responsable de agenda, hogar y llaves', color: '#f2c14e' },
  leo: { nombre: 'Leo', puesto: 'Responsable de gastos y ahorro', color: '#4fb57a' },
  nora: { nombre: 'Nora', puesto: 'Directora creativa', color: '#c58ae0' },
  milo: { nombre: 'Milo', puesto: 'Responsable de Pluto y planes', color: '#45bfa3' },
  ignacio: { nombre: 'Ignacio', puesto: 'Técnico de la oficina', color: '#a89e92' },
} as const satisfies Record<string, FichaDelFirmante>;

export type Firmante = keyof typeof FIRMANTES;
