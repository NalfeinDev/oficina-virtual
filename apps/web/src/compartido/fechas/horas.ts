export const MINUTOS_DE_UNA_HORA = 60;
export const MINUTOS_DE_UN_DIA = 24 * MINUTOS_DE_UNA_HORA;
export const MEDIO_DIA = MINUTOS_DE_UN_DIA / 2;
const MINUTOS_ENTRE_OPCIONES = 15;
const HORA_ESCRITA = /^(?<horas>\d{1,2})\s*[:.h]?\s*(?<minutos>\d{2})?\s*h?$/i;

export function pasarAMinutos(hora: string): number {
  return Number(hora.slice(0, 2)) * MINUTOS_DE_UNA_HORA + Number(hora.slice(3));
}

export function escribirHora(minutos: number): string {
  const delDia = ((minutos % MINUTOS_DE_UN_DIA) + MINUTOS_DE_UN_DIA) % MINUTOS_DE_UN_DIA;
  const horas = Math.floor(delDia / MINUTOS_DE_UNA_HORA);
  return `${enDosCifras(horas)}:${enDosCifras(delDia % MINUTOS_DE_UNA_HORA)}`;
}

export function sumarMinutos(hora: string, minutos: number): string {
  return escribirHora(pasarAMinutos(hora) + minutos);
}

export function contarMinutosHasta(inicio: string, fin: string): number {
  return (pasarAMinutos(fin) - pasarAMinutos(inicio) + MINUTOS_DE_UN_DIA) % MINUTOS_DE_UN_DIA;
}

export function leerHoraEscrita(texto: string): string | undefined {
  const { horas, minutos = '00' } = HORA_ESCRITA.exec(texto.trim())?.groups ?? {};
  if (!horas || Number(horas) >= 24 || Number(minutos) >= MINUTOS_DE_UNA_HORA) return undefined;
  return `${horas.padStart(2, '0')}:${minutos}`;
}

export function leerElFin(inicio: string, texto: string): string | undefined {
  const leida = leerHoraEscrita(texto);
  if (!leida || pasarAMinutos(leida) >= MEDIO_DIA) return leida;
  const porLaTarde = sumarMinutos(leida, MEDIO_DIA);
  const esAntes = contarMinutosHasta(inicio, porLaTarde) < contarMinutosHasta(inicio, leida);
  return esAntes || leida === inicio ? porLaTarde : leida;
}

export function esDeMadrugada(hora: string): boolean {
  return hora >= '01:00' && hora < '07:00';
}

export function listarHoras(): string[] {
  return Array.from({ length: MINUTOS_DE_UN_DIA / MINUTOS_ENTRE_OPCIONES }, (_, posicion) =>
    escribirHora(posicion * MINUTOS_ENTRE_OPCIONES),
  );
}

export function listarFines(inicio: string, maximo: number): string[] {
  return Array.from({ length: maximo / MINUTOS_ENTRE_OPCIONES }, (_, posicion) =>
    sumarMinutos(inicio, (posicion + 1) * MINUTOS_ENTRE_OPCIONES),
  );
}

export function redactarDuracion(duracion: number): string {
  const horas = Math.floor(duracion / MINUTOS_DE_UNA_HORA);
  const minutos = duracion % MINUTOS_DE_UNA_HORA;
  return [horas && `${horas} h`, minutos && `${minutos} min`].filter(Boolean).join(' ');
}

export function redactarTramo(hora: string, duracion: number | undefined): string {
  return duracion ? `${hora} a ${sumarMinutos(hora, duracion)}` : hora;
}

export function ponerArticulo(hora: string): string {
  return `${hora.startsWith('01') ? 'la' : 'las'} ${hora}`;
}

function enDosCifras(numero: number): string {
  return String(numero).padStart(2, '0');
}
