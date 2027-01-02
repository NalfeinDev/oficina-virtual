import { cn } from 'cn';
import { X } from 'lucide-react';
import { useRef } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from '../../../compartido/interfaz/dialog';
import { BotonDeApuntar } from './BotonDeApuntar';
import { FormularioDeApuntar } from './FormularioDeApuntar';
import { useApuntar } from './useApuntar';
import { useTeclaDeApuntar } from './useTeclaDeApuntar';

interface PropiedadesApuntarRapido {
  estaAbierto: boolean;
  hayPanel: boolean;
  alAbrirOCerrar: (estaAbierto: boolean) => void;
}

export function ApuntarRapido({ estaAbierto, hayPanel, alAbrirOCerrar }: PropiedadesApuntarRapido) {
  const apuntado = useApuntar();
  const campo = useRef<HTMLInputElement>(null);
  const abrir = () => alAbrirOCerrar(true);
  useTeclaDeApuntar(abrir);

  return (
    <>
      <BotonDeApuntar
        className={cn(
          'fixed right-margen bottom-margen z-20 transition-[translate] duration-900 ease-camara motion-reduce:transition-none',
          hayPanel &&
            'max-lateral:-translate-y-[calc(var(--spacing-alto-panel)+1rem)] lateral:-translate-x-[calc(var(--spacing-ancho-panel)+1rem)]',
        )}
        alPulsar={abrir}
      />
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
    </>
  );
}
