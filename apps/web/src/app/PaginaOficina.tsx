import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';

import { PanelDeDepartamento } from '../departamentos/PanelDeDepartamento';
import { AvisoDeConexion } from '../funcionalidades/conexion/AvisoDeConexion';
import { OficinaVista } from '../oficina/OficinaVista';
import { PaginaQueNoExiste } from './PaginaQueNoExiste';
import { useDepartamentoDeLaDireccion } from './useDepartamentoDeLaDireccion';

export function PaginaOficina() {
  const { elegido, claveDelViaje, elegir, existe } = useDepartamentoDeLaDireccion();
  if (!existe) return <PaginaQueNoExiste />;

  return (
    <main>
      <h1 className="sr-only">{NOMBRE_APLICACION}</h1>
      <OficinaVista elegido={elegido} claveDelViaje={claveDelViaje} alElegir={elegir} />
      <PanelDeDepartamento elegido={elegido} alCerrar={() => elegir(undefined)} />
      <AvisoDeConexion />
      <FundidoDesdeLaOscuridad />
    </main>
  );
}

function FundidoDesdeLaOscuridad() {
  return (
    <div
      aria-hidden
      className="sobre-cristal pointer-events-none fixed inset-0 z-50 hidden animate-aclarar bg-pared motion-safe:dark:block"
    />
  );
}
