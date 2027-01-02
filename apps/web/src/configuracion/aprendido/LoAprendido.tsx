import { Filas } from '../../compartido/filas/Filas';
import { FilaDeAccion } from '../../compartido/filas/FilaDeAccion';
import { FilaDeDato } from '../../compartido/filas/FilaDeDato';
import { Grupo } from '../../compartido/filas/Grupo';
import {
  useCuantasPalabras,
  useOlvidarLoAprendido,
} from '../../funcionalidades/tareas/aprendido.consultas';
import { DialogoDeConfirmar } from '../seguridad/DialogoDeConfirmar';
import { useConfirmar } from '../seguridad/useConfirmar';

const AVISOS = [
  'Kiro dejará de recordar con quién prefieres cada cosa.',
  'Tus tareas se quedan como están.',
];

export function LoAprendido() {
  const cuantas = useCuantasPalabras();
  const { titulo, preguntar, dialogo } = useConfirmar(useOlvidarLoAprendido());

  return (
    <Grupo
      titulo="Lo que Kiro ha aprendido"
      descripcion="Con quién va cada cosa que apuntas."
      refDelTitulo={titulo}
    >
      <Filas>
        <FilaDeDato nombre={contarLasPalabras(cuantas)} />
        {cuantas !== undefined && cuantas > 0 && (
          <FilaDeAccion alPulsar={() => preguntar(cuantas)}>Olvidarlo todo</FilaDeAccion>
        )}
      </Filas>
      <DialogoDeConfirmar
        {...dialogo}
        titulo="¿Olvidar todo lo aprendido?"
        tituloEnMovil="¿Olvidarlo todo?"
        deQue={undefined}
        avisos={AVISOS}
        boton="Olvidarlo todo"
      />
    </Grupo>
  );
}

function contarLasPalabras(cuantas: number | undefined): string {
  if (cuantas === undefined) return 'Un momento…';
  if (cuantas === 0) return 'Todavía nada';
  return cuantas === 1 ? '1 palabra' : `${cuantas} palabras`;
}
