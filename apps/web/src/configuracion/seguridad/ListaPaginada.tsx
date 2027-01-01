import type { ReactNode } from 'react';

import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Button } from '../../compartido/interfaz/button';
import { Paginacion } from '../../compartido/paginacion/Paginacion';
import { redactarFallo } from '../redactar-fallo';
import { usePonerAlDia } from './seguridad.consultas';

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
}

export function ListaPaginada<Elemento extends { id: string }>({
  etiqueta,
  datos,
  error,
  alCambiarDePagina,
  renderElemento,
}: PropiedadesListaPaginada<Elemento>) {
  if (!datos) {
    return error ? (
      <FalloDeLaLista error={error} />
    ) : (
      <output className="text-base">Un momento…</output>
    );
  }

  return (
    <>
      {error && <FalloDeLaLista error={error} />}
      <ul aria-label={etiqueta} className="flex flex-col divide-y divide-tinta/15 empty:hidden">
        {datos.elementos.map((elemento) => (
          <li key={elemento.id}>{renderElemento(elemento)}</li>
        ))}
      </ul>
      <Paginacion
        etiqueta={`Páginas de ${etiqueta.toLowerCase()}`}
        pagina={datos.pagina}
        totalPaginas={datos.totalPaginas}
        alCambiar={alCambiarDePagina}
      />
    </>
  );
}

function FalloDeLaLista({ error }: { error: Error }) {
  const ponerAlDia = usePonerAlDia();

  return (
    <div className="flex flex-col items-start gap-2">
      <AvisoDelFormulario mensaje={redactarFallo(error)} />
      <Button variant="suave" className="-mx-5" onClick={() => void ponerAlDia()}>
        Reintentar
      </Button>
    </div>
  );
}
