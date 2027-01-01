import { Download } from 'lucide-react';
import { type ReactNode, useId } from 'react';

import { cn } from 'cn';

import { BotonDeCopiar } from '../copiar/BotonDeCopiar';
import { Casilla } from '../formularios/Casilla';
import { Button } from '../interfaz/button';
import { MarcoDeAcceso } from '../composicion/MarcoDeAcceso';
import { useGuardarLosCodigos } from './useGuardarLosCodigos';

interface PropiedadesGuardarLosCodigos {
  titulo: string;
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
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-6 gap-y-2 font-mono text-base">
        {codigos.map((codigo) => (
          <li key={codigo} className="select-all">
            {codigo}
          </li>
        ))}
      </ul>
      <p className="text-base leading-6 text-balance">
        Guárdalos en papel o en el ordenador, no en el móvil.
      </p>
      <div className="-mx-4 flex flex-wrap justify-between">
        <BotonDeCopiar texto={codigos.join('\n')} etiqueta="Copiar los códigos" />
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
