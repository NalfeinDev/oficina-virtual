import { Blend, CalendarDays, Repeat } from 'lucide-react';
import { use } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { buscarChoqueDeSuDia } from '../choques/choques';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { contarLaHora, nombrarLaQueChoca } from '../contar-tarea';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';
import { useTareas } from '../tareas.consultas';
import { LineaDeDato } from './LineaDeDato';
import {
  contarCadaCuantoSeRepite,
  contarCuando,
  contarCuantoFalta,
  contarLaProximaVez,
} from './redactar-ficha';

export function DatosDeLaFicha({ tarea }: { tarea: Tarea }) {
  const { hoy, hora } = use(ContextoDelPanel);
  const { alCambiarDia, alAbrirFicha, alElegirDato } = use(ContextoDeMover);
  const { dia, repeticion, departamento, hechaEl } = tarea;
  const { avatar, nombre } = FICHAS_DE_DEPARTAMENTOS[departamento];
  const tareas = useTareas();
  const choque = hechaEl ? undefined : buscarChoqueDeSuDia(tareas, tarea, { dia: hoy, hora });

  return (
    <ul className="flex flex-col">
      <LineaDeDato
        nombre="Cuándo"
        Icono={CalendarDays}
        valor={contarCuando(tarea)}
        detalle={contarCuantoFalta(tarea, hoy)}
        alPulsar={(origen) => alCambiarDia(tarea, origen)}
      />
      {repeticion && dia && !hechaEl && (
        <LineaDeDato
          nombre="Se repite"
          Icono={Repeat}
          valor={contarCadaCuantoSeRepite(repeticion, dia)}
          detalle={contarLaProximaVez(tarea, hoy)}
          alPulsar={(origen) => alElegirDato('repetir', tarea, origen)}
        />
      )}
      <LineaDeDato
        nombre="Departamento"
        cara={<Retrato de={departamento} tamanio="minimo" />}
        valor={nombre}
        detalle={avatar}
        alPulsar={(origen) => alElegirDato('agente', tarea, origen)}
      />
      {choque && (
        <LineaDeDato
          nombre="Choque"
          Icono={Blend}
          valor={`Choca con ${nombrarLaQueChoca(choque.con)}`}
          detalle={contarLaHora(choque.con)}
          alPulsar={(origen) => alAbrirFicha(choque.con, origen)}
        />
      )}
    </ul>
  );
}
