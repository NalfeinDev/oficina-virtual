import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { Expresion } from '../agentes/expresiones';

export type Dibujo =
  | 'papeles'
  | 'cartel'
  | 'enchufe'
  | 'lienzo'
  | 'cafetera'
  | 'candado'
  | 'relojDeArena'
  | 'puerta'
  | 'valla';

interface FichaDeFallo {
  agente: Departamento;
  expresion: Expresion;
  dibujo: Dibujo;
  frase: string;
  explicacion: string;
  boton: string;
}

const REINTENTAR = 'Reintentar';
const VOLVER_A_LA_OFICINA = 'Volver a la oficina';

export const FALLOS = {
  inesperado: {
    agente: 'coordinacion',
    expresion: 'apurado',
    dibujo: 'papeles',
    frase: 'Se me ha caído la bandeja con todos los papeles. Los recojo y seguimos.',
    explicacion: 'Algo no ha ido bien al abrir esta página, y suele arreglarse al repetirlo.',
    boton: REINTENTAR,
  },
  paginaQueNoExiste: {
    agente: 'mascota',
    expresion: 'despistado',
    dibujo: 'cartel',
    frase: 'Pluto ha olfateado por todas partes y aquí no hay nada. Te acompañamos de vuelta.',
    explicacion: 'Esta página no existe o ha cambiado de sitio.',
    boton: VOLVER_A_LA_OFICINA,
  },
  sinConexion: {
    agente: 'gestiones',
    expresion: 'mediaSonrisa',
    dibujo: 'enchufe',
    frase: 'He llamado un par de veces y no me contestan. Cuando quieras, pruebo otra vez.',
    explicacion: 'No hay conexión con la oficina: mira si tienes internet y vuelve a intentarlo.',
    boton: REINTENTAR,
  },
  sinWebGL: {
    agente: 'creativos',
    expresion: 'mediaSonrisa',
    dibujo: 'lienzo',
    frase: 'Hoy no me sale el dibujo de la oficina, pero todas las puertas están abiertas.',
    explicacion:
      'Este navegador no puede mostrar la vista en 3D, pero todo se abre desde la lista de departamentos.',
    boton: REINTENTAR,
  },
  vistaDetenida: {
    agente: 'creativos',
    expresion: 'apurado',
    dibujo: 'lienzo',
    frase: 'Se me ha borrado el dibujo a medias. Dame un momento y lo vuelvo a pintar.',
    explicacion: 'La vista en 3D se ha parado, pero todo se abre desde la lista de departamentos.',
    boton: REINTENTAR,
  },
  despacho: {
    agente: 'coordinacion',
    expresion: 'despistado',
    dibujo: 'papeles',
    frase: 'Se me han mezclado los papeles de la mesa. Los ordeno y te atiendo.',
    explicacion:
      'Este despacho no se ha podido abrir, pero el resto de la oficina sigue en marcha.',
    boton: REINTENTAR,
  },
  falloNuestro: {
    agente: 'gastos',
    expresion: 'apurado',
    dibujo: 'cafetera',
    frase: 'Se nos ha atascado la cafetera, y con ella media oficina. Ya estamos en ello.',
    explicacion:
      'El fallo es nuestro, no tuyo. Espera un momento y vuelve a intentarlo; si sigue igual, guarda el código de abajo.',
    boton: REINTENTAR,
  },
  sinPermiso: {
    agente: 'hogar',
    expresion: 'mediaSonrisa',
    dibujo: 'candado',
    frase: 'Esta puerta tiene candado, y la llave no la tengo yo. Vamos por otro lado.',
    explicacion: 'Esto no se puede abrir desde aquí. Vuelve a la oficina y sigue desde allí.',
    boton: VOLVER_A_LA_OFICINA,
  },
  demasiadosIntentos: {
    agente: 'salud',
    expresion: 'mediaSonrisa',
    dibujo: 'relojDeArena',
    frase: 'Paramos un momentito. Respira, bebe agua, y ahora probamos otra vez.',
    explicacion:
      'Ha habido varios intentos seguidos y, para proteger tu cuenta, hay que esperar un poco.',
    boton: 'Volver a probar',
  },
  sesionCaducada: {
    agente: 'correo',
    expresion: 'mediaSonrisa',
    dibujo: 'puerta',
    frase: 'Cerré la puerta al ver que no había nadie. Llama y te abro enseguida.',
    explicacion: 'Ha pasado un tiempo y hay que volver a entrar. Es solo por seguridad.',
    boton: 'Entrar',
  },
  enlaceQueNoVale: {
    agente: 'coordinacion',
    expresion: 'mediaSonrisa',
    dibujo: 'relojDeArena',
    frase: 'Esta invitación ya no abre la puerta, pero hacer otra es un momento.',
    explicacion:
      'El enlace ya se ha usado o ha pasado su media hora. Si terminaste, entra con tu contraseña; si no, pide otro a quien te dio este.',
    boton: 'Ir a entrar',
  },
  enlaceIncompleto: {
    agente: 'coordinacion',
    expresion: 'despistado',
    dibujo: 'papeles',
    frase: 'A esta invitación le falta un trozo. Creo que se quedó en el mensaje.',
    explicacion: 'Al enlace le falta un trozo. Vuelve al mensaje y ábrelo o cópialo entero.',
    boton: 'Ir a entrar',
  },
  altaTerminada: {
    agente: 'coordinacion',
    expresion: 'mediaSonrisa',
    dibujo: 'puerta',
    frase: 'Todo preparado: ya tienes tu llave y la puerta está abierta.',
    explicacion:
      'Tu cuenta ya está lista. Los códigos de recuperación solo se enseñan una vez: si no los guardaste, crea otros en Configuración.',
    boton: 'Ir a la oficina',
  },
  recuperarEnObras: {
    agente: 'correo',
    expresion: 'mediaSonrisa',
    dibujo: 'valla',
    frase: 'Estoy montando esta parte de la oficina. Aún me falta apretar un par de tornillos.',
    explicacion:
      'Cambiar la contraseña desde aquí está en obras. Si no la recuerdas, pide ayuda a quien te preparó la oficina.',
    boton: 'Volver',
  },
} as const satisfies Record<string, FichaDeFallo>;

export type Fallo = keyof typeof FALLOS;
