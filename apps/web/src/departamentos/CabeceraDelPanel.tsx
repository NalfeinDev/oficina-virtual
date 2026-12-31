import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { X } from 'lucide-react';

import { pedirColorSuave } from '../compartido/departamentos/colores';
import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { IconoDeDepartamento } from '../compartido/departamentos/IconoDeDepartamento';
import { Button } from '../compartido/interfaz/button';
import { SheetClose, SheetDescription, SheetTitle } from '../compartido/interfaz/sheet';

export function CabeceraDelPanel({ departamento }: { departamento: Departamento }) {
  const { nombre, avatar } = FICHAS_DE_DEPARTAMENTOS[departamento];

  return (
    <header
      className="flex items-center gap-3 py-4 pr-2 pl-6 transition-colors duration-300 motion-reduce:transition-none"
      style={{ backgroundColor: pedirColorSuave(departamento) }}
    >
      <IconoDeDepartamento departamento={departamento} />
      <div className="min-w-0 grow">
        <SheetTitle>{nombre}</SheetTitle>
        <SheetDescription>Con {avatar}</SheetDescription>
      </div>
      <SheetClose render={<Button variant="suave" size="icono" aria-label="Cerrar el panel" />}>
        <X aria-hidden className="size-5" />
      </SheetClose>
    </header>
  );
}
