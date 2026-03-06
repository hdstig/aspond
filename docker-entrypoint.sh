#!/bin/sh
set -e

# Ensure the database schema exists (idempotent — safe to run on every start)
echo "Setting up database…"
node scripts/setup-db.mjs

exec "$@"
