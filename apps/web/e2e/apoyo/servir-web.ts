import { execFileSync } from 'node:child_process';

import { preview } from 'vite';

import { PUERTO_WEB } from './puertos.ts';

const PEDIR_CERTIFICADO = ['req', '-x509', '-noenc', '-days', '1'];
const CLAVE_NUEVA = ['-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1'];
const PARA_LOCALHOST = ['-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'];
const SIN_GUARDAR_NADA = ['-keyout', '-', '-out', '-'];

const claveYCertificado = execFileSync(
  'openssl',
  [...PEDIR_CERTIFICADO, ...CLAVE_NUEVA, ...PARA_LOCALHOST, ...SIN_GUARDAR_NADA],
  { stdio: ['ignore', 'pipe', 'ignore'] },
);

await preview({
  build: { outDir: 'dist-pruebas' },
  preview: { port: PUERTO_WEB, https: { key: claveYCertificado, cert: claveYCertificado } },
});
