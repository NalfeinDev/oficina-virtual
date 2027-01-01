import { Button } from '../interfaz/button';

interface PropiedadesPaginacion {
  etiqueta: string;
  pagina: number;
  totalPaginas: number;
  alCambiar: (pagina: number) => void;
}

export function Paginacion({ etiqueta, pagina, totalPaginas, alCambiar }: PropiedadesPaginacion) {
  if (totalPaginas <= 1 && pagina === 1) return null;
  const anterior = Math.min(pagina - 1, totalPaginas);

  return (
    <nav aria-label={etiqueta} className="-mx-4 flex items-center justify-between">
      <Button variant="suave" disabled={pagina === 1} onClick={() => alCambiar(anterior)}>
        Anterior
      </Button>
      <p className="text-base text-tinta-suave">
        Página {pagina} de {totalPaginas}
      </p>
      <Button
        variant="suave"
        disabled={pagina >= totalPaginas}
        onClick={() => alCambiar(pagina + 1)}
      >
        Siguiente
      </Button>
    </nav>
  );
}
