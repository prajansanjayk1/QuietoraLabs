#!/usr/bin/env sh
# Starts the site at http://localhost:8080. Installs packages the first time.
cd "$(dirname "$0")"
[ -f .env ] || cp .env.example .env
[ -d node_modules ] || npm install
npm run dev
