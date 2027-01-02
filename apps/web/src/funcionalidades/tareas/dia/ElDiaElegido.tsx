import { use, useState } from 'react';

import { Button } from '../../../compartido/interfaz/button';
import { useCabeDeLado } from '../../../compartido/movimiento/useCabeDeLado';
import { ApuntarEnElPanel } from '../apuntar/ApuntarEnElPanel';
import { ContextoDelPanel } from '../ContextoDelPanel';
import { pedirElDia, pedirLasDeAlgunDia } from '../datos/repartir';
import { ListaQueSeDesplaza } from '../lista/ListaQueSeDesplaza';
import { ContextoDeMover } from '../mover/ContextoDeMover';
import type { Tarea } from '../tarea';
import { Bloque } from './Bloque';
import { LoDelDia } from './LoDelDia';
import { LoPendiente } from './LoPendiente';
import { LoSiguiente } from './LoSiguiente';
import { OtrasPendientes } from './OtrasPendientes';
import { SinNadaPorHacer } from './SinNadaPorHacer';
import { TituloDelDia } from './TituloDelDia';

interface PropiedadesElDiaElegido {
  tareas: Tarea[];
  dia: string;
  idDelTitulo?: string;
}

export function ElDiaElegido({ tareas, dia, idDelTitulo }: PropiedadesElDiaElegido) {
  const { departamento, hoy, hora, celebrando, soloSeApuntaAqui = false } = use(ContextoDelPanel);
  const { alPasarAHoy } = use(ContextoDeMover);
  const esColumna = useCabeDeLado();
  const [diaConPendientes, setDiaConPendientes] = useState<string>();
  const { pendientes, pasadas, hechas, cuantasHechas } = pedirElDia(
    tareas,
    dia,
    { dia: hoy, hora },
    celebrando,
  );
  const [siguiente, ...despues] = pendientes;
  const yaPaso = dia < hoy;
  const total = pendientes.length + hechas.length + (yaPaso ? pasadas.length : 0);
  const conPendientes = !yaPaso && pasadas.length > 0;
  const estanAbiertas = conPendientes && diaConPendientes === dia;
  const titulo = (
    <TituloDelDia
      {...(idDelTitulo && { id: idDelTitulo })}
      dia={dia}
      hechas={cuantasHechas}
      total={total}
    />
  );

  return (
    <>
      {idDelTitulo && titulo}
      {!yaPaso && (
        <ApuntarEnElPanel departamento={departamento} dia={dia} esSoloDeAqui={soloSeApuntaAqui} />
      )}
      {!idDelTitulo && titulo}
      {siguiente && <LoSiguiente key={siguiente.id} tarea={siguiente} />}
      {esColumna && estanAbiertas ? (
        <Bloque titulo="De otros días" className="lateral:shrink-0 lateral:grow">
          <ListaQueSeDesplaza>
            <OtrasPendientes tareas={pasadas} />
          </ListaQueSeDesplaza>
        </Bloque>
      ) : (
        <LoDelDia
          key={`${departamento} ${dia}`}
          listas={{
            porHacer: yaPaso ? pasadas : despues,
            hechas,
            algunDia: pedirLasDeAlgunDia(tareas, celebrando),
          }}
          cuantas={{
            porHacer: (yaPaso ? pasadas : pendientes).filter(({ hechaEl }) => !hechaEl).length,
            hechas: cuantasHechas,
            algunDia: pedirLasDeAlgunDia(tareas).length,
          }}
          siNoQuedaNada={
            <SinNadaPorHacer dia={dia} quedaUna={siguiente !== undefined} hayHechas={total > 0} />
          }
        />
      )}
      {conPendientes && (
        <LoPendiente
          tareas={pasadas}
          estaAbierto={estanAbiertas}
          seDespliegaDentro={!esColumna}
          alAlternar={() => setDiaConPendientes(estanAbiertas ? undefined : dia)}
        />
      )}
      {yaPaso && pasadas.length > 0 && (
        <Button
          variant="contorno"
          size="opcion"
          className="self-start"
          onClick={() => alPasarAHoy(pasadas)}
        >
          Pasar a hoy
        </Button>
      )}
    </>
  );
}
