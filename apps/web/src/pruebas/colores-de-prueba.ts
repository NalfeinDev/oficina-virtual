import type { ColoresDeLaEscena } from '../oficina/configuracion/colores';

export const COLORES_DE_PRUEBA: ColoresDeLaEscena = {
  madera: '#e6cfa8',
  personaje: '#4a4039',
  muebles: { madera: '#a87850', claro: '#f3eee6', planta: '#5c9a56', cristal: '#d3efe2' },
  comunes: { plataforma: '#ddd6cc', muebles: '#a89e92' },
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

export function ponerColoresDelTema(): void {
  const { style } = document.documentElement;
  const { madera, personaje, muebles, comunes } = COLORES_DE_PRUEBA;
  style.setProperty('--color-madera', madera);
  style.setProperty('--color-personaje', personaje);
  style.setProperty('--color-mueble-madera', muebles.madera);
  style.setProperty('--color-mueble-claro', muebles.claro);
  style.setProperty('--color-planta', muebles.planta);
  style.setProperty('--color-cristal', muebles.cristal);
  style.setProperty('--color-zona-comun', comunes.plataforma);
  style.setProperty('--color-mueble-comun', comunes.muebles);
  for (const [id, color] of Object.entries(COLORES_DE_PRUEBA.zonas)) {
    style.setProperty(`--color-departamento-${id}`, color);
  }
}

export function quitarColoresDelTema(): void {
  document.documentElement.removeAttribute('style');
}
