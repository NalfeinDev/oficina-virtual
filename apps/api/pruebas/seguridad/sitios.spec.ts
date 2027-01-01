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
import {
  codigoDe,
  CONTRASENA,
  crearUsuaria,
  otroCodigo,
  type UsuariaDePruebas,
} from '../fabricas/usuaria.js';

const IP_DE_OVIEDO = '203.0.113.9';
const IP_SIN_SITIO = '203.0.113.10';
const IP_DE_LUGO = '203.0.113.11';
const MALA = 'cinco patos en bicicleta';
const OVIEDO = 'cerca de Oviedo, Asturias (aproximado)';
const MEDIO_MINUTO = 30_000;

const api = prepararApiConBase();
let carpeta: string;
let archivo: URL;

beforeAll(async () => {
  carpeta = await mkdtemp(path.join(tmpdir(), 'sitios-'));
  archivo = pathToFileURL(path.join(carpeta, 'sitios.mmdb'));
  const ficha = ficharSitio('ES', 'Asturias', 'Oviedo');
  await writeFile(
    archivo,
    crearBaseDeSitios({
      [IP_DE_OVIEDO]: ficha,
      [IP_DE_LUGO]: ficharSitio('ES', 'Galicia', 'Lugo'),
    }),
  );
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
  const [acceso] = (await navegador.leer('/accesos')).body.elementos;
  expect(acceso.sesion.sitio).toBe(OVIEDO);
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
  expect((await navegador.leer('/accesos')).body.elementos[0].sesion.sitio).toBeNull();
});

it('una IP escrita por quien entra, sin proxy de confianza o delante de la buena, no cuenta', async () => {
  api.pasar(MEDIO_MINUTO);
  const inventada = api.navegador(`${IP_DE_OVIEDO}, ${IP_SIN_SITIO}`);
  await entrar(inventada, api.usuaria, api.ahora);
  expect((await inventada.leer('/accesos')).body.elementos[0].sesion.sitio).toBeNull();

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

it('si fallan la contraseña desde varios sitios, dice cuántos y el último, sin guardarlos', async () => {
  const datos = { correo: api.usuaria.correo, contrasena: MALA };
  for (const ip of [IP_DE_LUGO, IP_DE_LUGO, IP_SIN_SITIO, IP_DE_LUGO, IP_DE_OVIEDO]) {
    expect((await api.navegador(ip).enviar('/entrar', datos)).status).toBe(401);
  }

  const [aviso] = await api.leerCartas();
  expect(aviso?.texto.split('\n')).toContain(`Dónde: desde 2 sitios, el último ${OVIEDO}`);
  const { rows } = await api.base.query('SELECT * FROM intentos_acceso');
  expect(JSON.stringify(rows)).not.toMatch(/Oviedo|Lugo|203\.0\.113/);
});

it('si saben la contraseña y fallan el código, dice desde dónde', async () => {
  for (const ip of [IP_DE_OVIEDO, IP_DE_OVIEDO]) {
    const navegador = api.navegador(ip);
    await navegador.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });
    const codigo = otroCodigo(codigoDe(api.usuaria, api.ahora));
    await navegador.enviar('/codigo', { codigo, confiar: false });
  }

  const [aviso] = await api.leerCartas();
  expect(aviso?.asunto).toBe('Alguien sabe la contraseña de tu oficina');
  expect(aviso?.texto.split('\n')).toContain(`Dónde: ${OVIEDO}`);
});

it('crear códigos nuevos avisa con el sitio, y usar uno cuenta los que quedan', async () => {
  const navegador = await entrar(api.navegador(IP_DE_OVIEDO), api.usuaria, api.ahora);
  const { codigos } = (await navegador.enviar('/codigos-recuperacion')).body;
  const otro = api.navegador(IP_DE_OVIEDO);
  await otro.enviar('/entrar', { correo: api.usuaria.correo, contrasena: CONTRASENA });
  const [codigo] = codigos;
  expect((await otro.enviar('/codigo', { codigo, confiar: false })).status).toBe(204);

  const cartas = await api.leerCartas();
  const buscar = (asunto: string) => cartas.find((carta) => carta.asunto === asunto)?.texto;
  expect(buscar('Tienes códigos de recuperación nuevos')).toContain(OVIEDO);
  const usado = buscar('Se ha usado uno de tus códigos de recuperación');
  expect(usado).toContain('Te quedan 9.');
  expect(usado).toContain(OVIEDO);
});
