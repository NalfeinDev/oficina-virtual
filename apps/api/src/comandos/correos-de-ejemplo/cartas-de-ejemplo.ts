import type { Carta } from '../../infraestructura/correo-saliente/correo-saliente.js';
import {
  escribirAviso,
  escribirCartaDeRecuperar,
  TIPOS_DE_AVISO,
} from '../../modulos/acceso/reglas/carta-de-aviso.js';
import { escribirInvitacion } from '../../modulos/acceso/reglas/carta-de-invitacion.js';

const PARA = 'ejemplo@ejemplo.test';
const OFICINA = 'http://localhost:5173';
const SECRETO_INVENTADO = 'este-enlace-es-de-ejemplo-y-no-abre-nada';
const NAVEGADOR = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0';
const SITIO = { ciudad: 'Oviedo', region: 'Asturias', pais: 'ES' };

export function escribirCartasDeEjemplo(cuando: Date): Carta[] {
  const detalles = {
    cuando,
    navegador: NAVEGADOR,
    sitio: SITIO,
    quedanCodigos: 7,
    cuantosFallos: 96,
    oficina: OFICINA,
    contacto: 'Ignacio: ignacio@ejemplo.test',
  };
  return [
    escribirInvitacion({
      nombre: 'Vera',
      invita: 'Ignacio',
      direccion: `${OFICINA}/alta#${SECRETO_INVENTADO}`,
    }),
    escribirCartaDeRecuperar(`${OFICINA}/restablecer#${SECRETO_INVENTADO}`, cuando),
    ...TIPOS_DE_AVISO.map((tipo) => escribirAviso(tipo, detalles)),
    escribirAviso('varios_fallos', { ...detalles, cuantosSitios: 3 }),
    escribirAviso('codigo_de_recuperacion_usado', { ...detalles, quedanCodigos: 2 }),
  ].map((carta) => ({ para: PARA, ...carta }));
}
