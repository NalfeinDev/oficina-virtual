import { PasoDeLaContrasena } from './PasoDeLaContrasena';
import { PasoDelCodigo } from './PasoDelCodigo';
import { useFormularioDeContrasena } from './useFormularioDeContrasena';
import { usePasoDeEntrar } from './usePasoDeEntrar';

export function PaginaEntrar({ alEscribir }: { alEscribir: () => void }) {
  const { paso, motivo, irAlCodigo, ...destinos } = usePasoDeEntrar();
  const { irALaOficina } = destinos;
  const contrasena = useFormularioDeContrasena({ irAlCodigo, irALaOficina });

  if (paso === 'codigo') return <PasoDelCodigo {...destinos} />;
  return <PasoDeLaContrasena formulario={contrasena} motivo={motivo} alEscribir={alEscribir} />;
}
