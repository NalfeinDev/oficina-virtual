import type { ReactNode } from 'react';

import { Button } from '../interfaz/button';
import { BotonConEspera } from './BotonConEspera';
import { type Fallo, FALLOS } from './fallos';
import { FirmaDeError } from './FirmaDeError';
import { IdentificadorDeError } from './IdentificadorDeError';

export interface DetallesDelError {
  fallo: Fallo;
  alPulsar: () => void;
  explicacion?: string;
  identificador?: string | undefined;
  esperaEnSegundos?: number | undefined;
  children?: ReactNode;
}

interface PropiedadesContenidoDeError extends DetallesDelError {
  renderExplicacion: (explicacion: string) => ReactNode;
}

export function ContenidoDeError({
  fallo,
  alPulsar,
  explicacion = FALLOS[fallo].explicacion,
  identificador,
  esperaEnSegundos = 0,
  children,
  renderExplicacion,
}: PropiedadesContenidoDeError) {
  const { quien, frase, boton } = FALLOS[fallo];

  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-2xl leading-8 font-extrabold text-balance lateral:text-3xl lateral:leading-9 in-data-[slot=sheet-content]:text-xl in-data-[slot=sheet-content]:leading-7">
        {frase}
      </p>
      <FirmaDeError quien={quien} />
      <div className="mt-3 text-base leading-6 text-balance text-tinta-suave bajo:mt-1">
        {renderExplicacion(explicacion)}
      </div>
      <div className="mt-6 flex flex-col items-center gap-3 bajo:mt-3">
        {esperaEnSegundos > 0 ? (
          <BotonConEspera texto={boton} esperaEnSegundos={esperaEnSegundos} alPulsar={alPulsar} />
        ) : (
          <Button onClick={alPulsar}>{boton}</Button>
        )}
        {children}
        {identificador && <IdentificadorDeError identificador={identificador} />}
      </div>
    </div>
  );
}
