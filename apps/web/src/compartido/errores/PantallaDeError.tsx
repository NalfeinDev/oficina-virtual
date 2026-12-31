import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import type { Ref } from 'react';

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
  tituloDeLaPagina?: Ref<HTMLHeadingElement>;
}

export function PantallaDeError({
  fallo,
  alPulsar,
  agente = FALLOS[fallo].agente,
  identificador,
  esperaEnSegundos = 0,
  tituloDeLaPagina,
}: PropiedadesPantallaDeError) {
  const { expresion, dibujo, frase, explicacion, boton } = FALLOS[fallo];
  const Titulo = tituloDeLaPagina ? 'h1' : 'h2';

  return (
    <div
      role={tituloDeLaPagina ? undefined : 'alert'}
      className="mx-auto flex max-w-sm flex-col items-center gap-4 p-5 text-center text-tinta"
    >
      <IlustracionDeError agente={agente} expresion={expresion} dibujo={dibujo} />
      <div>
        <p className="text-lg leading-7">«{frase}»</p>
        <p className="text-sm text-tinta-suave">{FICHAS_DE_DEPARTAMENTOS[agente].avatar}</p>
      </div>
      <Titulo ref={tituloDeLaPagina} tabIndex={-1} className="text-sm leading-5 outline-none">
        {explicacion}
      </Titulo>
      {esperaEnSegundos > 0 ? (
        <BotonConEspera texto={boton} esperaEnSegundos={esperaEnSegundos} alPulsar={alPulsar} />
      ) : (
        <Button onClick={alPulsar}>{boton}</Button>
      )}
      {identificador && <IdentificadorDeError identificador={identificador} />}
    </div>
  );
}
