import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { Esperando } from '../compartido/composicion/Esperando';

export function SinSesion() {
  return (
    <Suspense fallback={<Esperando>Un momento…</Esperando>}>
      <Outlet />
    </Suspense>
  );
}
