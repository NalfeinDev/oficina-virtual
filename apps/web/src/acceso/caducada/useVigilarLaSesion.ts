import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { type To, useLocation, useNavigate } from 'react-router';

import { tieneCodigo } from '../../compartido/api/error-de-api';
import { vigilarLaSesion } from '../../compartido/api/recuperar-la-sesion';
import {
  avisarALasDemasPestanas,
  escucharALasDemasPestanas,
} from '../../funcionalidades/sesion/pestanas';
import { useGuardadoDeLaSesion } from '../../funcionalidades/sesion/sesion.consultas';
import { prepararSesionCaducada } from '../entrar/direccion-de-vuelta';
import { useMirarSiSigueAbierta } from './useMirarSiSigueAbierta';

export function useVigilarLaSesion(correo: string) {
  const irA = useNavigate();
  const { pathname } = useLocation();
  const { comprobar, vaciar, cambiarDeCuenta } = useGuardadoDeLaSesion();
  const recuperacion = useRef<Promise<boolean>>(null);
  const responder = useRef<(haVuelto: boolean) => void>(null);
  const [haCaducado, setHaCaducado] = useState(false);

  const terminar = (haVuelto: boolean) => {
    setHaCaducado(false);
    responder.current?.(haVuelto);
    responder.current = null;
  };

  const esperarAQueEntre = () =>
    new Promise<boolean>((resolver) => {
      responder.current = resolver;
      setHaCaducado(true);
    });

  const irAEntrar = async (destino: To) => {
    await irA(destino, { replace: true });
    vaciar();
    terminar(false);
  };

  const sigueSiendoElla = async () => {
    const actual = await comprobar();
    if (actual.correo === correo) return true;
    await irA('/', { replace: true });
    cambiarDeCuenta(actual);
    return false;
  };

  const recuperar = async () => {
    try {
      return await sigueSiendoElla();
    } catch (error) {
      if (tieneCodigo(error, 'SIN_SESION')) return esperarAQueEntre();
      if (!tieneCodigo(error, 'SESION_CERRADA')) throw error;
      await irAEntrar(prepararSesionCaducada(pathname));
      return false;
    }
  };

  const recuperarUnaSolaVez = useEffectEvent(() => {
    recuperacion.current ??= recuperar().finally(() => {
      recuperacion.current = null;
    });
    return recuperacion.current;
  });

  const alEntrarEnOtraPestana = useEffectEvent(async () => {
    if (!haCaducado) return;
    const haVuelto = await sigueSiendoElla().catch(() => undefined);
    if (haVuelto !== undefined) terminar(haVuelto);
  });

  const alSalirEnOtraPestana = useEffectEvent(() => void irAEntrar('/entrar'));

  useMirarSiSigueAbierta(() => void recuperarUnaSolaVez().catch(() => undefined));
  useEffect(() => vigilarLaSesion(() => recuperarUnaSolaVez()), []);
  useEffect(
    () =>
      escucharALasDemasPestanas({
        'ha-entrado': () => void alEntrarEnOtraPestana(),
        'ha-salido': () => alSalirEnOtraPestana(),
      }),
    [],
  );

  return {
    haCaducado,
    seguir: () => terminar(true),
    irseComoOtraPersona: () => {
      avisarALasDemasPestanas('ha-salido');
      void irAEntrar('/entrar');
    },
  };
}
