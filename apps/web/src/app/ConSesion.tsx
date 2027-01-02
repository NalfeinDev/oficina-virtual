import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { SesionVigilada } from '../acceso/caducada/SesionVigilada';
import { escribirDireccionDeVuelta } from '../acceso/entrar/direccion-de-vuelta';
import { HA_CERRADO_LA_SESION } from '../acceso/entrar/usePasoDeEntrar';
import { describirFallo } from '../compartido/api/contar-fallos';
import { tieneCodigo } from '../compartido/api/error-de-api';
import { faltaLaSesion } from '../compartido/api/recuperar-la-sesion';
import { PaginaDeError } from '../compartido/errores/PaginaDeError';
import { useSesion } from '../funcionalidades/sesion/sesion.consultas';
import { AbriendoLaOficina } from './AbriendoLaOficina';

export function ConSesion() {
  const { pathname } = useLocation();
  const { data: sesion, error, isFetching, refetch } = useSesion();

  if (faltaLaSesion(error)) {
    const search = escribirDireccionDeVuelta(pathname);
    const motivo = tieneCodigo(error, 'SESION_CERRADA') ? HA_CERRADO_LA_SESION : undefined;
    return <Navigate replace to={{ pathname: '/entrar', search }} state={motivo} />;
  }
  if (sesion) {
    return (
      <SesionVigilada key={sesion.correo} sesion={sesion}>
        <Suspense fallback={<AbriendoLaOficina />}>
          <Outlet />
        </Suspense>
      </SesionVigilada>
    );
  }
  if (isFetching) return <AbriendoLaOficina />;
  return <PaginaDeError {...describirFallo(error)} alPulsar={() => void refetch()} />;
}
