import { useRef, useState } from 'react';

import {
  contarMinutosHasta,
  esDeMadrugada,
  leerElFin,
  leerHoraEscrita,
  listarFines,
  listarHoras,
  MEDIO_DIA,
  ponerArticulo,
  sumarMinutos,
} from '../../../compartido/fechas/horas';
import { Opcion, Opciones } from '../apuntar/Opciones';
import type { Correcciones } from '../datos/corregir';
import { CampoDeHora } from './CampoDeHora';
import { type Extremo, HorasElegidas } from './HorasElegidas';
import { MananaOTarde } from './MananaOTarde';

const ESCRIBELA_ASI = 'Escríbela así: 17:30.';
const HABITUALES = ['09:00', '12:00', '17:00', '20:00'];
const INICIOS = listarHoras();

interface PropiedadesElegirHoras {
  hora: string | undefined;
  duracion: number | undefined;
  alElegir: (cambio: Correcciones) => void;
}

export function ElegirHoras({ hora, duracion, alElegir }: PropiedadesElegirHoras) {
  const caja = useRef<HTMLFieldSetElement>(null);
  const [escribiendo, setEscribiendo] = useState<Extremo>();
  const [enDuda, setEnDuda] = useState<string>();
  const [fallo, setFallo] = useState<string>();
  const dejarDeEscribir = () => {
    if (caja.current?.contains(document.activeElement)) caja.current.focus();
    setEscribiendo(undefined);
    setFallo(undefined);
  };
  const elegir = (cambio: Correcciones) => {
    setEnDuda(undefined);
    dejarDeEscribir();
    alElegir(cambio);
    return true;
  };
  const fallar = (texto: string) => {
    setFallo(texto);
    return false;
  };

  const escribirElInicio = (texto: string) => {
    if (!texto) return true;
    const leida = leerHoraEscrita(texto);
    if (!leida) return fallar(ESCRIBELA_ASI);
    if (!esDeMadrugada(leida)) return elegir({ hora: leida });
    setEnDuda(leida);
    return true;
  };
  const escribirElFin = (inicio: string, texto: string) => {
    if (!texto) return elegir({ duracion: undefined });
    const leida = leerElFin(inicio, texto);
    if (!leida) return fallar(ESCRIBELA_ASI);
    const nueva = contarMinutosHasta(inicio, leida);
    const cabe = nueva > 0 && nueva <= MEDIO_DIA;
    return cabe
      ? elegir({ duracion: nueva })
      : fallar(`Tiene que ser después de ${ponerArticulo(inicio)}.`);
  };

  const campoDelInicio = (
    <CampoDeHora
      etiqueta="Inicio"
      hora={hora}
      horas={INICIOS}
      estaMal={fallo !== undefined}
      alElegir={(nueva) => elegir({ hora: nueva })}
      alEscribir={escribirElInicio}
      alSalir={dejarDeEscribir}
    />
  );
  const campoDelFin = hora && (
    <CampoDeHora
      etiqueta="Fin"
      hora={duracion ? sumarMinutos(hora, duracion) : undefined}
      horas={listarFines(hora, MEDIO_DIA)}
      estaMal={fallo !== undefined}
      alElegir={(fin) => elegir({ duracion: contarMinutosHasta(hora, fin) })}
      alEscribir={(texto) => escribirElFin(hora, texto)}
      alSalir={dejarDeEscribir}
    />
  );

  return (
    <fieldset
      ref={caja}
      tabIndex={-1}
      aria-label="Hora"
      className="@container flex w-full flex-col gap-2 outline-none"
    >
      {enDuda && <MananaOTarde hora={enDuda} alElegir={(nueva) => elegir({ hora: nueva })} />}
      {!enDuda && !hora && (
        <Opciones etiqueta="Horas habituales" className="gap-1">
          {HABITUALES.map((una) => (
            <Opcion
              key={una}
              estaElegida={false}
              className="px-2 text-sm tabular-nums @max-2xs:px-1"
              alPulsar={() => elegir({ hora: una })}
            >
              {una}
            </Opcion>
          ))}
          {escribiendo ? (
            campoDelInicio
          ) : (
            <Opcion
              estaElegida={false}
              className="px-2 text-sm @max-2xs:px-1"
              alPulsar={() => setEscribiendo('inicio')}
            >
              Otra
            </Opcion>
          )}
        </Opciones>
      )}
      {!enDuda && hora && (
        <HorasElegidas
          hora={hora}
          duracion={duracion}
          escribiendo={escribiendo}
          campo={escribiendo === 'inicio' ? campoDelInicio : campoDelFin}
          alEscribir={setEscribiendo}
          alElegir={elegir}
        />
      )}
      <p role="alert" className="text-sm text-peligro empty:hidden">
        {fallo}
      </p>
    </fieldset>
  );
}
