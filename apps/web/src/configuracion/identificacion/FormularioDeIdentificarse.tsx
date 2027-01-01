import { BotonConEspera } from '../../compartido/errores/BotonConEspera';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { CampoDelCodigo } from '../../compartido/formularios/CampoDelCodigo';
import { CorreoParaElGestor } from '../../compartido/formularios/CorreoParaElGestor';
import { Button } from '../../compartido/interfaz/button';
import { useSesion } from '../../funcionalidades/sesion/sesion.consultas';
import { redactarFallo } from '../redactar-fallo';
import { useFormularioDeIdentificarse } from './useFormularioDeIdentificarse';

const CAMBIAR_DE_MEDIO = {
  movil: '¿Sin el móvil? Usa uno de recuperación',
  recuperacion: 'Usar el código del móvil',
} as const;

interface PropiedadesFormularioDeIdentificarse {
  alIdentificarse: () => void;
  alCancelar: () => void;
}

export function FormularioDeIdentificarse({
  alIdentificarse,
  alCancelar,
}: PropiedadesFormularioDeIdentificarse) {
  const { data: sesion } = useSesion();
  const formulario = useFormularioDeIdentificarse(alIdentificarse);
  const { control, register, medio, enviar, estaEnviando, esperaEnSegundos } = formulario;

  return (
    <form noValidate onSubmit={enviar} className="mt-2 flex flex-col gap-4">
      {sesion && <CorreoParaElGestor correo={sesion.correo} />}
      <CampoContrasena
        etiqueta="Tu contraseña de ahora"
        autoComplete="current-password"
        readOnly={estaEnviando}
        error={formulario.errorDeLaContrasena}
        {...register('contrasena')}
      />
      <div className="flex flex-col">
        <CampoDelCodigo
          control={control}
          name="codigo"
          medio={medio}
          error={formulario.errorDelCodigo}
          estaComprobando={estaEnviando}
          haFallado={formulario.haFallado}
          alCompletar={() => enviar()}
        />
        <AvisoDelFormulario mensaje={redactarFallo(formulario.errorGeneral)} />
        <Button variant="suave" className="-mx-5 self-start" onClick={formulario.cambiarDeMedio}>
          {CAMBIAR_DE_MEDIO[medio]}
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        {esperaEnSegundos ? (
          <BotonConEspera
            texto="Volver a probar"
            esperaEnSegundos={esperaEnSegundos}
            alPulsar={formulario.olvidarError}
          />
        ) : (
          <Button type="submit" estaCargando={estaEnviando}>
            {estaEnviando ? 'Comprobando…' : 'Confirmar'}
          </Button>
        )}
        <Button variant="suave" onClick={alCancelar}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
