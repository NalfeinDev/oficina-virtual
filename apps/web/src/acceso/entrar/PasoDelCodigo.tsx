import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { Campo } from '../../compartido/formularios/Campo';
import { Casilla } from '../../compartido/formularios/Casilla';
import { Button } from '../../compartido/interfaz/button';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import type { usePasoDeEntrar } from './usePasoDeEntrar';
import { useFormularioDelCodigo } from './useFormularioDelCodigo';

const DEL_MOVIL = {
  frase: 'Ya casi estás. Solo me falta el código de tu móvil.',
  etiqueta: 'Código de 6 cifras',
  ayuda: 'Está en tu aplicación de códigos y cambia cada 30 segundos.',
  cambiar: 'No tengo el móvil',
  campo: { inputMode: 'numeric', autoComplete: 'one-time-code' },
} as const;

const DE_RECUPERACION = {
  frase: 'No pasa nada, para eso están los códigos que guardaste.',
  etiqueta: 'Código de recuperación',
  ayuda: 'Uno de los diez que guardaste al empezar. Cada uno vale una sola vez.',
  cambiar: 'Usar el código del móvil',
  campo: { inputMode: 'text', autoComplete: 'off' },
} as const;

type PropiedadesPasoDelCodigo = Pick<
  ReturnType<typeof usePasoDeEntrar>,
  'irALaOficina' | 'avisarDeQueHaCaducado' | 'volverALaContrasena'
>;

export function PasoDelCodigo({ volverALaContrasena, ...destinos }: PropiedadesPasoDelCodigo) {
  const formulario = useFormularioDelCodigo(destinos);
  const { register, errors, enviar, estaEnviando, error, olvidarError } = formulario;
  const fallo = elegirFalloDePantalla(error);
  if (fallo) return <PaginaDeError {...fallo} alPulsar={olvidarError} />;

  const medio = formulario.conRecuperacion ? DE_RECUPERACION : DEL_MOVIL;
  return (
    <MarcoDeAcceso titulo="Confirma que eres tú" frase={medio.frase}>
      <AvisoDelFormulario mensaje={error ? redactarError(error) : undefined} />
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
        <Campo
          etiqueta={medio.etiqueta}
          ayuda={medio.ayuda}
          type="text"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="text-xl tracking-widest"
          error={errors.codigo?.message}
          {...medio.campo}
          {...register('codigo')}
        />
        <Casilla etiqueta="Confiar en este dispositivo durante 30 días" {...register('confiar')} />
        <Button type="submit" disabled={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Entrar'}
        </Button>
      </form>
      <div className="flex flex-wrap justify-between gap-x-2">
        <Button variant="suave" onClick={formulario.cambiarDeMedio}>
          {medio.cambiar}
        </Button>
        <Button variant="suave" onClick={volverALaContrasena}>
          Volver atrás
        </Button>
      </div>
    </MarcoDeAcceso>
  );
}
