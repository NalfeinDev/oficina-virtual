import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from 'cn';

const buttonVariants = cva(
  'inline-flex min-h-toque shrink-0 cursor-pointer items-center justify-center gap-3 rounded-control text-sm font-bold outline-tinta transition-colors select-none focus-visible:outline-3 disabled:cursor-default disabled:opacity-60',
  {
    variants: {
      variant: {
        principal: 'bg-tinta text-superficie hover:bg-tinta-suave focus-visible:outline-offset-2',
        flotante:
          'bg-superficie text-tinta shadow-superficie hover:bg-fondo focus-visible:outline-offset-2',
        suave: 'text-tinta hover:bg-fondo focus-visible:-outline-offset-3',
      },
      size: {
        texto: 'px-4',
        icono: 'w-toque',
      },
    },
    defaultVariants: { variant: 'principal', size: 'texto' },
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
