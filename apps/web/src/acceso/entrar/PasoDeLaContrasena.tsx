import { elegirFalloDePantalla } from '../../compartido/api/contar-fallos';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { useFocoDentro } from '../../compartido/asomado/useFocoDentro';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { CamposDeEntrar } from './CamposDeEntrar';
import { HeOlvidadoLaContrasena } from './HeOlvidadoLaContrasena';
import type { useFormularioDeContrasena } from './useFormularioDeContrasena';
import type { MotivoDeEntrar } from './usePasoDeEntrar';

interface PropiedadesPasoDeLaContrasena {
  formulario: ReturnType<typeof useFormularioDeContrasena>;
  motivo: MotivoDeEntrar | undefined;
  alEscribir: () => void;
}

export function PasoDeLaContrasena(propiedades: PropiedadesPasoDeLaContrasena) {
  const { error, olvidarError } = propiedades.formulario;
  const fallo = elegirFalloDePantalla(error);
  if (fallo) {
    return (
      <PaginaDeError {...fallo} alPulsar={olvidarError}>
        {fallo.fallo === 'demasiadosIntentos' && <HeOlvidadoLaContrasena />}
      </PaginaDeError>
    );
  }

  return <FormularioDeContrasena {...propiedades} />;
}

function FormularioDeContrasena(propiedades: PropiedadesPasoDeLaContrasena) {
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();

  return (
    <MarcoDeAcceso
      titulo="Tu oficina te espera"
      frase="Entra y vemos qué hay para hoy."
      asomado={
        <PersonajeAsomado
          personaje="kiro-asomado"
          tapado="kiro-sinmirar"
          debeTaparse={tieneElFoco}
        />
      }
    >
      <CamposDeEntrar {...propiedades} alrededorDeLaContrasena={vigilarElFoco} />
      <HeOlvidadoLaContrasena />
    </MarcoDeAcceso>
  );
}
