import { Outlet } from 'react-router';

import { ContextoDeIdentificacion } from './contexto';
import { DialogoDeIdentificarse } from './DialogoDeIdentificarse';
import { usePedirIdentificacion } from './usePedirIdentificacion';

export function ConIdentificacion() {
  const { estaAbierto, pedir, terminar } = usePedirIdentificacion();

  return (
    <ContextoDeIdentificacion value={pedir}>
      <Outlet />
      <DialogoDeIdentificarse estaAbierto={estaAbierto} alTerminar={terminar} />
    </ContextoDeIdentificacion>
  );
}
