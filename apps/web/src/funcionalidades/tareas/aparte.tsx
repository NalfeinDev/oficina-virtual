import { ConEsqueleto } from '../../compartido/esqueletos/ConEsqueleto';
import { cargarAparte } from '../../compartido/trozos/cargar-aparte';
import { EsqueletoDelMes } from './esqueletos/EsqueletoDelMes';

export const PanelAparte = cargarAparte(
  async () => (await import('./PanelDeTareas')).PanelDeTareas,
);

export const GloboDeApuntarAparte = cargarAparte(
  async () => (await import('./apuntar/GloboDeApuntar')).GloboDeApuntar,
);

const MesAparte = cargarAparte(async () => (await import('./mes/PaginaDelMes')).PaginaDelMes);

export function PaginaDelMesConEsqueleto() {
  return (
    <ConEsqueleto esqueleto={<EsqueletoDelMes />}>
      <MesAparte />
    </ConEsqueleto>
  );
}

export async function adelantarLasTareas(): Promise<void> {
  await PanelAparte.adelantar();
  await GloboDeApuntarAparte.adelantar();
  await import('./mover/motor');
  await MesAparte.adelantar();
}
