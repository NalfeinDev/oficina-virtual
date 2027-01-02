import { ArrowLeft } from 'lucide-react';

import { Button } from '../../../compartido/interfaz/button';

export function Volver({ desde, alVolver }: { desde: string; alVolver: () => void }) {
  return (
    <div className="-ml-4 flex items-center">
      <Button variant="suave" size="icono" aria-label="Volver" onClick={alVolver}>
        <ArrowLeft aria-hidden className="size-5" />
      </Button>
      <h2 className="text-xl leading-6 font-extrabold">{desde}</h2>
    </div>
  );
}
