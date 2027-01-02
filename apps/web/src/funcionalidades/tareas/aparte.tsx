import { ConEsqueleto } from '../../compartido/esqueletos/ConEsqueleto';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { cargarAparte } from '../../compartido/trozos/cargar-aparte';
import type { QueryClient } from '@tanstack/react-query';
import { GUARDADAS } from './guardar/guardadas.consultas';
import { AvisoDeGuardado } from './guardar/AvisoDeGuardado';
import { LimiteDeTareas } from './guardar/LimiteDeTareas';
import { EsqueletoDelMes } from './esqueletos/EsqueletoDelMes';

export const PanelAparte = cargarAparte(
  async () => (await import('./PanelDeTareas')).PanelDeTareas,
);

export const BarraAparte = cargarAparte(
  async () => (await import('./apuntar/BarraDeApuntar')).BarraDeApuntar,
);

const MesAparte = cargarAparte(async () => (await import('./mes/PaginaDelMes')).PaginaDelMes);

export function PaginaDelMesConEsqueleto() {
  return (
    <LimiteDeTareas renderAlternativa={(fallo) => <PaginaDeError {...fallo} />}>
      <ConEsqueleto esqueleto={<EsqueletoDelMes />}>
        <MesAparte />
      </ConEsqueleto>
      <AvisoDeGuardado />
    </LimiteDeTareas>
  );
}

export async function adelantarLasTareas(cliente: QueryClient): Promise<void> {
  await cliente.prefetchQuery(GUARDADAS);
  await PanelAparte.adelantar();
  await BarraAparte.adelantar();
  await import('./mover/motor');
  await MesAparte.adelantar();
}
