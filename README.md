# Oficina virtual

[![Verificar](https://github.com/NalfeinDev/oficina-virtual/actions/workflows/verificar.yml/badge.svg)](https://github.com/NalfeinDev/oficina-virtual/actions/workflows/verificar.yml)

Una oficina virtual en 3D para organizar la vida personal de una sola persona. Cada departamento (gastos, estudios, agenda, salud…) tendrá su zona y un personaje que avisa cuando algo necesita atención. El personaje prepara y avisa; la decisión siempre es de la persona.

![La oficina vista desde arriba: nueve zonas de colores con muebles hechos con cubos, la cafetería y la sala de juegos al fondo y la lista de departamentos a la izquierda](imagenes/oficina.png)

**Está en desarrollo.** Ya se entra con contraseña y código, y la oficina se puede recorrer, hecha con cubos. Las tareas ya se guardan; lo demás de cada departamento, todavía no, y no hay modelos ni personajes en 3D.

## Qué se puede hacer ya

- Crear la cuenta en tres pasos, desde la invitación que crea el servidor: contraseña, código del móvil y códigos de recuperación.
- Entrar con contraseña y código, o con un código de recuperación si falta el móvil. Si se olvida la contraseña, se cambia con un enlace que llega por correo.
- Gestionar el acceso en Configuración: ver desde dónde se ha entrado, cerrar sesiones, olvidar dispositivos, y cambiar la contraseña, el móvil o los códigos de recuperación.
- Ver la oficina completa: nueve departamentos, cada uno con su color, sus muebles y su rótulo, y al fondo una cafetería y una sala de juegos.
- Elegir un departamento con un clic en su zona o desde la lista. La cámara se acerca y se abre su panel, a la derecha o desde abajo según el ancho de la ventana. Dentro están sus tareas.
- Apuntar tareas en una frase, con día, hora y repetición; hacerlas, moverlas arrastrando o sin arrastrar, y deshacer. Coordinación junta las de todos, y hay un calendario del mes.
- Compartir o guardar la dirección de cada departamento, y usar atrás y adelante del navegador.
- Seguir sin el 3D: si el navegador no puede dibujar la escena, un personaje lo explica y todo se abre desde la lista. Si falla una parte, el resto sigue funcionando.

## Cómo moverse

|                       | Con el ratón                                            | Con el teclado                     |
| --------------------- | ------------------------------------------------------- | ---------------------------------- |
| Acercar y alejar      | Rueda o pellizco                                        | `+` y `-`                          |
| Desplazarse           | Arrastrar                                               | Flechas                            |
| Girar                 | Arrastrar con el botón derecho                          | `Mayús` + `←` o `→`                |
| Ver toda la oficina   | Doble clic en el suelo o el botón «Ver toda la oficina» | `Inicio` o `Esc`                   |
| Abrir un departamento | Clic en su zona                                         | Tabulador hasta la lista y `Intro` |

Las teclas de la cámara funcionan con la oficina seleccionada: un clic en ella o el tabulador. El botón «Teclas» las recuerda. Quien tenga activado el movimiento reducido en su sistema no ve animaciones.

## Tecnologías

| Parte         | Con qué                                                                             |
| ------------- | ----------------------------------------------------------------------------------- |
| Web           | React 19 con React Compiler, React Router 8, Vite 8, Tailwind 4, TanStack Query 5   |
| Interfaz      | shadcn/ui sobre Base UI, iconos de Lucide, letra Nunito servida desde la propia web |
| 3D            | React Three Fiber 9, Three.js                                                       |
| API           | NestJS 12, Zod 4                                                                    |
| Base de datos | PostgreSQL 18, en Docker, con migraciones de Prisma 7                               |
| Base común    | Node 26, TypeScript 6 estricto, pnpm                                                |
| Pruebas       | Vitest, Testing Library, MSW, Testcontainers, Playwright, axe                       |
| Calidad       | oxlint, Prettier, dependency-cruiser, Gitleaks, CodeQL                              |

## Estructura

```
apps/api/             API con NestJS
apps/web/             web con React
packages/contratos/   esquemas Zod que comparten la API y la web
herramientas/         lo que hay detrás de los comandos de desarrollo
docker/postgres/      usuarios de la base de datos
```

El código está en español: nombres, pruebas y commits.

## Decisiones técnicas

### Un solo contrato para la API y la web

Cada respuesta se describe una vez, con un esquema Zod en `packages/contratos`. La API valida con él lo que envía, la web valida lo que recibe y los tipos de TypeScript salen del mismo sitio. Si una respuesta lleva un campo de más, la API falla en lugar de enviarlo: así no se escapa un dato interno por descuido. Una ruta que se olvida del esquema, al recibir o al responder, falla también, y una prueba las recorre todas.

### Todo está cerrado salvo lo que se abre a mano

Cualquier ruta de la API exige una sesión, y las públicas se marcan una a una. Una prueba las recorre todas y falla si aparece una pública que no esté en la lista. Lo que modifica datos comprueba además que la petición salga de la propia web, y hay un límite de peticiones por IP.

La sesión se guarda en el servidor. En la base de datos solo está el hash de su identificador, y caduca a los 7 días sin uso o a los 30 en total. Sin sesión, el navegador descarga primero solo la pantalla de acceso, y adelanta el código de la oficina al empezar a escribir: ese código no lleva ningún dato, que solo da la API con sesión. Si caduca con la oficina abierta, se vuelve a entrar encima, sin perder lo que hubiera a medias, y la petición que falló se repite una vez. Si se cerró desde otro dispositivo, la web lo nota al volver a la pestaña o en un minuto como mucho, borra lo que había cargado y lleva a la entrada.

La contraseña sola no abre nada: da un paso intermedio de 5 minutos que solo sirve para escribir el código de 6 cifras de una aplicación de autenticación. Cada código vale una vez, también si llegan dos peticiones iguales a la vez, porque gastarlo y abrir la sesión van en la misma transacción. Se puede confiar en un dispositivo durante 30 días para no escribir el código, pero nunca para saltarse la contraseña.

### No hay registro: la cuenta se crea desde el servidor

Los avisos de seguridad y la lista de sesiones dicen desde qué sitio aproximado se hizo cada cosa. Si los intentos fallidos vienen de varios, el aviso dice cuántos: se cuentan en memoria, sin escribirlos en la base de datos. Se calcula en el propio servidor, con la base gratuita de [DB-IP](https://db-ip.com) (CC BY 4.0) cargada en memoria: la dirección IP no sale a ningún servicio ni se guarda, y el navegador nunca pide la ubicación. De la sesión quedan solo ciudad, comunidad y país, que se borran con ella. La IP es la que da el proxy de confianza, no la que diga una cabecera. La base no va en el repositorio: la descarga `pnpm sitios:actualizar`, sale una cada mes y ocupa unos 124 MB. Antes de sustituir a la anterior se comprueba y se prueba; si algo falla, se queda la que había. Si falta, está vieja o no conoce la IP, la línea no sale y todo lo demás funciona igual. En desarrollo todo llega de `localhost`, que no está en ningún sitio: con `IP_DE_PRUEBA` en el `.env` se finge entrar desde otra IP. Publicada, la API no arranca si esa variable tiene valor.

`pnpm usuaria:alta` pregunta el correo y el nombre, y si se manda la invitación por correo. Por correo vale 24 horas; si no, enseña un enlace que vale 30 minutos, una sola vez y en una pantalla aparte que desaparece. En la base solo queda su hash. Si el correo no sale, no se guarda nada y se puede reintentar. El alta de una cuenta que ya existe solo se rehace con el enlace de la terminal: por correo, quien entrara en ese buzón se quedaría con la cuenta. Ninguna ruta de la API puede crear una cuenta. El enlace se gasta al terminar el alta, no al abrirlo: si se corta a medias, se puede volver a empezar. Su secreto va detrás de `#`, que el navegador nunca manda al servidor, y la web lo quita de la barra en cuanto lo lee. El QR del segundo factor se dibuja en el propio navegador. Al rehacer el alta de una cuenta activa, la contraseña y las sesiones de antes valen hasta el último paso, y entonces se cierran todas a la vez.

### Recuperar la cuenta no rebaja la seguridad

Si olvida la contraseña, recibe un enlace que vale 15 minutos y un solo uso, pero no basta: hace falta también el código del móvil o uno de los diez códigos de recuperación. Tener acceso a su correo no permite entrar. Pedirlo responde lo mismo y tiene el mismo límite tanto si la cuenta existe como si no.

Al cambiar la contraseña o el móvil se cierran las demás sesiones y se olvidan los dispositivos de confianza, en la misma transacción que el cambio. Con un móvil nuevo cambian también los códigos de recuperación: los de antes dejan de valer y se dan otros diez. Para lo delicado hay que haberse identificado en los últimos 5 minutos, con contraseña y código, y esa confirmación se gasta al cambiar cualquiera de los dos. Una prueba comprueba qué rutas lo exigen.

### Adivinar la contraseña sale caro

La contraseña se guarda como un hash Argon2id de 64 MiB. Antes se mezcla con un secreto que vive fuera de la base de datos: con una copia de la base no se puede ni empezar a probar. Si se endurecen los parámetros o se cambia el secreto, cada hash se renueva solo la siguiente vez que se acierta.

Los fallos se cuentan en la base de datos, y cada intento se apunta antes de comprobarlo: mandar cien a la vez no permite probar más. Quien falla demasiado espera él, cada vez más, y no la dueña de la cuenta: se cuenta por cuenta y origen juntos, y aparte hay un límite por cuenta para los ataques repartidos. Un navegador donde ya ha entrado se reconoce con una cookie y lleva su propio límite, así que los fallos de otros no le afectan; esa cookie no da ningún permiso ni quita pasos. Con demasiados códigos malos en un día, alguien sabe ya la contraseña: no se acepta ninguno más hasta que se cambie, y lo que estuviera abierto sigue funcionando. Un correo que no existe responde lo mismo, cuenta igual y tarda parecido que uno real.

### Los avisos dicen lo justo

Cuando entra un dispositivo nuevo, hay varios intentos fallidos o cambia algo del acceso, sale un correo con lo que ha pasado, cuándo y qué hacer si no ha sido ella. Si alguien acierta la contraseña y falla el código, el aviso es otro y sale antes: hay que cambiarla ya. Si un ataque sigue, llega un resumen al día como mucho. Nunca llevan contraseñas ni códigos, y los avisos de seguridad tampoco enlaces: así, uno que los pida es falso. Van en texto y en HTML, con las imágenes dentro para no cargar nada de internet, y salen después de responder, de modo que un servidor de correo lento no retrasa a nadie ni delata si una cuenta existe. Si falla, se repite una vez.

En desarrollo no sale nada: los recoge [Mailpit](https://mailpit.axllent.org).

### Lo sensible va cifrado, y su clave se puede cambiar

Los campos sensibles se cifran uno a uno con AES-256-GCM antes de llegar a la base de datos. Cada dato queda ligado a su tabla, su campo, su fila y su dueña: si alguien lo copia a otro sitio, no se descifra. Lleva además la versión de la clave, y por eso se puede cambiar sin parar la aplicación ni perder datos.

### Los registros no guardan datos personales

Cada petición deja una línea con el método, la ruta declarada, el estado, la duración y un identificador, que es el mismo que ve la usuaria si algo falla. De un error se guardan el tipo, el código y la traza, pero no el mensaje: los de la base de datos llevan los datos dentro.

### Los límites entre carpetas se comprueban

La web y la API no pueden importarse entre sí, un módulo de la API solo puede usar el servicio que otro publica, y en la web las dependencias van en una única dirección. Son reglas de dependency-cruiser en [`.dependency-cruiser.js`](.dependency-cruiser.js), así que saltarse una rompe `pnpm lint` en vez de depender de que alguien lo vea en una revisión.

### La aplicación no es dueña de su base de datos

Hay dos usuarios de PostgreSQL: uno para las migraciones, que crea las tablas, y otro para la aplicación, que no puede crear, cambiar ni borrar ninguna. No recibe permisos por defecto: cada migración le da los justos para cada tabla, y una prueba falla si tiene alguno de más. El superusuario se queda sin contraseña al inicializar, de modo que no puede entrar por la red. Está en [`01-usuarios.sql`](docker/postgres/01-usuarios.sql).

El registro de auditoría va más allá: la aplicación añade filas y las lee, pero no puede cambiarlas, borrarlas ni elegir su fecha. Lo que pasa de 90 días lo borra cada día una función de la base de datos que no admite parámetros y solo hace eso.

### Pruebas contra piezas reales

- **Base de datos:** las pruebas de integración levantan con Testcontainers el mismo `compose.yaml` que se usa para desarrollar, con otro nombre, otro volumen y un puerto libre. Comprueban, entre otras cosas, los permisos de cada usuario.
- **Navegador:** Playwright prueba la web ya compilada contra la API de verdad. Una de las pruebas para la API, comprueba el mensaje de error, la vuelve a arrancar y reintenta con el teclado. Cada pantalla pasa también por axe para buscar fallos de accesibilidad. Los recorridos principales se repiten en Chromium, Firefox y WebKit, a tamaño de ordenador y de móvil: con el perfil de un Android en Chromium y el de un iPhone en WebKit.
- **Política de contenido:** la web compilada se prueba con una CSP que parte de no permitir nada. No admite estilos ni scripts sueltos, salvo el estilo del arranque, que entra por su huella. Cada prueba falla si algo de la página la incumple.
- **Aspecto:** las pantallas del acceso, Configuración, los errores y la oficina se comparan con capturas aprobadas, de ordenador y de móvil, y estas en claro y oscuro.
- **Acceso:** los recorridos crean la cuenta con el comando de verdad y entran con códigos calculados. Van por HTTPS, porque WebKit no guarda la cookie de la sesión sin él: el certificado se crea al empezar, vive solo en memoria y solo lo acepta el navegador de pruebas.

### Precauciones con las dependencias

Una versión publicada hace menos de siete días no se instala, los scripts de instalación están bloqueados salvo permiso expreso y las acciones de GitHub están fijadas por SHA. Antes de cada commit, Gitleaks busca secretos.

Prisma necesita un programa aparte para las migraciones y lo descarga de su servidor. Aquí no se ejecuta sin comprobar: su huella SHA-256 está guardada en [`huellas.ts`](herramientas/src/prisma/huellas.ts), una por plataforma, y si no coincide o falta la de ese equipo, el comando se para.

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

Falta también la clave con la que se cifran los datos sensibles, `CLAVES_DE_CIFRADO`. Se genera con el mismo comando y lleva delante su número de versión: `1:` y las 64 cifras. Si se pierde, lo cifrado con ella no se recupera.

Y por último `PIMIENTAS`, el secreto que refuerza las contraseñas. Tiene el mismo formato y debe ser otro distinto: `1:` y 64 cifras nuevas. Si se pierde, ninguna contraseña guardada vuelve a servir.

`CORREO_SALIENTE`, `CORREO_REMITENTE`, `CORREO_DE_CONTACTO` y `NOMBRE_DE_CONTACTO` ya sirven para desarrollar. El contacto es quien invita y a quien se pide ayuda, y aparece en los correos. Fuera de este equipo, el servidor se escribe como `smtps://usuario:contraseña@servidor:465`; con `smtp://` se exige STARTTLS.

**3. Arrancar**

```sh
pnpm dev
```

Levanta la base de datos, aplica las migraciones pendientes y arranca la API y la web, con recarga al guardar. Abre <http://localhost:5173>: sin sesión, lo primero es entrar. En Safari no se puede, porque no guarda por HTTP la cookie de la sesión; en Chrome y Firefox, sí.

`Ctrl+C` para la API y la web. Los correos se leen en <http://localhost:8025>. La base de datos y Mailpit siguen en marcha; se paran con `docker compose stop`.

## Comandos

| Comando                           | Qué hace                                                                                                                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                        | Arranca todo para desarrollar                                                                                                                                              |
| `pnpm medir`                      | Compila la web y la abre con un medidor de fps. Necesita `pnpm dev` en marcha y haber entrado antes. Con `pnpm dev`, el mismo medidor sale en <http://localhost:5173/?fps> |
| `pnpm bd:migrar`                  | Aplica las migraciones pendientes. `pnpm dev` ya lo hace                                                                                                                   |
| `pnpm prisma …`                   | Cualquier orden de Prisma, tras comprobar su motor. Por ejemplo, `pnpm prisma migrate dev --create-only --name notas` prepara una migración                                |
| `pnpm usuaria:alta`               | Crea la cuenta, o la rehace: manda la invitación por correo o enseña el enlace                                                                                             |
| `pnpm clave:cambiar`              | Cifra de nuevo los datos sensibles con la clave más reciente                                                                                                               |
| `pnpm sitios:actualizar`          | Descarga la base de sitios del mes, opcional                                                                                                                               |
| `pnpm tareas:ejemplo`             | Pone tareas inventadas en una cuenta que aún no tiene ninguna, solo en desarrollo                                                                                          |
| `pnpm correos:ejemplos`           | Manda a Mailpit un ejemplo de cada correo, solo en desarrollo                                                                                                              |
| `pnpm generar`                    | Genera el cliente de Prisma. Los comandos que lo necesitan ya lo hacen                                                                                                     |
| `pnpm verificar`                  | Ejecuta todas las comprobaciones, las pruebas y la compilación. Al acabar dice lo que ha tardado cada parte y las diez pruebas más lentas                                  |
| `pnpm verificar:rapido`           | Lo mismo, pero de integración y navegador solo las pruebas de lo que ha cambiado respecto a `main`. Ante la duda, todas                                                    |
| `pnpm lint`                       | oxlint, formato, estilos y límites entre carpetas                                                                                                                          |
| `pnpm formatear`                  | Aplica el formato                                                                                                                                                          |
| `pnpm tipos`                      | Comprueba los tipos                                                                                                                                                        |
| `pnpm test`                       | Pruebas unitarias                                                                                                                                                          |
| `pnpm test:api`                   | Pruebas de integración y de permisos, con PostgreSQL real                                                                                                                  |
| `pnpm test:e2e`                   | Pruebas en el navegador, con Chromium                                                                                                                                      |
| `pnpm test:recorridos 'firefox*'` | Los recorridos principales en otro navegador: `'firefox*'` o `'webkit*'`                                                                                                   |
| `pnpm documentos`                 | Revisa el formato y los enlaces de los documentos                                                                                                                          |
| `pnpm estilos`                    | Busca espacios, radios, letras y colores fuera del tema                                                                                                                    |
| `pnpm comentarios`                | Busca comentarios fuera de los permitidos                                                                                                                                  |
| `pnpm secretos`                   | Busca secretos en todo el historial                                                                                                                                        |
| `pnpm auditar`                    | Busca fallos conocidos en las dependencias de producción                                                                                                                   |

La primera vez, `pnpm verificar` y `pnpm test:e2e` tardan más: descargan la imagen de Playwright, que ocupa casi 4 GB.

## Cambiar la clave de cifrado

1. Genera otra con `openssl rand -hex 32` y añádela a `CLAVES_DE_CIFRADO` con el número siguiente, sin quitar la anterior: `1:…,2:…`. La de número más alto es la que se usa para escribir.
2. Reinicia la API. Desde ahora escribe con la nueva y lee con las dos.
3. Ejecuta `pnpm clave:cambiar`. Se puede cortar y repetir sin peligro; al terminar dice si queda algo por cambiar.
4. Cuando diga que las anteriores ya no hacen falta, quítalas y reinicia. Las copias de seguridad antiguas siguen necesitando la suya: guárdala mientras existan.

## Actualizar Prisma

Al cambiar la versión de Prisma, o al usarlo en una plataforma nueva, los comandos de la base de datos se paran hasta guardar las huellas:

1. Cambia la versión exacta en `apps/api/package.json` y ejecuta `pnpm install`.
2. Mira la versión del motor y la plataforma de tu equipo:

   ```sh
   cd apps/api && node -e "
   const { createRequire } = require('node:module');
   const prisma = createRequire(require.resolve('prisma/package.json'));
   const motores = createRequire(prisma.resolve('@prisma/engines'));
   console.log(prisma('@prisma/engines').enginesVersion);
   motores('@prisma/get-platform').getBinaryTargetForCurrentPlatform().then(console.log);
   "
   ```

3. Por **cada** plataforma de `huellas.ts`, calcula la huella y compárala con la que publica Prisma. Tienen que ser iguales:

   ```sh
   motor=https://binaries.prisma.sh/all_commits/VERSION/PLATAFORMA/schema-engine
   curl -fsSL "$motor.gz" | gunzip | sha256sum
   curl -fsSL "$motor.sha256"
   ```

4. Repite el paso 3 desde otra red. Las dos huellas salen del mismo servidor, así que esto no descarta que lo hayan comprometido, pero sí que alguien altere la descarga por el camino.
5. Cambia la versión y todas las huellas en `herramientas/src/prisma/huellas.ts`, en el mismo commit que la versión de Prisma, y ejecuta `pnpm verificar`.

Para una plataforma nueva bastan los pasos 2 a 5, con su huella añadida a las demás.

## Próximos pasos

1. Notas, tableros y avisos en todos los departamentos.
2. Los modelos y los personajes en 3D.
3. Publicarla, y después lo propio de cada departamento.
