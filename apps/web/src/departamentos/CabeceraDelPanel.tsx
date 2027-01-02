import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { X } from 'lucide-react';

import { pintarTarjetaDe } from '../compartido/departamentos/colores';
import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { ConEsqueleto } from '../compartido/esqueletos/ConEsqueleto';
import { Retrato } from '../compartido/ilustraciones/Retrato';
import { Button } from '../compartido/interfaz/button';
import { SheetClose, SheetDescription, SheetTitle } from '../compartido/interfaz/sheet';
import { EsqueletoDelSaludo } from '../funcionalidades/tareas/esqueletos/EsqueletoDelSaludo';
import { LimiteDeTareas } from '../funcionalidades/tareas/guardar/LimiteDeTareas';
import { Saludo } from '../funcionalidades/tareas/saludo/Saludo';

export function CabeceraDelPanel({ departamento }: { departamento: Departamento }) {
  return (
    <header
      className="sobre-color flex shrink-0 items-start gap-2 p-4 pr-1 transition-colors duration-300 md:gap-4 md:py-6 md:pr-2 md:pl-6 lateral:items-center lateral:gap-2 lateral:py-4 lateral:pl-4 lateral:justo:py-2 motion-reduce:transition-none"
      style={pintarTarjetaDe(departamento)}
    >
      <Retrato de={departamento} tamanio="cabecera" />
      <SheetTitle className="sr-only">{FICHAS_DE_DEPARTAMENTOS[departamento].nombre}</SheetTitle>
      <SheetDescription render={<div />} className="min-w-0 grow">
        <LimiteDeTareas
          renderAlternativa={() => (
            <span className="block text-lg leading-6 font-extrabold">
              {FICHAS_DE_DEPARTAMENTOS[departamento].nombre}
            </span>
          )}
        >
          <ConEsqueleto esqueleto={<EsqueletoDelSaludo />}>
            <Saludo departamento={departamento} />
          </ConEsqueleto>
        </LimiteDeTareas>
      </SheetDescription>
      <SheetClose render={<Button variant="suave" size="icono" aria-label="Cerrar el panel" />}>
        <X aria-hidden className="size-5" />
      </SheetClose>
    </header>
  );
}
