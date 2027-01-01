import { useRef } from 'react';

import { haRechazadoElCodigo } from '../compartido/api/error-de-api';

interface AlFallarElCodigo {
  vaciar: () => void;
  volverAlCampo: () => void;
}

export function useEnvioDelCodigo({ vaciar, volverAlCampo }: AlFallarElCodigo) {
  const estaEnCamino = useRef(false);

  return {
    enviarUnaVez: (mandar: () => void) => {
      if (estaEnCamino.current) return;
      estaEnCamino.current = true;
      mandar();
    },
    alFallar: (error: unknown) => {
      estaEnCamino.current = false;
      if (haRechazadoElCodigo(error)) vaciar();
      volverAlCampo();
    },
  };
}
