export const FALLOS_LIBRES = {
  cuenta: 5,
  dispositivo: 5,
  identificacion: 5,
  restablecer: 5,
  ip: 20,
} as const;

export type TipoDeContador = keyof typeof FALLOS_LIBRES;

export interface Recuento {
  fallos: number;
  siguienteIntentoEn: Date | null;
  actualizadoEn: Date;
}

const MS_POR_SEGUNDO = 1000;
const PRIMERA_ESPERA_EN_SEGUNDOS = 30;
const ESPERA_MAXIMA_EN_SEGUNDOS = 15 * 60;
export const MS_PARA_OLVIDAR = 24 * 60 * 60 * MS_POR_SEGUNDO;

export function calcularEsperaPendiente({ siguienteIntentoEn }: Recuento, ahora: Date): number {
  if (!siguienteIntentoEn) return 0;
  const ms = siguienteIntentoEn.getTime() - ahora.getTime();
  return Math.max(0, Math.ceil(ms / MS_POR_SEGUNDO));
}

export function gastaElUltimoLibre(tipo: TipoDeContador, { fallos }: Recuento): boolean {
  return tipo !== 'ip' && fallos === FALLOS_LIBRES[tipo];
}

export function sumarFallo(tipo: TipoDeContador, anterior: Recuento, ahora: Date): Recuento {
  const estaOlvidado = ahora.getTime() - anterior.actualizadoEn.getTime() >= MS_PARA_OLVIDAR;
  const fallos = estaOlvidado ? 1 : anterior.fallos + 1;
  return {
    fallos,
    siguienteIntentoEn: calcularSiguienteIntento(fallos - FALLOS_LIBRES[tipo], ahora),
    actualizadoEn: ahora,
  };
}

function calcularSiguienteIntento(fallosDeMas: number, ahora: Date): Date | null {
  if (fallosDeMas < 0) return null;
  const segundos = Math.min(
    PRIMERA_ESPERA_EN_SEGUNDOS * 2 ** fallosDeMas,
    ESPERA_MAXIMA_EN_SEGUNDOS,
  );
  return new Date(ahora.getTime() + segundos * MS_POR_SEGUNDO);
}
