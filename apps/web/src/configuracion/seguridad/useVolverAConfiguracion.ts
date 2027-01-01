import { useNavigate } from 'react-router';

import { type Cambio, CONFIGURACION } from './direcciones';

export function useVolverAConfiguracion() {
  const irA = useNavigate();

  return {
    cancelar: () => void irA(CONFIGURACION, { replace: true }),
    contarQueEstaHecho: (cambio: Cambio) =>
      void irA(CONFIGURACION, { replace: true, state: cambio }),
  };
}
