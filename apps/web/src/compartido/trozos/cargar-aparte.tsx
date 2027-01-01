import { type ComponentType, lazy } from 'react';

import { traerTrozo } from './traer-trozo';

export function cargarAparte(importar: () => Promise<ComponentType>): ComponentType {
  const preparar = () => lazy(async () => ({ default: await traerTrozo(importar, olvidar) }));
  const olvidar = () => {
    Pagina = preparar();
  };
  let Pagina = preparar();

  return function PaginaAparte() {
    return <Pagina />;
  };
}
