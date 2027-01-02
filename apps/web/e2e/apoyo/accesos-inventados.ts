export const NOMBRE_LARGO = 'Un navegador con un nombre larguísimo en Linux';

const sesion = (sitio: string | null) => ({
  creadaEn: '2026-12-01T10:00:00.000Z',
  ultimoUsoEn: '2026-12-30T21:45:00.000Z',
  sitio,
});
const confianza = {
  id: '0197c9a0-0000-7000-8000-000000000003',
  caducaEn: '2030-01-20T10:00:00.000Z',
};

export const OTRO_ACCESO = {
  id: '0197c9a0-0000-7000-8000-000000000002',
  dispositivo: NOMBRE_LARGO,
  sesion: sesion('cerca de Oviedo, Asturias (aproximado)'),
  confianza: null,
  esElActual: false,
  esDeEsteDispositivo: false,
  otrasDelDispositivo: 0,
};

export const VARIOS_ACCESOS = {
  elementos: [
    {
      ...OTRO_ACCESO,
      id: '0197c9a0-0000-7000-8000-000000000001',
      dispositivo: 'Chrome en Android',
      sesion: sesion(null),
      esElActual: true,
      esDeEsteDispositivo: true,
    },
    OTRO_ACCESO,
    { ...OTRO_ACCESO, id: confianza.id, dispositivo: 'Firefox en Linux', sesion: null, confianza },
  ],
  pagina: 1,
  elementosPorPagina: 10,
  totalElementos: 3,
  totalPaginas: 1,
};
