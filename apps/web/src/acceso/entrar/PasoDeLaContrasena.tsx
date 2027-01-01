import { Link } from 'react-router';

import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { useFocoDentro } from '../../compartido/asomado/useFocoDentro';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { BotonDeEntrar } from './BotonDeEntrar';
import type { useFormularioDeContrasena } from './useFormularioDeContrasena';

const MOTIVOS = {
  pasoCaducado:
    'Ha pasado un rato o ha habido varios fallos con el código. Escribe otra vez tu contraseña y seguimos.',
  sesionCerrada:
    'Esta sesión se ha cerrado desde otro sitio, al cambiar la contraseña o por varios fallos al confirmar quién eres. Entra otra vez y seguimos.',
} as const;

interface PropiedadesPasoDeLaContrasena {
  formulario: ReturnType<typeof useFormularioDeContrasena>;
  motivo: keyof typeof MOTIVOS | undefined;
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

function FormularioDeContrasena({ formulario, motivo, alEscribir }: PropiedadesPasoDeLaContrasena) {
  const { register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  const aviso = motivo && MOTIVOS[motivo];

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
      <form
        noValidate
        onInput={alEscribir}
        onSubmit={(evento) => void enviar(evento)}
        className="flex flex-col gap-4 md:gap-6 md:justo:gap-4"
      >
        <Campo
          etiqueta="Correo"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={errors.correo?.message}
          {...register('correo')}
        />
        <CampoConAviso aviso={error ? redactarError(error) : aviso}>
          <div {...vigilarElFoco}>
            <CampoContrasena
              etiqueta="Contraseña"
              autoComplete="current-password"
              error={errors.contrasena?.message}
              {...register('contrasena')}
            />
          </div>
        </CampoConAviso>
        <BotonDeEntrar estaEnviando={estaEnviando} error={error} olvidarError={olvidarError} />
      </form>
      <HeOlvidadoLaContrasena />
    </MarcoDeAcceso>
  );
}

function HeOlvidadoLaContrasena() {
  return (
    <Link
      to="/contrasena-olvidada"
      className="flex min-h-toque items-center self-center rounded-base text-base font-bold text-principal underline decoration-2 underline-offset-4 outline-principal hover:text-principal-pulsado focus-visible:outline-3"
    >
      He olvidado la contraseña
    </Link>
  );
}
