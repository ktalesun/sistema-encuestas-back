# Changelog — sistema-encuestas-back (Encuesthik, backend)

Todos los cambios relevantes de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado es [semántico](https://semver.org/lang/es/) (MAJOR.MINOR.PATCH).

| Versión | Entrega del curso | Resumen |
|---|---|---|
| 1.2.0 | Entrega final | Segundo servicio de CI en la nube (CircleCI), publicación en GHCR y más pruebas |
| 1.1.0 | Entrega 2 | Pipeline de Jenkins como código |
| 1.0.0 | Entrega 1 | Contenerización con Docker y primer CI en GitHub Actions |
| 0.1.0 | — | Aplicación base (sin contenedores) |

## [1.2.0] - 2026-12-07 (Entrega final)

### Añadido
- `.circleci/config.yml`: segundo servicio de CI en la nube. Corre las pruebas, construye la imagen y la publica en GitHub Container Registry (`ghcr.io/ktalesun/sistema-encuestas-api`) en `main` y en las etiquetas de versión.
- Pruebas unitarias nuevas (de 1 a 10): `AuthService.login` (6 casos: correo inexistente, usuario inactivo, licencia inactiva, licencia expirada, contraseña incorrecta, inicio de sesión correcto) y `LoginDto` (3 casos).
- GitHub Actions: nuevo job `test-backend` que ejecuta Jest antes de construir la imagen.
- Jenkins: nueva etapa `Test - Unitarias Frontend` (Vitest del repositorio del frontend).
- Este `CHANGELOG.md` y las etiquetas de versión en GitHub.

### Cambiado
- `ci/unit-tests.sh` acepta como argumento la carpeta a probar (backend por defecto).

## [1.1.0] - 2026-11-23 (Entrega 2)

### Añadido
- `f73d8b0` Pipeline de Jenkins como código (`Jenkinsfile`): etapas Checkout, Build, Test - Unitarias y Test - Comunicación, con disparo por Poll SCM, credenciales en Jenkins y bloque `post`.
- `f73d8b0` Imagen propia de Jenkins (`jenkins/Dockerfile`, `plugins.txt`, `docker-compose.yml`) con Docker CLI y Compose.
- `f73d8b0` Carpeta `ci/` con los overrides de Compose para CI, las pruebas unitarias en contenedor y la prueba de comunicación por nombre de servicio.

### Cambiado
- `86bd97f` Documentación ajustada.

### Pruebas del pipeline
- `1fc2e2f` Prueba unitaria rota a propósito para comprobar que el build falla.
- `510087a` Revert del commit anterior: el build vuelve a pasar.

## [1.0.0] - 2026-11-10 (Entrega 1)

### Añadido
- `b333856`, `d2e61de` Contenerización del backend (Dockerfile multi-etapa, `docker-compose.yml` con PostgreSQL 16, red `app-network`, healthchecks).
- `03b4a4a`, `8ec0c12`, `4f4963b` Plantilla de variables de entorno de producción (`.env.prod.example`) y `.env.prod` ignorado por Git.
- `6bc277e` Configuración del workspace de pnpm para los paquetes con `postinstall`.
- `da237c9` Registro (logs) de las llamadas recibidas desde el frontend.
- `e7b1267` Workflow de GitHub Actions que construye la imagen en cada push y pull request.

### Corregido
- `902498f` Fechas de validez de licencia y de procesamiento de encuestas en el seed.
- `0b2c9f1` Versión fija de la imagen de PostgreSQL.
- `a330135` README actualizado con los cambios de contenerización.

## [0.1.0] - 2025-12-01 (aplicación base)

### Añadido
- `9661e0b` Módulo de gestión de encuestas (entidades, DTOs y servicios).
- `f708d1b` Módulo de roles con CRUD y permisos.
- `e6a17bb`, `507b480` Documentación de la API y de los tipos de pregunta.
- `c18a629` Validación al eliminar encuestas que ya tienen respuestas.

### Corregido
- `b3f529c` Filtros que aceptan `respuestas_json` como objeto o arreglo.
- `5c76679` Formato de fechas en las estadísticas de reportes.
