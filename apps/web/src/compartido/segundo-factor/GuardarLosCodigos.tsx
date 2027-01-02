import { Download } from 'lucide-react';
import { type ReactNode, useId } from 'react';

import { cn } from 'cn';

import { BotonDeCopiar } from '../copiar/BotonDeCopiar';
import { Casilla } from '../formularios/Casilla';
import { Button } from '../interfaz/button';
import { TextoSegunAncho } from '../composicion/TextoSegunAncho';
import { MarcoDeAcceso } from '../composicion/MarcoDeAcceso';
import { useGuardarLosCodigos } from './useGuardarLosCodigos';

interface PropiedadesGuardarLosCodigos {
  titulo: ReactNode;
  frase: string;
  encabezado?: ReactNode;
  enfocaElTitulo?: boolean | undefined;
  textoDeSeguir: string;
  codigos: string[];
  alAcabar: () => void;
}

export function GuardarLosCodigos({
  titulo,
  frase,
  encabezado,
  enfocaElTitulo,
  textoDeSeguir,
  codigos,
  alAcabar,
}: PropiedadesGuardarLosCodigos) {
  const { estanGuardados, cambiarSiEstanGuardados, descargar } = useGuardarLosCodigos(codigos);
  const idDelMotivo = useId();

  return (
    <MarcoDeAcceso
      encabezado={encabezado}
      titulo={titulo}
      frase={frase}
      enfocaElTitulo={enfocaElTitulo}
    >
      <ul className="font-mono text-sm leading-6 [columns:2_7.5rem] gap-x-4 md:grid md:grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] md:gap-x-6 md:gap-y-2 md:text-base">
        {codigos.map((codigo) => (
          <li key={codigo} className="select-all">
            {codigo}
          </li>
        ))}
      </ul>
      <p className="text-base leading-6 md:text-balance">
        Guárdalos en papel o en el ordenador, no en el móvil.
      </p>
      <div className="-mx-4 flex flex-wrap justify-between">
        <BotonDeCopiar
          texto={codigos.join('\n')}
          etiqueta={<TextoSegunAncho enMovil="Copiar" enOrdenador="Copiar los códigos" />}
        />
        <Button variant="suave" onClick={descargar}>
          <Download aria-hidden className="size-4" />
          Descargar
        </Button>
      </div>
      <Casilla
        etiqueta="Los he guardado en un sitio seguro"
        checked={estanGuardados}
        onChange={cambiarSiEstanGuardados}
      />
      <div>
        <Button
          focusableWhenDisabled
          disabled={!estanGuardados}
          aria-describedby={estanGuardados ? undefined : idDelMotivo}
          className="w-full"
          onClick={alAcabar}
        >
          {textoDeSeguir}
        </Button>
        <p
          id={idDelMotivo}
          className={cn('pt-2 text-center text-base leading-6', estanGuardados && 'invisible')}
        >
          Guárdalos y marca la casilla para seguir.
        </p>
      </div>
    </MarcoDeAcceso>
  );
}
