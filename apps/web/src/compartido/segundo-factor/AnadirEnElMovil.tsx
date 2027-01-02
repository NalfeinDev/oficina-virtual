import type { SecretoNuevo } from '@oficina/contratos/acceso/segundo-factor';
import type { ReactNode } from 'react';

import { MarcoDeAcceso } from '../composicion/MarcoDeAcceso';
import { Button } from '../interfaz/button';
import { AnadirAlMovil } from './AnadirAlMovil';
import type { Movil } from './dispositivo';
import { FormularioDelPrimerCodigo } from './FormularioDelPrimerCodigo';
import type { useFormularioDelPrimerCodigo } from './useFormularioDelPrimerCodigo';
import type { PantallasDelMovil } from './usePantallasDelMovil';

export interface PropiedadesAnadirEnElMovil {
  titulo: ReactNode;
  frase: string;
  encabezado?: ReactNode;
  enfocaElTitulo?: boolean | undefined;
  textoDeVolver: string;
  secretoNuevo: SecretoNuevo;
  formulario: ReturnType<typeof useFormularioDelPrimerCodigo>;
  pantallas: PantallasDelMovil;
  movil: Movil;
  alVolver: () => void;
}

export function AnadirEnElMovil({
  titulo,
  frase,
  encabezado,
  textoDeVolver,
  secretoNuevo,
  formulario,
  pantallas,
  alVolver,
  movil,
}: PropiedadesAnadirEnElMovil) {
  if (pantallas.estaEscribiendo) {
    return (
      <MarcoDeAcceso
        key="escribir"
        enfocaElTitulo
        encabezado={encabezado}
        titulo="Escribe el código"
        frase="Las 6 cifras que te salen en la aplicación."
      >
        <FormularioDelPrimerCodigo formulario={formulario} />
        <Button variant="suave" onClick={pantallas.volver}>
          Volver a la clave
        </Button>
      </MarcoDeAcceso>
    );
  }

  return (
    <MarcoDeAcceso
      key="anadir"
      enfocaElTitulo
      encabezado={encabezado}
      titulo={titulo}
      frase={frase}
    >
      <AnadirAlMovil secretoNuevo={secretoNuevo} movil={movil} />
      <Button onClick={pantallas.escribir}>Ya la he añadido</Button>
      <Button variant="suave" onClick={alVolver}>
        {textoDeVolver}
      </Button>
    </MarcoDeAcceso>
  );
}
