import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog';
import { cn } from 'cn';

export function AlertDialog(props: AlertDialogPrimitive.Root.Props) {
  return <AlertDialogPrimitive.Root {...props} />;
}

export function AlertDialogContent({ className, ...props }: AlertDialogPrimitive.Popup.Props) {
  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-telon/45" />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        className={cn(
          'sobre-cristal fixed inset-x-margen bottom-margen z-50 mx-auto flex max-h-[calc(100dvh-2rem)] max-w-110 flex-col gap-4 overflow-y-auto rounded-cristal bg-superficie p-6 text-base text-tinta shadow-superficie outline-none md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:mx-0 md:w-[min(27.5rem,calc(100vw-2rem))] md:max-w-none md:-translate-1/2 lateral:p-8 dark:scheme-dark',
          className,
        )}
        {...props}
      />
    </AlertDialogPrimitive.Portal>
  );
}

export function AlertDialogTitle({ className, ...props }: AlertDialogPrimitive.Title.Props) {
  return (
    <AlertDialogPrimitive.Title
      className={cn('text-2xl font-extrabold md:text-balance', className)}
      {...props}
    />
  );
}

export function AlertDialogDescription(props: AlertDialogPrimitive.Description.Props) {
  return <AlertDialogPrimitive.Description {...props} />;
}
