import { Repeat } from 'lucide-react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { redactarTramo } from '../../../compartido/fechas/horas';
import { redactarDiaCorto } from '../../../compartido/fechas/redactar-dia';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Button } from '../../../compartido/interfaz/button';
import { abreviarRepeticion, resumirRepeticion } from '../repetir/redactar-repeticion';
import type { TareaNueva } from '../tarea';
import { Etiqueta } from './Etiqueta';
import type { DatoQueSeCorrige } from './SelectorDeDato';

interface PropiedadesEtiquetas {
  nueva: TareaNueva;
  hoy: string;
  alElegir: (dato: DatoQueSeCorrige) => void;
}

export function Etiquetas({ nueva, hoy, alElegir }: PropiedadesEtiquetas) {
  const { departamento, dia, hora, duracion, repeticion, pauta } = nueva;
  const { avatar } = FICHAS_DE_DEPARTAMENTOS[departamento];
  const elDia = dia ? redactarDiaCorto(dia, hoy) : 'Algún día';
  const laHora = hora ? redactarTramo(hora, duracion) : 'Sin hora';
  const enlazar = (nombre: DatoQueSeCorrige) => ({
    nombre,
    de: departamento,
    alPulsar: () => alElegir(nombre),
  });

  return (
    <div className="flex items-center gap-2">
      <div className="flex min-w-0 grow flex-wrap items-center gap-1">
        <Etiqueta
          {...enlazar('Con')}
          valor={avatar}
          icono={<Retrato de={departamento} tamanio="minimo" />}
        >
          <span className="hidden pr-2 @sm:inline">{avatar}</span>
        </Etiqueta>
        <Etiqueta {...enlazar('Día')} valor={elDia}>
          <span className="px-2">{elDia}</span>
        </Etiqueta>
        <Etiqueta {...enlazar('Hora')} valor={laHora}>
          <span className="px-2">{laHora}</span>
        </Etiqueta>
        <Etiqueta
          {...enlazar('Repetir')}
          valor={resumirRepeticion({ repeticion, pauta, dia: dia ?? hoy })}
          icono={<Repeat aria-hidden className="mx-2 size-4" />}
        >
          {repeticion && (
            <span className="-ml-2 pr-2">{abreviarRepeticion({ repeticion, pauta })}</span>
          )}
        </Etiqueta>
      </div>
      <Button type="submit" variant="compacto" size="opcion" className="min-h-10 self-end">
        Apuntar
      </Button>
    </div>
  );
}
