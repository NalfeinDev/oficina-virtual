import type { Teclado } from './teclado';
import { buscarMovimiento } from './teclas';

const TECLA_DE_VER_TODO = 'Home';

export function escucharTeclado(
  elemento: HTMLElement,
  teclado: Teclado,
  { verTodo, pedirFotograma }: { verTodo: () => void; pedirFotograma: () => void },
): () => void {
  const controlador = new AbortController();
  const { signal } = controlador;

  function alPulsar(evento: KeyboardEvent) {
    if (evento.ctrlKey || evento.altKey || evento.metaKey) return;
    const mover = buscarMovimiento(evento);
    if (!mover && evento.key !== TECLA_DE_VER_TODO) return;

    evento.preventDefault();
    if (mover) teclado.pulsar(evento.code, mover);
    else verTodo();
    pedirFotograma();
  }

  elemento.addEventListener('keydown', alPulsar, { signal });
  elemento.addEventListener('keyup', ({ code }) => teclado.soltar(code), { signal });
  elemento.addEventListener('blur', teclado.soltarTodas, { signal });
  return () => controlador.abort();
}
