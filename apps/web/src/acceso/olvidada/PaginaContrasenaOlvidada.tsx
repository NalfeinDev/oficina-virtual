import { zodResolver } from '@hookform/resolvers/zod';
import { esquemaContrasenaOlvidada } from '@oficina/contratos/acceso/cuenta';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { Campo } from '../../compartido/formularios/Campo';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Button } from '../../compartido/interfaz/button';
import { usePedirOtraContrasena } from '../acceso.consultas';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { TextoSegunAncho } from '../../compartido/composicion/TextoSegunAncho';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';

export function PaginaContrasenaOlvidada() {
  const navegar = useNavigate();
  const volverAEntrar = () => void navegar('/entrar');
  const { register, handleSubmit, setFocus, formState } = useForm({
    resolver: zodResolver(esquemaContrasenaOlvidada),
    defaultValues: { correo: '' },
  });
  const { errors } = formState;
  const { mutate, isPending, isSuccess, error, reset } = usePedirOtraContrasena();
  const enviar = handleSubmit((datos) => mutate(datos, { onError: () => setFocus('correo') }));

  if (isSuccess) return <PaginaDeError fallo="correoEnviado" alPulsar={volverAEntrar} />;
  const fallo = elegirFalloDePantalla(error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={reset} />;

  return (
    <MarcoDeAcceso
      titulo={
        <TextoSegunAncho enMovil="Contraseña olvidada" enOrdenador="¿Has olvidado la contraseña?" />
      }
      frase="Nos pasa a todos. Dime tu correo y te mando un enlace para elegir otra."
      asomado={<PersonajeAsomado personaje="kiro-asomado" />}
    >
      <form
        noValidate
        onSubmit={(evento) => void enviar(evento)}
        className="flex flex-col gap-4 md:gap-6"
      >
        <CampoConAviso aviso={error ? redactarError(error) : undefined}>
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
        </CampoConAviso>
        <Button type="submit" estaCargando={isPending}>
          {isPending ? 'Enviando…' : 'Enviarme el enlace'}
        </Button>
      </form>
      <Button variant="suave" className="self-center" onClick={volverAEntrar}>
        Volver a entrar
      </Button>
    </MarcoDeAcceso>
  );
}
