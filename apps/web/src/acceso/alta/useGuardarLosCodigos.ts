import { useEffect, useState } from 'react';

import { NOMBRE_DEL_ARCHIVO, redactarArchivo } from './archivo-de-codigos';

export function useGuardarLosCodigos(codigos: string[], alAcabar: () => void) {
  const [estanGuardados, setEstanGuardados] = useState(false);
  const [haQueridoSeguir, setHaQueridoSeguir] = useState(false);

  useEffect(() => {
    if (estanGuardados) return undefined;
    const avisarAntesDeSalir = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener('beforeunload', avisarAntesDeSalir);
    return () => window.removeEventListener('beforeunload', avisarAntesDeSalir);
  }, [estanGuardados]);

  function descargar() {
    const direccion = URL.createObjectURL(new Blob([redactarArchivo(codigos)]));
    const enlace = document.createElement('a');
    enlace.href = direccion;
    enlace.download = NOMBRE_DEL_ARCHIVO;
    enlace.click();
    URL.revokeObjectURL(direccion);
  }

  function seguir() {
    setHaQueridoSeguir(true);
    if (estanGuardados) alAcabar();
  }

  return {
    estanGuardados,
    cambiarSiEstanGuardados: () => setEstanGuardados(!estanGuardados),
    faltaGuardarlos: haQueridoSeguir && !estanGuardados,
    descargar,
    seguir,
  };
}
