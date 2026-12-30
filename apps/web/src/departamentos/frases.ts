import type { Departamento } from '@oficina/contratos/departamentos/departamento';

export const FRASES_DE_LOS_AGENTES = {
  coordinacion: 'Respira. No hay que hacerlo todo hoy: elegimos lo primero y vamos.',
  salud: 'Un vaso de agua, un poco de aire y a tu ritmo. Cuidarte también cuenta.',
  estudios: 'Los trabajos grandes se terminan a trocitos. Un párrafo ya es avanzar.',
  correo: 'No hace falta contestar a todo a la vez. Empezamos por quien te apetezca leer.',
  gestiones: 'Los recados, de uno en uno. Cada mensajito resuelto es un peso menos.',
  hogar: 'Una casa en calma se hace a ratitos. Por hoy, con una cosa basta.',
  gastos: 'La hucha también se llena moneda a moneda. Aquí cada gesto suma.',
  creativos: 'Las ideas raras suelen ser las buenas. Guárdalas, que ya les daremos forma.',
  mascota: 'Pluto vota por un paseo largo. Y yo, la verdad, también.',
} as const satisfies Record<Departamento, string>;
