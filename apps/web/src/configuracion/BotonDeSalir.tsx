import { LogOut } from 'lucide-react';

import { AvisoDelFormulario } from '../compartido/formularios/AvisoDelFormulario';
import { Button } from '../compartido/interfaz/button';
import { useCerrarSesion } from './useCerrarSesion';

export function BotonDeSalir() {
  const { cerrar, estaCerrando, fallo } = useCerrarSesion();

  return (
    <>
      <Button
        variant="ligero"
        estaCargando={estaCerrando}
        className="max-md:-mr-2 max-md:px-2"
        onClick={cerrar}
      >
        {!estaCerrando && <LogOut aria-hidden className="size-5 max-md:hidden" />}
        {estaCerrando ? 'Cerrando…' : 'Cerrar sesión'}
      </Button>
      <div className="basis-full px-4 empty:hidden">
        <AvisoDelFormulario mensaje={fallo} />
      </div>
    </>
  );
}
