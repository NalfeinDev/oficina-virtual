import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { FICHAS_DE_DEPARTAMENTOS } from '../departamentos/departamentos';
import { Button } from '../interfaz/button';
import { BotonConEspera } from './BotonConEspera';
import { type Fallo, FALLOS } from './fallos';
import { IdentificadorDeError } from './IdentificadorDeError';
import { IlustracionDeError } from './IlustracionDeError';

interface PropiedadesPantallaDeError {
  fallo: Fallo;
  alPulsar: () => void;
  agente?: Departamento;
  identificador?: string | undefined;
  esperaEnSegundos?: number | undefined;
}

export function PantallaDeError({
  fallo,
  alPulsar,
  agente = FALLOS[fallo].agente,
  identificador,
  esperaEnSegundos = 0,
}: PropiedadesPantallaDeError) {
  const { expresion, dibujo, frase, explicacion, boton } = FALLOS[fallo];

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-sm flex-col items-center gap-5 p-6 text-center text-tinta"
    >
      <div className="w-48 max-w-full shrink-0">
        <IlustracionDeError agente={agente} expresion={expresion} dibujo={dibujo} />
      </div>
      <div>
        <p className="text-xl leading-7 font-extrabold text-balance">«{frase}»</p>
        <p className="mt-1 text-base text-tinta-suave">{FICHAS_DE_DEPARTAMENTOS[agente].avatar}</p>
      </div>
      <h2 className="text-base leading-6">{explicacion}</h2>
      <div className="flex w-full flex-col gap-3">
        {esperaEnSegundos > 0 ? (
          <BotonConEspera texto={boton} esperaEnSegundos={esperaEnSegundos} alPulsar={alPulsar} />
        ) : (
          <Button onClick={alPulsar}>{boton}</Button>
        )}
        {identificador && <IdentificadorDeError identificador={identificador} />}
      </div>
    </div>
  );
}
