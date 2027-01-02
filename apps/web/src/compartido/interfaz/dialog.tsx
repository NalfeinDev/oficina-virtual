import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from 'cn';

const FORMAS = {
  centro:
    'inset-x-margen top-margen mx-auto max-h-[calc(100dvh-2rem)] max-w-110 rounded-cristal p-6 md:top-24 md:max-h-[calc(100dvh-7rem)] bajo:top-margen bajo:max-h-[calc(100dvh-2rem)]',
  hoja: 'inset-x-0 bottom-0 max-h-[calc(100dvh-4rem)] rounded-t-cristal p-4 pb-6',
  pantalla: 'inset-0',
} as const;

export function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

export function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close {...props} />;
}

interface PropiedadesDialogContent extends DialogPrimitive.Popup.Props {
  forma?: keyof typeof FORMAS;
}

export function DialogContent({ className, forma = 'centro', ...props }: PropiedadesDialogContent) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        forceRender={forma === 'hoja'}
        className="fixed inset-0 z-50 bg-telon/45"
      />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          'sobre-cristal barra-fina fixed z-50 flex flex-col gap-4 overflow-y-auto bg-superficie text-base text-tinta shadow-superficie outline-none dark:scheme-dark',
          FORMAS[forma],
          className,
        )}
        {...props}
      />
    </DialogPrimitive.Portal>
  );
}

export function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return <DialogPrimitive.Title className={cn('text-2xl font-extrabold', className)} {...props} />;
}
