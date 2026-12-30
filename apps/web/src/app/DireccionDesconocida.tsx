import { Navigate } from 'react-router';

export const VIENE_DE_UNA_DIRECCION_DESCONOCIDA = 'direccion-desconocida';

export function DireccionDesconocida() {
  return <Navigate to="/" replace state={VIENE_DE_UNA_DIRECCION_DESCONOCIDA} />;
}
