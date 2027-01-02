import { use, useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { ponerArticulo, redactarTramo } from '../../../compartido/fechas/horas';
import {
  enMayuscula,
  redactarAlDia,
  redactarParaCuando,
} from '../../../compartido/fechas/redactar-dia';
import { buscarChoque } from '../choques/choques';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarAlEmpezar, nombrarTarea } from '../contar-tarea';
import type { Cambio as Correccion } from '../datos/corregir';
import type { Alcance } from '../datos/mover';
import { escribirCosas } from '../saludo/resumen';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas, useTareas } from '../tareas.consultas';

interface Cambio {
  antes: Tarea[];
  despues: Tarea[];
}

interface Hecho extends Cambio {
  aviso?: string | undefined;
  idQuePuedeChocar?: string | undefined;
  idDeAntes?: string;
}

export function useLoHecho() {
  const { departamento, hoy, hora } = use(ContextoDelPanel);
  const tareas = useTareas();
  const { mover, borrar, duplicar, corregir, darPorHecha, pasarAHoy, restaurar } =
    useCambiosDeTareas();
  const [ultimo, setUltimo] = useState<Hecho>();
  const ahora = { dia: hoy, hora };
  const nombrar = (tarea: Tarea) => nombrarTarea(tarea, departamento);

  const hecho = ultimo?.despues === tareas ? ultimo : undefined;
  const tarea = tareas.find(({ id }) => id === hecho?.idQuePuedeChocar);
  const choque = tarea && buscarChoque(tareas, tarea.id, ahora);

  return {
    aviso: choque ? undefined : hecho?.aviso,
    choque: hecho && choque && { choque, tarea, hoy },
    mover: (movida: Tarea, dia: string | undefined, alcance: Alcance) => {
      const cambio = mover({ tarea: movida, dia, alcance, hoy });
      const id = buscarLaMovida(cambio, movida.id);
      setUltimo({
        ...cambio,
        idQuePuedeChocar: id,
        idDeAntes: movida.id,
        aviso: `${nombrar(movida)}, ${redactarAlDia(dia, hoy)}`,
      });
      return id;
    },
    cambiar: (cambiada: Tarea, cambio: Correccion, alcance: Alcance) => {
      const que = redactarElCambio({ ...cambiada, ...cambio }, cambio);
      setUltimo({
        ...corregir(cambiada.id, cambio, alcance),
        idQuePuedeChocar: cambiada.id,
        idDeAntes: cambiada.id,
        aviso: que && `${nombrar(cambiada)}, ${que}`,
      });
    },
    duplicar: (original: Tarea) => {
      const { copia, ...cambio } = duplicar(original);
      setUltimo({
        ...cambio,
        idDeAntes: original.id,
        aviso: `Duplicada: ${nombrar(original)}`,
      });
      return copia.id;
    },
    borrar: (borrada: Tarea, alcance: Alcance) =>
      setUltimo({
        ...borrar({ tarea: borrada, alcance, hoy }),
        aviso: `Borrado: ${nombrar(borrada)}`,
      }),
    darPorHecha: (ya: Tarea) =>
      setUltimo({
        ...darPorHecha(ya),
        aviso: `${nombrar(ya)}, hecha ${redactarParaCuando(ya.dia ?? hoy, hoy)}`,
      }),
    pasarAHoy: (varias: Tarea[]) => {
      const ids = varias.map(({ id }) => id);
      const cambio = pasarAHoy(ids);
      const [nombre] =
        varias.length === 1
          ? varias.map((una) => nombrarAlEmpezar(una, departamento))
          : [enMayuscula(escribirCosas(varias.length))];
      setUltimo({
        ...cambio,
        idQuePuedeChocar: ids.find((id) => buscarChoque(cambio.despues, id, ahora)),
        aviso: `${nombre}, a hoy`,
      });
    },
    dejarlaIgual: () => setUltimo(hecho && { ...hecho, idQuePuedeChocar: undefined }),
    cambiarLaHora: (nueva: string) => {
      if (!hecho || !tarea) return;
      const { despues } = corregir(tarea.id, { hora: nueva });
      setUltimo({
        antes: hecho.antes,
        despues,
        aviso: `${nombrar(tarea)}, a ${ponerArticulo(nueva)}`,
      });
    },
    deshacer: () => {
      if (hecho) restaurar(hecho.antes);
      return hecho?.idDeAntes;
    },
    olvidar: () => setUltimo(undefined),
  };
}

function redactarElCambio(tarea: Tarea, cambio: Correccion): string | undefined {
  if ('departamento' in cambio) return `con ${FICHAS_DE_DEPARTAMENTOS[tarea.departamento].avatar}`;
  return 'hora' in cambio || 'duracion' in cambio ? redactarLaHora(tarea) : undefined;
}

function redactarLaHora({ hora, duracion }: Tarea): string {
  if (!hora) return 'sin hora';
  return duracion ? `de ${redactarTramo(hora, duracion)}` : `a ${ponerArticulo(hora)}`;
}

function buscarLaMovida({ antes, despues }: Cambio, id: string): string | undefined {
  const esNueva = (tarea: Tarea) => !antes.some((una) => una.id === tarea.id);
  return (despues.find((tarea) => tarea.id === id) ?? despues.find(esNueva))?.id;
}
