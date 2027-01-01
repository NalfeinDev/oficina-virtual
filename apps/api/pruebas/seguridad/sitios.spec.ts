import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll, beforeAll, expect, it, vi } from 'vitest';

import { SitiosService } from '../../src/infraestructura/sitios/sitios.service.js';
import { prepararApiConBase } from '../apoyo/api-con-base.js';
import { crearAplicacion } from '../apoyo/crear-aplicacion.js';
import { Navegador } from '../apoyo/navegador.js';
import { BaseEnMemoria } from '../apoyo/base-en-memoria.js';
import { crearBaseDeSitios, ficharSitio } from '../fabricas/base-de-sitios.js';
import { codigoDe, CONTRASENA, crearUsuaria, type UsuariaDePruebas } from '../fabricas/usuaria.js';

const IP_DE_OVIEDO = '203.0.113.9';
const IP_SIN_SITIO = '203.0.113.10';
const OVIEDO = 'cerca de Oviedo, Asturias (aproximado)';
const MEDIO_MINUTO = 30_000;

const api = prepararApiConBase();
let carpeta: string;
let archivo: URL;

beforeAll(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'sitios-'));
  archivo = pathToFileURL(path.join(carpeta, 'sitios.mmdb'));
  const ficha = ficharSitio('ES', 'Asturias', 'Oviedo');
  await writeFile(archivo, crearBaseDeSitios({ [IP_DE_OVIEDO]: ficha }));
  await api.aplicacion.get(SitiosService, { strict: false }).releer(archivo);
});

afterAll(() => rm(carpeta, { recursive: true }));

async function entrar(navegador: Navegador, usuaria: UsuariaDePruebas, ahora: Date) {
  await navegador.enviar('/entrar', { correo: usuaria.correo, contrasena: CONTRASENA });
  const codigo = codigoDe(usuaria, ahora);
  expect((await navegador.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);
  return navegador;
}

it('el aviso y la sesión dicen el sitio, y de la IP no queda nada guardado', async () => {
  const navegador = await entrar(api.navegador(IP_DE_OVIEDO), api.usuaria, api.ahora);

  const [aviso] = await api.leerCartas();
  expect(aviso?.texto.split('\n')).toContain(`Dónde: ${OVIEDO}`);
  const [sesion] = (await navegador.leer('/sesiones')).body.elementos;
  expect(sesion.sitio).toBe(OVIEDO);
  const { rows } = await api.base.query('SELECT * FROM sesiones WHERE usuaria_id = $1', [
    api.usuaria.id,
  ]);
  expect(rows).toMatchObject([{ ciudad: 'Oviedo', region: 'Asturias', pais: 'ES' }]);
  expect(JSON.stringify(rows)).not.toContain(IP_DE_OVIEDO);
  await navegador.enviar('/salir');
  expect(await api.contar('sesiones')).toBe(0);
});

it('cambiar la contraseña avisa con el sitio', async () => {
  const navegador = await entrar(api.navegador(IP_DE_OVIEDO), api.usuaria, api.ahora);
  (await api.leerCartas()).length = 0;
  const contrasena = 'siete barcos de papel';

  expect((await navegador.cambiar('/contrasena', { contrasena })).status).toBe(204);

  const [aviso] = await api.leerCartas();
  expect(aviso?.asunto).toBe('La contraseña de tu oficina ha cambiado');
  expect(aviso?.texto).toContain(OVIEDO);
});

it('si no se sabe el sitio, se entra igual y la línea no sale', async () => {
  const navegador = await entrar(api.navegador(IP_SIN_SITIO), api.usuaria, api.ahora);

  expect((await api.leerCartas())[0]?.texto).not.toMatch(/Dónde|DB-IP/);
  expect((await navegador.leer('/sesiones')).body.elementos[0].sitio).toBeNull();
});

it('una IP escrita por quien entra, sin proxy de confianza o delante de la buena, no cuenta', async () => {
  api.pasar(MEDIO_MINUTO);
  const inventada = api.navegador(`${IP_DE_OVIEDO}, ${IP_SIN_SITIO}`);
  await entrar(inventada, api.usuaria, api.ahora);
  expect((await inventada.leer('/sesiones')).body.elementos[0].sitio).toBeNull();

  const { aplicacion } = await crearAplicacion({
    prisma: new BaseEnMemoria(),
    entorno: { PROXIES_DE_CONFIANZA: [] },
    ahora: () => api.ahora,
  });
  const localizar = vi.spyOn(aplicacion.get(SitiosService, { strict: false }), 'localizar');
  const usuaria = await crearUsuaria(aplicacion);
  await entrar(new Navegador(aplicacion, IP_DE_OVIEDO), usuaria, api.ahora);

  expect(localizar).toHaveBeenCalled();
  expect(localizar).not.toHaveBeenCalledWith(IP_DE_OVIEDO);
  await aplicacion.close();
});
