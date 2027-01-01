import type { Departamento } from '@oficina/contratos/departamentos/departamento';

import { LimiteDeError } from '../compartido/errores/LimiteDeError';
import { ListaDeDepartamentos } from './lista/ListaDeDepartamentos';
import { useListaPlegable } from './lista/useListaPlegable';
import { MedidorOpcional } from './medidor/MedidorOpcional';
import { OficinaEn3D } from './OficinaEn3D';
import { OficinaSin3D } from './OficinaSin3D';
import { useTeclaEscape } from './seleccion/useTeclaEscape';

interface PropiedadesOficinaVista {
  elegido: Departamento | undefined;
  claveDelViaje: string;
  alElegir: (departamento: Departamento | undefined) => void;
}

export function OficinaVista({ elegido, claveDelViaje, alElegir }: PropiedadesOficinaVista) {
  const lista = useListaPlegable();
  const verTodo = () => alElegir(undefined);
  useTeclaEscape(verTodo);

  return (
    <div className="relative isolate h-dvh overflow-hidden bg-fondo">
      <ListaDeDepartamentos
        estaAbierta={lista.estaAbierta}
        primerEnlace={lista.primerEnlace}
        alAbrirOPlegar={lista.abrirOPlegar}
      />
      <LimiteDeError
        className="h-full"
        renderAlternativa={(reintentar) => (
          <OficinaSin3D
            hayPanel={elegido !== undefined}
            estaLaListaAbierta={lista.estaAbierta}
            alReintentar={reintentar}
            alVerLosDepartamentos={lista.abrirEIrAlPrimero}
          />
        )}
      >
        <OficinaEn3D
          elegido={elegido}
          claveDelViaje={claveDelViaje}
          barra={lista.barra}
          tapadoALaIzquierda={lista.pixelesOcupados}
          estaLaListaAbierta={lista.estaAbierta}
          alElegir={alElegir}
          alVerTodo={verTodo}
        />
      </LimiteDeError>
      <MedidorOpcional />
    </div>
  );
}
