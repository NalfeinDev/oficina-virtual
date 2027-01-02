import {
  contarCaracteres,
  MAXIMO_DE_LA_CONTRASENA,
  MINIMO_DE_LA_CONTRASENA,
} from '@oficina/contratos/acceso/contrasena';

interface LargoDeLaContrasena {
  texto: string;
  parteCompleta: number;
  esSuficiente: boolean;
}

export function medirContrasena(contrasena: string): LargoDeLaContrasena {
  const caracteres = contarCaracteres(contrasena);
  return {
    texto: redactarLargo(caracteres),
    parteCompleta: Math.min(caracteres / MINIMO_DE_LA_CONTRASENA, 1),
    esSuficiente: caracteres >= MINIMO_DE_LA_CONTRASENA && caracteres <= MAXIMO_DE_LA_CONTRASENA,
  };
}

function redactarLargo(caracteres: number): string {
  if (caracteres === 0) {
    return `${MINIMO_DE_LA_CONTRASENA} caracteres o más. Una frase tuya va perfecta.`;
  }
  const faltan = MINIMO_DE_LA_CONTRASENA - caracteres;
  if (faltan > 0) return faltan === 1 ? 'Te falta 1.' : `Te faltan ${faltan}.`;
  const sobran = caracteres - MAXIMO_DE_LA_CONTRASENA;
  if (sobran > 0) return sobran === 1 ? 'Te sobra 1.' : `Te sobran ${sobran}.`;
  return '¡Larga de sobra!';
}
