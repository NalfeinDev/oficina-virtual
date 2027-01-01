import { redactarError } from '../../compartido/api/contar-fallos';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { CampoContrasena } from '../../compartido/formularios/CampoContrasena';
import { Button } from '../../compartido/interfaz/button';
import { BotonDeEntrar } from '../entrar/BotonDeEntrar';
import { useFormularioDeContrasena } from '../entrar/useFormularioDeContrasena';

const HA_CADUCADO_EL_PASO = 'Ha pasado un rato. Escribe otra vez tu contraseña y seguimos.';

interface PropiedadesVolverConLaContrasena {
  correo: string;
  haCaducadoElPaso: boolean;
  irAlCodigo: () => void;
  alEntrar: () => void;
  alNoSerElla: () => void;
}

export function VolverConLaContrasena({
  correo,
  haCaducadoElPaso,
  irAlCodigo,
  alEntrar,
  alNoSerElla,
}: PropiedadesVolverConLaContrasena) {
  const { register, errors, enviar, estaEnviando, error, olvidarError } = useFormularioDeContrasena(
    { correo, irAlCodigo, irALaOficina: alEntrar },
  );
  const aviso = haCaducadoElPaso ? HA_CADUCADO_EL_PASO : undefined;

  return (
    <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
      <Campo
        etiqueta="Correo"
        type="email"
        autoComplete="username"
        readOnly
        className="pr-32"
        boton={
          <Button variant="suave" className="px-3" onClick={alNoSerElla}>
            No soy yo
          </Button>
        }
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
      <BotonDeEntrar estaEnviando={estaEnviando} error={error} olvidarError={olvidarError} />
    </form>
  );
}
