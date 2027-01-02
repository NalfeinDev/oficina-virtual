import { CalendarDays, Clock, Repeat } from 'lucide-react';
import { useRef, useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { redactarTramo } from '../../../compartido/fechas/horas';
import { redactarDiaCorto } from '../../../compartido/fechas/redactar-dia';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Button } from '../../../compartido/interfaz/button';
import { type TareaNueva, TEXTOS_DE_LA_REPETICION } from '../tarea';
import { ElegirAgente } from './ElegirAgente';
import { ElegirDia } from './ElegirDia';
import { ElegirHoras } from '../horas/ElegirHoras';
import { ElegirRepeticion } from './ElegirRepeticion';
import { Pieza } from './Pieza';
import type { Correcciones } from '../datos/corregir';

interface PropiedadesLoEntendido {
  nueva: TareaNueva;
  hoy: string;
  alCorregir: (cambio: Correcciones) => void;
  alPulsarElDia?: () => void;
}

export function LoEntendido({ nueva, hoy, alCorregir, alPulsarElDia }: PropiedadesLoEntendido) {
  const { departamento, dia, hora, duracion, repeticion } = nueva;
  const [abierta, setAbierta] = useState<string>();
  const [pideElFin, setPideElFin] = useState(false);
  const piezas = useRef<HTMLDivElement>(null);

  const corregirYCerrar = (cambio: Correcciones) => {
    alCorregir(cambio);
    piezas.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
    setAbierta(undefined);
  };
  const enlazar = (nombre: string) => ({
    nombre,
    estaAbierta: abierta === nombre,
    alPulsar: () => {
      setPideElFin(false);
      setAbierta(abierta === nombre ? undefined : nombre);
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <div ref={piezas} className="grid grid-cols-2 gap-2">
        <Pieza
          {...enlazar('Con')}
          icono={<Retrato de={departamento} tamanio="minimo" />}
          valor={FICHAS_DE_DEPARTAMENTOS[departamento].avatar}
        />
        <Pieza
          {...enlazar('Día')}
          {...(alPulsarElDia && { alPulsar: alPulsarElDia })}
          icono={<CalendarDays aria-hidden className="size-5" />}
          valor={dia && redactarDiaCorto(dia, hoy)}
          siFalta="Algún día"
        />
        <Pieza
          {...enlazar('Hora')}
          icono={<Clock aria-hidden className="size-5" />}
          valor={hora && redactarTramo(hora, duracion)}
          siFalta="Sin hora"
        />
        <Pieza
          {...enlazar('Repetir')}
          icono={<Repeat aria-hidden className="size-5" />}
          valor={repeticion && TEXTOS_DE_LA_REPETICION[repeticion]}
          siFalta="Una vez"
        />
      </div>
      {alPulsarElDia && hora && duracion === undefined && abierta !== 'Hora' && (
        <Button
          variant="ligero"
          size="accion"
          className="-mt-2 self-start"
          onClick={() => {
            setPideElFin(true);
            setAbierta('Hora');
          }}
        >
          Añadir hora de fin
        </Button>
      )}
      {abierta === 'Con' && <ElegirAgente elegido={departamento} alElegir={corregirYCerrar} />}
      {abierta === 'Día' && (
        <ElegirDia dia={dia} hoy={hoy} alElegir={corregirYCerrar} alEscribir={alCorregir} />
      )}
      {abierta === 'Hora' && (
        <ElegirHoras
          hora={hora}
          duracion={duracion}
          empiezaPorElFin={pideElFin}
          ofreceLaOtra={!alPulsarElDia}
          alElegir={alCorregir}
          alTerminar={corregirYCerrar}
        />
      )}
      {abierta === 'Repetir' && (
        <ElegirRepeticion elegida={repeticion} alElegir={corregirYCerrar} />
      )}
    </div>
  );
}
