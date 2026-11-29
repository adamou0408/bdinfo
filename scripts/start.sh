#!/usr/bin/env bash
# Production start: apply migrations, create the first admin if needed, then serve.
set -euo pipefail
npx prisma migrate deploy
node scripts/bootstrap-admin.mjs
exec npx next start -p "${PORT:-3000}"
