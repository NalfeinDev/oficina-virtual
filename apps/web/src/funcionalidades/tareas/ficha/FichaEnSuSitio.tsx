import { Dialog, DialogContent } from '../../../compartido/interfaz/dialog';
import { use } from 'react';

import { ContextoDeMover } from '../mover/ContextoDeMover';
import { useFicha } from '../useFicha';
import { leerLaSerie } from '../datos/repetidas';
import { FichaDeTarea } from './FichaDeTarea';

export function FichaEnSuSitio({ aPantallaCompleta = false }: { aPantallaCompleta?: boolean }) {
  const { tarea } = useFicha();
  const { devolverElFoco } = use(ContextoDeMover);
  const ficha = tarea && <FichaDeTarea key={leerLaSerie(tarea.id)} tarea={tarea} />;
  if (!aPantallaCompleta) return ficha && <div className="absolute inset-0 z-10">{ficha}</div>;

  return (
    <Dialog open={tarea !== undefined}>
      <DialogContent forma="pantalla" aria-label="La tarea" finalFocus={devolverElFoco}>
        {ficha}
      </DialogContent>
    </Dialog>
  );
}
