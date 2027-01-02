import { ConEsqueleto } from '../../compartido/esqueletos/ConEsqueleto';
import { cargarAparte } from '../../compartido/trozos/cargar-aparte';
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
    <ConEsqueleto esqueleto={<EsqueletoDelMes />}>
      <MesAparte />
    </ConEsqueleto>
  );
}

export async function adelantarLasTareas(): Promise<void> {
  await PanelAparte.adelantar();
  await BarraAparte.adelantar();
  await import('./mover/motor');
  await MesAparte.adelantar();
}
