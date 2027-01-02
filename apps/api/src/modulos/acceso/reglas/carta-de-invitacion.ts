import type { Carta } from '../../../infraestructura/correo-saliente/correo-saliente.js';
import { maquetarCarta } from '../../../infraestructura/correo-saliente/maquetar-carta.js';

interface Invitacion {
  nombre: string;
  invita: string;
  direccion: string;
}

export function escribirInvitacion({ nombre, invita, direccion }: Invitacion): Omit<Carta, 'para'> {
  return maquetarCarta({
    asunto: `${invita} te ha preparado una oficina`,
    firma: 'kiro',
    dibujo: 'kiro-asomado',
    titulo: `¡Hola, ${nombre}! Tu oficina está casi lista`,
    bloques: [
      {
        tipo: 'frase',
        texto:
          'El equipo ya está en sus puestos. Solo falta la jefa. Prepara tu llave en tres pasos: son cinco minutos.',
      },
      {
        tipo: 'boton',
        texto: 'Preparar mi llave',
        enlace: direccion,
        nota: 'Vale 24 horas y una sola vez.',
      },
      {
        tipo: 'recuadro',
        lineas: [
          'Ten el móvil a mano. En el segundo paso te hará falta la aplicación Contraseñas del iPhone o Google Authenticator.',
        ],
      },
    ],
    despedida: 'Te espero en la puerta,',
    pie: ['¿No esperabas esto? No hagas nada y el enlace caducará solo.'],
  });
}
