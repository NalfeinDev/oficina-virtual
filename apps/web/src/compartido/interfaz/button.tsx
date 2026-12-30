import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const buttonVariants = cva(
  'inline-flex min-h-toque shrink-0 cursor-pointer items-center justify-center gap-3 rounded-control text-sm font-bold text-tinta outline-tinta transition-colors select-none hover:bg-fondo focus-visible:outline-3',
  {
    variants: {
      variant: {
        flotante: 'bg-superficie shadow-superficie focus-visible:outline-offset-2',
        suave: 'focus-visible:-outline-offset-3',
      },
      size: {
        texto: 'px-4',
        icono: 'w-toque',
      },
    },
    defaultVariants: { variant: 'flotante', size: 'texto' },
  },
);

type PropiedadesButton = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, size, ...props }: PropiedadesButton) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
