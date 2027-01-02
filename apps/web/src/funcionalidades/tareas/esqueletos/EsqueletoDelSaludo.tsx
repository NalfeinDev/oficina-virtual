import { Hueco } from '../../../compartido/esqueletos/Hueco';

export function EsqueletoDelSaludo() {
  return (
    <span className="flex h-18 flex-col justify-between py-1">
      <Hueco className="h-4 w-1/2" />
      <Hueco className="h-4 w-full" />
      <Hueco className="h-4 w-2/3" />
    </span>
  );
}
