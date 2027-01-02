import { esquemaEstadoServicio } from '@oficina/contratos/servicio/estado-servicio';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';

import { pedir } from '../../compartido/api/cliente';
import { apuntarConexion, escucharLaConexion, leerConexion } from '../../compartido/api/conexion';

const MS_ENTRE_INTENTOS = 10_000;

export function useConexion(): boolean {
  const hayConexion = useSyncExternalStore(escucharLaConexion, leerConexion);
  const { refetch } = useQuery({
    queryKey: ['conexion'],
    queryFn: ({ signal }) => pedir('/servicio/estado', { esquema: esquemaEstadoServicio, signal }),
    enabled: !hayConexion,
    refetchInterval: MS_ENTRE_INTENTOS,
    retry: false,
    gcTime: 0,
  });

  useEffect(() => {
    const perderla = () => apuntarConexion(false);
    const comprobarla = () => void refetch();
    window.addEventListener('offline', perderla);
    window.addEventListener('online', comprobarla);
    return () => {
      window.removeEventListener('offline', perderla);
      window.removeEventListener('online', comprobarla);
    };
  }, [refetch]);

  return hayConexion;
}
