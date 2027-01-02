const ZONA = 'Europe/Madrid';
const MS_DE_UN_DIA = 24 * 60 * 60_000;
const DIAS_QUE_SE_CUENTAN = 6;

const PARTES_DEL_DIA = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA });
const HORA = new Intl.DateTimeFormat('es-ES', {
  timeZone: ZONA,
  hour: 'numeric',
  minute: '2-digit',
});
const DIA_Y_MES = new Intl.DateTimeFormat('es-ES', {
  timeZone: ZONA,
  day: 'numeric',
  month: 'long',
});
const DIA_MES_Y_ANIO = new Intl.DateTimeFormat('es-ES', {
  timeZone: ZONA,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function redactarMomentoPasado(momento: string, ahora: Date): string {
  const fecha = new Date(momento);
  const dias = contarDias(fecha, ahora);
  if (dias <= 0) return `hoy ${redactarHora(fecha)}`;
  if (dias === 1) return `ayer ${redactarHora(fecha)}`;
  if (dias <= DIAS_QUE_SE_CUENTAN) return `hace ${dias} días`;
  return `el ${redactarDia(fecha, ahora)}`;
}

export function redactarFinal(momento: string, ahora: Date): string {
  const fecha = new Date(momento);
  const dias = contarDias(ahora, fecha);
  if (dias <= 0) return `hasta hoy ${redactarHora(fecha)}`;
  if (dias === 1) return `hasta mañana ${redactarHora(fecha)}`;
  return `hasta el ${redactarDia(fecha, ahora)}`;
}

function redactarHora(fecha: Date): string {
  const hora = HORA.format(fecha);
  return `${hora.startsWith('1:') ? 'a la' : 'a las'} ${hora}`;
}

function redactarDia(fecha: Date, ahora: Date): string {
  const esDeEsteAnio = leerDia(fecha).slice(0, 4) === leerDia(ahora).slice(0, 4);
  return (esDeEsteAnio ? DIA_Y_MES : DIA_MES_Y_ANIO).format(fecha);
}

function contarDias(desde: Date, hasta: Date): number {
  return (Date.parse(leerDia(hasta)) - Date.parse(leerDia(desde))) / MS_DE_UN_DIA;
}

function leerDia(fecha: Date): string {
  return PARTES_DEL_DIA.format(fecha);
}
