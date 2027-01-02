import { cn } from 'cn';

import { Retrato } from '../../../compartido/ilustraciones/Retrato';
import { BARRA_EN_REPOSO, PREGUNTA, SITIO_DE_LA_BARRA } from './barra';

export function BarraEnReposo({ alPulsar }: { alPulsar: () => void }) {
  return (
    <div className={SITIO_DE_LA_BARRA}>
      <button
        type="button"
        aria-keyshortcuts="n"
        className={cn(
          'sobre-cristal pointer-events-auto flex h-14 cursor-text items-center gap-2 border border-borde-campo bg-superficie text-left text-lg text-ejemplo shadow-superficie outline-principal focus-visible:outline-3 focus-visible:outline-offset-2',
          BARRA_EN_REPOSO,
        )}
        onClick={alPulsar}
      >
        <Retrato de="coordinacion" tamanio="pequenio" />
        {PREGUNTA}
      </button>
    </div>
  );
}
