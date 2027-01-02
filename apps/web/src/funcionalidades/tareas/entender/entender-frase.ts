import { type Momento, sumarDias } from '../../../compartido/fechas/dias';
import { pasarAMinutos } from '../../../compartido/fechas/horas';
import type { Cuando } from '../tarea';
import { type DiaEntendido, leerDiaDicho } from './dia';
import { type HoraEntendida, leerHora, pasarADeNoche } from './hora';
import { crearLectura } from './lectura';
import { leerHasta, leerRepeticion } from './repeticion';

const HOY_O_MANANA = 1;

export interface FraseEntendida extends Cuando {
  texto: string;
}

export function entenderFrase(frase: string, ahora: Momento, diaElegido?: string): FraseEntendida {
  const lectura = crearLectura(frase);
  const diceHoy = lectura.contiene(/\bhoy\b/);
  const repetida = leerRepeticion(lectura, ahora.dia);
  const hasta = repetida && leerHasta(lectura, ahora.dia);
  const dicha = leerHora(lectura);
  const dicho = leerDiaDicho(lectura, ahora.dia) ?? repetida?.cuando;
  const esParaHoy = diceHoy || (!dicho && diaElegido === ahora.dia);
  const hora = dicha && (esParaHoy ? dejarParaLuego(dicha, ahora.hora) : dicha.hora);
  const sinDecirlo = { dia: diaElegido ?? ahora.dia, diasSiYaHaPasado: HOY_O_MANANA };
  const dias = repetida?.dias;

  return {
    texto: lectura.pedirElResto(),
    dia: saltarSiHaPasado(
      dicho ?? sinDecirlo,
      hora ? { hora, duracion: dicha?.duracion } : undefined,
      ahora,
    ),
    hora,
    duracion: dicha?.duracion,
    repeticion: repetida?.repeticion,
    pauta: dias || hasta ? { dias, hasta } : undefined,
  };
}

type Tramo = Pick<HoraEntendida, 'hora' | 'duracion'>;

function haTerminado({ hora, duracion = 0 }: Tramo, ahora: string): boolean {
  return pasarAMinutos(hora) + duracion <= pasarAMinutos(ahora);
}

function dejarParaLuego(dicha: HoraEntendida, ahora: string): string {
  const { hora, podriaSerDeNoche } = dicha;
  return podriaSerDeNoche && haTerminado(dicha, ahora) ? pasarADeNoche(hora) : hora;
}

function saltarSiHaPasado(
  cuando: DiaEntendido | undefined,
  tramo: Tramo | undefined,
  ahora: Momento,
): string | undefined {
  if (!cuando?.dia) return undefined;
  const yaHaPasado = cuando.dia === ahora.dia && tramo && haTerminado(tramo, ahora.hora);
  return yaHaPasado ? sumarDias(cuando.dia, cuando.diasSiYaHaPasado) : cuando.dia;
}
