import { FilaDeAccion } from '../compartido/filas/FilaDeAccion';
import { AvisoEnLaFila } from './AvisoEnLaFila';
import { useCerrarSesion } from './useCerrarSesion';

export function FilaDeSalir({ children }: { children: string }) {
  const { cerrar, estaCerrando, fallo } = useCerrarSesion();

  return (
    <div>
      <FilaDeAccion estaCargando={estaCerrando} alPulsar={cerrar}>
        {estaCerrando ? 'Cerrando…' : children}
      </FilaDeAccion>
      <AvisoEnLaFila mensaje={fallo} />
    </div>
  );
}
