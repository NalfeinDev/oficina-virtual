import type { HTMLAttributes } from 'react';

import { redactarError } from '../../compartido/api/contar-fallos';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { BotonDeEntrar } from './BotonDeEntrar';
import type { useFormularioDeContrasena } from './useFormularioDeContrasena';
import type { MotivoDeEntrar } from './usePasoDeEntrar';

const MOTIVOS: Record<MotivoDeEntrar, string> = {
  pasoCaducado:
    'Ha pasado un rato o ha habido varios fallos con el código. Escribe otra vez tu contraseña y seguimos.',
};

interface PropiedadesCamposDeEntrar {
  formulario: ReturnType<typeof useFormularioDeContrasena>;
  motivo: MotivoDeEntrar | undefined;
  alEscribir?: () => void;
  alrededorDeLaContrasena?: HTMLAttributes<HTMLDivElement>;
}

export function CamposDeEntrar({
  formulario,
  motivo,
  alEscribir,
  alrededorDeLaContrasena,
}: PropiedadesCamposDeEntrar) {
  const { register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const aviso = motivo && MOTIVOS[motivo];

  return (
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
        <div {...alrededorDeLaContrasena}>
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
  );
}
