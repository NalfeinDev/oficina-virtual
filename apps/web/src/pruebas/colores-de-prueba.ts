import type { ColoresDeLaEscena } from '../oficina/configuracion/colores';

export const COLORES_DE_PRUEBA: ColoresDeLaEscena = {
  madera: '#e6cfa8',
  zonas: {
    coordinacion: '#a0b0c0',
    salud: '#a0b0c1',
    estudios: '#a0b0c2',
    correo: '#a0b0c3',
    gestiones: '#a0b0c4',
    hogar: '#a0b0c5',
    gastos: '#a0b0c6',
    creativos: '#a0b0c7',
    mascota: '#a0b0c8',
  },
};

/** jsdom no carga `tema.css`. Se quitan con `quitarColoresDelTema`. */
export function ponerColoresDelTema(): void {
  const { style } = document.documentElement;
  style.setProperty('--color-madera', COLORES_DE_PRUEBA.madera);
  for (const [id, color] of Object.entries(COLORES_DE_PRUEBA.zonas)) {
    style.setProperty(`--color-departamento-${id}`, color);
  }
}

export function quitarColoresDelTema(): void {
  document.documentElement.removeAttribute('style');
}
