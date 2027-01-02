const ZONA = 'Europe/Madrid';
const MS_DE_UN_DIA = 24 * 60 * 60_000;
const DIAS_DE_LA_SEMANA = 7;

const PARTES_DEL_DIA = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA });
const PARTES_DE_LA_HORA = new Intl.DateTimeFormat('es-ES', {
  timeZone: ZONA,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export interface Momento {
  dia: string;
  hora: string;
}

export function leerMomento(fecha: Date): Momento {
  return { dia: leerDia(fecha), hora: PARTES_DE_LA_HORA.format(fecha) };
}

export function leerDia(fecha: Date): string {
  return PARTES_DEL_DIA.format(fecha);
}

export function contarDiasEntre(desde: string, hasta: string): number {
  return (Date.parse(hasta) - Date.parse(desde)) / MS_DE_UN_DIA;
}

export function sumarDias(dia: string, dias: number): string {
  return escribirDia(new Date(Date.parse(dia) + dias * MS_DE_UN_DIA));
}

export function sumarMeses(dia: string, meses: number): string {
  const { anio, mes, numero } = separarDia(dia);
  const ultimo = contarDiasDelMes(anio, mes + meses);
  return escribirDia(new Date(Date.UTC(anio, mes - 1 + meses, Math.min(numero, ultimo))));
}

export function contarDiasDelMes(anio: number, mes: number): number {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

export function separarDia(dia: string): { anio: number; mes: number; numero: number } {
  const fecha = new Date(dia);
  return {
    anio: fecha.getUTCFullYear(),
    mes: fecha.getUTCMonth() + 1,
    numero: fecha.getUTCDate(),
  };
}

export function juntarDia(anio: number, mes: number, numero: number): string | undefined {
  if (mes < 1 || mes > 12 || numero < 1 || numero > contarDiasDelMes(anio, mes)) return undefined;
  return escribirDia(new Date(Date.UTC(anio, mes - 1, numero)));
}

export function leerDiaDeLaSemana(dia: string): number {
  return (new Date(dia).getUTCDay() + DIAS_DE_LA_SEMANA - 1) % DIAS_DE_LA_SEMANA;
}

export function pedirElLunesQueViene(hoy: string): string {
  return sumarDias(hoy, DIAS_DE_LA_SEMANA - leerDiaDeLaSemana(hoy));
}

export function listarSemana(dia: string): string[] {
  const lunes = sumarDias(dia, -leerDiaDeLaSemana(dia));
  return Array.from({ length: DIAS_DE_LA_SEMANA }, (_, posicion) => sumarDias(lunes, posicion));
}

export function listarMes(dia: string): string[] {
  const { anio, mes, numero } = separarDia(dia);
  const primero = sumarDias(dia, 1 - numero);
  const lunes = sumarDias(primero, -leerDiaDeLaSemana(primero));
  const dias = contarDiasEntre(lunes, primero) + contarDiasDelMes(anio, mes);
  const semanas = Math.ceil(dias / DIAS_DE_LA_SEMANA);
  return Array.from({ length: semanas * DIAS_DE_LA_SEMANA }, (_, posicion) =>
    sumarDias(lunes, posicion),
  );
}

function escribirDia(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

export function buscarUltimoDia(dias: string[]): string {
  return dias.reduce((uno, otro) => (otro > uno ? otro : uno));
}
