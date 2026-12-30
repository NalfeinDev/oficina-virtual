import type { Departamento } from '@oficina/contratos/departamentos/departamento';
import { type RefObject, useEffect, useRef, useState } from 'react';

export function usePanelDeDepartamento(elegido: Departamento | undefined) {
  const [ultimoElegido, setUltimoElegido] = useState(elegido);
  if (elegido && elegido !== ultimoElegido) setUltimoElegido(elegido);
  const panel = useRef<HTMLDivElement>(null);
  const origenDelFoco = useRef<HTMLElement>(null);

  useEffect(() => {
    const destino = elegido !== undefined && decidirFocoAlAbrir(panel, origenDelFoco);
    if (destino) destino.focus();
  }, [elegido]);

  return {
    departamento: ultimoElegido,
    panel,
    focoAlAbrir: () => decidirFocoAlAbrir(panel, origenDelFoco),
    focoAlCerrar: () => decidirFocoAlCerrar(panel, origenDelFoco),
  };
}

type Referencia = RefObject<HTMLElement | null>;

function decidirFocoAlAbrir(panel: Referencia, origenDelFoco: Referencia): HTMLElement | false {
  const conFoco = document.activeElement;
  if (!panel.current || !(conFoco instanceof HTMLElement)) return false;
  if (panel.current.contains(conFoco)) return false;
  origenDelFoco.current = conFoco;
  return conFoco.matches('a, button') && panel.current;
}

function decidirFocoAlCerrar(panel: Referencia, origenDelFoco: Referencia): HTMLElement | false {
  const estaEnElPanel = panel.current?.contains(document.activeElement) ?? false;
  return estaEnElPanel && (origenDelFoco.current ?? false);
}
