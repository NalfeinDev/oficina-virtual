import { Globo } from '../../../compartido/interfaz/globo';
import { FormularioDeApuntar } from './FormularioDeApuntar';
import { useApuntar } from './useApuntar';

export interface PropiedadesGloboDeApuntar {
  estaAbierto: boolean;
  origen: HTMLElement | null;
  alCerrar: () => void;
}

export function GloboDeApuntar({ estaAbierto, origen, alCerrar }: PropiedadesGloboDeApuntar) {
  const apuntado = useApuntar();
  const cerrar = () => {
    apuntado.olvidarLaUltima();
    alCerrar();
  };

  return (
    <Globo
      etiqueta="Apuntar"
      lado="arriba"
      estaAbierto={estaAbierto}
      origen={origen}
      alCerrar={cerrar}
      devolverElFoco={() => origen}
    >
      <FormularioDeApuntar apuntado={apuntado} alCerrar={cerrar} />
    </Globo>
  );
}
