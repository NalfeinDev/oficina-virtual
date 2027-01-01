import { FormularioDelCodigo } from '../entrar/FormularioDelCodigo';
import { FRASES_DEL_CODIGO } from '../entrar/frases-del-codigo';
import { useFormularioDelCodigo } from '../entrar/useFormularioDelCodigo';

interface PropiedadesVolverConElCodigo {
  alEntrar: () => void;
  volverALaContrasena: (porqueHaCaducado: boolean) => void;
}

export function VolverConElCodigo({ alEntrar, volverALaContrasena }: PropiedadesVolverConElCodigo) {
  const formulario = useFormularioDelCodigo({
    irALaOficina: alEntrar,
    contarQueHaUsadoUnCodigo: alEntrar,
    avisarDeQueHaCaducado: () => volverALaContrasena(true),
  });

  return (
    <>
      <p className="text-center text-lg leading-6 font-bold md:text-base">
        {FRASES_DEL_CODIGO[formulario.medio]}
      </p>
      <FormularioDelCodigo formulario={formulario} alVolver={() => volverALaContrasena(false)} />
    </>
  );
}
