import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

export function useSecretoDelEnlace(ruta: '/alta' | '/restablecer') {
  const { hash } = useLocation();
  const navegar = useNavigate();
  const [secreto, setSecreto] = useState('');
  const secretoDeLaBarra = hash.slice(1);

  if (secretoDeLaBarra && secretoDeLaBarra !== secreto) setSecreto(secretoDeLaBarra);

  useEffect(() => {
    if (hash) void navegar(ruta, { replace: true });
  }, [hash, navegar, ruta]);

  return { secreto, estaEnLaBarra: hash !== '' };
}
