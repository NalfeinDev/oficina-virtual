import { readFileSync } from 'node:fs';

import { comprobarVersion } from './version-de-node.js';

const necesaria = readFileSync(new URL('../../.node-version', import.meta.url), 'utf8').trim();

comprobarVersion(process.versions.node, necesaria);
