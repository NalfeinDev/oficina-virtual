import { separarId } from '@oficina/contratos/tareas/id-de-tarea';
import { tocaEseDia } from '@oficina/contratos/tareas/repetir';
import {
  type CambiosDeTareas,
  MAXIMO_POR_LOTE,
  type TareaGuardada,
  type Tareas,
  type VersionVista,
} from '@oficina/contratos/tareas/tarea';

export const SIN_TAREAS: Tareas = { tareas: [], diasBorrados: [] };

const CAMPOS_DE_LA_SERIE = ['texto', 'descripcion', 'departamento', 'hora', 'duracion'] as const;
const SIN_CAMBIOS: CambiosDeTareas = { guardar: [], quitar: [], soltar: [] };

export function buscarGuardada({ tareas }: Tareas, id: string): TareaGuardada | undefined {
  return tareas.find((tarea) => tarea.id === id);
}

export function poner(guardadas: Tareas, tarea: TareaGuardada): Tareas {
  if (esComoLaSerie(guardadas, tarea)) return soltar(guardadas, tarea.id);
  const yaEstaba = buscarGuardada(guardadas, tarea.id) !== undefined;
  return {
    tareas: yaEstaba
      ? guardadas.tareas.map((una) => (una.id === tarea.id ? tarea : una))
      : [...guardadas.tareas, tarea],
    diasBorrados: guardadas.diasBorrados.filter(({ id }) => id !== tarea.id),
  };
}

export function quitar(guardadas: Tareas, id: string): Tareas {
  const quedan = soltar(guardadas, id);
  if (!separarId(id).dia) return quedan;
  return { ...quedan, diasBorrados: [...quedan.diasBorrados, { id, version: 0 }] };
}

export function soltar({ tareas, diasBorrados }: Tareas, id: string): Tareas {
  return {
    tareas: tareas.filter((tarea) => tarea.id !== id),
    diasBorrados: diasBorrados.filter((borrado) => borrado.id !== id),
  };
}

export function compararGuardadas(antes: Tareas, despues: Tareas): CambiosDeTareas {
  const deAntes = new Map(antes.tareas.map((tarea) => [tarea.id, tarea]));
  const quedan = new Set(despues.tareas.map(({ id }) => id));
  const borradosAntes = new Map(antes.diasBorrados.map((borrado) => [borrado.id, borrado]));
  const borradosDespues = new Set(despues.diasBorrados.map(({ id }) => id));
  const verVersion = (id: string): VersionVista => ({
    id,
    version: (deAntes.get(id) ?? borradosAntes.get(id))?.version ?? 0,
  });
  const yaNoEstan = [...deAntes.keys(), ...borradosAntes.keys()].filter(
    (id) => !quedan.has(id) && !borradosDespues.has(id),
  );
  const nuevosBorrados = [...borradosDespues].filter((id) => !borradosAntes.has(id));

  return {
    guardar: despues.tareas
      .filter((tarea) => deAntes.get(tarea.id) !== tarea)
      .map((tarea) => ({ ...tarea, ...verVersion(tarea.id) })),
    quitar: [...yaNoEstan.filter((id) => !separarId(id).dia), ...nuevosBorrados].map(verVersion),
    soltar: yaNoEstan.filter((id) => separarId(id).dia).map(verVersion),
  };
}

export function aplicarCambios(guardadas: Tareas, cambios: CambiosDeTareas): Tareas {
  const guardar = new Map(cambios.guardar.map((tarea) => [tarea.id, tarea]));
  const quitados = cambios.quitar.filter(({ id }) => separarId(id).dia);
  const fuera = new Set([...cambios.quitar, ...cambios.soltar].map(({ id }) => id));
  const conocidas = new Set(guardadas.tareas.map(({ id }) => id));
  return {
    tareas: [
      ...guardadas.tareas
        .filter(({ id }) => !fuera.has(id))
        .map((tarea) => guardar.get(tarea.id) ?? tarea),
      ...cambios.guardar.filter(({ id }) => !conocidas.has(id)),
    ],
    diasBorrados: [
      ...guardadas.diasBorrados.filter(({ id }) => !fuera.has(id) && !guardar.has(id)),
      ...quitados,
    ],
  };
}

export function ponerVersiones(
  { guardar, quitar: quitadas, soltar: sueltas }: CambiosDeTareas,
  leerVersion: (vista: VersionVista) => number,
): CambiosDeTareas {
  const conVersion = <Alguna extends VersionVista>(vista: Alguna) => ({
    ...vista,
    version: leerVersion(vista),
  });
  return {
    guardar: guardar.map(conVersion),
    quitar: quitadas.map(conVersion),
    soltar: sueltas.map(conVersion),
  };
}

export function sinLoQueNoLlegoAGuardarse(cambios: CambiosDeTareas): CambiosDeTareas {
  const quitadas = cambios.quitar.filter((vista) => vista.version > 0 || esDeUnDia(vista));
  return { ...cambios, quitar: quitadas };
}

export function juntarTareas(unas: Tareas, otras: Tareas): Tareas {
  return {
    tareas: juntarPorId(unas.tareas, otras.tareas),
    diasBorrados: juntarPorId(unas.diasBorrados, otras.diasBorrados),
  };
}

export function estaVacio({ guardar, quitar: quitadas, soltar: sueltas }: CambiosDeTareas) {
  return guardar.length + quitadas.length + sueltas.length === 0;
}

export function partirEnLotes(cambios: CambiosDeTareas, maximo: number): CambiosDeTareas[] {
  const sueltos = [
    ...cambios.guardar
      .toSorted((una, otra) => Number(esDeUnDia(una)) - Number(esDeUnDia(otra)))
      .map((tarea) => ({ ...SIN_CAMBIOS, guardar: [tarea] })),
    ...cambios.soltar.map((vista) => ({ ...SIN_CAMBIOS, soltar: [vista] })),
    ...cambios.quitar.map((vista) => ({ ...SIN_CAMBIOS, quitar: [vista] })),
  ];
  return sueltos.reduce<CambiosDeTareas[]>((lotes, suelto) => {
    const ultimo = lotes.at(-1);
    const juntos = ultimo && juntarCambios(ultimo, suelto);
    return juntos && cabe(juntos, maximo) ? [...lotes.slice(0, -1), juntos] : [...lotes, suelto];
  }, []);
}

function esComoLaSerie(guardadas: Tareas, tarea: TareaGuardada): boolean {
  const { serie, dia } = separarId(tarea.id);
  const laSerie = dia ? buscarGuardada(guardadas, serie) : undefined;
  if (!dia || !laSerie?.dia || !laSerie.repeticion || !laSerie.repiteDesde) return false;
  const { dia: primero, repeticion, repiteDesde, pauta } = laSerie;
  const sigueTocando = !pauta?.hasta || dia <= pauta.hasta;
  return (
    !tarea.hechaEl &&
    tarea.dia === dia &&
    sigueTocando &&
    tocaEseDia({ dia: primero, repeticion, repiteDesde, pauta }, dia) &&
    CAMPOS_DE_LA_SERIE.every((campo) => tarea[campo] === laSerie[campo])
  );
}

function juntarPorId<Alguna extends VersionVista>(unas: Alguna[], otras: Alguna[]): Alguna[] {
  return [...new Map([...unas, ...otras].map((una) => [una.id, una])).values()];
}

function esDeUnDia({ id }: VersionVista): boolean {
  return separarId(id).dia !== undefined;
}

function juntarCambios(unos: CambiosDeTareas, otros: CambiosDeTareas): CambiosDeTareas {
  return {
    guardar: [...unos.guardar, ...otros.guardar],
    quitar: [...unos.quitar, ...otros.quitar],
    soltar: [...unos.soltar, ...otros.soltar],
  };
}

function cabe(cambios: CambiosDeTareas, maximo: number): boolean {
  const cuantos = cambios.guardar.length + cambios.quitar.length + cambios.soltar.length;
  const bytes = new TextEncoder().encode(JSON.stringify(cambios)).length;
  return cuantos <= MAXIMO_POR_LOTE && bytes <= maximo;
}
