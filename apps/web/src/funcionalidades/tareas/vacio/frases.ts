import type { Departamento } from '@oficina/contratos/departamentos/departamento';

export type Hueco = 'hoy' | 'todoHecho' | 'diaLibre' | 'proximas' | 'algunDia';

export const FRASES_DE_LOS_AGENTES = {
  coordinacion: {
    hoy: 'Respira. No hay que hacerlo todo hoy: elegimos lo primero y vamos.',
    todoHecho: 'Todo lo de hoy, hecho. Lo que queda de día es tuyo.',
    diaLibre: 'Ese día está en blanco. ¿Le ponemos algo bonito?',
    proximas: 'El calendario respira. Cuéntame qué viene y te lo coloco.',
    algunDia: 'Aquí caben los planes sin prisa. ¿Cuál es el primero?',
  },
  salud: {
    hoy: 'Un vaso de agua, un poco de aire y a tu ritmo. Cuidarte también cuenta.',
    todoHecho: 'Hoy te has cuidado muy bien. Se nota.',
    diaLibre: 'Un día sin citas. ¿Un rato para ti?',
    proximas: 'Ninguna cita a la vista. Si hay una revisión pendiente, la buscamos.',
    algunDia: '¿Algo que te gustaría probar? Yoga, nadar, dormir más… Apúntalo.',
  },
  estudios: {
    hoy: 'Los trabajos grandes se terminan a trocitos. Un párrafo ya es avanzar.',
    todoHecho: 'Libros cerrados por hoy. Buen trabajo.',
    diaLibre: 'Ese día no hay entregas. Buen sitio para adelantar un poco.',
    proximas: '¿Cuándo es la próxima entrega? Apúntala y la partimos en trocitos.',
    algunDia: '¿Qué te gustaría aprender sin que entre en el examen?',
  },
  correo: {
    hoy: 'No hace falta contestar a todo a la vez. Empezamos por quien te apetezca leer.',
    todoHecho: 'Contestado lo de hoy. Qué gusto de bandeja.',
    diaLibre: 'Ese día no le debes carta a nadie.',
    proximas: 'Si hay un correo que no quieres olvidar, dime para cuándo.',
    algunDia: '¿A quién te apetece escribir con calma? Guardo su nombre.',
  },
  gestiones: {
    hoy: 'Los recados, de uno en uno. Cada mensajito resuelto es un peso menos.',
    todoHecho: 'Recados hechos. Hoy no te persigue ningún papel.',
    diaLibre: 'Ese día no hay ventanillas. Aprovecha.',
    proximas: '¿Hay algún papel que caduque? Dímelo y lo vemos venir.',
    algunDia: 'Ese trámite que siempre dejas… Apúntalo y ya no lo cargas tú.',
  },
  hogar: {
    hoy: 'Una casa en calma se hace a ratitos. Por hoy, con una cosa basta.',
    todoHecho: 'La casa está en calma. Siéntate un rato, que te lo has ganado.',
    diaLibre: 'Ese día la casa no pide nada.',
    proximas: '¿Qué le vendría bien a la casa esta semana? Empezamos por lo fácil.',
    algunDia: '¿Un cajón, una estantería, una pared? Sueña la casa aquí.',
  },
  gastos: {
    hoy: 'La hucha también se llena moneda a moneda. Aquí cada gesto suma.',
    todoHecho: 'Cuentas al día. La hucha te lo agradece.',
    diaLibre: 'Ese día no se mueve ni una moneda.',
    proximas: 'Si viene un recibo, apúntalo y no nos pilla por sorpresa.',
    algunDia: '¿Para qué te gustaría ahorrar? Ponle nombre y empezamos.',
  },
  creativos: {
    hoy: 'Las ideas raras suelen ser las buenas. Guárdalas, que ya les daremos forma.',
    todoHecho: 'Hoy has creado algo que ayer no existía.',
    diaLibre: 'Un día en blanco es el mejor lienzo.',
    proximas: '¿Le ponemos fecha a una idea? Así deja de dar vueltas sola.',
    algunDia: 'Aquí viven las ideas sin fecha. Suelta la primera, aunque sea rara.',
  },
  mascota: {
    hoy: 'Pluto vota por un paseo largo. Y yo, la verdad, también.',
    todoHecho: 'Todo hecho. Pluto dice que ahora toca sofá.',
    diaLibre: 'Ese día no hay plan. Pluto ya está mirando la correa.',
    proximas: '¿Próximo plan? Yo llevo la mochila y Pluto, las ganas.',
    algunDia: 'Un sitio al que ir, una ruta, una peli. ¿Qué apuntamos?',
  },
} as const satisfies Record<Departamento, Record<Hueco, string>>;
