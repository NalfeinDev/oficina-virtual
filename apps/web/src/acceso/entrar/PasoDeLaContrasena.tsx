import { useState } from 'react';
import { Link } from 'react-router';

import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { Button } from '../../compartido/interfaz/button';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import { elegirSaludo } from './saludos';
import type { useFormularioDeContrasena } from './useFormularioDeContrasena';

const HA_CADUCADO =
  'Ha pasado un rato o ha habido varios fallos con el código. Escribe otra vez tu contraseña y seguimos.';

interface PropiedadesPasoDeLaContrasena {
  formulario: ReturnType<typeof useFormularioDeContrasena>;
  haCaducado: boolean;
}

export function PasoDeLaContrasena({ formulario, haCaducado }: PropiedadesPasoDeLaContrasena) {
  const { register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const [saludo] = useState(() => elegirSaludo(Math.random()));
  const fallo = elegirFalloDePantalla(error);
  if (fallo) {
    return (
      <PaginaDeError {...fallo} alPulsar={olvidarError}>
        {fallo.fallo === 'demasiadosIntentos' && <HeOlvidadoLaContrasena />}
      </PaginaDeError>
    );
  }

  const aviso = haCaducado ? HA_CADUCADO : undefined;
  return (
    <MarcoDeAcceso {...saludo}>
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-1">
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
          <CampoContrasena
            etiqueta="Contraseña"
            autoComplete="current-password"
            error={errors.contrasena?.message}
            {...register('contrasena')}
          />
        </CampoConAviso>
        <Button type="submit" estaCargando={estaEnviando}>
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
      className="flex min-h-toque items-center self-center rounded-base text-base font-bold text-principal underline decoration-2 underline-offset-4 outline-principal hover:text-principal-pulsado focus-visible:outline-3"
    >
      He olvidado la contraseña
    </Link>
  );
}
