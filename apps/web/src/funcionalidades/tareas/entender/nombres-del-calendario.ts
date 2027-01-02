const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

export const NOMBRES_DE_LOS_DIAS = DIAS.join('|');
export const NOMBRES_DE_LOS_MESES = [...MESES, 'setiembre'].join('|');

export function leerNombreDelDia(nombre: string): number {
  return DIAS.findIndex((dia) => nombre.startsWith(dia));
}

export function leerNombreDelMes(nombre: string): number {
  return MESES.indexOf(nombre.replace('setiembre', 'septiembre')) + 1;
}
