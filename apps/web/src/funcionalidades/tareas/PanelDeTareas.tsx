import { Tabs } from '@base-ui/react/tabs';
import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import type { ReactNode } from 'react';

import { useMomento } from '../../compartido/fechas/useMomento';
import { ContextoDelPanel } from './ContextoDelPanel';
import { Hoy } from './hoy/Hoy';
import { AlgunDia } from './lista/AlgunDia';
import { Proximas } from './lista/Proximas';
import { useTareas } from './tareas.consultas';
import { useMarcarTareas } from './useMarcarTareas';
import { useNoPerderElFoco } from './useNoPerderElFoco';

const PESTANAS = ['Hoy', 'Próximas', 'Algún día'] as const;

interface PropiedadesPanelDeTareas {
  departamento: Departamento;
  alApuntar: () => void;
}

export function PanelDeTareas({ departamento, alApuntar }: PropiedadesPanelDeTareas) {
  const { dia: hoy } = useMomento();
  const todas = useTareas();
  const marcado = useMarcarTareas();
  const contenedor = useNoPerderElFoco();
  const esLaPortada = departamento === 'coordinacion';
  const tareas = esLaPortada ? todas : todas.filter((una) => una.departamento === departamento);
  return (
    <ContextoDelPanel value={{ departamento, hoy, alApuntar, ...marcado }}>
      <Tabs.Root defaultValue="Hoy" className="pb-4 outline-none md:px-2" {...contenedor}>
        <Tabs.List aria-label="Tareas" className="grid grid-cols-3 px-2 pb-2 md:pt-2">
          {PESTANAS.map((nombre) => (
            <Tabs.Tab
              key={nombre}
              value={nombre}
              className="min-h-toque cursor-pointer rounded-pequenio text-base font-medium text-tinta-suave outline-principal hover:bg-campo focus-visible:outline-3 focus-visible:-outline-offset-3 data-active:bg-principal-suave data-active:text-principal"
            >
              {nombre}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <Pestana nombre="Hoy">
          <Hoy tareas={tareas} hoy={hoy} celebrando={marcado.celebrando} />
        </Pestana>
        <Pestana nombre="Próximas">
          <Proximas tareas={tareas} hoy={hoy} />
        </Pestana>
        <Pestana nombre="Algún día">
          <AlgunDia tareas={tareas} />
        </Pestana>
      </Tabs.Root>
    </ContextoDelPanel>
  );
}

interface PropiedadesPestana {
  nombre: (typeof PESTANAS)[number];
  children: ReactNode;
}

function Pestana({ nombre, children }: PropiedadesPestana) {
  return (
    <Tabs.Panel value={nombre} tabIndex={-1} className="flex flex-col gap-8 pt-2 outline-none">
      {children}
    </Tabs.Panel>
  );
}
