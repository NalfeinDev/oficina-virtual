import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import { LoaderCircle } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-3 rounded-base font-bold outline-principal transition-colors select-none focus-visible:outline-3 data-disabled:cursor-default motion-reduce:transition-none',
  {
    variants: {
      variant: {
        principal:
          'min-h-control bg-principal text-lg text-superficie hover:bg-principal-encima focus-visible:outline-offset-3 active:bg-principal-pulsado data-disabled:not-aria-busy:bg-apagado data-disabled:not-aria-busy:text-tinta-suave',
        flotante:
          'min-h-toque bg-superficie text-base text-tinta shadow-superficie hover:bg-principal-suave focus-visible:outline-offset-2 data-disabled:text-tinta-suave',
        suave:
          'min-h-toque text-base text-principal hover:bg-principal-suave focus-visible:-outline-offset-3 active:text-principal-pulsado data-disabled:text-tinta-suave',
      },
      size: {
        texto: 'px-5',
        icono: 'w-toque',
      },
    },
    defaultVariants: { variant: 'principal', size: 'texto' },
  },
);

type PropiedadesButton = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & { estaCargando?: boolean };

export function Button({
  className,
  variant,
  size,
  estaCargando = false,
  disabled,
  children,
  ...props
}: PropiedadesButton) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || estaCargando}
      aria-busy={estaCargando || undefined}
      {...props}
    >
      {estaCargando && (
        <LoaderCircle aria-hidden className="size-5 animate-spin motion-reduce:hidden" />
      )}
      {children}
    </ButtonPrimitive>
  );
}
