import { useRef } from 'react';

import { haRechazadoElCodigo } from '../api/error-de-api';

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
    dejarRepetir: () => {
      estaEnCamino.current = false;
    },
    alFallar: (error: unknown) => {
      estaEnCamino.current = false;
      if (haRechazadoElCodigo(error)) vaciar();
      volverAlCampo();
    },
  };
}
