import { redactarError } from '../api/contar-fallos';
import { CampoConAviso } from '../formularios/CampoConAviso';
import { CampoDelCodigo } from '../formularios/CampoDelCodigo';
import { Button } from '../interfaz/button';
import type { useFormularioDelPrimerCodigo } from './useFormularioDelPrimerCodigo';

interface PropiedadesFormularioDelPrimerCodigo {
  formulario: ReturnType<typeof useFormularioDelPrimerCodigo>;
}

export function FormularioDelPrimerCodigo({ formulario }: PropiedadesFormularioDelPrimerCodigo) {
  const { control, enviar, estaEnviando, haFallado, errorDelCodigo, errorGeneral } = formulario;

  return (
    <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
      <CampoConAviso aviso={errorGeneral ? redactarError(errorGeneral) : undefined}>
        <CampoDelCodigo
          control={control}
          name="codigo"
          etiquetaOculta
          error={errorDelCodigo}
          estaComprobando={estaEnviando}
          haFallado={haFallado}
          alCompletar={() => enviar()}
        />
      </CampoConAviso>
      <Button type="submit" estaCargando={estaEnviando}>
        {estaEnviando ? 'Comprobando…' : 'Comprobar el código'}
      </Button>
    </form>
  );
}
