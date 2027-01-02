import type {
  Bloque,
  ContenidoDeLaCarta,
} from '../../../infraestructura/correo-saliente/contenido-de-la-carta.js';
import type { Carta } from '../../../infraestructura/correo-saliente/correo-saliente.js';
import { maquetarCarta } from '../../../infraestructura/correo-saliente/maquetar-carta.js';
import { describirSitio, type Sitio } from '../../../infraestructura/sitios/sitio.js';
import { describirDispositivo } from './describir-dispositivo.js';

const FECHA_Y_HORA = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
});

export interface DatosDelAviso {
  cuando: string;
  cuandoYDonde: Bloque;
  quedanCodigos: number;
  cuantosFallos: number;
  oficina: string;
  contacto: string;
}

interface Detalles {
  cuando: Date;
  navegador?: string | undefined;
  sitio?: Sitio | undefined;
  cuantosSitios?: number | undefined;
  cuantosFallos?: number | undefined;
  quedanCodigos: number;
  oficina: string;
  contacto: string;
}

const POCOS_CODIGOS = 3;

const CAMBIA_LA_CONTRASENA =
  'Entra en la oficina escribiendo tú la dirección y cambia la contraseña.';

const EL_SITIO_PUEDE_FALLAR =
  'El sitio se calcula por la conexión y puede fallar, sobre todo con los datos del móvil. Datos de DB-IP.com';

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
    pie: [cuando, `¿No has sido tú? Escríbele a ${contacto}`],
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
      siNoHasSidoTu(`Escríbele cuanto antes a ${contacto}`),
    ],
    despedida: 'Nos vemos dentro,',
    pie: [cuando],
  }),
  contrasena_cambiada: ({ cuandoYDonde, contacto }) => ({
    asunto: 'La contraseña de tu oficina ha cambiado',
    firma: 'vera',
    dibujo: 'vera-llave',
    titulo: 'Cerradura nueva',
    bloques: [
      frase('Tu contraseña ya está cambiada, y he cerrado las demás sesiones.'),
      cuandoYDonde,
      frase('La próxima vez que entres te pediré también el código del móvil.'),
      siNoHasSidoTu(
        `Abre la oficina escribiendo tú la dirección, pulsa «He olvidado la contraseña» y elige otra. Si no puedes, escríbele a ${contacto}`,
      ),
    ],
    despedida: 'Todo bien cerrado,',
    pie: [],
  }),
  dispositivo_nuevo: ({ cuandoYDonde }) => ({
    asunto: 'Has entrado desde un dispositivo nuevo',
    firma: 'vera',
    titulo: 'Has entrado desde un sitio nuevo',
    bloques: [
      cuandoYDonde,
      frase('¿Eras tú? Entonces, todo en orden.'),
      siNoHasSidoTu(`${CAMBIA_LA_CONTRASENA} Con eso se cierran todas las demás sesiones.`),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [],
  }),
  varios_fallos: ({ cuandoYDonde }) => ({
    asunto: 'Varios intentos fallidos de entrar en tu oficina',
    firma: 'vera',
    titulo: 'Alguien no acierta con la llave',
    bloques: [
      frase(
        'Ha habido cinco fallos con la contraseña o el código, y con ellos no ha pasado nadie.',
      ),
      cuandoYDonde,
      frase(
        '¿Eras tú, con las prisas? No pasa nada: respira, espera un momento y prueba otra vez.',
      ),
      siNoHasSidoTu(
        'Tranquila, tu oficina sigue cerrada. Si usas esa contraseña en otro sitio, cámbiala en los dos.',
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [],
  }),
  siguen_los_fallos: ({ cuandoYDonde, cuantosFallos }) => ({
    asunto: 'Siguen intentando entrar en tu oficina',
    firma: 'vera',
    titulo: 'Siguen probando llaves',
    bloques: [
      frase(
        `${contarIntentos(cuantosFallos)} desde el último aviso, y con eso no ha pasado nadie.`,
      ),
      cuandoYDonde,
      frase('Mientras siga, te lo contaré una vez al día como mucho.'),
      siNoHasSidoTu(
        'Tranquila, tu oficina sigue cerrada. Si usas esa contraseña en otro sitio, cámbiala en los dos.',
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [],
  }),
  contrasena_conocida: ({ cuandoYDonde }) => ({
    asunto: 'Alguien sabe la contraseña de tu oficina',
    firma: 'vera',
    titulo: 'Alguien sabe tu contraseña',
    bloques: [
      frase('La han escrito bien, pero sin el código del móvil no se pasa.'),
      cuandoYDonde,
      frase('¿Eras tú? Espera al siguiente código y prueba otra vez.'),
      frase(
        'Con diez códigos malos en un día dejo de aceptarlos, hasta que cambies la contraseña con «He olvidado la contraseña». Donde ya estés dentro, o no te pida código, seguirás entrando.',
      ),
      siNoHasSidoTu(
        'Entra escribiendo tú la dirección y cambia la contraseña ya, por una que no uses en otro sitio. Y no le des un código a nadie, aunque te lo pida con prisas.',
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [],
  }),
  segundo_factor_cambiado: ({ cuandoYDonde, contacto }) => ({
    asunto: 'El código del móvil de tu oficina ha cambiado',
    firma: 'vera',
    titulo: 'Tu código sale de otro sitio',
    bloques: [
      frase(
        'Ya puedes usar el código de tu aplicación nueva. El de la anterior ha dejado de valer.',
      ),
      cuandoYDonde,
      frase(
        'También tienes diez códigos de recuperación nuevos: guárdalos y tira los viejos. Y he cerrado las demás sesiones.',
      ),
      siNoHasSidoTu(`Para que cierre tu oficina, escríbele cuanto antes a ${contacto}`),
    ],
    despedida: 'Todo bien cerrado,',
    pie: [],
  }),
  codigos_de_recuperacion_nuevos: ({ cuandoYDonde }) => ({
    asunto: 'Tienes códigos de recuperación nuevos',
    firma: 'vera',
    titulo: 'Llaves de repuesto nuevas',
    bloques: [
      frase('Ya tienes diez códigos de recuperación nuevos. Los de antes no valen.'),
      cuandoYDonde,
      frase('Guárdalos en un sitio seguro, fuera del móvil, y tira los viejos.'),
      siNoHasSidoTu(`${CAMBIA_LA_CONTRASENA} Después crea otros códigos: estos dejarán de valer.`),
    ],
    despedida: 'Todo bien cerrado,',
    pie: [],
  }),
  codigo_de_recuperacion_usado: ({ cuandoYDonde, quedanCodigos }) => ({
    asunto: 'Se ha usado uno de tus códigos de recuperación',
    firma: 'vera',
    titulo: 'Una llave de repuesto menos',
    bloques: [
      frase(
        `Se ha usado un código de recuperación en lugar del código del móvil. ${contarLosQueQuedan(quedanCodigos)}`,
      ),
      cuandoYDonde,
      frase('¿Has perdido el móvil? Pon el código en el nuevo desde Configuración.'),
      siNoHasSidoTu(
        'Entra escribiendo tú la dirección, cambia la contraseña y crea códigos nuevos. Hazlo ya: quien haya entrado sabía también tu contraseña.',
      ),
    ],
    despedida: 'Yo sigo en la puerta,',
    pie: [],
  }),
} as const satisfies Record<string, (datos: DatosDelAviso) => ContenidoDeLaCarta>;

export type TipoDeAviso = keyof typeof AVISOS;

export const TIPOS_DE_AVISO = Object.keys(AVISOS).filter(esTipoDeAviso);

export function escribirAviso(tipo: TipoDeAviso, detalles: Detalles): Omit<Carta, 'para'> {
  const { quedanCodigos, cuantosFallos = 1, oficina, contacto } = detalles;
  return maquetarCarta(
    AVISOS[tipo]({
      cuando: escribirCuando(detalles.cuando),
      cuandoYDonde: escribirCuandoYDonde(detalles),
      quedanCodigos,
      cuantosFallos,
      oficina,
      contacto,
    }),
  );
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

function escribirCuandoYDonde({ cuando, navegador, sitio, cuantosSitios = 1 }: Detalles): Bloque {
  const lineas = [escribirCuando(cuando)];
  if (navegador !== undefined) lineas.push(`Desde: ${describirDispositivo(navegador)}`);
  if (!sitio) return recuadro(...lineas);
  const variosSitios = cuantosSitios > 1 ? `desde ${cuantosSitios} sitios, el último ` : '';
  lineas.push(`Dónde: ${variosSitios}${describirSitio(sitio)}`);
  return { tipo: 'recuadro', lineas, nota: EL_SITIO_PUEDE_FALLAR };
}

function contarIntentos(cuantos: number): string {
  return cuantos === 1 ? 'Ha habido un intento fallido' : `Ha habido ${cuantos} intentos fallidos`;
}

function contarLosQueQuedan(quedan: number): string {
  if (quedan === 0) return 'Era el último: crea otros en Configuración.';
  if (quedan === 1) return 'Te queda solo 1: crea otros en Configuración.';
  if (quedan <= POCOS_CODIGOS) return `Te quedan solo ${quedan}: crea otros en Configuración.`;
  return `Te quedan ${quedan}.`;
}

function esTipoDeAviso(texto: string): texto is TipoDeAviso {
  return Object.hasOwn(AVISOS, texto);
}

function siNoHasSidoTu(texto: string): Bloque {
  return { tipo: 'siNoHasSidoTu', texto };
}

function escribirCuando(cuando: Date): string {
  return `Cuándo: ${FECHA_Y_HORA.format(cuando)} (hora de Madrid)`;
}
