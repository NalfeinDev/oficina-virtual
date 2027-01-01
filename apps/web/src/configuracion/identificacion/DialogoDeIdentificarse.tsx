import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '../../compartido/interfaz/alert-dialog';
import { FormularioDeIdentificarse } from './FormularioDeIdentificarse';

interface PropiedadesDialogoDeIdentificarse {
  estaAbierto: boolean;
  alTerminar: (seHaIdentificado: boolean) => void;
}

export function DialogoDeIdentificarse({
  estaAbierto,
  alTerminar,
}: PropiedadesDialogoDeIdentificarse) {
  return (
    <AlertDialog open={estaAbierto} onOpenChange={() => alTerminar(false)}>
      <AlertDialogContent>
        <AlertDialogTitle>Confirma que eres tú</AlertDialogTitle>
        <AlertDialogDescription className="text-tinta-suave">
          Es un cambio importante. Después tienes 5 minutos sin que te lo vuelva a pedir.
        </AlertDialogDescription>
        <FormularioDeIdentificarse
          alIdentificarse={() => alTerminar(true)}
          alCancelar={() => alTerminar(false)}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}
