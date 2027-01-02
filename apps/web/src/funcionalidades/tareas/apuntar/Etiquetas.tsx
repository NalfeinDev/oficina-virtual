import { Repeat } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import { FICHAS_DE_DEPARTAMENTOS } from '../../../compartido/departamentos/departamentos';
import { redactarTramo } from '../../../compartido/fechas/horas';
import { redactarDiaCorto } from '../../../compartido/fechas/redactar-dia';
import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { Globo } from '../../../compartido/interfaz/globo';
import type { Correcciones } from '../datos/corregir';
import { type TareaNueva, TEXTOS_DE_LA_REPETICION } from '../tarea';
import { CorregirDato, type DatoQueSeCorrige } from './CorregirDato';
import { Etiqueta } from './Etiqueta';

interface PropiedadesEtiquetas {
  nueva: TareaNueva;
  hoy: string;
  enGlobo: boolean;
  alCorregir: (cambio: Correcciones) => void;
  children: ReactNode;
}

export function Etiquetas({ nueva, hoy, enGlobo, alCorregir, children }: PropiedadesEtiquetas) {
  const { departamento, dia, hora, duracion, repeticion } = nueva;
  const [abierta, setAbierta] = useState<DatoQueSeCorrige>();
  const [origen, setOrigen] = useState<Element | null>(null);
  const devolverElFoco = () => (origen instanceof HTMLElement ? origen : null);

  const enlazar = (nombre: DatoQueSeCorrige) => ({
    nombre,
    estaAbierta: abierta === nombre,
    alPulsar: (pulsada: Element) => {
      setOrigen(pulsada);
      setAbierta(abierta === nombre ? undefined : nombre);
    },
  });
  const corrector = abierta && (
    <CorregirDato
      dato={abierta}
      nueva={nueva}
      hoy={hoy}
      alCorregir={alCorregir}
      alTerminar={() => {
        devolverElFoco()?.focus();
        setAbierta(undefined);
      }}
    />
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Etiqueta
          {...enlazar('Con')}
          de={departamento}
          icono={<Retrato de={departamento} tamanio="minimo" />}
          valor={FICHAS_DE_DEPARTAMENTOS[departamento].avatar}
        />
        <Etiqueta
          {...enlazar('Día')}
          valor={dia && redactarDiaCorto(dia, hoy)}
          siFalta="Algún día"
        />
        <Etiqueta
          {...enlazar('Hora')}
          valor={hora && redactarTramo(hora, duracion)}
          siFalta="Sin hora"
        />
        <Etiqueta
          {...enlazar('Repetir')}
          soloIcono
          icono={<Repeat aria-hidden className="size-4" />}
          valor={repeticion && TEXTOS_DE_LA_REPETICION[repeticion]}
          siFalta="Una vez"
        />
        {children}
      </div>
      {enGlobo ? (
        <Globo
          etiqueta={abierta ?? 'Día'}
          estaAbierto={abierta !== undefined}
          origen={origen}
          alCerrar={() => setAbierta(undefined)}
          devolverElFoco={devolverElFoco}
        >
          {corrector}
        </Globo>
      ) : (
        corrector
      )}
    </>
  );
}
