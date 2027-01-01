import type { Carta } from '../../../infraestructura/correo-saliente/correo-saliente.js';
import { maquetarCarta } from '../../../infraestructura/correo-saliente/maquetar-carta.js';
import { describirDispositivo } from './describir-dispositivo.js';

const CON_LA_PUERTA_DE_SIEMPRE =
  'Entra en la oficina como siempre, escribiendo tú la dirección, y cambia la contraseña';

const AVISOS = {
  dispositivo_nuevo: {
    asunto: 'Has entrado desde un dispositivo nuevo',
    quePasa:
      'Alguien ha entrado en tu oficina con tu contraseña y tu código. Si has sido tú, todo está en orden: no tienes que hacer nada.',
    siNoHaSidoElla: `${CON_LA_PUERTA_DE_SIEMPRE}. Con eso se cierra la sesión en todos los demás dispositivos.`,
  },
  varios_fallos: {
    asunto: 'Varios intentos fallidos de entrar en tu oficina',
    quePasa:
      'Alguien ha fallado cinco veces la contraseña o el código. Con esos intentos no ha entrado nadie, y ahora hay que esperar un poco antes de probar otra vez. Si has sido tú, con las prisas, no pasa nada: respira, espera un momento y vuelve a intentarlo.',
    siNoHaSidoElla: `Tu oficina sigue cerrada. ${CON_LA_PUERTA_DE_SIEMPRE} si la usas en algún otro sitio o crees que alguien la conoce.`,
  },
  contrasena_conocida: {
    asunto: 'Alguien sabe la contraseña de tu oficina',
    quePasa:
      'Alguien ha escrito bien tu contraseña, pero ha fallado el código. Sin el código no se puede pasar, así que se ha quedado fuera. Si has sido tú y te has liado con los números, no pasa nada: espera al siguiente código y vuelve a probar.',
    siNoHaSidoElla:
      'Entonces otra persona sabe tu contraseña, y hay que cambiarla ya. Entra en la oficina escribiendo tú la dirección y pon una nueva, que no uses en ningún otro sitio. Y no le des a nadie un código, aunque te lo pida con prisas.',
  },
  cuenta_lista: {
    asunto: 'Tu cuenta de la oficina está lista',
    quePasa:
      'Se ha terminado el alta de tu cuenta, con una contraseña y un segundo factor nuevos. Si ya la tenías, las sesiones, los dispositivos y los códigos de antes han dejado de valer.',
    siNoHaSidoElla:
      'Avisa cuanto antes a la persona que cuida de tu oficina, para que la cierre y la prepare otra vez contigo.',
  },
  contrasena_cambiada: {
    asunto: 'La contraseña de tu oficina ha cambiado',
    quePasa:
      'La contraseña de tu oficina es otra desde ahora. Se ha cerrado la sesión en los demás dispositivos, y todos volverán a pedir el código. Si has sido tú, ya está todo hecho.',
    siNoHaSidoElla:
      'Entra en la oficina escribiendo tú la dirección, pulsa «He olvidado la contraseña» y pon una nueva. Si no puedes, avisa cuanto antes a la persona que cuida de tu oficina.',
  },
  segundo_factor_cambiado: {
    asunto: 'El segundo factor de tu oficina ha cambiado',
    quePasa:
      'Los códigos para entrar salen ahora de otra aplicación o de otro móvil, y los de antes ya no valen. También tienes diez códigos de recuperación nuevos: guárdalos y tira los viejos. Se ha cerrado la sesión en los demás dispositivos. Si has sido tú, ya está todo hecho.',
    siNoHaSidoElla:
      'Avisa cuanto antes a la persona que cuida de tu oficina: puede cerrarla y preparártela otra vez.',
  },
  codigos_de_recuperacion_nuevos: {
    asunto: 'Tienes códigos de recuperación nuevos',
    quePasa:
      'Se han creado diez códigos de recuperación nuevos para tu oficina, y los de antes ya no valen. Si has sido tú, guárdalos en un sitio seguro y tira los viejos.',
    siNoHaSidoElla: `${CON_LA_PUERTA_DE_SIEMPRE}. Después crea otros códigos: los que se acaban de crear dejarán de valer.`,
  },
  codigo_de_recuperacion_usado: {
    asunto: 'Se ha usado uno de tus códigos de recuperación',
    quePasa:
      'Alguien ha usado uno de tus códigos de recuperación en lugar del código del móvil. Ese código ya no vale más. Si has sido tú, perfecto, para eso están. Si has perdido el móvil, acuérdate de cambiar el segundo factor.',
    siNoHaSidoElla: `${CON_LA_PUERTA_DE_SIEMPRE}. Después crea códigos de recuperación nuevos: los de ahora dejarán de valer.`,
  },
} as const satisfies Record<string, FichaDeAviso>;

interface FichaDeAviso {
  asunto: string;
  quePasa: string;
  siNoHaSidoElla: string;
}

export type TipoDeAviso = keyof typeof AVISOS;

const FECHA_Y_HORA = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: 'Europe/Madrid',
});

interface Detalles {
  cuando: Date;
  navegador?: string | undefined;
}

export function escribirCartaDeRecuperar(enlace: string, cuando: Date): Omit<Carta, 'para'> {
  return maquetarCarta('Elige una contraseña nueva para tu oficina', [
    {
      tipo: 'parrafo',
      texto:
        'Alguien ha pedido cambiar la contraseña de tu oficina porque no la recuerda. Si has sido tú, abre este enlace y elige una nueva:',
    },
    { tipo: 'boton', texto: 'Elegir una contraseña nueva', enlace },
    { tipo: 'destacado', texto: 'El enlace dura 15 minutos y vale una sola vez.' },
    {
      tipo: 'parrafo',
      texto:
        'Ten el móvil cerca, porque también te pedirá el código. Si no lo tienes, sirve uno de tus códigos de recuperación.',
    },
    { tipo: 'datos', lineas: [escribirCuando(cuando)] },
    {
      tipo: 'parrafo',
      texto:
        '¿No has sido tú? No tienes que hacer nada: tu contraseña sigue siendo la misma y, sin tu código, este enlace no sirve. No se lo pases a nadie.',
    },
  ]);
}

export function escribirAviso(
  tipo: TipoDeAviso,
  { cuando, navegador }: Detalles,
): Omit<Carta, 'para'> {
  const { asunto, quePasa, siNoHaSidoElla } = AVISOS[tipo];
  const lineas = [escribirCuando(cuando)];
  if (navegador !== undefined) lineas.push(`Desde: ${describirDispositivo(navegador)}`);
  return maquetarCarta(asunto, [
    { tipo: 'parrafo', texto: quePasa },
    { tipo: 'datos', lineas },
    { tipo: 'parrafo', texto: `¿No has sido tú? ${siNoHaSidoElla}` },
  ]);
}

function escribirCuando(cuando: Date): string {
  return `Cuándo: ${FECHA_Y_HORA.format(cuando)} (hora de Madrid)`;
}
