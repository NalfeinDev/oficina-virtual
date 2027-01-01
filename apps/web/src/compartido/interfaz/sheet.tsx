import { Dialog as SheetPrimitive } from '@base-ui/react/dialog';
import { cn } from 'cn';

export function Sheet(props: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root {...props} />;
}

export function SheetClose(props: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

export function SheetContent({ className, ...props }: SheetPrimitive.Popup.Props) {
  return (
    <SheetPrimitive.Portal>
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          'fixed z-50 flex flex-col overflow-hidden rounded-base bg-superficie text-tinta shadow-superficie outline-tinta transition-[translate,opacity,max-height] duration-900 ease-camara focus-visible:outline-3 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none',
          'inset-x-margen bottom-margen data-ending-style:translate-y-full data-starting-style:translate-y-full',
          'lateral:top-margen lateral:bottom-auto lateral:left-auto lateral:max-h-[calc(100dvh-2rem)] lateral:data-ending-style:translate-x-full lateral:data-ending-style:translate-y-0 lateral:data-starting-style:translate-x-full lateral:data-starting-style:translate-y-0',
          className,
        )}
        {...props}
      />
    </SheetPrimitive.Portal>
  );
}

export function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn('text-xl leading-6 font-extrabold', className)}
      {...props}
    />
  );
}

export function SheetDescription({ className, ...props }: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn('text-base', className)}
      {...props}
    />
  );
}
