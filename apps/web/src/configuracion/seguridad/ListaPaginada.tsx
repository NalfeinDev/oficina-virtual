import type { ReactNode } from 'react';

import { Filas } from '../../compartido/filas/Filas';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Button } from '../../compartido/interfaz/button';
import { Paginacion } from '../../compartido/paginacion/Paginacion';
import { redactarFallo } from '../redactar-fallo';
import { usePonerAlDia } from './usePonerAlDia';

interface Pagina<Elemento> {
  elementos: Elemento[];
  pagina: number;
  totalPaginas: number;
}

interface PropiedadesListaPaginada<Elemento> {
  etiqueta: string;
  datos: Pagina<Elemento> | undefined;
  error: Error | null;
  alCambiarDePagina: (pagina: number) => void;
  renderElemento: (elemento: Elemento) => ReactNode;
  filaFinal?: ReactNode;
}

export function ListaPaginada<Elemento extends { id: string }>({
  etiqueta,
  datos,
  error,
  alCambiarDePagina,
  renderElemento,
  filaFinal,
}: PropiedadesListaPaginada<Elemento>) {
  if (!datos) {
    return error ? (
      <FalloDeLaLista error={error} />
    ) : (
      <output className="px-4 text-base">Un momento…</output>
    );
  }

  return (
    <>
      {error && <FalloDeLaLista error={error} />}
      {datos.elementos.length > 0 && (
        <Filas>
          <ul aria-label={etiqueta} className="divide-y divide-tinta/15">
            {datos.elementos.map((elemento) => (
              <li key={elemento.id}>{renderElemento(elemento)}</li>
            ))}
          </ul>
          {filaFinal}
        </Filas>
      )}
      <Paginacion
        etiqueta={`Páginas de ${etiqueta.toLowerCase()}`}
        pagina={datos.pagina}
        totalPaginas={datos.totalPaginas}
        alCambiar={alCambiarDePagina}
      />
    </>
  );
}

export function FalloDeLaLista({ error }: { error: Error }) {
  const ponerAlDia = usePonerAlDia();

  return (
    <div className="flex flex-col items-start gap-2 px-4">
      <AvisoDelFormulario mensaje={redactarFallo(error)} />
      <Button variant="suave" className="-mx-4" onClick={() => void ponerAlDia()}>
        Reintentar
      </Button>
    </div>
  );
}
