import type { ReactNode } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { TextoQueCrece } from '../ficha/TextoQueCrece';
import { MAXIMO_DE_LA_DESCRIPCION } from '../tarea';
import { Etiquetas } from './Etiquetas';
import type { useApuntar } from './useApuntar';

interface PropiedadesLoQueSeApunta {
  apuntado: ReturnType<typeof useApuntar>;
  linea: ReactNode;
  conDetalles?: boolean;
  enGlobo?: boolean;
}

export function LoQueSeApunta({
  apuntado,
  linea,
  conDetalles = true,
  enGlobo = false,
}: PropiedadesLoQueSeApunta) {
  return (
    <>
      <div className="border-b border-borde-campo/40 transition-colors has-focus-visible:border-principal motion-reduce:transition-none">
        {linea}
        {conDetalles && (
          <TextoQueCrece
            esCorta
            aria-label="Descripción"
            placeholder="Añadir una descripción"
            maxLength={MAXIMO_DE_LA_DESCRIPCION}
            className="text-base leading-6"
            value={apuntado.descripcion}
            onChange={({ target }) => apuntado.describir(target.value)}
          />
        )}
      </div>
      {conDetalles && (
        <Etiquetas
          key={apuntado.ultima?.id}
          nueva={apuntado.nueva}
          hoy={apuntado.hoy}
          enGlobo={enGlobo}
          alCorregir={apuntado.corregir}
        >
          <Button type="submit" variant="compacto" size="opcion" className="ml-auto">
            Apuntar
          </Button>
        </Etiquetas>
      )}
    </>
  );
}
