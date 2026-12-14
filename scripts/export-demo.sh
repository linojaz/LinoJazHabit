#!/usr/bin/env bash
# Genera un prototipo estático en ./out (sin API: el pago queda en modo demo).
set -euo pipefail
cd "$(dirname "$0")/.."
mv src/app/api /tmp/lj-api-backup
trap 'mv /tmp/lj-api-backup src/app/api' EXIT
STATIC_EXPORT=1 NEXT_PUBLIC_STATIC_DEMO=1 npx next build
