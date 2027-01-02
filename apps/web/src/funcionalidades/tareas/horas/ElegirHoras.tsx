import { useState } from 'react';

import {
  contarMinutosHasta,
  listarFines,
  listarHoras,
  MINUTOS_DE_UN_DIA,
  ponerArticulo,
  redactarDuracion,
  sumarMinutos,
} from '../../../compartido/fechas/horas';
import { Button } from '../../../compartido/interfaz/button';
import type { Correcciones } from '../datos/corregir';
import { CampoDeHora } from './CampoDeHora';

const MEDIO_DIA = MINUTOS_DE_UN_DIA / 2;
const INICIOS = listarHoras().map((hora) => ({ hora, texto: hora }));

interface PropiedadesElegirHoras {
  hora: string | undefined;
  duracion: number | undefined;
  empiezaPorElFin?: boolean;
  ofreceLaOtra?: boolean;
  alElegir: (cambio: Correcciones) => void;
  alTerminar: (cambio: Correcciones) => void;
}

export function ElegirHoras({
  hora,
  duracion,
  empiezaPorElFin = false,
  ofreceLaOtra = false,
  alElegir,
  alTerminar,
}: PropiedadesElegirHoras) {
  const laOtra = hora && sumarMinutos(hora, MEDIO_DIA);
  const [pideElFin, setPideElFin] = useState(empiezaPorElFin);

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 items-start gap-2">
        <CampoDeHora
          etiqueta="Inicio"
          hora={hora}
          opciones={INICIOS}
          alElegir={(nueva) => alElegir({ hora: nueva })}
        />
        {hora && (duracion !== undefined || pideElFin) && (
          <CampoDeHora
            etiqueta="Fin"
            detalle={duracion === undefined ? undefined : redactarDuracion(duracion)}
            hora={duracion === undefined ? undefined : sumarMinutos(hora, duracion)}
            opciones={listarFines(hora, MEDIO_DIA).map((fin) => ({
              hora: fin,
              texto: `${fin} (${redactarDuracion(contarMinutosHasta(hora, fin))})`,
            }))}
            empiezaConFoco={pideElFin}
            revisar={(fin) => revisarElFin(hora, fin)}
            alElegir={(fin) => {
              setPideElFin(false);
              alElegir({ duracion: fin ? contarMinutosHasta(hora, fin) : undefined });
            }}
          />
        )}
      </div>
      {hora && laOtra && (
        <div className="-mx-4 flex flex-wrap">
          {(duracion !== undefined || !pideElFin) && (
            <Button
              variant="ligero"
              size="accion"
              onClick={() => {
                if (duracion === undefined) setPideElFin(true);
                else alElegir({ duracion: undefined });
              }}
            >
              {duracion === undefined ? 'Añadir hora de fin' : 'Sin hora de fin'}
            </Button>
          )}
          {ofreceLaOtra && (
            <Button variant="ligero" size="accion" onClick={() => alTerminar({ hora: laOtra })}>
              Mejor a {ponerArticulo(laOtra)}
            </Button>
          )}
          <Button variant="ligero" size="accion" onClick={() => alTerminar({ hora: undefined })}>
            Sin hora
          </Button>
        </div>
      )}
    </div>
  );
}

function revisarElFin(hora: string, fin: string): string | undefined {
  const duracion = contarMinutosHasta(hora, fin);
  if (duracion > 0 && duracion <= MEDIO_DIA) return undefined;
  return `Tiene que ser después de ${ponerArticulo(hora)}.`;
}
