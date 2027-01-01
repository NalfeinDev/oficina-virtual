import { LogOut } from 'lucide-react';

import { AvisoDelFormulario } from '../compartido/formularios/AvisoDelFormulario';
import { Button } from '../compartido/interfaz/button';
import { useCerrarSesion } from './useCerrarSesion';

export function BotonDeSalir() {
  const { cerrar, estaCerrando, fallo } = useCerrarSesion();

  return (
    <div className="flex flex-col items-center md:max-w-80 md:items-end">
      <Button variant="contorno" estaCargando={estaCerrando} onClick={cerrar}>
        {!estaCerrando && <LogOut aria-hidden className="size-5" />}
        {estaCerrando ? 'Cerrando…' : 'Cerrar sesión'}
      </Button>
      <AvisoDelFormulario mensaje={fallo} />
    </div>
  );
}
