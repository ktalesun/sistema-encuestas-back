#!/bin/sh
# Pruebas unitarias (Jest en el backend, Vitest en el frontend) dentro de un contenedor desechable node:20-alpine.
# Se usa "docker cp" en lugar de un volumen porque Jenkins corre en un contenedor y la ruta
# de su workspace no existe en el host de Docker.
set -eu
# Sin argumento prueba el backend; con un argumento (p. ej. "frontend") prueba esa carpeta del workspace.
cd "${1:-$(dirname "$0")/..}"
NAME="ci-unit-tests-$$"
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT

docker create --name "$NAME" -w /tmp/app node:20-alpine sh -c \
  'apk add --no-cache python3 make g++ >/dev/null && corepack enable && pnpm install --frozen-lockfile && pnpm test' >/dev/null
docker cp . "$NAME":/tmp/app
docker start -a "$NAME"
