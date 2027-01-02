import type { Departamento } from '@oficina/contratos/departamentos/departamento';

export type Hueco = 'hoy' | 'todoHecho' | 'diaLibre' | 'algunDia';

export const PARA_ESTRENAR =
  '«Escríbelo como te salga, por ejemplo: dentista el martes a las 5. Yo le pongo el día y la hora.»';

export const FRASES_DE_LOS_AGENTES = {
  coordinacion: {
    hoy: 'Hoy está en blanco. Respira y, si te apetece, elegimos una cosa.',
    todoHecho: 'Todo lo de hoy, hecho. Lo que queda de día es tuyo.',
    diaLibre: 'Ese día está en blanco. ¿Le ponemos algo bonito?',
    algunDia: 'Aquí caben los planes sin prisa. ¿Cuál es el primero?',
  },
  salud: {
    hoy: 'Un vaso de agua, un poco de aire y a tu ritmo. Cuidarte también cuenta.',
    todoHecho: 'Hoy te has cuidado muy bien. Se nota.',
    diaLibre: 'Un día sin citas. ¿Un rato para ti?',
    algunDia: '¿Algo que te gustaría probar? Yoga, nadar, dormir más… Apúntalo.',
  },
  estudios: {
    hoy: 'Los trabajos grandes se terminan a trocitos. Un párrafo ya es avanzar.',
    todoHecho: 'Libros cerrados por hoy. Buen trabajo.',
    diaLibre: 'Ese día no hay entregas. Buen sitio para adelantar un poco.',
    algunDia: '¿Qué te gustaría aprender sin que entre en el examen?',
  },
  correo: {
    hoy: 'No hace falta contestar a todo a la vez. Empezamos por quien te apetezca leer.',
    todoHecho: 'Contestado lo de hoy. Qué gusto de bandeja.',
    diaLibre: 'Ese día no le debes carta a nadie.',
    algunDia: '¿A quién te apetece escribir con calma? Guardo su nombre.',
  },
  gestiones: {
    hoy: 'Los recados, de uno en uno. Cada mensajito resuelto es un peso menos.',
    todoHecho: 'Recados hechos. Hoy no te persigue ningún papel.',
    diaLibre: 'Ese día no hay ventanillas. Aprovecha.',
    algunDia: 'Ese trámite que siempre dejas… Apúntalo y ya no lo cargas tú.',
  },
  hogar: {
    hoy: 'Una casa en calma se hace a ratitos. Por hoy, con una cosa basta.',
    todoHecho: 'La casa está en calma. Siéntate un rato, que te lo has ganado.',
    diaLibre: 'Ese día la casa no pide nada.',
    algunDia: '¿Un cajón, una estantería, una pared? Sueña la casa aquí.',
  },
  gastos: {
    hoy: 'La hucha también se llena moneda a moneda. Aquí cada gesto suma.',
    todoHecho: 'Cuentas al día. La hucha te lo agradece.',
    diaLibre: 'Ese día no se mueve ni una moneda.',
    algunDia: '¿Para qué te gustaría ahorrar? Ponle nombre y empezamos.',
  },
  creativos: {
    hoy: 'Las ideas raras suelen ser las buenas. Guárdalas, que ya les daremos forma.',
    todoHecho: 'Hoy has creado algo que ayer no existía.',
    diaLibre: 'Un día en blanco es el mejor lienzo.',
    algunDia: 'Aquí viven las ideas sin fecha. Suelta la primera, aunque sea rara.',
  },
  mascota: {
    hoy: 'Pluto vota por un paseo largo. Y yo, la verdad, también.',
    todoHecho: 'Todo hecho. Pluto dice que ahora toca sofá.',
    diaLibre: 'Ese día no hay plan. Pluto ya está mirando la correa.',
    algunDia: 'Un sitio al que ir, una ruta, una peli. ¿Qué apuntamos?',
  },
} as const satisfies Record<Departamento, Record<Hueco, string>>;
