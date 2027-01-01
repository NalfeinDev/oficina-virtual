import { Injectable } from '@nestjs/common';
import type { Acceso, Accesos } from '@oficina/contratos/acceso/accesos-abiertos';

import { ErrorDeDominio } from '../../comun/errores/error-de-dominio.js';
import { Reloj } from '../../comun/fechas/reloj.js';
import { armarPagina, calcularTramo } from '../../comun/paginacion/paginar.js';
import { calcularTramoDelGrupo } from '../../comun/paginacion/repartir-tramo.js';
import type { SesionReconocida } from './decoradores/sesion.js';
import { DispositivosRepository } from './dispositivos.repository.js';
import { calcularLimiteSinUso } from './reglas/caducidad-de-la-sesion.js';
import {
  type Contexto,
  presentarDispositivoSinAbrir,
  presentarSesion,
  type SesionGuardada,
} from './reglas/presentar-acceso.js';
import { SesionesRepository, type Vigencia } from './sesiones.repository.js';

const LA_ACTUAL = 1;

@Injectable()
export class AccesosAbiertosService {
  constructor(
    private readonly sesiones: SesionesRepository,
    private readonly dispositivos: DispositivosRepository,
    private readonly reloj: Reloj,
  ) {}

  async listar(sesion: SesionReconocida, pagina: number): Promise<Accesos> {
    const { id, usuariaId } = sesion;
    const vigencia = this.#calcularVigencia();
    const [actual, sesionesPorDispositivo, cuantasDemas] = await Promise.all([
      this.#buscarLaActual(sesion, vigencia),
      this.sesiones.contarEnCadaDispositivo(usuariaId, vigencia),
      this.sesiones.contarLasDemas(usuariaId, id, vigencia),
    ]);
    const sinAbrir = {
      ahora: vigencia.ahora,
      abiertos: [...sesionesPorDispositivo.keys()].filter((abierto) => abierto !== null),
    };
    const cuantosSinAbrir = await this.dispositivos.contarSinAbrir(usuariaId, sinAbrir);

    const tramo = calcularTramo(pagina);
    const abiertas = LA_ACTUAL + cuantasDemas;
    const [demas, cerrados] = await Promise.all([
      this.sesiones.listarLasDemas(usuariaId, id, {
        ...vigencia,
        tramo: calcularTramoDelGrupo(tramo, { antes: LA_ACTUAL, tamanio: cuantasDemas }),
      }),
      this.dispositivos.listarSinAbrir(
        usuariaId,
        sinAbrir,
        calcularTramoDelGrupo(tramo, { antes: abiertas, tamanio: cuantosSinAbrir }),
      ),
    ]);
    const deEstaPagina = tramo.skip === 0 ? [actual, ...demas] : demas;
    const contexto = { actual, sesionesPorDispositivo, ahora: vigencia.ahora };
    const elementos = [
      ...(await this.#presentarSesiones(usuariaId, deEstaPagina, contexto)),
      ...cerrados.map(presentarDispositivoSinAbrir),
    ];
    return armarPagina(pagina, elementos, abiertas + cuantosSinAbrir);
  }

  async leer(sesion: SesionReconocida, id: string): Promise<Acceso> {
    const { usuariaId } = sesion;
    const vigencia = this.#calcularVigencia();
    const [actual, sesionesPorDispositivo, buscada] = await Promise.all([
      this.#buscarLaActual(sesion, vigencia),
      this.sesiones.contarEnCadaDispositivo(usuariaId, vigencia),
      this.sesiones.buscarVigente(usuariaId, id, vigencia),
    ]);
    const contexto = { actual, sesionesPorDispositivo, ahora: vigencia.ahora };
    const acceso = buscada
      ? (await this.#presentarSesiones(usuariaId, [buscada], contexto))[0]
      : await this.#leerSinAbrir(usuariaId, id, contexto);
    if (!acceso) throw new ErrorDeDominio('NO_ENCONTRADO');
    return acceso;
  }

  async #leerSinAbrir(
    usuariaId: string,
    id: string,
    { ahora, sesionesPorDispositivo }: Contexto & { ahora: Date },
  ): Promise<Acceso | undefined> {
    if (sesionesPorDispositivo.has(id)) return undefined;
    const encontrados = await this.dispositivos.buscarVigentes(usuariaId, [id], ahora);
    return encontrados.map(presentarDispositivoSinAbrir)[0];
  }

  async #presentarSesiones(
    usuariaId: string,
    abiertas: SesionGuardada[],
    { ahora, ...contexto }: Contexto & { ahora: Date },
  ): Promise<Acceso[]> {
    const ids = abiertas.flatMap(({ dispositivoId }) => dispositivoId ?? []);
    const deConfianza = await this.dispositivos.buscarVigentes(usuariaId, ids, ahora);
    return abiertas.map((abierta) =>
      presentarSesion(
        abierta,
        deConfianza.find(({ id }) => id === abierta.dispositivoId),
        contexto,
      ),
    );
  }

  async #buscarLaActual({ id, usuariaId }: SesionReconocida, vigencia: Vigencia) {
    const actual = await this.sesiones.buscarVigente(usuariaId, id, vigencia);
    if (!actual) throw new ErrorDeDominio('SESION_CERRADA');
    return actual;
  }

  #calcularVigencia(): Vigencia {
    const ahora = this.reloj.ahora();
    return { ahora, usadasDesde: calcularLimiteSinUso(ahora) };
  }
}
