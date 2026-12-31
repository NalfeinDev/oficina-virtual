import { Download } from 'lucide-react';

import { BotonDeCopiar } from '../../compartido/copiar/BotonDeCopiar';
import { Casilla } from '../../compartido/formularios/Casilla';
import { Button } from '../../compartido/interfaz/button';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import { NumeroDePaso } from './NumeroDePaso';
import { useGuardarLosCodigos } from './useGuardarLosCodigos';

interface PropiedadesPasoGuardarLosCodigos {
  codigos: string[];
  alAcabar: () => void;
}

export function PasoGuardarLosCodigos({ codigos, alAcabar }: PropiedadesPasoGuardarLosCodigos) {
  const { estanGuardados, cambiarSiEstanGuardados, faltaGuardarlos, descargar, seguir } =
    useGuardarLosCodigos(codigos, alAcabar);

  return (
    <MarcoDeAcceso
      titulo="Guarda tus códigos de recuperación"
      frase="¡Tu llave funciona! Lo último: unas copias, por si un día pierdes el móvil."
    >
      <NumeroDePaso paso={3} />
      <p className="text-sm leading-5">
        Con uno de estos códigos podrás entrar sin el móvil. Cada uno vale una sola vez, y
        <strong> no se vuelven a enseñar</strong>. Guárdalos fuera del móvil: en papel o en tu
        ordenador.
      </p>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] gap-x-4 gap-y-1.5 rounded-control bg-fondo p-4 font-mono text-sm">
        {codigos.map((codigo) => (
          <li key={codigo} className="select-all">
            {codigo}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-x-2">
        <BotonDeCopiar texto={codigos.join('\n')} etiqueta="Copiar los códigos" />
        <Button variant="suave" onClick={descargar}>
          <Download aria-hidden className="size-4" />
          Descargar
        </Button>
      </div>
      <Casilla
        etiqueta="Los he guardado en un sitio seguro"
        checked={estanGuardados}
        onChange={cambiarSiEstanGuardados}
        error={faltaGuardarlos ? 'Guárdalos primero y marca la casilla para seguir.' : undefined}
      />
      <Button onClick={seguir}>Ir a la oficina</Button>
    </MarcoDeAcceso>
  );
}
