import { Outlet } from 'react-router';

import { useEsEstrecha } from '../../compartido/movimiento/useEsEstrecha';
import { ContextoDeIdentificacion } from './contexto';
import { DialogoDeIdentificarse } from './DialogoDeIdentificarse';
import { PantallaDeIdentificarse } from './PantallaDeIdentificarse';
import { usePedirIdentificacion } from './usePedirIdentificacion';

export function ConIdentificacion() {
  const esEstrecha = useEsEstrecha();
  const { estaAbierto, pedir, terminar } = usePedirIdentificacion();

  return (
    <ContextoDeIdentificacion value={pedir}>
      <Outlet />
      <DialogoDeIdentificarse estaAbierto={estaAbierto && !esEstrecha} alTerminar={terminar} />
      {estaAbierto && esEstrecha && <PantallaDeIdentificarse alTerminar={terminar} />}
    </ContextoDeIdentificacion>
  );
}
