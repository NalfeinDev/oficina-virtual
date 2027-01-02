import { redactarError } from '../../compartido/api/contar-fallos';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { CampoDelCodigo } from '../../compartido/formularios/CampoDelCodigo';
import { Casilla } from '../../compartido/formularios/Casilla';
import { Button } from '../../compartido/interfaz/button';
import { BotonDeEntrar } from './BotonDeEntrar';
import type { useFormularioDelCodigo } from './useFormularioDelCodigo';

const CAMBIAR_DE_MEDIO = {
  movil: 'No tengo el móvil',
  recuperacion: 'Usar el móvil',
} as const;

interface PropiedadesFormularioDelCodigo {
  formulario: ReturnType<typeof useFormularioDelCodigo>;
  alVolver: () => void;
}

export function FormularioDelCodigo({ formulario, alVolver }: PropiedadesFormularioDelCodigo) {
  const { control, register, errors, enviar, estaEnviando, error, olvidarError } = formulario;

  return (
    <>
      <form noValidate onSubmit={enviar} className="flex flex-col gap-4">
        <Casilla etiqueta="No pedirme el código aquí durante 30 días" {...register('confiar')} />
        <CampoConAviso aviso={error ? redactarError(error) : undefined}>
          <CampoDelCodigo
            control={control}
            name="codigo"
            medio={formulario.medio}
            etiquetaOculta
            error={errors.codigo?.message}
            estaComprobando={estaEnviando}
            haFallado={formulario.haFallado}
            alCompletar={() => enviar()}
          />
        </CampoConAviso>
        <BotonDeEntrar estaEnviando={estaEnviando} error={error} olvidarError={olvidarError} />
      </form>
      <div className="flex flex-col items-center md:grid md:grid-cols-2 md:items-stretch md:gap-2">
        <Button variant="suave" className="md:px-2" onClick={formulario.cambiarDeMedio}>
          {CAMBIAR_DE_MEDIO[formulario.medio]}
        </Button>
        <Button variant="suave" className="md:px-2" onClick={alVolver}>
          Volver
        </Button>
      </div>
    </>
  );
}
