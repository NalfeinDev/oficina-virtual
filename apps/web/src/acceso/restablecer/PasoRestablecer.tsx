import { elegirFalloDePantalla, redactarError } from '../../compartido/api/contar-fallos';
import { PaginaDeError } from '../../compartido/errores/PaginaDeError';
import { AvisoDelFormulario } from '../../compartido/formularios/AvisoDelFormulario';
import { CampoContrasenaNueva } from '../../compartido/formularios/CampoContrasenaNueva';
import { Button } from '../../compartido/interfaz/button';
import { PersonajeAsomado } from '../../compartido/asomado/PersonajeAsomado';
import { useFocoDentro } from '../../compartido/asomado/useFocoDentro';
import { CampoDelCodigo } from '../../compartido/formularios/CampoDelCodigo';
import { MarcoDeAcceso } from '../../compartido/composicion/MarcoDeAcceso';
import { EnlaceQueNoVale } from './EnlaceQueNoVale';
import { useFormularioDeRestablecer } from './useFormularioDeRestablecer';

const AYUDAS = {
  movil: 'Está en tu aplicación de códigos.',
  recuperacion: 'Uno de los diez que guardaste. Cada uno vale una sola vez.',
} as const;

const CAMBIAR_DE_MEDIO = {
  movil: '¿Sin el móvil? Usa uno de recuperación',
  recuperacion: 'Usar el código del móvil',
} as const;

interface PropiedadesPasoRestablecer {
  secreto: string;
  alTerminar: () => void;
}

export function PasoRestablecer({ secreto, alTerminar }: PropiedadesPasoRestablecer) {
  const formulario = useFormularioDeRestablecer(secreto, alTerminar);
  const { tieneElFoco, vigilarElFoco } = useFocoDentro();
  const { control, medio, estaEnviando, errorGeneral } = formulario;
  const fallo = elegirFalloDePantalla(errorGeneral);
  if (fallo?.fallo === 'enlaceQueNoVale') return <EnlaceQueNoVale />;
  if (fallo) return <PaginaDeError {...fallo} alPulsar={formulario.olvidarError} />;

  return (
    <MarcoDeAcceso
      titulo="Elige otra contraseña"
      frase="La nueva, un código y listo."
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
        onSubmit={(evento) => void formulario.enviar(evento)}
        className="flex flex-col gap-4"
      >
        <div {...vigilarElFoco}>
          <CampoContrasenaNueva
            control={control}
            name="contrasena"
            error={formulario.errorDeLaContrasena}
            estaEnviando={estaEnviando}
          />
        </div>
        <div className="flex flex-col">
          <CampoDelCodigo
            control={control}
            name="codigo"
            medio={medio}
            ayuda={AYUDAS[medio]}
            error={formulario.errorDelCodigo}
            estaComprobando={estaEnviando}
            haFallado={formulario.haFallado}
          />
          <AvisoDelFormulario mensaje={errorGeneral ? redactarError(errorGeneral) : undefined} />
          <Button
            variant="suave"
            className="-mx-4 self-start max-md:mt-2"
            onClick={formulario.cambiarDeMedio}
          >
            {CAMBIAR_DE_MEDIO[medio]}
          </Button>
        </div>
        <Button type="submit" estaCargando={estaEnviando}>
          {estaEnviando ? 'Guardando…' : 'Cambiar la contraseña'}
        </Button>
      </form>
    </MarcoDeAcceso>
  );
}
