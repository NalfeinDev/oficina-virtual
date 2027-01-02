import type { ComponentProps } from 'react';

interface PropiedadesTiradorDelPanel extends ComponentProps<'button'> {
  estaSubido: boolean;
}

export function TiradorDelPanel({ estaSubido, ...acciones }: PropiedadesTiradorDelPanel) {
  return (
    <button
      type="button"
      aria-expanded={estaSubido}
      aria-label="Ver el panel entero"
      className="absolute inset-x-0 top-0 mx-auto flex h-toque w-24 cursor-grab touch-none justify-center rounded-base pt-1 outline-tinta focus-visible:outline-3 focus-visible:-outline-offset-3 md:hidden"
      {...acciones}
    >
      <span className="h-1 w-10 rounded-full bg-tinta-suave" />
    </button>
  );
}
