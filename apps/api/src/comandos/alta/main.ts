import { darDeAlta } from './alta.js';
import { Consola } from './consola.js';

const consola = new Consola(process.stdin, process.stdout);
if (!(await darDeAlta(process.env, consola))) process.exitCode = 1;
consola.cerrar();
