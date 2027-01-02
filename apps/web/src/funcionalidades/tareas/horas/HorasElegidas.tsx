import type { ReactNode } from 'react';

import { redactarDuracion, sumarMinutos } from '../../../compartido/fechas/horas';
import { Button } from '../../../compartido/interfaz/button';
import { Opcion, Opciones } from '../apuntar/Opciones';
import type { Correcciones } from '../datos/corregir';

const DURACIONES = [30, 60, 120];

export type Extremo = 'inicio' | 'fin';

interface PropiedadesHorasElegidas {
  hora: string;
  duracion: number | undefined;
  escribiendo: Extremo | undefined;
  campo: ReactNode;
  alEscribir: (extremo: Extremo) => void;
  alElegir: (cambio: Correcciones) => void;
}

export function HorasElegidas({
  hora,
  duracion,
  escribiendo,
  campo,
  alEscribir,
  alElegir,
}: PropiedadesHorasElegidas) {
  const articulo = hora.startsWith('01') ? 'A la' : 'A las';
  const conFin = duracion !== undefined || escribiendo === 'fin';

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex min-h-11 items-center gap-1 text-base">
        {conFin ? 'De' : articulo}
        {escribiendo === 'inicio' ? (
          campo
        ) : (
          <HoraQueSeToca etiqueta="Inicio" hora={hora} alPulsar={() => alEscribir('inicio')} />
        )}
        {conFin && 'a'}
        {escribiendo === 'fin' && campo}
        {escribiendo !== 'fin' && duracion && (
          <HoraQueSeToca
            etiqueta="Fin"
            hora={sumarMinutos(hora, duracion)}
            alPulsar={() => alEscribir('fin')}
          />
        )}
        {!conFin && (
          <Button
            variant="ligero"
            size="enLista"
            className="font-normal text-ejemplo"
            onClick={() => alEscribir('fin')}
          >
            ¿Hasta qué hora?
          </Button>
        )}
      </div>
      <Opciones etiqueta="Cuánto dura">
        {DURACIONES.map((opcion) => (
          <Opcion
            key={opcion}
            estaElegida={duracion === opcion}
            className="px-2 text-sm"
            alPulsar={() => alElegir({ duracion: duracion === opcion ? undefined : opcion })}
          >
            {redactarDuracion(opcion)}
          </Opcion>
        ))}
      </Opciones>
      <Button
        variant="ligero"
        size="enLista"
        className="-mr-2 ml-auto text-sm text-tinta-suave"
        onClick={() => alElegir({ hora: undefined })}
      >
        Quitar la hora
      </Button>
    </div>
  );
}

interface PropiedadesHoraQueSeToca {
  etiqueta: string;
  hora: string;
  alPulsar: () => void;
}

function HoraQueSeToca({ etiqueta, hora, alPulsar }: PropiedadesHoraQueSeToca) {
  return (
    <Button
      variant="ligero"
      size="enLista"
      aria-label={`${etiqueta}: ${hora}`}
      className="px-1 font-bold tabular-nums"
      onClick={alPulsar}
    >
      {hora}
    </Button>
  );
}
