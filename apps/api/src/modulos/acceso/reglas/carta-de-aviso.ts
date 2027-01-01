import type {
  Bloque,
  ContenidoDeLaCarta,
} from '../../../infraestructura/correo-saliente/contenido-de-la-carta.js';
import type { Carta } from '../../../infraestructura/correo-saliente/correo-saliente.js';
import { maquetarCarta } from '../../../infraestructura/correo-saliente/maquetar-carta.js';
import { describirDispositivo } from './describir-dispositivo.js';

const FECHA_Y_HORA = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
});

export interface DatosDelAviso {
  cuando: string;
  desde: string[];
  oficina: string;
  contacto: string;
}

interface Detalles {
  cuando: Date;
  navegador?: string | undefined;
  oficina: string;
  contacto: string;
}

const CAMBIA_LA_CONTRASENA =
  'Entra en la oficina escribiendo tú la dirección y cambia la contraseña.';

const AVISOS = {
  cuenta_lista: ({ cuando, oficina, contacto }) => ({
    asunto: '¡Ya tienes tu oficina!',
    firma: 'kiro',
    dibujo: 'kiro-puerta',
    titulo: '¡Ya tienes tu oficina!',
    bloques: [
      frase('Todo está listo y la puerta, abierta. Entra cuando quieras: aquí te esperamos.'),
      { tipo: 'boton', texto: 'Ir a mi oficina', enlace: `${oficina}/entrar` },
      recuadro(
        'Guarda bien los códigos de recuperación. Son tu llave de repuesto si pierdes el móvil.',
      ),
    ],
    despedida: 'Nos vemos dentro,',
    pie: [cuando, `¿No has sido tú? Escríbele a Ignacio: ${contacto}`],
  }),
  cuenta_rehecha: ({ cuando, contacto }) => ({
    asunto: 'Tu oficina tiene llaves nuevas',
    firma: 'kiro',
    titulo: 'Tu oficina tiene llaves nuevas',
    bloques: [
      frase('Has vuelto a preparar tu cuenta y ya está lista. Dentro, todo sigue en su sitio.'),
      recuadro(
        'Lo de antes ya no vale: ni la contraseña, ni el código del móvil, ni los de recuperación. Donde tuvieras la oficina abierta, habrá que entrar otra vez.',
      ),
      siNoHasSidoTu(`Escríbele cuanto antes a Ignacio: ${contacto}`),
    ],
    despedida: 'Nos vemos dentro,',
    pie: [cuando],
  }),
  contrasena_cambiada: ({ cuando, contacto }) => ({
    asunto: 'La contraseña de tu oficina ha cambiado',
    firma: 'vera',
    dibujo: 'vera-llave',
    titulo: 'Cerradura nueva',
    bloques: [
      frase('Tu contraseña ya está cambiada, y he cerrado las demás sesiones.'),
      recuadro('La próxima vez que entres te pediré también el código del móvil.'),
      siNoHasSidoTu(
        `Abre la oficina escribiendo tú la dirección, pulsa «He olvidado la contraseña» y elige otra. Si no puedes, escríbele a Ignacio: ${contacto}`,
      ),
    ],
    despedida: 'Todo bien cerrado,',
    pie: [cuando],
  }),
  dispositivo_nuevo: ({ cuando, desde }) => ({
    asunto: 'Has entrado desde un dispositivo nuevo',
    firma: 'vera',
    titulo: 'Has entrado desde un sitio nuevo',
    bloques: [
      recuadro(cuando, ...desde),
      frase('¿Eras tú? Entonces, todo en orden.'),
      siNoHasSidoTu(`${CAMBIA_LA_CONTRASENA} Con eso se cierran todas las demás sesiones.`),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [],
  }),
  varios_fallos: ({ cuando, desde }) => ({
    asunto: 'Varios intentos fallidos de entrar en tu oficina',
    firma: 'vera',
    titulo: 'Alguien no acierta con la llave',
    bloques: [
      frase(
        'Ha habido cinco fallos con la contraseña o el código, y con ellos no ha pasado nadie.',
      ),
      recuadro(
        '¿Eras tú, con las prisas? No pasa nada: respira, espera un momento y prueba otra vez.',
      ),
      siNoHasSidoTu(
        'Tu oficina sigue cerrada. Si usas esa contraseña en otro sitio o crees que alguien la sabe, cámbiala.',
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [cuando, ...desde],
  }),
  contrasena_conocida: ({ cuando, desde }) => ({
    asunto: 'Alguien sabe la contraseña de tu oficina',
    firma: 'vera',
    titulo: 'Alguien sabe tu contraseña',
    bloques: [
      frase('La han escrito bien, pero han fallado el código del móvil. Sin él, no se pasa.'),
      recuadro(
        '¿Eras tú y te has liado con los números? Espera al siguiente código y prueba otra vez.',
      ),
      siNoHasSidoTu(
        `${CAMBIA_LA_CONTRASENA} Hazlo ya, y que no sea la de otro sitio. Y no le des un código a nadie, aunque te lo pida con prisas.`,
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [cuando, ...desde],
  }),
  segundo_factor_cambiado: ({ cuando, contacto }) => ({
    asunto: 'El código del móvil de tu oficina ha cambiado',
    firma: 'vera',
    titulo: 'Tu código sale de otro sitio',
    bloques: [
      frase(
        'Ya puedes usar el código de tu aplicación nueva. El de la anterior ha dejado de valer.',
      ),
      recuadro(
        'También tienes diez códigos de recuperación nuevos: guárdalos y tira los viejos. Y he cerrado las demás sesiones.',
      ),
      siNoHasSidoTu(`Escríbele cuanto antes a Ignacio, para que cierre tu oficina: ${contacto}`),
    ],
    despedida: 'Todo bien cerrado,',
    pie: [cuando],
  }),
  codigos_de_recuperacion_nuevos: ({ cuando }) => ({
    asunto: 'Tienes códigos de recuperación nuevos',
    firma: 'vera',
    titulo: 'Llaves de repuesto nuevas',
    bloques: [
      frase('Ya tienes diez códigos de recuperación nuevos. Los de antes no valen.'),
      recuadro('Guárdalos en un sitio seguro, fuera del móvil, y tira los viejos.'),
      siNoHasSidoTu(`${CAMBIA_LA_CONTRASENA} Después crea otros códigos: estos dejarán de valer.`),
    ],
    despedida: 'Todo bien cerrado,',
    pie: [cuando],
  }),
  codigo_de_recuperacion_usado: ({ cuando, desde }) => ({
    asunto: 'Se ha usado uno de tus códigos de recuperación',
    firma: 'vera',
    titulo: 'Una llave de repuesto menos',
    bloques: [
      frase('Se ha usado un código de recuperación en lugar del código del móvil. Ya no vale más.'),
      recuadro('¿Has perdido el móvil? Acuérdate de poner el código en el nuevo.'),
      siNoHasSidoTu(
        `${CAMBIA_LA_CONTRASENA} Después crea códigos de recuperación nuevos: los de ahora dejarán de valer.`,
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [cuando, ...desde],
  }),
} as const satisfies Record<string, (datos: DatosDelAviso) => ContenidoDeLaCarta>;

export type TipoDeAviso = keyof typeof AVISOS;

export function escribirAviso(
  tipo: TipoDeAviso,
  { cuando, navegador, oficina, contacto }: Detalles,
): Omit<Carta, 'para'> {
  const desde = navegador === undefined ? [] : [`Desde: ${describirDispositivo(navegador)}`];
  return maquetarCarta(AVISOS[tipo]({ cuando: escribirCuando(cuando), desde, oficina, contacto }));
}

export function escribirCartaDeRecuperar(enlace: string, cuando: Date): Omit<Carta, 'para'> {
  return maquetarCarta({
    asunto: 'Elige una contraseña nueva',
    firma: 'clara',
    dibujo: 'clara-avion',
    titulo: 'Elige una contraseña nueva',
    bloques: [
      frase('¿Has olvidado la contraseña? Aquí tienes el enlace para elegir otra.'),
      {
        tipo: 'boton',
        texto: 'Elegir otra contraseña',
        enlace,
        nota: 'Dura 15 minutos y vale una sola vez.',
      },
      recuadro(
        'Ten el móvil a mano: te pedirá el código. Si no lo tienes, sirve uno de recuperación.',
      ),
    ],
    despedida: 'Entregado en mano,',
    pie: [
      escribirCuando(cuando),
      '¿No lo has pedido tú? No tienes que hacer nada: tu contraseña sigue igual. Y no le pases este enlace a nadie.',
    ],
  });
}

function frase(texto: string): Bloque {
  return { tipo: 'frase', texto };
}

function recuadro(...lineas: string[]): Bloque {
  return { tipo: 'recuadro', lineas };
}

function siNoHasSidoTu(texto: string): Bloque {
  return { tipo: 'siNoHasSidoTu', texto };
}

function escribirCuando(cuando: Date): string {
  return `Cuándo: ${FECHA_Y_HORA.format(cuando)} (hora de Madrid)`;
}
