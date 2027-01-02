import type { NombreDeEscena } from '../ilustraciones/escenas';
import type { Quien } from '../ilustraciones/quien';

interface FichaDeFallo {
  quien: Quien;
  escena: NombreDeEscena;
  frase: string;
  explicacion: string;
  boton: string;
}

const REINTENTAR = 'Reintentar';
const VOLVER_A_LA_OFICINA = 'Volver a la oficina';

export const FALLOS = {
  inesperado: {
    quien: 'coordinacion',
    escena: 'kiro-papeles',
    frase: 'Se me ha caído la bandeja con todos los papeles. Los recojo y seguimos.',
    explicacion: 'Algo no ha ido bien al abrir esta página, y suele arreglarse al repetirlo.',
    boton: REINTENTAR,
  },
  paginaQueNoExiste: {
    quien: 'mascota',
    escena: 'milo-perdido',
    frase: 'He mirado el mapa del derecho y del revés, y aquí no hay nada.',
    explicacion: 'Esta página no existe o ha cambiado de sitio.',
    boton: VOLVER_A_LA_OFICINA,
  },
  sinConexion: {
    quien: 'gestiones',
    escena: 'hugo-conexion',
    frase: 'Me he hecho un lío con los cables y no hay línea.',
    explicacion: 'No hay conexión con la oficina: mira si tienes internet y vuelve a intentarlo.',
    boton: REINTENTAR,
  },
  sinWebGL: {
    quien: 'creativos',
    escena: 'nora-cuadro',
    frase: 'Hoy no me sale el dibujo, pero todas las puertas están abiertas.',
    explicacion: 'Este navegador no puede mostrar la vista en 3D. Usa la lista de departamentos.',
    boton: 'Ver los departamentos',
  },
  vistaDetenida: {
    quien: 'creativos',
    escena: 'nora-charco',
    frase: 'Se me ha escurrido toda la pintura. Enseguida lo repinto.',
    explicacion: 'La vista en 3D se ha parado, pero todo se abre desde la lista de departamentos.',
    boton: REINTENTAR,
  },
  despacho: {
    quien: 'coordinacion',
    escena: 'kiro-atascada',
    frase: 'Esta puerta se ha atascado. Empujo un poco más y te atiendo.',
    explicacion:
      'Este despacho no se ha podido abrir, pero el resto de la oficina sigue en marcha.',
    boton: REINTENTAR,
  },
  falloNuestro: {
    quien: 'tecnico',
    escena: 'ignacio-caido',
    frase: 'Esto se ha caído, y yo casi también. Me acabo el café y lo levanto.',
    explicacion: 'El fallo es nuestro. Vuelve a intentarlo y, si sigue igual, guarda el código.',
    boton: REINTENTAR,
  },
  sinPermiso: {
    quien: 'hogar',
    escena: 'vera-candado',
    frase: 'He probado todas mis llaves y este candado no cede. Vamos por otro lado.',
    explicacion: 'Esto no se puede abrir desde aquí. Vuelve a la oficina y sigue desde allí.',
    boton: VOLVER_A_LA_OFICINA,
  },
  demasiadosIntentos: {
    quien: 'salud',
    escena: 'emma-espera',
    frase: 'Paramos un momentito. Respira, y ahora probamos otra vez.',
    explicacion: 'Han sido varios intentos seguidos. La espera protege tu cuenta.',
    boton: 'Volver a probar',
  },
  sesionCaducada: {
    quien: 'hogar',
    escena: 'vera-dormida',
    frase: 'Me he quedado dormida esperándote. Dime que eres tú y te abro.',
    explicacion: 'Ha pasado un tiempo y hay que volver a entrar. Es solo por seguridad.',
    boton: 'Entrar',
  },
  enlaceQueNoVale: {
    quien: 'correo',
    escena: 'clara-caducada',
    frase: 'Este enlace lleva aquí siglos y ya no abre nada.',
    explicacion: 'Ya se ha usado o ha caducado. Entra con tu contraseña o pide otro enlace.',
    boton: 'Ir a entrar',
  },
  enlaceIncompleto: {
    quien: 'correo',
    escena: 'clara-rota',
    frase: 'A este enlace le falta un trozo, y no lo encuentro.',
    explicacion: 'El enlace no está completo. Vuelve al mensaje y ábrelo o cópialo entero.',
    boton: 'Ir a entrar',
  },
  altaTerminada: {
    quien: 'coordinacion',
    escena: 'kiro-puerta',
    frase: 'Todo preparado: ya tienes tu llave y la puerta está abierta.',
    explicacion: 'Tu cuenta ya está lista. ¿Sin códigos de recuperación? Créalos en Configuración.',
    boton: 'Ir a la oficina',
  },
  correoEnviado: {
    quien: 'correo',
    escena: 'clara-avion',
    frase: '¡Allá va! Mira tu correo en un minuto, y también en el spam.',
    explicacion:
      'Si ese correo es el de tu cuenta, te llegará un enlace. Dura 15 minutos y vale una sola vez.',
    boton: 'Volver a entrar',
  },
  contrasenaCambiada: {
    quien: 'hogar',
    escena: 'vera-llave',
    frase: 'Cerradura nueva. Con la llave vieja ya no entra nadie.',
    explicacion:
      'Se han cerrado todas las sesiones. Entra con la contraseña nueva y el próximo código.',
    boton: 'Ir a entrar',
  },
} as const satisfies Record<string, FichaDeFallo>;

export type Fallo = keyof typeof FALLOS;
