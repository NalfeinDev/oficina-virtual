export const SALUDOS = [
  { titulo: 'Hola otra vez', frase: 'Kiro ya tiene el café puesto.' },
  { titulo: 'Qué alegría verte', frase: 'Kiro te ha guardado el sitio.' },
  { titulo: 'Ya estás aquí', frase: 'Kiro acaba de encender las luces.' },
  { titulo: 'Pasa, pasa', frase: 'Kiro te abre en cuanto le digas quién eres.' },
] as const;

export type Saludo = (typeof SALUDOS)[number];

export function elegirSaludo(azar: number): Saludo {
  return SALUDOS[Math.floor(azar * SALUDOS.length)] ?? SALUDOS[0];
}
