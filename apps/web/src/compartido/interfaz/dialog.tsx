import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { cn } from 'cn';

export function Dialog(props: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root {...props} />;
}

export function DialogClose(props: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close {...props} />;
}

export function DialogContent({ className, ...props }: DialogPrimitive.Popup.Props) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-telon/45" />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          'sobre-cristal barra-fina fixed inset-x-margen top-margen z-50 mx-auto flex max-h-[calc(100dvh-2rem)] max-w-110 flex-col gap-4 overflow-y-auto rounded-cristal bg-superficie p-6 text-base text-tinta shadow-superficie outline-none md:top-24 md:max-h-[calc(100dvh-7rem)] bajo:top-margen bajo:max-h-[calc(100dvh-2rem)] dark:scheme-dark',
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
