import { DEPARTAMENTOS } from '@oficina/contratos/departamentos/departamento';
import { Link, useParams } from 'react-router';

import { AgenteDibujado } from '../compartido/agentes/AgenteDibujado';
import { FICHAS_DE_DEPARTAMENTOS } from '../compartido/departamentos/departamentos';
import { type Fallo, FALLOS } from '../compartido/errores/fallos';
import { PaginaDeError } from '../compartido/errores/PaginaDeError';
import { PantallaDeError } from '../compartido/errores/PantallaDeError';

const IDENTIFICADOR_INVENTADO = '7f3a-19c2-e05b';
const ESPERA_INVENTADA = 125;
const CON_IDENTIFICADOR: Fallo[] = ['inesperado', 'falloNuestro'];
const esFallo = (texto = ''): texto is Fallo => Object.hasOwn(FALLOS, texto);
const noHacerNada = () => {};
const NOMBRES = Object.keys(FALLOS).filter(esFallo);

export function GaleriaDeErrores() {
  const { fallo } = useParams();
  if (esFallo(fallo)) return <PaginaDeError alPulsar={noHacerNada} {...inventarDetalles(fallo)} />;

  return (
    <main className="min-h-dvh bg-fondo p-margen text-tinta">
      <h1 className="mb-4 text-2xl font-bold">Pantallas de error</h1>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4">
        {NOMBRES.map((nombre) => (
          <li key={nombre} className="rounded-superficie bg-superficie shadow-superficie">
            <Link to={`/errores/${nombre}`} className="block p-3 text-sm font-bold underline">
              {nombre}
            </Link>
            <PantallaDeError alPulsar={noHacerNada} {...inventarDetalles(nombre)} />
          </li>
        ))}
      </ul>
      <h2 className="mt-8 mb-4 text-xl font-bold">Agentes</h2>
      <ul className="flex flex-wrap gap-4">
        {DEPARTAMENTOS.map((id) => (
          <li
            key={id}
            className="rounded-superficie bg-superficie p-3 text-center shadow-superficie"
          >
            <svg aria-hidden viewBox="10 0 104 112" className="h-36">
              <AgenteDibujado agente={id} expresion="mediaSonrisa" />
            </svg>
            {FICHAS_DE_DEPARTAMENTOS[id].avatar}
          </li>
        ))}
      </ul>
    </main>
  );
}

function inventarDetalles(fallo: Fallo) {
  return {
    fallo,
    identificador: CON_IDENTIFICADOR.includes(fallo) ? IDENTIFICADOR_INVENTADO : undefined,
    esperaEnSegundos: fallo === 'demasiadosIntentos' ? ESPERA_INVENTADA : undefined,
  };
}
