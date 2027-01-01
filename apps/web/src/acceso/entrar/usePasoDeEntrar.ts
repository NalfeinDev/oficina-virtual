import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';

import { leerDireccionDeVuelta } from './direccion-de-vuelta';

const PASO_INICIAL = { paso: 'contrasena', haCaducado: false } as const;

const esquemaPaso = z
  .object({ paso: z.enum(['contrasena', 'codigo']), haCaducado: z.boolean() })
  .catch(PASO_INICIAL);

type PasoDeEntrar = z.infer<typeof esquemaPaso>;

export function usePasoDeEntrar() {
  const { state, search } = useLocation();
  const [parametros] = useSearchParams();
  const navegar = useNavigate();

  function cambiarDePaso(nuevo: PasoDeEntrar) {
    void navegar({ pathname: '/entrar', search }, { replace: true, state: nuevo });
  }

  return {
    ...esquemaPaso.parse(state),
    irAlCodigo: () => cambiarDePaso({ paso: 'codigo', haCaducado: false }),
    volverALaContrasena: () => cambiarDePaso(PASO_INICIAL),
    avisarDeQueHaCaducado: () => cambiarDePaso({ paso: 'contrasena', haCaducado: true }),
    contarQueHaUsadoUnCodigo: () =>
      void navegar('/codigo-usado', {
        replace: true,
        state: { volver: leerDireccionDeVuelta(parametros) },
      }),
    irALaOficina: () => void navegar(leerDireccionDeVuelta(parametros), { replace: true }),
  };
}
