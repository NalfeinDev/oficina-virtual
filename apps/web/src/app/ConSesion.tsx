import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { describirFallo } from '../compartido/api/contar-fallos';
import { tieneCodigo } from '../compartido/api/error-de-api';
import { PaginaDeError } from '../compartido/errores/PaginaDeError';
import { useSesion } from '../funcionalidades/sesion/sesion.consultas';
import { AbriendoLaOficina } from './AbriendoLaOficina';

export function ConSesion() {
  const { pathname } = useLocation();
  const { data: sesion, error, isFetching, refetch } = useSesion();

  if (tieneCodigo(error, 'SIN_SESION')) {
    return <Navigate replace to={{ pathname: '/entrar', search: recordar(pathname) }} />;
  }
  if (sesion) {
    return (
      <Suspense fallback={<AbriendoLaOficina />}>
        <Outlet />
      </Suspense>
    );
  }
  if (isFetching) return <AbriendoLaOficina />;
  return <PaginaDeError {...describirFallo(error)} alPulsar={() => void refetch()} />;
}

function recordar(pathname: string): string {
  return pathname === '/' ? '' : `?${new URLSearchParams({ volver: pathname })}`;
}
