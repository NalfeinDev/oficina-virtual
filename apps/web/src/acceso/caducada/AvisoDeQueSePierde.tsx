import { useEffect, useRef } from 'react';

import { Button } from '../../compartido/interfaz/button';

interface PropiedadesAvisoDeQueSePierde {
  alSalir: () => void;
  alVolver: () => void;
}

export function AvisoDeQueSePierde({ alSalir, alVolver }: PropiedadesAvisoDeQueSePierde) {
  const aviso = useRef<HTMLParagraphElement>(null);
  useEffect(() => aviso.current?.focus(), []);

  return (
    <>
      <p
        ref={aviso}
        tabIndex={-1}
        className="text-center text-base font-bold md:text-balance outline-none"
      >
        Se perderá lo que haya a medias sin guardar, también en las demás pestañas.
      </p>
      <Button onClick={alSalir}>Salir y entrar con otra cuenta</Button>
      <Button variant="suave" onClick={alVolver}>
        Volver
      </Button>
    </>
  );
}
