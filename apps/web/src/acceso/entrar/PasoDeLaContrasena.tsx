import { Link } from 'react-router';

import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { Button } from '../../compartido/interfaz/button';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import type { useFormularioDeContrasena } from './useFormularioDeContrasena';

const HA_CADUCADO =
  'Ha pasado un rato o ha habido varios fallos con el código. Escribe otra vez tu contraseña y seguimos.';

interface PropiedadesPasoDeLaContrasena {
  formulario: ReturnType<typeof useFormularioDeContrasena>;
  haCaducado: boolean;
}

export function PasoDeLaContrasena({ formulario, haCaducado }: PropiedadesPasoDeLaContrasena) {
  const { register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const fallo = elegirFalloDePantalla(error);
  if (fallo) {
    return (
      <PaginaDeError {...fallo} alPulsar={olvidarError}>
        {fallo.fallo === 'demasiadosIntentos' && (
          <div className="px-5 pb-3">
            <HeOlvidadoLaContrasena />
          </div>
        )}
      </PaginaDeError>
    );
  }

  const aviso = haCaducado ? HA_CADUCADO : undefined;
  return (
    <MarcoDeAcceso
      titulo="Entrar en la oficina"
      frase="¡Hola! Dime quién eres y te abro la puerta."
    >
      <AvisoDelFormulario mensaje={error ? redactarError(error) : aviso} />
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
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
        <CampoContrasena
          etiqueta="Contraseña"
          autoComplete="current-password"
          error={errors.contrasena?.message}
          {...register('contrasena')}
        />
        <Button type="submit" disabled={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Entrar'}
        </Button>
      </form>
      <HeOlvidadoLaContrasena />
    </MarcoDeAcceso>
  );
}

function HeOlvidadoLaContrasena() {
  return (
    <Link
      to="/contrasena-olvidada"
      className="flex min-h-toque items-center justify-center rounded-control text-sm font-bold underline outline-tinta focus-visible:outline-3"
    >
      He olvidado la contraseña
    </Link>
  );
}
