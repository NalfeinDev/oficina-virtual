import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import type { Expresion } from '../agentes/expresiones';

export type Dibujo = 'papeles' | 'cartel' | 'enchufe' | 'lienzo';

interface FichaDeFallo {
  agente: Departamento;
  expresion: Expresion;
  dibujo: Dibujo;
  frase: string;
  explicacion: string;
  boton: string;
}

const REINTENTAR = 'Reintentar';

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
    boton: 'Volver a la oficina',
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
} as const satisfies Record<string, FichaDeFallo>;

export type Fallo = keyof typeof FALLOS;
