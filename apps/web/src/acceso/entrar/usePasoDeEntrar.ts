import { useEffect, useEffectEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { z } from 'zod';

import { escucharALasDemasPestanas } from '../../funcionalidades/sesion/pestanas';
import { leerDireccionDeVuelta } from './direccion-de-vuelta';

const PASO_INICIAL = { paso: 'contrasena' } as const;

export const HA_CERRADO_LA_SESION = { paso: 'contrasena', motivo: 'sesionCerrada' } as const;

const esquemaPaso = z
  .object({
    paso: z.enum(['contrasena', 'codigo']),
    motivo: z.enum(['pasoCaducado', 'sesionCerrada']).optional(),
  })
  .catch(PASO_INICIAL);

type PasoDeEntrar = z.infer<typeof esquemaPaso>;

export function usePasoDeEntrar() {
  const { state, search } = useLocation();
  const [parametros] = useSearchParams();
  const navegar = useNavigate();

  function cambiarDePaso(nuevo: PasoDeEntrar) {
    void navegar({ pathname: '/entrar', search }, { replace: true, state: nuevo });
  }

  const irALaOficina = () => void navegar(leerDireccionDeVuelta(parametros), { replace: true });
  const alEntrarEnOtraPestana = useEffectEvent(irALaOficina);
  useEffect(
    () =>
      escucharALasDemasPestanas({
        'ha-entrado': () => alEntrarEnOtraPestana(),
        'ha-salido': () => undefined,
      }),
    [],
  );

  return {
    ...esquemaPaso.parse(state),
    irAlCodigo: () => cambiarDePaso({ paso: 'codigo' }),
    volverALaContrasena: () => cambiarDePaso(PASO_INICIAL),
    avisarDeQueHaCaducado: () => cambiarDePaso({ paso: 'contrasena', motivo: 'pasoCaducado' }),
    contarQueHaUsadoUnCodigo: () =>
      void navegar('/codigo-usado', {
        replace: true,
        state: { volver: leerDireccionDeVuelta(parametros) },
      }),
    irALaOficina,
  };
}
