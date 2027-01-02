import { Hueco } from '../../../compartido/esqueletos/Hueco';

export function EsqueletoDelSaludo() {
  return (
    <span className="flex h-12 flex-col justify-between py-1">
      <Hueco className="h-4 w-1/2" />
      <Hueco className="h-4 w-full" />
    </span>
  );
}
