import { MarcoDeAjustes } from '../compartido/composicion/MarcoDeAjustes';
import { BotonDeSalir } from './BotonDeSalir';
import { DesdeDondeHasEntrado } from './seguridad/accesos/DesdeDondeHasEntrado';
import { TuLlave } from './seguridad/TuLlave';

export function PaginaConfiguracion() {
  return (
    <MarcoDeAjustes
      titulo="Seguridad"
      volver={{ a: '/', texto: 'Volver a la oficina' }}
      accion={<BotonDeSalir />}
    >
      <TuLlave />
      <DesdeDondeHasEntrado />
    </MarcoDeAjustes>
  );
}
