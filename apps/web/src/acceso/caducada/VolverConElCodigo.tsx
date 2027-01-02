import { FormularioDelCodigo } from '../entrar/FormularioDelCodigo';
import { FRASES_DEL_CODIGO } from '../entrar/frases-del-codigo';
import { useFormularioDelCodigo } from '../entrar/useFormularioDelCodigo';

interface PropiedadesVolverConElCodigo {
  alEntrar: () => void;
  alGastarUnCodigo: () => void;
  alCaducar: () => void;
  alVolver: () => void;
}

export function VolverConElCodigo({
  alEntrar,
  alGastarUnCodigo,
  alCaducar,
  alVolver,
}: PropiedadesVolverConElCodigo) {
  const formulario = useFormularioDelCodigo({
    irALaOficina: alEntrar,
    contarQueHaUsadoUnCodigo: alGastarUnCodigo,
    avisarDeQueHaCaducado: alCaducar,
  });

  return (
    <>
      <p className="text-center text-lg leading-6 font-bold">
        {FRASES_DEL_CODIGO[formulario.medio]}
      </p>
      <FormularioDelCodigo formulario={formulario} alVolver={alVolver} />
    </>
  );
}
