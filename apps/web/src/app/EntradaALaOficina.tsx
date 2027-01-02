import { PaginaEntrar } from '../acceso/entrar/PaginaEntrar';
import { importarLaOficina } from './importar-la-oficina';

export function EntradaALaOficina() {
  return <PaginaEntrar alEscribir={adelantarLaOficina} />;
}

function adelantarLaOficina(): void {
  importarLaOficina().catch(seVolveraAPedirAlAbrirla);
}

function seVolveraAPedirAlAbrirla(): void {}
