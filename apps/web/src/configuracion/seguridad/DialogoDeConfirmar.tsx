import type { RefObject } from 'react';

import { TextoSegunAncho } from '../../compartido/composicion/TextoSegunAncho';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '../../compartido/interfaz/alert-dialog';
import { Button } from '../../compartido/interfaz/button';
import { redactarFallo } from '../redactar-fallo';

export interface PropiedadesDialogoDeConfirmar {
  titulo: string;
  tituloEnMovil: string;
  deQue: string | undefined;
  avisos: string[];
  boton: string;
  estaAbierto: boolean;
  estaCargando: boolean;
  error: Error | null;
  focoAlTerminar: RefObject<HTMLElement | null> | undefined;
  alConfirmar: () => void;
  alCerrar: () => void;
}

export function DialogoDeConfirmar({
  titulo,
  tituloEnMovil,
  deQue,
  avisos,
  boton,
  estaAbierto,
  estaCargando,
  error,
  focoAlTerminar,
  alConfirmar,
  alCerrar,
}: PropiedadesDialogoDeConfirmar) {
  return (
    <AlertDialog open={estaAbierto} onOpenChange={alCerrar}>
      <AlertDialogContent finalFocus={focoAlTerminar}>
        <AlertDialogTitle>
          <TextoSegunAncho enMovil={tituloEnMovil} enOrdenador={titulo} />
        </AlertDialogTitle>
        <AlertDialogDescription render={<div className="flex flex-col gap-2" />}>
          {deQue && <p className="text-lg font-extrabold md:hidden">{deQue}</p>}
          {avisos.map((aviso) => (
            <p key={aviso}>{aviso}</p>
          ))}
        </AlertDialogDescription>
        <AvisoDelFormulario mensaje={redactarFallo(error)} />
        <div className="mt-2 flex flex-col gap-2">
          <Button estaCargando={estaCargando} onClick={alConfirmar}>
            {boton}
          </Button>
          <Button variant="suave" onClick={alCerrar}>
            Cancelar
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
