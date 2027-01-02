import { type ComponentType, lazy, useState } from 'react';

import { traerTrozo } from './traer-trozo';

type PaginaAparte<Propiedades> = ComponentType<Propiedades> & { adelantar: () => Promise<void> };

export function cargarAparte<Propiedades extends object>(
  importar: () => Promise<ComponentType<Propiedades>>,
): PaginaAparte<Propiedades> {
  let yaTraida: ComponentType<Propiedades> | undefined;
  const preparar = () =>
    lazy<ComponentType<Propiedades>>(async () => ({
      default: await traerTrozo(importar, olvidar),
    }));
  const olvidar = () => {
    PorTraer = preparar();
  };
  let PorTraer = preparar();

  function Aparte(propiedades: Propiedades) {
    const [Traida] = useState(() => yaTraida);
    return Traida ? <Traida {...propiedades} /> : <PorTraer {...propiedades} />;
  }

  return Object.assign(Aparte, {
    adelantar: async () => {
      yaTraida = await importar();
    },
  });
}
