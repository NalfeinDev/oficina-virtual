import { MarcoDeAjustes } from '../compartido/composicion/MarcoDeAjustes';
import { LoAprendido } from './aprendido/LoAprendido';
import { Apariencia } from './apariencia/Apariencia';
import { BotonDeSalir } from './BotonDeSalir';
import { DesdeDondeHasEntrado } from './seguridad/accesos/DesdeDondeHasEntrado';
import { TuLlave } from './seguridad/TuLlave';

export function PaginaConfiguracion() {
  return (
    <MarcoDeAjustes
      titulo="Configuración"
      volver={{ a: '/', texto: 'Volver a la oficina' }}
      accion={<BotonDeSalir />}
    >
      <Apariencia />
      <LoAprendido />
      <TuLlave />
      <DesdeDondeHasEntrado />
    </MarcoDeAjustes>
  );
}
