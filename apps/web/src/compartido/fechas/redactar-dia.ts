import { contarDiasEntre, separarDia } from './dias';

const DIAS_QUE_SE_NOMBRAN = 6;
const DIAS_DE_UN_ANIO = 365;
const LARGO_DEL_MES = 'aaaa-mm'.length;

const crearFormato = (opciones: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...opciones });

const SEMANA = crearFormato({ weekday: 'long' });
const DIA_Y_MES = crearFormato({ day: 'numeric', month: 'long' });
const DIA_MES_Y_ANIO = crearFormato({ day: 'numeric', month: 'long', year: 'numeric' });
const SEMANA_Y_DIA = crearFormato({ weekday: 'long', day: 'numeric', month: 'long' });
const SEMANA_Y_NUMERO = crearFormato({ weekday: 'long', day: 'numeric' });
const MES_Y_ANIO = crearFormato({ month: 'long', year: 'numeric' });
const CORTO = crearFormato({ weekday: 'short', day: 'numeric', month: 'short' });

const CERCANOS: Record<number, string> = { [-1]: 'ayer', 0: 'hoy', 1: 'mañana' };

export function redactarDiaLargo(dia: string, hoy: string): string {
  const cercano = CERCANOS[contarDiasEntre(hoy, dia)];
  return cercano ? enMayuscula(cercano) : redactarFechaEntera(dia);
}

export function redactarFechaEntera(dia: string): string {
  return enMayuscula(SEMANA_Y_DIA.format(new Date(dia)).replace(',', ''));
}

export function redactarDiaCorto(dia: string, hoy: string): string {
  const cercano = CERCANOS[contarDiasEntre(hoy, dia)];
  return enMayuscula(cercano ?? CORTO.format(new Date(dia)).replace(',', ''));
}

export function redactarParaCuando(dia: string, hoy: string): string {
  const dias = contarDiasEntre(hoy, dia);
  const fecha = new Date(dia);
  const cercano = CERCANOS[dias];
  if (cercano) return cercano;
  if (Math.abs(dias) <= DIAS_QUE_SE_NOMBRAN) return `el ${SEMANA.format(fecha)}`;
  const esDeEsteAnio = separarDia(dia).anio === separarDia(hoy).anio;
  return `el ${(esDeEsteAnio ? DIA_Y_MES : DIA_MES_Y_ANIO).format(fecha)}`;
}

export function redactarLosDias(dia: string): string {
  const nombre = SEMANA.format(new Date(dia));
  return `los ${nombre.endsWith('o') ? `${nombre}s` : nombre}`;
}

export function redactarCuantoFalta(dia: string, hoy: string): string {
  const dias = contarDiasEntre(hoy, dia);
  return CERCANOS[dias] ?? (dias > 0 ? `dentro de ${dias} días` : `hace ${-dias} días`);
}

export function redactarDeCuando(dia: string, hoy: string): string {
  const cuando =
    contarDiasEntre(dia, hoy) > DIAS_QUE_SE_NOMBRAN
      ? redactarFechaPasada(dia, hoy)
      : redactarParaCuando(dia, hoy);
  return `de ${cuando}`.replace(/^de el /, 'del ');
}

export function redactarFechaPasada(dia: string, hoy: string): string {
  const esDeHaceUnAnio = contarDiasEntre(dia, hoy) >= DIAS_DE_UN_ANIO;
  return `el ${(esDeHaceUnAnio ? DIA_MES_Y_ANIO : DIA_Y_MES).format(new Date(dia))}`;
}

export function redactarAlDia(dia: string | undefined, hoy: string): string {
  if (!dia) return 'a algún día';
  const cercano = CERCANOS[contarDiasEntre(hoy, dia)];
  if (cercano) return `a ${cercano}`;
  const esDeEsteMes = dia.slice(0, LARGO_DEL_MES) === hoy.slice(0, LARGO_DEL_MES);
  return `al ${(esDeEsteMes ? SEMANA_Y_NUMERO : SEMANA_Y_DIA).format(new Date(dia)).replace(',', '')}`;
}

export function redactarMes(dia: string): string {
  return enMayuscula(MES_Y_ANIO.format(new Date(dia)));
}

export function redactarDiaDeLaSemana(dia: string): string {
  return enMayuscula(SEMANA.format(new Date(dia)));
}

export function enMayuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
