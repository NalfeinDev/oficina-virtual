const UN_MINUTO = 60;
const QUINCE_MINUTOS = 15 * 60;
const UN_DIA = 24 * 60 * 60;

export const LIMITES = {
  cuenta: { fallosLibres: 50, esperaMaxima: UN_MINUTO },
  cuenta_origen: { fallosLibres: 5, esperaMaxima: QUINCE_MINUTOS },
  conocido: { fallosLibres: 5, esperaMaxima: QUINCE_MINUTOS },
  dispositivo: { fallosLibres: 5, esperaMaxima: QUINCE_MINUTOS },
  identificacion: { fallosLibres: 5, esperaMaxima: QUINCE_MINUTOS },
  restablecer: { fallosLibres: 5, esperaMaxima: UN_DIA },
  ip: { fallosLibres: 20, esperaMaxima: QUINCE_MINUTOS },
} as const;

export type TipoDeContador = keyof typeof LIMITES;

export interface Recuento {
  fallos: number;
  siguienteIntentoEn: Date | null;
  actualizadoEn: Date;
}

const MS_POR_SEGUNDO = 1000;
const PRIMERA_ESPERA_EN_SEGUNDOS = 30;
export const MS_PARA_OLVIDAR = 24 * 60 * 60 * MS_POR_SEGUNDO;

export function calcularEsperaPendiente({ siguienteIntentoEn }: Recuento, ahora: Date): number {
  if (!siguienteIntentoEn) return 0;
  const ms = siguienteIntentoEn.getTime() - ahora.getTime();
  return Math.max(0, Math.ceil(ms / MS_POR_SEGUNDO));
}

export function esDeVarios(tipo: TipoDeContador): boolean {
  return tipo === 'ip' || tipo === 'cuenta';
}

export function gastaElUltimoLibre(tipo: TipoDeContador, { fallos }: Recuento): boolean {
  return !esDeVarios(tipo) && fallos === LIMITES[tipo].fallosLibres;
}

export function sumarFallo(tipo: TipoDeContador, anterior: Recuento, ahora: Date): Recuento {
  const estaOlvidado = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_PARA_OLVIDAR;
  const fallos = estaOlvidado ? 1 : anterior.fallos + 1;
  return {
    fallos,
    siguienteIntentoEn: calcularSiguienteIntento(tipo, fallos, ahora),
    actualizadoEn: ahora,
  };
}

function calcularSiguienteIntento(tipo: TipoDeContador, fallos: number, ahora: Date): Date | null {
  const { fallosLibres, esperaMaxima } = LIMITES[tipo];
  const fallosDeMas = fallos - fallosLibres;
  if (fallosDeMas < 0) return null;
  const segundos = Math.min(PRIMERA_ESPERA_EN_SEGUNDOS * 2 ** fallosDeMas, esperaMaxima);
  return new Date(ahora.getTime() + segundos * MS_POR_SEGUNDO);
}
