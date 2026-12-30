import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { PanelDeDepartamento } from '../departamentos/PanelDeDepartamento';
import { OficinaVista } from '../oficina/OficinaVista';
import { AvisoDeDireccion } from './AvisoDeDireccion';
import { DireccionDesconocida } from './DireccionDesconocida';
import { useDepartamentoDeLaDireccion } from './useDepartamentoDeLaDireccion';

export function PaginaOficina() {
  const { elegido, claveDelViaje, elegir, existe } = useDepartamentoDeLaDireccion();
  if (!existe) return <DireccionDesconocida />;

  return (
    <main>
      <h1 className="sr-only">{NOMBRE_APLICACION}</h1>
      <OficinaVista elegido={elegido} claveDelViaje={claveDelViaje} alElegir={elegir} />
      <PanelDeDepartamento elegido={elegido} alCerrar={() => elegir(undefined)} />
      <AvisoDeDireccion />
    </main>
  );
}
