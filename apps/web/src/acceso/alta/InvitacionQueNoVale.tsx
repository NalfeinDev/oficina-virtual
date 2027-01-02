import { useNavigate } from 'react-router';

import { tieneCodigo } from '../../compartido/api/error-de-api';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';

const YA_NO_VALE = 'Esta invitación ya se ha usado o ha caducado. Pídele otra a Ignacio.';
const HAY_QUE_VOLVER_A_ABRIRLA =
  'Hay que empezar de nuevo. Vuelve a abrir la invitación y, si ya no vale, pídele otra a Ignacio.';

export function InvitacionQueNoVale({ error }: { error: unknown }) {
  const navegar = useNavigate();

  return (
    <PaginaDeError
      fallo="enlaceQueNoVale"
      explicacion={tieneCodigo(error, 'ALTA_CADUCADA') ? HAY_QUE_VOLVER_A_ABRIRLA : YA_NO_VALE}
      alPulsar={() => void navegar('/entrar', { replace: true })}
    />
  );
}
