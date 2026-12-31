import { type ReactNode, useEffect, useRef } from 'react';

import { SobreLaOficina } from '../composicion/SobreLaOficina';
import { FICHAS_DE_DEPARTAMENTOS } from '../departamentos/departamentos';
import { Button } from '../interfaz/button';
import { BotonConEspera } from './BotonConEspera';
import { type Fallo, FALLOS } from './fallos';
import { IdentificadorDeError } from './IdentificadorDeError';
import { IlustracionDeError } from './IlustracionDeError';

interface PropiedadesPaginaDeError {
  fallo: Fallo;
  alPulsar: () => void;
  identificador?: string | undefined;
  esperaEnSegundos?: number | undefined;
  children?: ReactNode;
}

export function PaginaDeError({
  fallo,
  alPulsar,
  identificador,
  esperaEnSegundos = 0,
  children,
}: PropiedadesPaginaDeError) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titulo.current?.focus(), []);
  const { agente, expresion, dibujo, frase, explicacion, boton } = FALLOS[fallo];

  return (
    <SobreLaOficina>
      <div className="flex flex-col items-center text-center">
        <div className="w-60">
          <IlustracionDeError agente={agente} expresion={expresion} dibujo={dibujo} />
        </div>
        <p className="mt-6 text-2xl leading-8 font-extrabold text-balance">«{frase}»</p>
        <p className="mt-2 text-base text-tinta-suave">{FICHAS_DE_DEPARTAMENTOS[agente].avatar}</p>
        <h1 ref={titulo} tabIndex={-1} className="mt-5 leading-7 text-balance outline-none">
          {explicacion}
        </h1>
        <div className="mt-7 flex w-full flex-col gap-3">
          {esperaEnSegundos > 0 ? (
            <BotonConEspera texto={boton} esperaEnSegundos={esperaEnSegundos} alPulsar={alPulsar} />
          ) : (
            <Button onClick={alPulsar}>{boton}</Button>
          )}
          {identificador && <IdentificadorDeError identificador={identificador} />}
          {children}
        </div>
      </div>
    </SobreLaOficina>
  );
}
