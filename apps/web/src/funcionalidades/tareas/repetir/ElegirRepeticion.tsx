import { leerDiaDeLaSemana } from '@oficina/contratos/comun/dias';
import { Desplegado } from '../../../compartido/movimiento/Desplegado';
import type { Correcciones } from '../datos/corregir';
import type { Pauta, Repeticion } from '@oficina/contratos/tareas/repeticion';
import type { Cuando } from '../tarea';
import { DiasDeLaSemana } from './DiasDeLaSemana';
import { Hasta } from './Hasta';
import { nombrarElDelMes, resumirRepeticion } from './redactar-repeticion';
import { Segmentos } from './Segmentos';

const CADA_CUANTO = [
  ['no', 'No'],
  ['dia', 'Día'],
  ['semana', 'Semana'],
  ['mes', 'Mes'],
  ['anio', 'Año'],
] as const satisfies [Repeticion | 'no', string][];

interface PropiedadesElegirRepeticion {
  actual: Cuando;
  hoy: string;
  alElegir: (cambio: Correcciones) => void;
}

export function ElegirRepeticion({ actual, hoy, alElegir }: PropiedadesElegirRepeticion) {
  const { dia = hoy, repeticion, pauta = {} } = actual;
  const suDia = [leerDiaDeLaSemana(dia)];
  const cambiar = (nueva: Pauta) => alElegir({ repeticion, pauta: { ...pauta, ...nueva } });
  const elegirCadaCuanto = (cada: Repeticion | 'no') => {
    if (cada === 'no') {
      alElegir({ repeticion: undefined, pauta: undefined });
      return;
    }
    const dias = cada === 'semana' ? suDia : undefined;
    alElegir({ repeticion: cada, pauta: { dias, hasta: pauta.hasta } });
  };

  return (
    <div className="flex flex-col gap-4">
      <Segmentos
        etiqueta="¿Se repite?"
        opciones={CADA_CUANTO}
        elegida={repeticion ?? 'no'}
        alElegir={elegirCadaCuanto}
      />
      {repeticion === 'semana' && (
        <Desplegado>
          <div className="p-1">
            <DiasDeLaSemana elegidos={pauta.dias ?? suDia} alElegir={(dias) => cambiar({ dias })} />
          </div>
        </Desplegado>
      )}
      {repeticion === 'mes' && (
        <Desplegado>
          <Segmentos
            etiqueta="Qué día del mes"
            opciones={[
              ['numero', nombrarElDelMes(dia)],
              ['semana', nombrarElDelMes(dia, true)],
            ]}
            elegida={pauta.porSemana ? 'semana' : 'numero'}
            alElegir={(cual) => cambiar({ porSemana: cual === 'semana' })}
          />
        </Desplegado>
      )}
      <div className="flex flex-col">
        <p aria-live="polite" className="text-sm leading-5 text-tinta-suave">
          {resumirRepeticion({ repeticion, pauta, dia })}
        </p>
        {repeticion && (
          <Hasta hasta={pauta.hasta} dia={dia} hoy={hoy} alElegir={(hasta) => cambiar({ hasta })} />
        )}
      </div>
    </div>
  );
}
