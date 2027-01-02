import { type ComponentType, lazy } from 'react';

import { traerTrozo } from './traer-trozo';

export function cargarAparte<Propiedades extends object>(
  importar: () => Promise<ComponentType<Propiedades>>,
): ComponentType<Propiedades> {
  const preparar = () =>
    lazy<ComponentType<Propiedades>>(async () => ({
      default: await traerTrozo(importar, olvidar),
    }));
  const olvidar = () => {
    Pagina = preparar();
  };
  let Pagina = preparar();

  return function PaginaAparte(propiedades) {
    return <Pagina {...propiedades} />;
  };
}
