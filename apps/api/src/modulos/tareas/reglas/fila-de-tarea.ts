import { contarMinutosHasta, sumarMinutos } from '@oficina/contratos/comun/horas';
import type { Pauta } from '@oficina/contratos/tareas/repeticion';
import type { ContenidoDeTarea, TareaGuardada } from '@oficina/contratos/tareas/tarea';

import type { Llavero } from '../../../configuracion/entorno.js';
import type { Tarea as FilaDeTarea } from '../../../generado/prisma/client.js';
import {
  cifrar,
  type DatoCifrado,
  descifrar,
} from '../../../infraestructura/cifrado/cifrar-campo.js';

const TABLA = 'tareas';
const DIA_DE_LAS_HORAS = '1970-01-01';
const SITIO_DE_LA_HORA = [11, 16] as const;

interface Duenia {
  id: string;
  usuariaId: string;
}

export function cifrarTextos(
  { texto, descripcion }: Pick<ContenidoDeTarea, 'texto' | 'descripcion'>,
  duenia: Duenia,
  llavero: Llavero,
) {
  return {
    textoCifrado: cifrar(texto, lugarDe('texto_cifrado', duenia), llavero),
    descripcionCifrada: cifrar(descripcion, lugarDe('descripcion_cifrada', duenia), llavero),
  };
}

export function escribirFila(tarea: ContenidoDeTarea, duenia: Duenia, llavero: Llavero) {
  const { hora, duracion, pauta, repeticion = null } = tarea;
  return {
    ...cifrarTextos(tarea, duenia, llavero),
    departamento: tarea.departamento,
    dia: escribirDia(tarea.dia),
    horaInicio: escribirHora(hora),
    horaFin: escribirHora(hora && duracion ? sumarMinutos(hora, duracion) : undefined),
    repeticion,
    repiteDesde: escribirDia(tarea.repiteDesde),
    repiteHasta: escribirDia(pauta?.hasta),
    diasDeLaSemana: pauta?.dias ?? [],
    porSemana: pauta?.porSemana ?? false,
    apuntadaEl: new Date(tarea.apuntadaEl),
    hechaEl: escribirDia(tarea.hechaEl),
    hechaALas: escribirHora(tarea.hechaALas),
    estabaPara: escribirDia(tarea.estabaPara),
  };
}

export function leerFila(fila: FilaDeTarea, llavero: Llavero): TareaGuardada {
  const hora = leerHora(fila.horaInicio);
  const fin = leerHora(fila.horaFin);
  return {
    id: fila.clave,
    version: fila.version,
    texto: descifrarCampo('texto_cifrado', fila.textoCifrado, fila, llavero),
    descripcion: descifrarCampo('descripcion_cifrada', fila.descripcionCifrada, fila, llavero),
    departamento: fila.departamento,
    dia: leerDia(fila.dia),
    hora,
    duracion: hora && fin ? contarMinutosHasta(hora, fin) : undefined,
    repeticion: fila.repeticion ?? undefined,
    pauta: leerPauta(fila),
    repiteDesde: leerDia(fila.repiteDesde),
    apuntadaEl: leerDia(fila.apuntadaEl),
    hechaEl: leerDia(fila.hechaEl),
    hechaALas: leerHora(fila.hechaALas),
    estabaPara: leerDia(fila.estabaPara),
  };
}

export function vaciarElDia({
  departamento,
  apuntadaEl,
}: Pick<FilaDeTarea, 'departamento' | 'apuntadaEl'>) {
  return {
    textoCifrado: null,
    descripcionCifrada: null,
    departamento,
    dia: null,
    horaInicio: null,
    horaFin: null,
    repeticion: null,
    repiteDesde: null,
    repiteHasta: null,
    diasDeLaSemana: [],
    porSemana: false,
    apuntadaEl,
    hechaEl: null,
    hechaALas: null,
    estabaPara: null,
  };
}

export function leerPauta({
  diasDeLaSemana,
  porSemana,
  repiteHasta,
}: Pick<FilaDeTarea, 'diasDeLaSemana' | 'porSemana' | 'repiteHasta'>): Pauta | undefined {
  const pauta = {
    ...(diasDeLaSemana.length > 0 && { dias: diasDeLaSemana }),
    ...(porSemana && { porSemana }),
    ...(repiteHasta && { hasta: leerDia(repiteHasta) }),
  };
  return Object.keys(pauta).length > 0 ? pauta : undefined;
}

export function leerDia(fecha: Date): string;
export function leerDia(fecha: Date | null): string | undefined;
export function leerDia(fecha: Date | null): string | undefined {
  return fecha?.toISOString().slice(0, DIA_DE_LAS_HORAS.length);
}

function escribirDia(dia: string | undefined): Date | null {
  return dia ? new Date(dia) : null;
}

function leerHora(fecha: Date | null): string | undefined {
  return fecha?.toISOString().slice(...SITIO_DE_LA_HORA);
}

function escribirHora(hora: string | undefined): Date | null {
  return hora ? new Date(`${DIA_DE_LAS_HORAS}T${hora}:00Z`) : null;
}

function descifrarCampo(
  campo: string,
  dato: DatoCifrado | null,
  duenia: Duenia,
  llavero: Llavero,
): string {
  if (!dato) throw new Error(`Falta ${campo} en una tarea sin borrar`);
  return descifrar(dato, lugarDe(campo, duenia), llavero);
}

function lugarDe(campo: string, { id, usuariaId }: Duenia) {
  return { tabla: TABLA, campo, registroId: id, usuariaId };
}
