import { use, useState } from 'react';

import {
  enMayuscula,
  redactarAlDia,
  redactarParaCuando,
} from '../../../compartido/fechas/redactar-dia';
import { buscarChoque } from '../choques/choques';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { nombrarAlEmpezar, nombrarTarea } from '../contar-tarea';
import type { Cambio as Correccion, Correcciones } from '../datos/corregir';
import type { Alcance } from '../datos/mover';
import { escribirCosas } from '../saludo/resumen';
import type { Tarea } from '../tarea';
import { useCambiosDeTareas, useTareas, useUltimaMarca } from '../tareas.consultas';
import {
  buscarLaQueQueda,
  contarLaSerie,
  contarLaSerieNueva,
  type Hecho,
  nombrarPasarTodas,
  redactarElCambio,
  redactarLaDel,
  seRepite,
} from './lo-hecho';

const YA_PASO = 'Ese día ya pasó';

export function useLoHecho() {
  const { departamento, hoy, hora } = use(ContextoDelPanel);
  const tareas = useTareas();
  const ultimaMarca = useUltimaMarca();
  const cambios = useCambiosDeTareas();
  const [ultimo, setUltimo] = useState<Hecho>();
  const [aceptada, setAceptada] = useState<Hecho>();
  const ahora = { dia: hoy, hora };
  const nombrar = (tarea: Tarea) => nombrarTarea(tarea, departamento);

  const hecho = ultimo?.marca === ultimaMarca ? ultimo : undefined;
  const tarea = tareas.find(({ id }) => id === hecho?.id);
  const choque =
    tarea && hecho !== aceptada && hecho?.titulo !== YA_PASO
      ? buscarChoque(tareas, tarea.id, ahora)
      : undefined;

  const anotar = (nuevo: Omit<Hecho, 'clave'>) =>
    setUltimo({ ...nuevo, clave: crypto.randomUUID() });
  const anotarElDia = (movida: Tarea, dia: string | undefined, suyo: Partial<Hecho>) => ({
    idDeAntes: movida.id,
    titulo: `${nombrar(movida)}, ${redactarAlDia(dia, hoy)}`,
    pideLaHora: dia !== undefined,
    ...suyo,
  });

  return {
    hecho: hecho && (hecho.titulo ?? choque) ? hecho : undefined,
    tarea,
    choque,
    mover: (movida: Tarea, dia: string | undefined) => {
      const hacer = (alcance: Alcance) => cambios.mover({ tarea: movida, dia, alcance, hoy });
      const cambio = hacer('soloEsta');
      const id = buscarLaQueQueda(cambio, movida.id);
      anotar({
        ...cambio,
        ...anotarElDia(movida, dia, { id }),
        serie: seRepite(movida)
          ? {
              frase: contarLaSerie(movida),
              boton: nombrarPasarTodas(movida, dia),
              hacer: () => hacer('todas'),
              alAcabar: contarLaSerieNueva,
            }
          : undefined,
      });
      return id;
    },
    cambiar: (cambiada: Tarea, cambio: Correccion, alcance: Alcance) => {
      const hacer = (cuales: Alcance) => cambios.corregir(cambiada.id, cambio, cuales);
      const conSerie = alcance === 'soloEsta' && seRepite(cambiada);
      const que = redactarElCambio({ ...cambiada, ...cambio }, cambio);
      const hecha = hacer(alcance);
      const id = buscarLaQueQueda(hecha, cambiada.id);
      anotar({
        ...hecha,
        id,
        idDeAntes: cambiada.id,
        titulo: que
          ? `${nombrar(cambiada)}, ${que}`
          : conSerie
            ? `Cambiada ${redactarLaDel(cambiada.dia, hoy)}`
            : undefined,
        serie: conSerie
          ? {
              frase: contarLaSerie(cambiada),
              boton: 'Cambiar todas',
              hacer: () => hacer('todas'),
              alAcabar: () => ({ frase: 'Cambiadas todas' }),
            }
          : undefined,
      });
      return id;
    },
    duplicar: (original: Tarea) => {
      const { copia, ...cambio } = cambios.duplicar(original);
      anotar({
        ...cambio,
        id: undefined,
        idDeAntes: original.id,
        titulo: `Duplicada: ${nombrar(original)}`,
      });
      return copia.id;
    },
    borrar: (borrada: Tarea) => {
      const hacer = (alcance: Alcance) => cambios.borrar({ tarea: borrada, alcance, hoy });
      const conSerie = seRepite(borrada);
      anotar({
        ...hacer('soloEsta'),
        idDeAntes: borrada.id,
        titulo: conSerie
          ? `Borrada ${redactarLaDel(borrada.dia, hoy)}`
          : `Borrada: ${nombrar(borrada)}`,
        serie: conSerie
          ? {
              frase: contarLaSerie(borrada),
              boton: 'Borrar todas',
              hacer: () => hacer('todas'),
              alAcabar: () => ({ titulo: 'Borradas todas' }),
            }
          : undefined,
      });
    },
    darPorHecha: (ya: Tarea) =>
      anotar({
        ...cambios.darPorHecha(ya),
        idDeAntes: ya.id,
        titulo: `${nombrar(ya)}, hecha ${redactarParaCuando(ya.dia ?? hoy, hoy)}`,
      }),
    pasarAHoy: (varias: Tarea[]) => {
      const cambio = cambios.pasarAHoy(varias.map(({ id }) => id));
      const [una, ...otras] = varias;
      if (una && otras.length === 0) {
        anotar({
          ...cambio,
          ...anotarElDia(una, hoy, {
            id: una.id,
            titulo: `${nombrarAlEmpezar(una, departamento)}, a hoy`,
          }),
        });
        return;
      }
      anotar({
        ...cambio,
        id: varias.find(({ id }) => buscarChoque(cambio.despues, id, ahora))?.id,
        titulo: `${enMayuscula(escribirCosas(varias.length))}, a hoy`,
      });
    },
    avisarDeQueYaPaso: ({ id }: Tarea) => anotar({ ...cambios.sinCambiar(), id, titulo: YA_PASO }),
    dejarlaIgual: () => setAceptada(hecho),
    cambiarLaHora: (horas: Correcciones) => {
      if (!hecho || !tarea) return;
      const { despues, deDespues, marca } = cambios.corregir(tarea.id, horas);
      const cambiada = { ...tarea, ...horas };
      setUltimo({
        ...hecho,
        despues,
        deDespues,
        marca,
        horas: { ...hecho.horas, ...horas },
        pideLaHora: false,
        titulo: [
          `${nombrar(tarea)}, ${redactarAlDia(tarea.dia, hoy)}`,
          redactarElCambio(cambiada, horas),
        ].join(', '),
      });
    },
    cambiarTodas: () => {
      if (!hecho?.serie) return undefined;
      const { serie, horas } = hecho;
      cambios.restaurar(hecho);
      const primero = serie.hacer();
      const id = buscarLaQueQueda(primero, hecho.idDeAntes);
      const { despues, deDespues, marca } = id && horas ? cambios.corregir(id, horas) : primero;
      setUltimo({
        ...hecho,
        despues,
        deDespues,
        marca,
        id,
        serie: undefined,
        ...serie.alAcabar(id, despues),
      });
      return id;
    },
    deshacer: () => {
      if (hecho) cambios.restaurar(hecho);
      return hecho?.idDeAntes;
    },
    olvidar: () => setUltimo(undefined),
  };
}
