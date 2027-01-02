import { QueryErrorResetBoundary } from '@tanstack/react-query';
import type { ComponentProps, ReactNode } from 'react';

import { describirFallo } from '../../../compartido/api/contar-fallos';
import { ErrorDeApi } from '../../../compartido/api/error-de-api';
import { LimiteDeError } from '../../../compartido/errores/LimiteDeError';
import type { PantallaDeError } from '../../../compartido/errores/PantallaDeError';

interface PropiedadesLimiteDeTareas {
  children: ReactNode;
  renderAlternativa: (fallo: ComponentProps<typeof PantallaDeError>) => ReactNode;
}

export function LimiteDeTareas({ children, renderAlternativa }: PropiedadesLimiteDeTareas) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <LimiteDeError
          renderAlternativa={(reintentar, error) =>
            renderAlternativa({
              ...(error instanceof ErrorDeApi ? describirFallo(error) : { fallo: 'despacho' }),
              alPulsar: () => {
                reset();
                reintentar();
              },
            })
          }
        >
          {children}
        </LimiteDeError>
      )}
    </QueryErrorResetBoundary>
  );
}
