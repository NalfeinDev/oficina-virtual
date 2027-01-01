import { Check } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Button } from '../../compartido/interfaz/button';
import { redactarFallo } from '../redactar-fallo';
import { Bloque } from './Bloque';
import type { Cambio } from './direcciones';
import { useIrAlCambio } from './useIrAlCambio';

interface PropiedadesBloqueDeCambio {
  cambio: Cambio;
  titulo: string;
  explicacion: string;
  boton: string;
  alHacerlo: string;
  children?: ReactNode;
}

export function BloqueDeCambio({
  cambio,
  titulo,
  explicacion,
  boton,
  alHacerlo,
  children,
}: PropiedadesBloqueDeCambio) {
  const { state } = useLocation();
  const { mutate, isPending, error } = useIrAlCambio(cambio);

  return (
    <Bloque titulo={titulo} explicacion={explicacion}>
      {state === cambio && <YaEstaHecho>{alHacerlo}</YaEstaHecho>}
      {children}
      <div className="flex flex-col">
        <AvisoDelFormulario mensaje={redactarFallo(error)} />
        <Button
          variant="suave"
          className="-mx-5 self-start"
          estaCargando={isPending}
          onClick={() => mutate()}
        >
          {boton}
        </Button>
      </div>
    </Bloque>
  );
}

function YaEstaHecho({ children }: { children: string }) {
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => aviso.current?.focus(), []);

  return (
    <p ref={aviso} tabIndex={-1} className="flex gap-2 text-base leading-6 font-bold outline-none">
      <Check aria-hidden strokeWidth={3} className="mt-0.5 size-5 shrink-0 text-principal" />
      {children}
    </p>
  );
}
