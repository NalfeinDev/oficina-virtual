import { use } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { FRASES_DE_LOS_AGENTES, type Hueco } from './frases';

export function Vacio({ hueco }: { hueco: Hueco }) {
  const { departamento, alApuntar } = use(ContextoDelPanel);

  return (
    <div className="flex flex-col items-start gap-2 px-4">
      <p className="text-base leading-6">«{FRASES_DE_LOS_AGENTES[departamento][hueco]}»</p>
      <Button variant="ligero" size="accion" className="-ml-4" onClick={alApuntar}>
        Apuntar algo
      </Button>
    </div>
  );
}
