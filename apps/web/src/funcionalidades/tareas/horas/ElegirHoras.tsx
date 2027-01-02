import { useState } from 'react';

import {
  contarMinutosHasta,
  esDeMadrugada,
  leerElFin,
  leerHoraEscrita,
  listarFines,
  listarHoras,
  MEDIO_DIA,
  ponerArticulo,
  redactarDuracion,
  sumarMinutos,
} from '../../../compartido/fechas/horas';
import { Button } from '../../../compartido/interfaz/button';
import { Opcion, Opciones } from '../apuntar/Opciones';
import type { Correcciones } from '../datos/corregir';
import { CampoDeHora } from './CampoDeHora';
import { MananaOTarde } from './MananaOTarde';

const ESCRIBELA_ASI = 'Escríbela así: 17:30.';
const DURACIONES = [30, 60, 120];
const INICIOS = listarHoras().map((hora) => ({ hora, texto: hora }));

interface PropiedadesElegirHoras {
  hora: string | undefined;
  duracion: number | undefined;
  alElegir: (cambio: Correcciones) => void;
}

export function ElegirHoras({ hora, duracion, alElegir }: PropiedadesElegirHoras) {
  const [enDuda, setEnDuda] = useState<string>();
  const [fallo, setFallo] = useState<{ campo: 'inicio' | 'fin'; texto: string }>();
  const elegir = (cambio: Correcciones) => {
    setEnDuda(undefined);
    setFallo(undefined);
    alElegir(cambio);
    return true;
  };
  const fallar = (campo: 'inicio' | 'fin', texto: string) => {
    setFallo({ campo, texto });
    return false;
  };

  const escribirElInicio = (texto: string) => {
    if (!texto) return elegir({ hora: undefined });
    const leida = leerHoraEscrita(texto);
    if (!leida) return fallar('inicio', ESCRIBELA_ASI);
    if (!esDeMadrugada(leida)) return elegir({ hora: leida });
    setFallo(undefined);
    setEnDuda(leida);
    return true;
  };
  const escribirElFin = (inicio: string, texto: string) => {
    if (!texto) return elegir({ duracion: undefined });
    const leida = leerElFin(inicio, texto);
    if (!leida) return fallar('fin', ESCRIBELA_ASI);
    const nueva = contarMinutosHasta(inicio, leida);
    const cabe = nueva > 0 && nueva <= MEDIO_DIA;
    return cabe
      ? elegir({ duracion: nueva })
      : fallar('fin', `Tiene que ser después de ${ponerArticulo(inicio)}.`);
  };

  return (
    <fieldset aria-label="Hora" className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <CampoDeHora
          etiqueta="Inicio"
          hora={enDuda ?? hora}
          opciones={INICIOS}
          estaMal={fallo?.campo === 'inicio'}
          alElegir={(nueva) => elegir({ hora: nueva })}
          alEscribir={escribirElInicio}
        />
        a
        <CampoDeHora
          etiqueta="Fin"
          hora={hora && duracion ? sumarMinutos(hora, duracion) : undefined}
          sePuede={hora !== undefined && enDuda === undefined}
          opciones={hora ? listarLosFines(hora) : []}
          estaMal={fallo?.campo === 'fin'}
          alElegir={(fin) => hora && elegir({ duracion: contarMinutosHasta(hora, fin) })}
          alEscribir={(texto) => hora !== undefined && escribirElFin(hora, texto)}
        />
        {duracion && <span className="text-sm text-tinta-suave">{redactarDuracion(duracion)}</span>}
        {hora && !enDuda && (
          <Button
            variant="ligero"
            size="enLista"
            className="-mr-2 ml-auto"
            onClick={() => elegir({ hora: undefined })}
          >
            Sin hora
          </Button>
        )}
      </div>
      <p role="alert" className="text-sm text-peligro empty:hidden">
        {fallo?.texto}
      </p>
      {enDuda && <MananaOTarde hora={enDuda} alElegir={(nueva) => elegir({ hora: nueva })} />}
      {hora && !enDuda && (
        <Opciones etiqueta="Cuánto dura">
          {DURACIONES.map((opcion) => (
            <Opcion
              key={opcion}
              estaElegida={duracion === opcion}
              alPulsar={() => elegir({ duracion: duracion === opcion ? undefined : opcion })}
            >
              {redactarDuracion(opcion)}
            </Opcion>
          ))}
        </Opciones>
      )}
    </fieldset>
  );
}

function listarLosFines(hora: string) {
  return listarFines(hora, MEDIO_DIA).map((fin) => ({
    hora: fin,
    texto: `${fin} (${redactarDuracion(contarMinutosHasta(hora, fin))})`,
  }));
}
