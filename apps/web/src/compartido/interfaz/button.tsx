import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';
import { LoaderCircle } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-bold outline-principal transition-colors select-none focus-visible:outline-3 data-disabled:cursor-default motion-reduce:transition-none',
  {
    variants: {
      variant: {
        principal:
          'min-h-control bg-principal text-lg text-superficie hover:bg-principal-encima focus-visible:outline-offset-3 active:bg-principal-pulsado data-disabled:not-aria-busy:bg-apagado data-disabled:not-aria-busy:text-tinta-suave',
        compacto:
          'min-h-11 bg-principal text-base text-superficie hover:bg-principal-encima focus-visible:outline-offset-2 active:bg-principal-pulsado',
        flotante:
          'min-h-toque bg-superficie text-base text-principal shadow-superficie dark:border dark:border-filo hover:bg-principal-suave focus-visible:outline-offset-2 data-disabled:text-tinta-suave',
        ligero:
          'min-h-11 text-base font-medium text-principal hover:bg-principal-suave focus-visible:-outline-offset-3 active:text-principal-pulsado data-disabled:text-tinta-suave',
        contorno:
          'min-h-11 border border-borde-campo text-base font-medium text-principal hover:bg-principal-suave focus-visible:-outline-offset-3 active:text-principal-pulsado aria-expanded:border-principal aria-expanded:bg-principal-suave aria-pressed:border-principal aria-pressed:bg-principal-suave',
        suave:
          'min-h-toque text-base text-principal hover:bg-principal-suave focus-visible:-outline-offset-3 active:text-principal-pulsado data-disabled:text-tinta-suave',
        fila: 'min-h-control text-base font-medium text-principal hover:bg-principal-suave focus-visible:-outline-offset-3 active:text-principal-pulsado data-disabled:text-tinta-suave',
      },
      size: {
        texto: 'rounded-base px-6',
        icono: 'w-toque rounded-base',
        enCampo: 'min-w-toque rounded-medio px-2',
        fila: 'w-full shrink justify-start px-4 py-2 text-left',
        accion: 'px-4',
        opcion: 'rounded-medio px-4',
        enLista: 'justify-start rounded-pequenio px-2',
      },
    },
    compoundVariants: [{ variant: ['suave', 'ligero'], size: 'texto', className: 'px-4' }],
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
