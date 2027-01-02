import { NOMBRE_APLICACION } from '@oficina/contratos/comun/nombre-aplicacion';
import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { PanelDeDepartamento } from '../departamentos/PanelDeDepartamento';
import { AvisoDeConexion } from '../funcionalidades/conexion/AvisoDeConexion';
import { ApuntarRapido } from '../funcionalidades/tareas/apuntar/ApuntarRapido';
import { OficinaVista } from '../oficina/OficinaVista';
import { AvisoDeGuardado } from '../funcionalidades/tareas/guardar/AvisoDeGuardado';
import { adelantarLasTareas } from '../funcionalidades/tareas/aparte';
import { esperarAQueAcabeLaCarga } from './esperar-a-que-acabe-la-carga';
import { PaginaQueNoExiste } from './PaginaQueNoExiste';
import { useDepartamentoDeLaDireccion } from './useDepartamentoDeLaDireccion';

export function PaginaOficina() {
  const { elegido, claveDelViaje, elegir, existe } = useDepartamentoDeLaDireccion();
  const cliente = useQueryClient();
  useEffect(() => esperarAQueAcabeLaCarga(() => adelantarLoHabitual(cliente)), [cliente]);
  if (!existe) return <PaginaQueNoExiste />;

  return (
    <main>
      <h1 className="sr-only">{NOMBRE_APLICACION}</h1>
      <OficinaVista elegido={elegido} claveDelViaje={claveDelViaje} alElegir={elegir} />
      <ApuntarRapido hayPanel={elegido !== undefined} />
      <PanelDeDepartamento elegido={elegido} alCerrar={() => elegir(undefined)} />
      <AvisoDeGuardado />
      <AvisoDeConexion />
      <FundidoDesdeLaOscuridad />
    </main>
  );
}

function adelantarLoHabitual(cliente: QueryClient): void {
  adelantarLasTareas(cliente).catch(seVolveraAPedirAlAbrirlo);
}

function seVolveraAPedirAlAbrirlo(): void {}

function FundidoDesdeLaOscuridad() {
  return (
    <div
      aria-hidden
      className="sobre-cristal pointer-events-none fixed inset-0 z-50 hidden animate-aclarar bg-pared motion-safe:dark:block"
    />
  );
}
