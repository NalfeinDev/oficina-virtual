import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { CampoConAviso } from '../../compartido/formularios/CampoConAviso';
import { Campo } from '../../compartido/formularios/Campo';
import { Casilla } from '../../compartido/formularios/Casilla';
import { Button } from '../../compartido/interfaz/button';
import { CIFRAS_GRANDES } from '../cifras-grandes';
import { MarcoDeAcceso } from '../MarcoDeAcceso';
import { KiroAsomado } from './kiro/KiroAsomado';
import type { usePasoDeEntrar } from './usePasoDeEntrar';
import { useFormularioDelCodigo } from './useFormularioDelCodigo';

const DEL_MOVIL = {
  frase: 'Ya casi estás. Solo me falta el código de tu móvil.',
  etiqueta: 'Código de 6 cifras',
  ayuda: 'Está en tu aplicación de códigos y cambia cada 30 segundos.',
  cambiar: 'No tengo el móvil',
  campo: {
    inputMode: 'numeric',
    autoComplete: 'one-time-code',
    className: CIFRAS_GRANDES,
  },
} as const;

const DE_RECUPERACION = {
  frase: 'No pasa nada, para eso están los códigos que guardaste.',
  etiqueta: 'Código de recuperación',
  ayuda: 'Uno de los diez que guardaste al empezar. Cada uno vale una sola vez.',
  cambiar: 'Usar el código del móvil',
  campo: {
    inputMode: 'text',
    autoComplete: 'off',
    className: 'min-h-18 text-2xl font-bold tracking-wider',
  },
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
    <MarcoDeAcceso titulo="Confirma que eres tú" frase={medio.frase} asomado={<KiroAsomado />}>
      <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-2">
        <CampoConAviso aviso={error ? redactarError(error) : undefined}>
          <Campo
            etiqueta={medio.etiqueta}
            ayuda={medio.ayuda}
            type="text"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            error={errors.codigo?.message}
            {...medio.campo}
            {...register('codigo')}
          />
        </CampoConAviso>
        <Casilla etiqueta="Confiar en este dispositivo durante 30 días" {...register('confiar')} />
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Comprobando…' : 'Entrar'}
        </Button>
      </form>
      <div className="-mx-5 flex flex-wrap justify-between">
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
