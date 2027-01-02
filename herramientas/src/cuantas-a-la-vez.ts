const NUCLEOS_PARA_DOS = 8;
const GB = 1024 ** 3;
const MEMORIA_PARA_DOS = 3 * GB;

interface Equipo {
  nucleos: number;
  memoriaLibre: number;
}

export function decidirCuantasALaVez({ nucleos, memoriaLibre }: Equipo): 1 | 2 {
  return nucleos >= NUCLEOS_PARA_DOS && memoriaLibre >= MEMORIA_PARA_DOS ? 2 : 1;
}
