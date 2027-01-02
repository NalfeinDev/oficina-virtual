import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { SesionVigilada } from '../acceso/caducada/SesionVigilada';
import {
  escribirDireccionDeVuelta,
  prepararSesionCaducada,
} from '../acceso/entrar/direccion-de-vuelta';
import { describirFallo } from '../compartido/api/contar-fallos';
import { tieneCodigo } from '../compartido/api/error-de-api';
import { PaginaDeError } from '../compartido/errores/PaginaDeError';
import { useSesion } from '../funcionalidades/sesion/sesion.consultas';
import { AbriendoLaOficina } from './AbriendoLaOficina';

export function ConSesion() {
  const { pathname } = useLocation();
  const { data: sesion, error, isFetching, refetch } = useSesion();

  if (tieneCodigo(error, 'SESION_CERRADA')) {
    return <Navigate replace to={prepararSesionCaducada(pathname)} />;
  }
  if (tieneCodigo(error, 'SIN_SESION')) {
    const search = escribirDireccionDeVuelta(pathname);
    return <Navigate replace to={{ pathname: '/entrar', search }} />;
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
