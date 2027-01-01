import { useEffect } from 'react';

import { elegirFalloDePantalla, redactarError } from '../../../compartido/api/contar-fallos';
import { PersonajeAsomado } from '../../../compartido/asomado/PersonajeAsomado';
import { useFocoDentro } from '../../../compartido/asomado/useFocoDentro';
import { MarcoDeAcceso } from '../../../compartido/composicion/MarcoDeAcceso';
import { PaginaDeError } from '../../../compartido/errores/PaginaDeError';
import { CampoConAviso } from '../../../compartido/formularios/CampoConAviso';
import { CampoContrasenaNueva } from '../../../compartido/formularios/CampoContrasenaNueva';
import { CorreoParaElGestor } from '../../../compartido/formularios/CorreoParaElGestor';
import { useFormularioDeContrasenaNueva } from '../../../compartido/formularios/useFormularioDeContrasenaNueva';
import { Button } from '../../../compartido/interfaz/button';
import { useSesion } from '../../../funcionalidades/sesion/sesion.consultas';
import { useCambiarContrasena } from '../seguridad.consultas';
import { useVolverAConfiguracion } from '../useVolverAConfiguracion';

export function PaginaCambiarContrasena() {
  const { cancelar, contarQueEstaHecho } = useVolverAConfiguracion();
  const { data: sesion } = useSesion();
  const cambio = useCambiarContrasena(() => contarQueEstaHecho('contrasena'));
  const formulario = useFormularioDeContrasenaNueva(cambio);
  const { control, enviar, setFocus, estaEnviando, errorGeneral } = formulario;
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  useEffect(() => setFocus('contrasena'), [setFocus]);

  const fallo = elegirFalloDePantalla(errorGeneral);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={cambio.reset} />;

  return (
    <MarcoDeAcceso
      titulo="Cambia tu contraseña"
      frase="Aquí sigues dentro. En los demás sitios habrá que volver a entrar."
      asomado={
        <PersonajeAsomado
          personaje="kiro-asomado"
          tapado="kiro-sinmirar"
          debeTaparse={tieneElFoco}
        />
      }
    >
      <form
        noValidate
        onSubmit={(evento) => void enviar(evento)}
        className="flex flex-col gap-4 md:gap-6"
      >
        {sesion && <CorreoParaElGestor correo={sesion.correo} />}
        <CampoConAviso aviso={errorGeneral ? redactarError(errorGeneral) : undefined}>
          <div {...vigilarElFoco}>
            <CampoContrasenaNueva
              control={control}
              name="contrasena"
              error={formulario.errorDeLaContrasena}
              estaEnviando={estaEnviando}
            />
          </div>
        </CampoConAviso>
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Guardando…' : 'Cambiar la contraseña'}
        </Button>
      </form>
      <Button variant="suave" onClick={cancelar}>
        Cancelar
      </Button>
    </MarcoDeAcceso>
  );
}
