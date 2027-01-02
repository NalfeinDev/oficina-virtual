import { use, useState } from 'react';

import { ApuntarEnElPanel } from '../apuntar/ApuntarEnElPanel';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { pedirElDia } from '../datos/repartir';
import { ListaDeTareas } from '../lista/ListaDeTareas';
import type { Tarea } from '../tarea';
import { Vacio } from '../vacio/Vacio';
import { Bloque } from './Bloque';
import { type Abierto, ListaDelDia } from './ListaDelDia';
import { LoHecho } from './LoHecho';
import { LoPendiente } from './LoPendiente';
import { LoSiguiente } from './LoSiguiente';

interface PropiedadesElDiaElegido {
  tareas: Tarea[];
  dia: string;
  esColumna?: boolean;
}

export function ElDiaElegido({ tareas, dia, esColumna = false }: PropiedadesElDiaElegido) {
  const { departamento, hoy, hora, celebrando, soloSeApuntaAqui = false } = use(ContextoDelPanel);
  const elDia = pedirElDia(tareas, dia, { dia: hoy, hora }, celebrando);
  const { pendientes, pasadas, hechas, cuantasHechas } = elDia;
  const [elegido, setElegido] = useState<{ dia: string; que: Abierto }>();
  const [siguiente, ...despues] = pendientes;
  const deEntrada = dia < hoy && cuantasHechas > 0 ? 'hecho' : undefined;
  const abierto = elegido?.dia === dia ? elegido.que : deEntrada;
  const estaVacio = !siguiente && pasadas.length === 0 && cuantasHechas === 0;
  const enlazar = (que: Abierto) => ({
    estaAbierto: abierto === que,
    alAlternar: () => setElegido({ dia, que: abierto === que ? undefined : que }),
    esColumna,
  });

  return (
    <>
      {dia >= hoy && (
        <ApuntarEnElPanel departamento={departamento} dia={dia} esSoloDeAqui={soloSeApuntaAqui} />
      )}
      {siguiente && (
        <Bloque titulo={dia === hoy ? 'Lo siguiente' : 'Lo primero'}>
          <LoSiguiente key={siguiente.id} tarea={siguiente} />
        </Bloque>
      )}
      {esColumna && <ListaDelDia {...elDia} abierto={abierto} despues={despues} />}
      {!esColumna && despues.length > 0 && (
        <Bloque titulo="Después">
          <ListaDeTareas tareas={despues} />
        </Bloque>
      )}
      {pasadas.length > 0 && <LoPendiente {...enlazar('pendiente')} tareas={pasadas} />}
      {cuantasHechas > 0 && (
        <LoHecho
          {...enlazar('hecho')}
          tareas={hechas}
          cuantas={cuantasHechas}
          total={pendientes.length + hechas.length}
          esDeHoy={dia === hoy}
        />
      )}
      {estaVacio && dia > hoy && <Vacio hueco="diaLibre" />}
      {estaVacio && dia < hoy && (
        <p className="text-base leading-6">Ese día no dejaste nada apuntado.</p>
      )}
    </>
  );
}
