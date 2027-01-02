import { elegirFalloDePantalla } from '../../compartido/api/contar-fallos';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { FormularioDelCodigo } from './FormularioDelCodigo';
import { FRASES_DEL_CODIGO } from './frases-del-codigo';
import { useFormularioDelCodigo } from './useFormularioDelCodigo';
import type { usePasoDeEntrar } from './usePasoDeEntrar';

type PropiedadesPasoDelCodigo = Pick<
  ReturnType<typeof usePasoDeEntrar>,
  'irALaOficina' | 'contarQueHaUsadoUnCodigo' | 'avisarDeQueHaCaducado' | 'volverALaContrasena'
>;

export function PasoDelCodigo({ volverALaContrasena, ...destinos }: PropiedadesPasoDelCodigo) {
  const formulario = useFormularioDelCodigo(destinos);
  const fallo = elegirFalloDePantalla(formulario.error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={formulario.olvidarError} />;

  return (
    <MarcoDeAcceso
      titulo="Confirma que eres tú"
      frase={FRASES_DEL_CODIGO[formulario.medio]}
      asomado={<PersonajeAsomado personaje="kiro-asomado" />}
    >
      <FormularioDelCodigo formulario={formulario} alVolver={volverALaContrasena} />
    </MarcoDeAcceso>
  );
}
