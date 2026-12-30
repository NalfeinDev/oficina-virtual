# Oficina virtual

[![Verificar](https://github.com/NalfeinDev/oficina-virtual/actions/workflows/verificar.yml/badge.svg)](https://github.com/NalfeinDev/oficina-virtual/actions/workflows/verificar.yml)

Una oficina virtual en 3D para organizar la vida personal de una sola persona. Cada departamento (gastos, estudios, agenda, salud…) tendrá su zona y un personaje que avisa cuando algo necesita atención. El personaje prepara y avisa; la decisión siempre es de la persona.

![La oficina vista desde arriba: nueve zonas de colores con muebles hechos con cubos, la cafetería y la sala de juegos al fondo y la lista de departamentos a la izquierda](imagenes/oficina.png)

**Está en desarrollo.** La oficina ya se puede recorrer, hecha con cubos. Todavía no guarda datos, no pide contraseña y no tiene modelos ni personajes en 3D.

## Qué se puede hacer ya

- Ver la oficina completa: nueve departamentos, cada uno con su color, sus muebles y su rótulo, y al fondo una cafetería y una sala de juegos.
- Elegir un departamento con un clic en su zona o desde la lista. La cámara se acerca y se abre su panel, a la derecha o desde abajo según el ancho de la ventana. De momento solo presenta a su personaje y dice que está en obras.
- Compartir o guardar la dirección de cada departamento, y usar atrás y adelante del navegador.
- Seguir sin el 3D: si el navegador no puede dibujar la escena, un personaje lo explica y todo se abre desde la lista. Si falla una parte, el resto sigue funcionando.

## Cómo moverse

| | Con el ratón | Con el teclado |
|---|---|---|
| Acercar y alejar | Rueda o pellizco | `+` y `-` |
| Desplazarse | Arrastrar | Flechas |
| Girar | Arrastrar con el botón derecho | `Mayús` + `←` o `→` |
| Ver toda la oficina | Doble clic en el suelo o el botón «Ver toda la oficina» | `Inicio` o `Esc` |
| Abrir un departamento | Clic en su zona | Tabulador hasta la lista y `Intro` |

Las teclas de la cámara funcionan con la oficina seleccionada: un clic en ella o el tabulador. El botón «Teclas» las recuerda. Quien tenga activado el movimiento reducido en su sistema no ve animaciones.

## Tecnologías

| Parte | Con qué |
|---|---|
| Web | React 19 con React Compiler, React Router 8, Vite 8, Tailwind 4, TanStack Query 5 |
| Interfaz | shadcn/ui sobre Base UI, iconos de Lucide, letra Nunito servida desde la propia web |
| 3D | React Three Fiber 9, Three.js |
| API | NestJS 12, Zod 4 |
| Base de datos | PostgreSQL 18, en Docker |
| Base común | Node 26, TypeScript 6 estricto, pnpm |
| Pruebas | Vitest, Testing Library, MSW, Testcontainers, Playwright, axe |
| Calidad | oxlint, Prettier, dependency-cruiser, Gitleaks, CodeQL |

## Estructura

```
apps/api/             API con NestJS
apps/web/             web con React
packages/contratos/   esquemas Zod que comparten la API y la web
herramientas/         lo que hay detrás de los comandos de desarrollo
docker/postgres/      usuarios y permisos de la base de datos
```

El código está en español: nombres, pruebas y commits.

## Decisiones técnicas

### Un solo contrato para la API y la web

Cada respuesta se describe una vez, con un esquema Zod en `packages/contratos`. La API valida con él lo que envía, la web valida lo que recibe y los tipos de TypeScript salen del mismo sitio. Si una respuesta lleva un campo de más, la API falla en lugar de enviarlo: así no se escapa un dato interno por descuido.

### Los límites entre carpetas se comprueban

La web y la API no pueden importarse entre sí, un módulo de la API solo puede usar el servicio que otro publica, y en la web las dependencias van en una única dirección. Son reglas de dependency-cruiser en [`.dependency-cruiser.js`](.dependency-cruiser.js), así que saltarse una rompe `pnpm lint` en vez de depender de que alguien lo vea en una revisión.

### La aplicación no es dueña de su base de datos

Hay dos usuarios de PostgreSQL: uno para las migraciones, que crea las tablas, y otro para la aplicación, que solo puede leer y escribir en ellas. El de la aplicación no puede crear, cambiar ni borrar tablas. El superusuario se queda sin contraseña al inicializar, de modo que no puede entrar por la red. Está en [`01-usuarios.sql`](docker/postgres/01-usuarios.sql).

### Pruebas contra piezas reales

- **Base de datos:** las pruebas de integración levantan con Testcontainers el mismo `compose.yaml` que se usa para desarrollar, con otro nombre, otro volumen y un puerto libre. Comprueban, entre otras cosas, los permisos de cada usuario.
- **Navegador:** Playwright prueba la web ya compilada contra la API de verdad. Una de las pruebas para la API, comprueba el mensaje de error, la vuelve a arrancar y reintenta con el teclado. Cada pantalla pasa también por axe para buscar fallos de accesibilidad. Los recorridos principales se repiten en Chromium, Firefox y WebKit, a tamaño de ordenador y de iPhone.

### Precauciones con las dependencias

Una versión publicada hace menos de siete días no se instala, los scripts de instalación están bloqueados salvo permiso expreso y las acciones de GitHub están fijadas por SHA. Antes de cada commit, Gitleaks busca secretos.

## Cómo arrancarlo

Hace falta:

- [Node](https://nodejs.org) 26
- [pnpm](https://pnpm.io/installation); la versión exacta la elige el propio proyecto
- [Docker](https://docs.docker.com/get-started/get-docker/) en marcha, con Compose

**1. Descargar e instalar**

```sh
git clone https://github.com/NalfeinDev/oficina-virtual.git
cd oficina-virtual
pnpm install
```

**2. Crear el archivo `.env`**

```sh
cp .env.example .env
```

Dentro hay dos contraseñas vacías, `BD_CONTRASENA_MIGRACIONES` y `BD_CONTRASENA_APP`. Genera una distinta para cada una con este comando y pégalas:

```sh
openssl rand -hex 32
```

Se aplican al crear la base de datos: cambiarlas después en el `.env` no las cambia dentro.

**3. Arrancar**

```sh
pnpm dev
```

Levanta la base de datos, la API y la web, con recarga al guardar. Abre <http://localhost:5173> para ver la oficina. En <http://localhost:5173/estado>, si la API responde, pone «Todo funciona.».

`Ctrl+C` para la API y la web. La base de datos sigue en marcha; se para con `docker compose stop`.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Arranca todo para desarrollar |
| `pnpm medir` | Compila la web y la abre con un medidor de fps. Con `pnpm dev`, el mismo medidor sale en <http://localhost:5173/?fps> |
| `pnpm verificar` | Ejecuta todas las comprobaciones de código y la compilación, con un resumen final |
| `pnpm lint` | oxlint, formato y límites entre carpetas |
| `pnpm formatear` | Aplica el formato |
| `pnpm tipos` | Comprueba los tipos |
| `pnpm test` | Pruebas unitarias |
| `pnpm test:api` | Pruebas de integración y de permisos, con PostgreSQL real |
| `pnpm test:e2e` | Pruebas en el navegador, con Chromium |
| `pnpm test:recorridos 'firefox*'` | Los recorridos principales en otro navegador: `'firefox*'` o `'webkit*'` |
| `pnpm comentarios` | Busca comentarios fuera de los permitidos |
| `pnpm secretos` | Busca secretos en todo el historial |
| `pnpm auditar` | Busca fallos conocidos en las dependencias de producción |

La primera vez, `pnpm verificar` y `pnpm test:e2e` tardan más: descargan la imagen de Playwright, que ocupa casi 4 GB.

## Próximos pasos

1. Acceso con contraseña y segundo factor.
2. Tareas, notas y avisos, y después cada departamento.
3. Los modelos y los personajes en 3D.
