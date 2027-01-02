const API = '^apps/api/';
const MODULOS = '^apps/api/src/modulos/';
const WEB = '^apps/web/';
const SRC_WEB = '^apps/web/src/';
const CONTRATOS = '^packages/contratos/';

export default {
  forbidden: [
    {
      name: 'sin-ciclos',
      comment: 'Dos archivos que se necesitan el uno al otro: el reparto está mal.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'sin-importaciones-rotas',
      comment: 'Lo que no se puede localizar tampoco se puede vigilar.',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },

    {
      name: 'web-no-importa-api',
      comment: 'La web y la API solo comparten contratos.',
      severity: 'error',
      from: { path: WEB },
      to: { path: API },
    },
    {
      name: 'api-no-importa-web',
      comment: 'La web y la API solo comparten contratos.',
      severity: 'error',
      from: { path: API },
      to: { path: WEB },
    },
    {
      name: 'contratos-no-importa-aplicaciones',
      comment: 'Los contratos no conocen a quien los usa.',
      severity: 'error',
      from: { path: CONTRATOS },
      to: { path: '^apps/' },
    },
    {
      name: 'contratos-solo-depende-de-zod',
      comment: 'Solo esquemas, tipos y constantes: ni React, ni Nest, ni Prisma.',
      severity: 'error',
      from: { path: `${CONTRATOS}src/`, pathNot: '[.]test[.]ts$' },
      to: { pathNot: [CONTRATOS, 'node_modules/zod/'] },
    },

    {
      name: 'modulo-ajeno-solo-por-su-servicio',
      comment:
        'De otro módulo solo se usa el servicio que exporta, nunca su repositorio ni sus piezas ' +
        'internas. La excepción es la interfaz con la que cada uno se apunta a los avisos.',
      severity: 'error',
      from: { path: `${MODULOS}([^/]+)/` },
      to: {
        path: MODULOS,
        pathNot: [
          `${MODULOS}$1/`,
          `${MODULOS}[^/]+/[^/]+[.](service|module)[.]ts$`,
          `${MODULOS}avisos/fuente-de-avisos[.]ts$`,
        ],
      },
    },
    {
      name: 'avisos-no-conoce-otros-modulos',
      comment: 'Son los departamentos los que se apuntan a los avisos, no al revés.',
      severity: 'error',
      from: { path: `${MODULOS}avisos/` },
      to: { path: MODULOS, pathNot: `${MODULOS}(avisos|acceso)/` },
    },

    {
      name: 'web-compartido-no-importa-hacia-arriba',
      severity: 'error',
      from: { path: `${SRC_WEB}compartido/` },
      to: { path: `${SRC_WEB}(app|acceso|oficina|departamentos|configuracion|funcionalidades)/` },
    },
    {
      name: 'web-errores-no-depende-de-lo-que-falla',
      comment: 'Una pantalla de error no puede necesitar la escena ni la API para pintarse.',
      severity: 'error',
      from: { path: `${SRC_WEB}compartido/errores/` },
      to: { path: [`${SRC_WEB}compartido/api/`, 'node_modules/(three|@react-three|@tanstack)/'] },
    },
    {
      name: 'web-funcionalidades-no-importa-hacia-arriba',
      severity: 'error',
      from: { path: `${SRC_WEB}funcionalidades/` },
      to: { path: `${SRC_WEB}(app|acceso|oficina|departamentos|configuracion)/` },
    },
    {
      name: 'web-zonas-independientes',
      comment:
        'Acceso, oficina, departamentos y configuración no se importan entre sí: los une app.',
      severity: 'error',
      from: { path: `${SRC_WEB}(acceso|oficina|departamentos|configuracion)/` },
      to: {
        path: `${SRC_WEB}(app|acceso|oficina|departamentos|configuracion)/`,
        pathNot: `${SRC_WEB}$1/`,
      },
    },
    {
      name: 'web-departamento-no-importa-otro',
      severity: 'error',
      from: { path: `${SRC_WEB}departamentos/([^/]+)/` },
      to: {
        path: `${SRC_WEB}departamentos/[^/]+/`,
        pathNot: `${SRC_WEB}departamentos/$1/`,
      },
    },
    {
      name: 'web-funcionalidad-no-importa-otra',
      severity: 'error',
      from: { path: `${SRC_WEB}funcionalidades/([^/]+)/` },
      to: {
        path: `${SRC_WEB}funcionalidades/[^/]+/`,
        pathNot: `${SRC_WEB}funcionalidades/$1/`,
      },
    },
    {
      name: 'web-sin-index',
      comment: 'Se importa desde el archivo real, no desde uno que solo reexporta.',
      severity: 'error',
      from: {},
      to: { path: [`${SRC_WEB}index[.]tsx?$`, `${SRC_WEB}.*/index[.]tsx?$`] },
    },
  ],
  options: {
    doNotFollow: { path: ['node_modules', '^apps/api/src/generado/'] },
    exclude: { path: '(^|/)(dist|dist-desarrollo|dist-medir|dist-pruebas|coverage)/' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'types', 'default'],
    },
  },
};
