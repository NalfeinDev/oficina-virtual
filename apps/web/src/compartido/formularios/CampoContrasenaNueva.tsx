import { TextoSegunAncho } from '../composicion/TextoSegunAncho';
import type { ReactNode } from 'react';
import { Check, CircleAlert } from 'lucide-react';
import { useId, useState } from 'react';
import {
  type Control,
  type FieldPath,
  type FieldValues,
  useController,
  useFormState,
} from 'react-hook-form';

import { CampoContrasena } from './CampoContrasena';
import { medirContrasena } from './largo-de-la-contrasena';

interface PropiedadesCampoContrasenaNueva<Datos extends FieldValues> {
  control: Control<Datos>;
  name: FieldPath<Datos>;
  error: string | undefined;
  estaEnviando: boolean;
  etiqueta?: ReactNode;
}

export function CampoContrasenaNueva<Datos extends FieldValues>({
  control,
  name,
  error,
  estaEnviando,
  etiqueta = <TextoSegunAncho enMovil="Contraseña nueva" enOrdenador="Contraseña" />,
}: PropiedadesCampoContrasenaNueva<Datos>) {
  const idDeLaLinea = useId();
  const { field } = useController({ control, name });
  const { submitCount } = useFormState({ control });
  const [envioYaCorregido, setEnvioYaCorregido] = useState<number>();
  const errorVigente = envioYaCorregido === submitCount ? undefined : error;
  const { texto, parteCompleta, esSuficiente } = medirContrasena(field.value);

  return (
    <div>
      <CampoContrasena
        etiqueta={etiqueta}
        autoComplete="new-password"
        readOnly={estaEnviando}
        {...field}
        onChange={(evento) => {
          setEnvioYaCorregido(submitCount);
          field.onChange(evento);
        }}
        aria-invalid={errorVigente !== undefined}
        aria-describedby={idDeLaLinea}
      />
      <div aria-hidden className="mt-2 h-1 overflow-hidden rounded-full bg-apagado">
        <div
          style={{ scale: `${parteCompleta} 1` }}
          className="size-full origin-left rounded-full bg-principal transition-[scale] motion-reduce:transition-none"
        />
      </div>
      <p
        id={idDeLaLinea}
        className={`mt-2 flex gap-2 md:text-base md:leading-6 ${errorVigente ? 'text-base leading-6' : 'text-detalle'}`}
      >
        {errorVigente ? (
          <>
            <CircleAlert aria-hidden className="h-lh w-5 shrink-0 text-peligro" />
            <strong>{errorVigente}</strong>
          </>
        ) : (
          <>
            {esSuficiente && <Check aria-hidden className="h-lh w-5 shrink-0 text-confirmado" />}
            {texto}
          </>
        )}
      </p>
      <output className="sr-only">
        {errorVigente ?? (esSuficiente ? 'La contraseña ya es bastante larga.' : '')}
      </output>
    </div>
  );
}
