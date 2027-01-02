import { type FocusEvent, useState } from 'react';

export function useFocoDentro() {
  const [tieneElFoco, setTieneElFoco] = useState(false);

  return {
    tieneElFoco,
    vigilarElFoco: {
      onFocus: () => setTieneElFoco(true),
      onBlur: ({ currentTarget, relatedTarget }: FocusEvent) =>
        setTieneElFoco(currentTarget.contains(relatedTarget)),
    },
  };
}
