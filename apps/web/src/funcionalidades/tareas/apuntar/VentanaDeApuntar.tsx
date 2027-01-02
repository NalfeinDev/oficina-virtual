import { X } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '../../../compartido/interfaz/dialog';
import { FormularioDeApuntar } from './FormularioDeApuntar';
import { useApuntar } from './useApuntar';

export interface PropiedadesVentanaDeApuntar {
  estaAbierto: boolean;
  alAbrirOCerrar: (estaAbierto: boolean) => void;
}

export function VentanaDeApuntar({ estaAbierto, alAbrirOCerrar }: PropiedadesVentanaDeApuntar) {
  const apuntado = useApuntar();
  const campo = useRef<HTMLInputElement>(null);

  return (
    <Dialog
      open={estaAbierto}
      onOpenChange={(abierto) => {
        apuntado.olvidarLaUltima();
        alAbrirOCerrar(abierto);
      }}
    >
      <DialogContent initialFocus={campo}>
        <div className="flex items-center justify-between">
          <DialogTitle>¿Qué apuntamos?</DialogTitle>
          <DialogClose
            render={<Button variant="suave" size="icono" className="-mr-4" aria-label="Cerrar" />}
          >
            <X aria-hidden className="size-5" />
          </DialogClose>
        </div>
        <FormularioDeApuntar campo={campo} {...apuntado} />
      </DialogContent>
    </Dialog>
  );
}
