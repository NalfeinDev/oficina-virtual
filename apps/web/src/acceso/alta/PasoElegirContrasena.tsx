import type { AltaAbierta } from '@oficina/contratos/acceso/alta';

import { redactarError } from '../../compartido/api/contar-fallos';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { CampoContrasenaNueva } from '../../compartido/formularios/CampoContrasenaNueva';
import { CorreoParaElGestor } from '../../compartido/formularios/CorreoParaElGestor';
import { Button } from '../../compartido/interfaz/button';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { useFocoDentro } from '../../compartido/asomado/useFocoDentro';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { NumeroDePaso } from './NumeroDePaso';
import type { useFormularioDeContrasenaNueva } from '../../compartido/formularios/useFormularioDeContrasenaNueva';

const SE_HA_RECARGADO =
  'La página se ha recargado. Elige otra vez la contraseña y seguimos. Si ya habías añadido la oficina a tu aplicación de códigos, bórrala de allí: te daré una clave nueva.';

interface PropiedadesPasoElegirContrasena {
  cuenta: AltaAbierta | undefined;
  formulario: ReturnType<typeof useFormularioDeContrasenaNueva>;
}

export function PasoElegirContrasena({ cuenta, formulario }: PropiedadesPasoElegirContrasena) {
  const { control, enviar, estaEnviando, errorDeLaContrasena, errorGeneral } = formulario;
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  const aviso = cuenta ? undefined : SE_HA_RECARGADO;

  return (
    <MarcoDeAcceso
      encabezado={<NumeroDePaso paso={1} />}
      titulo="Elige tu contraseña"
      frase={`¡Qué alegría verte${cuenta ? `, ${cuenta.nombre}` : ''}! Son tres pasos.`}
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
        <div className="flex flex-col gap-4">
          {cuenta && <TuCuenta correo={cuenta.correo} />}
          <CampoConAviso aviso={errorGeneral ? redactarError(errorGeneral) : aviso}>
            <div {...vigilarElFoco}>
              <CampoContrasenaNueva
                control={control}
                name="contrasena"
                etiqueta="Contraseña"
                error={errorDeLaContrasena}
                estaEnviando={estaEnviando}
              />
            </div>
          </CampoConAviso>
        </div>
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Guardando…' : 'Seguir'}
        </Button>
      </form>
    </MarcoDeAcceso>
  );
}

function TuCuenta({ correo }: { correo: string }) {
  return (
    <div className="text-base leading-6">
      <p className="break-words text-tinta-suave">
        Tu cuenta: <span className="text-tinta">{correo}</span>
      </p>
      <CorreoParaElGestor correo={correo} />
    </div>
  );
}
