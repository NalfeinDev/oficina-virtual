import type { RefObject } from 'react';

import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '../../compartido/interfaz/alert-dialog';
import { Button } from '../../compartido/interfaz/button';
import { redactarFallo } from '../redactar-fallo';

interface PropiedadesDialogoDeConfirmar {
  titulo: string;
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
        <AlertDialogTitle>{titulo}</AlertDialogTitle>
        <AlertDialogDescription render={<div className="flex flex-col gap-2" />}>
          {avisos.map((aviso) => (
            <p key={aviso}>{aviso}</p>
          ))}
        </AlertDialogDescription>
        <AvisoDelFormulario mensaje={redactarFallo(error)} />
        <div className="mt-3 flex flex-col gap-2">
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
