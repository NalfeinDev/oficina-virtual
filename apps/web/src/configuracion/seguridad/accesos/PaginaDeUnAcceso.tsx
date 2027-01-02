import { Navigate, useLocation, useParams } from 'react-router';

import { MarcoDeAjustes } from '../../../compartido/composicion/MarcoDeAjustes';
import { CONFIGURACION } from '../direcciones';
import { FalloDeLaLista } from '../ListaPaginada';
import { useAcceso } from './accesos.consultas';
import { DatosDelAcceso } from './DatosDelAcceso';

export function PaginaDeUnAcceso() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  const { data: acceso, error } = useAcceso(id);
  const seguridad = { pathname: CONFIGURACION, search };

  if (acceso === null) return <Navigate to={seguridad} replace />;

  return (
    <MarcoDeAjustes
      titulo={acceso?.dispositivo ?? 'Dispositivo'}
      volver={{ a: seguridad, texto: 'Volver a Configuración' }}
    >
      {error && <FalloDeLaLista error={error} />}
      {!acceso && !error && <output className="px-4 text-base">Un momento…</output>}
      {acceso && <DatosDelAcceso acceso={acceso} />}
    </MarcoDeAjustes>
  );
}
