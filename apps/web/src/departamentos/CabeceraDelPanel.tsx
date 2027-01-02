import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';

import { pedirColorSuave } from '../compartido/departamentos/colores';
import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { Retrato } from '../compartido/ilustraciones/Retrato';
import { Button } from '../compartido/interfaz/button';
import { SheetClose, SheetDescription, SheetTitle } from '../compartido/interfaz/sheet';

interface PropiedadesCabeceraDelPanel {
  departamento: Departamento;
  tirador: ReactNode;
}

export function CabeceraDelPanel({ departamento, tirador }: PropiedadesCabeceraDelPanel) {
  const { nombre, avatar } = FICHAS_DE_DEPARTAMENTOS[departamento];

  return (
    <header
      className="sobre-color flex items-center relative shrink-0 gap-2 pt-2 pb-1 pr-1 pl-4 md:gap-4 md:py-4 md:pr-2 md:pl-6 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: pedirColorSuave(departamento) }}
    >
      <Retrato de={departamento} tamanio="cabecera" />
      <div className="min-w-0 grow">
        <SheetTitle className="text-lg leading-6 md:text-xl md:leading-6">{nombre}</SheetTitle>
        <SheetDescription className="text-sm md:text-base">Con {avatar}</SheetDescription>
      </div>
      {tirador}
      <SheetClose render={<Button variant="suave" size="icono" aria-label="Cerrar el panel" />}>
        <X aria-hidden className="size-5" />
      </SheetClose>
    </header>
  );
}
