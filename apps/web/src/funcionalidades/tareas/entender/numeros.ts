const NUMEROS = [
  'cero',
  'un',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
];
const OTROS: Record<string, number> = {
  una: 1,
  uno: 1,
  cuarto: 15,
  quince: 15,
  veinte: 20,
  veinticinco: 25,
  media: 30,
};

export const DEL_UNO_AL_DOCE = ['una', 'uno', ...NUMEROS.slice(1)].join('|');
export const PARTES_DE_LA_HORA = 'cinco|diez|cuarto|quince|veinte|veinticinco|media';

export function leerNumero(escrito: string): number {
  return OTROS[escrito] ?? (NUMEROS.includes(escrito) ? NUMEROS.indexOf(escrito) : Number(escrito));
}
