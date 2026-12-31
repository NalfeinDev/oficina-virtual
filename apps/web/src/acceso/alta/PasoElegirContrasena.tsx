import type { AltaAbierta } from '@oficina/contratos/acceso/alta';

import { redactarError } from '../../compartido/api/contar-fallos';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { Button } from '../../compartido/interfaz/button';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import { NumeroDePaso } from './NumeroDePaso';
import type { useFormularioDeContrasenaNueva } from './useFormularioDeContrasenaNueva';

const SE_HA_RECARGADO =
  'La página se ha recargado. Elige otra vez la contraseña y seguimos. Si ya habías añadido la oficina a tu aplicación de códigos, bórrala de allí: te daré una clave nueva.';

interface PropiedadesPasoElegirContrasena {
  cuenta: AltaAbierta | undefined;
  formulario: ReturnType<typeof useFormularioDeContrasenaNueva>;
}

export function PasoElegirContrasena({ cuenta, formulario }: PropiedadesPasoElegirContrasena) {
  const { register, enviar, estaEnviando, errorDeLaContrasena, errorGeneral } = formulario;
  const aviso = cuenta ? undefined : SE_HA_RECARGADO;

  return (
    <MarcoDeAcceso
      titulo="Elige tu contraseña"
      frase={`¡Qué alegría verte${cuenta ? `, ${cuenta.nombre}` : ''}! Preparamos tu llave en tres pasos.`}
    >
      <NumeroDePaso paso={1} />
      <AvisoDelFormulario mensaje={errorGeneral ? redactarError(errorGeneral) : aviso} />
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
        {cuenta && (
          <Campo
            etiqueta="Tu correo"
            type="email"
            autoComplete="username"
            readOnly
            value={cuenta.correo}
          />
        )}
        <CampoContrasena
          etiqueta="Contraseña nueva"
          ayuda="Al menos 15 caracteres. Vale una frase que recuerdes, o la que te proponga tu móvil. Guárdala cuando te lo ofrezca."
          autoComplete="new-password"
          error={errorDeLaContrasena}
          {...register('contrasena')}
        />
        <Button type="submit" disabled={estaEnviando}>
          {estaEnviando ? 'Guardando…' : 'Seguir'}
        </Button>
      </form>
    </MarcoDeAcceso>
  );
}
