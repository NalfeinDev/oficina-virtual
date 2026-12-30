-- Se ejecuta una sola vez, al crear el volumen.

\getenv contrasena_migraciones BD_CONTRASENA_MIGRACIONES
\getenv contrasena_app BD_CONTRASENA_APP

CREATE ROLE oficina_migraciones LOGIN PASSWORD :'contrasena_migraciones'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE oficina_app LOGIN PASSWORD :'contrasena_app'
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;

-- Por defecto, cualquier usuario puede conectarse a todas las bases.
REVOKE ALL ON DATABASE oficina, postgres, template1 FROM PUBLIC;

-- Las migraciones son dueñas de la base; la aplicación solo se conecta.
ALTER DATABASE oficina OWNER TO oficina_migraciones;
GRANT CONNECT ON DATABASE oficina TO oficina_app;
GRANT USAGE ON SCHEMA public TO oficina_app;

-- Vale para las tablas que las migraciones creen a partir de ahora.
ALTER DEFAULT PRIVILEGES FOR ROLE oficina_migraciones IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO oficina_app;

-- Sin contraseña, el superusuario solo entra desde dentro del contenedor.
ALTER ROLE postgres PASSWORD NULL;
