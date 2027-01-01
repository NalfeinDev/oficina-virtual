import type { ComponentProps, SubmitEvent } from 'react';
import { flushSync } from 'react-dom';

import { TextoSegunAncho } from '../../compartido/composicion/TextoSegunAncho';
import { BotonConEspera } from '../../compartido/errores/BotonConEspera';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { CampoDelCodigo } from '../../compartido/formularios/CampoDelCodigo';
import { CorreoParaElGestor } from '../../compartido/formularios/CorreoParaElGestor';
import { Button } from '../../compartido/interfaz/button';
import { useSesion } from '../../funcionalidades/sesion/sesion.consultas';
import { redactarFallo } from '../redactar-fallo';
import { useFormularioDeIdentificarse } from './useFormularioDeIdentificarse';

const CAMBIAR_DE_MEDIO = {
  movil: { enMovil: 'No tengo el móvil', enOrdenador: '¿Sin el móvil? Usa uno de recuperación' },
  recuperacion: { enMovil: 'Usar el móvil', enOrdenador: 'Usar el código del móvil' },
} as const;

export type Paso = 'contrasena' | 'codigo' | 'todo';

interface PropiedadesFormularioDeIdentificarse {
  paso?: Paso;
  cambiarDePaso?: (paso: Paso) => void;
  vigilarElFoco?: ComponentProps<'div'>;
  alIdentificarse: () => void;
  alCancelar?: () => void;
}

export function FormularioDeIdentificarse({
  paso = 'todo',
  cambiarDePaso,
  vigilarElFoco,
  alIdentificarse,
  alCancelar,
}: PropiedadesFormularioDeIdentificarse) {
  const { data: sesion } = useSesion();
  const formulario = useFormularioDeIdentificarse({
    alIdentificarse,
    antesDeVolverALaContrasena: () => flushSync(() => cambiarDePaso?.('contrasena')),
  });
  const { control, register, medio, enviar, estaEnviando, esperaEnSegundos } = formulario;
  const aviso = redactarFallo(formulario.errorGeneral);
  const seEnviaSolo = paso === 'codigo' && medio === 'movil' && !aviso;

  const seguir = async (evento: SubmitEvent) => {
    evento.preventDefault();
    if (!(await formulario.comprobarLaContrasena())) return;
    formulario.olvidarError();
    flushSync(() => cambiarDePaso?.('codigo'));
    formulario.irAlCodigo();
  };

  return (
    <form
      noValidate
      onSubmit={paso === 'contrasena' ? (evento) => void seguir(evento) : enviar}
      className="flex flex-col gap-4 md:mt-2"
    >
      {sesion && <CorreoParaElGestor correo={sesion.correo} />}
      {paso !== 'codigo' && (
        <CampoConAviso aviso={paso === 'contrasena' ? aviso : undefined}>
          <div {...vigilarElFoco}>
            <CampoContrasena
              etiqueta="Tu contraseña de ahora"
              autoComplete="current-password"
              readOnly={estaEnviando}
              error={formulario.errorDeLaContrasena}
              {...register('contrasena')}
            />
          </div>
        </CampoConAviso>
      )}
      {paso === 'contrasena' && <Button type="submit">Seguir</Button>}
      {paso !== 'contrasena' && (
        <>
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
            <AvisoDelFormulario mensaje={aviso} />
            <Button
              variant="suave"
              className="self-center max-md:mt-2 md:-mx-4 md:self-start"
              onClick={formulario.cambiarDeMedio}
            >
              <TextoSegunAncho {...CAMBIAR_DE_MEDIO[medio]} />
            </Button>
          </div>
          <div className="flex flex-col gap-2">
            {esperaEnSegundos && (
              <BotonConEspera
                texto="Volver a probar"
                esperaEnSegundos={esperaEnSegundos}
                alPulsar={formulario.olvidarError}
              />
            )}
            {!esperaEnSegundos && !seEnviaSolo && (
              <Button type="submit" estaCargando={estaEnviando}>
                {estaEnviando ? 'Comprobando…' : 'Confirmar'}
              </Button>
            )}
            {alCancelar && (
              <Button variant="suave" onClick={alCancelar}>
                Cancelar
              </Button>
            )}
          </div>
        </>
      )}
    </form>
  );
}
