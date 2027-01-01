import { Check } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

import { AvisoDelFormulario } from '../../../compartido/formularios/AvisoDelFormulario';
import { Button } from '../../../compartido/interfaz/button';
import { redactarFallo } from '../../redactar-fallo';
import { Bloque } from '../Bloque';
import { ACABA_DE_CAMBIARLA } from './direcciones';
import { useIrACambiarla } from './useIrACambiarla';

export function Contrasena() {
  const { state } = useLocation();
  const { mutate, isPending, error } = useIrACambiarla();

  return (
    <Bloque titulo="Contraseña" explicacion="La que usas para entrar en tu oficina.">
      {state === ACABA_DE_CAMBIARLA && <YaEstaCambiada />}
      <div className="flex flex-col">
        <AvisoDelFormulario mensaje={redactarFallo(error)} />
        <Button
          variant="suave"
          className="-mx-5 self-start"
          estaCargando={isPending}
          onClick={() => mutate()}
        >
          Cambiar la contraseña
        </Button>
      </div>
    </Bloque>
  );
}

function YaEstaCambiada() {
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => aviso.current?.focus(), []);

  return (
    <p ref={aviso} tabIndex={-1} className="flex gap-2 text-base leading-6 font-bold outline-none">
      <Check aria-hidden strokeWidth={3} className="mt-0.5 size-5 shrink-0 text-principal" />
      Contraseña cambiada. Se han cerrado las demás sesiones, y la próxima vez que entres te pediré
      también el código.
    </p>
  );
}
