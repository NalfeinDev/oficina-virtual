import { type Control, type FieldPath, type FieldValues, useController } from 'react-hook-form';

import { Campo } from '../compartido/formularios/Campo';
import { CampoDeSeisCifras } from '../compartido/formularios/CampoDeSeisCifras';

const ETIQUETAS = {
  movil: 'Código de 6 cifras',
  recuperacion: 'Código de recuperación',
} as const;

export type MedioDelCodigo = keyof typeof ETIQUETAS;

interface PropiedadesCampoDelCodigo<Datos extends FieldValues> {
  control: Control<Datos>;
  name: FieldPath<Datos>;
  medio?: MedioDelCodigo;
  etiqueta?: string;
  etiquetaOculta?: boolean;
  ayuda?: string;
  error: string | undefined;
  estaComprobando: boolean;
  haFallado: boolean;
  alCompletar?: () => void;
}

export function CampoDelCodigo<Datos extends FieldValues>({
  control,
  name,
  medio = 'movil',
  etiqueta = ETIQUETAS[medio],
  estaComprobando,
  haFallado,
  alCompletar,
  ...textos
}: PropiedadesCampoDelCodigo<Datos>) {
  const { field } = useController({ control, name });
  const { value, onChange, onBlur, ...registro } = field;

  if (medio === 'recuperacion') {
    return (
      <Campo
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="min-h-16 text-2xl font-bold tracking-wider"
        etiqueta={etiqueta}
        {...textos}
        {...field}
      />
    );
  }

  return (
    <CampoDeSeisCifras
      etiqueta={etiqueta}
      {...textos}
      {...registro}
      valor={value}
      alCambiar={onChange}
      alPerderElFoco={onBlur}
      alCompletar={alCompletar}
      estaComprobando={estaComprobando}
      haFallado={haFallado}
    />
  );
}
