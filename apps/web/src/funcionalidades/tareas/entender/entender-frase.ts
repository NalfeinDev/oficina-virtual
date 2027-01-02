import { type Momento, sumarDias } from '../../../compartido/fechas/dias';
import type { Cuando } from '../tarea';
import { type DiaEntendido, leerDiaDicho } from './dia';
import { type HoraEntendida, leerHora, pasarADeNoche } from './hora';
import { crearLectura } from './lectura';
import { leerRepeticion } from './repeticion';

const HOY_O_MANANA = 1;

export interface FraseEntendida extends Cuando {
  texto: string;
}

export function entenderFrase(frase: string, ahora: Momento, diaElegido?: string): FraseEntendida {
  const lectura = crearLectura(frase);
  const diceHoy = lectura.contiene(/\bhoy\b/);
  const repetida = leerRepeticion(lectura, ahora.dia);
  const dicha = leerHora(lectura);
  const dicho = leerDiaDicho(lectura, ahora.dia) ?? repetida?.cuando;
  const esParaHoy = diceHoy || (!dicho && diaElegido === ahora.dia);
  const hora = dicha && (esParaHoy ? dejarParaLuego(dicha, ahora.hora) : dicha.hora);
  const sinDecirlo =
    diaElegido || hora || repetida
      ? { dia: diaElegido ?? ahora.dia, diasSiYaHaPasado: HOY_O_MANANA }
      : undefined;

  return {
    texto: lectura.pedirElResto(),
    dia: saltarSiHaPasado(dicho ?? sinDecirlo, hora, ahora),
    hora,
    repeticion: repetida?.repeticion,
  };
}

function dejarParaLuego({ hora, podriaSerDeNoche }: HoraEntendida, ahora: string): string {
  return podriaSerDeNoche && hora <= ahora ? pasarADeNoche(hora) : hora;
}

function saltarSiHaPasado(
  cuando: DiaEntendido | undefined,
  hora: string | undefined,
  ahora: Momento,
): string | undefined {
  if (!cuando?.dia) return undefined;
  const yaHaPasado = cuando.dia === ahora.dia && hora !== undefined && hora <= ahora.hora;
  return yaHaPasado ? sumarDias(cuando.dia, cuando.diasSiYaHaPasado) : cuando.dia;
}
