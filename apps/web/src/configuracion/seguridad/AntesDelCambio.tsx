import type { ReactNode } from 'react';

import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Button } from '../../compartido/interfaz/button';
import { useVolverAConfiguracion } from './useVolverAConfiguracion';

interface PropiedadesAntesDelCambio {
  titulo: string;
  frase: string;
  aviso: string | undefined;
  boton: string;
  estaCargando: boolean;
  alSeguir: () => void;
  children: ReactNode;
}

export function AntesDelCambio({
  titulo,
  frase,
  aviso,
  boton,
  estaCargando,
  alSeguir,
  children,
}: PropiedadesAntesDelCambio) {
  const { cancelar } = useVolverAConfiguracion();

  return (
    <MarcoDeAcceso titulo={titulo} frase={frase} enfocaElTitulo>
      <div className="flex flex-col gap-2 text-base leading-6">{children}</div>
      <AvisoDelFormulario mensaje={aviso} />
      <Button className="mt-2" estaCargando={estaCargando} onClick={alSeguir}>
        {boton}
      </Button>
      <Button variant="suave" onClick={cancelar}>
        Cancelar
      </Button>
    </MarcoDeAcceso>
  );
}
