import { useState } from 'react';
import { flushSync } from 'react-dom';

import type { MedioDelCodigo } from './CampoDelCodigo';

interface AlCambiarDeMedio {
  olvidarLoEscrito: () => void;
  enfocar: () => void;
}

export function useMedioDelCodigo() {
  const [medio, setMedio] = useState<MedioDelCodigo>('movil');

  return {
    medio,
    cambiarDeMedio: ({ olvidarLoEscrito, enfocar }: AlCambiarDeMedio) => {
      olvidarLoEscrito();
      flushSync(() => setMedio(medio === 'movil' ? 'recuperacion' : 'movil'));
      enfocar();
    },
  };
}
