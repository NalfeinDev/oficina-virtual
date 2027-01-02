import { useEffect, useState } from 'react';

import { FALLOS } from '../compartido/errores/fallos';
import { Escena } from '../compartido/ilustraciones/Escena';
import { ESCENAS_DE_RESERVA } from '../compartido/ilustraciones/escenas';
import { Retrato } from '../compartido/ilustraciones/Retrato';
import { esperarAQueAcabeLaCarga } from './esperar-a-que-acabe-la-carga';

const SIN_PODER_DESCARGARLAS = Object.values(FALLOS).filter(({ escena }) =>
  ESCENAS_DE_RESERVA.includes(escena),
);

export function IlustracionesDeLosFallos() {
  const [haAcabadoLaCarga, setHaAcabadoLaCarga] = useState(false);
  useEffect(() => esperarAQueAcabeLaCarga(() => setHaAcabadoLaCarga(true)), []);
  if (!haAcabadoLaCarga) return null;

  return (
    <div hidden>
      {SIN_PODER_DESCARGARLAS.map(({ escena, quien }) => (
        <div key={escena}>
          <Escena nombre={escena} fetchPriority="low" />
          <Retrato de={quien} tamanio="pequenio" />
        </div>
      ))}
    </div>
  );
}
