#!/usr/bin/env bash
# ============================================================
# RoomDesk — build para Cloudflare Pages
# No hay framework: solo copiamos a dist/ los archivos que el
# navegador necesita. Así NO se publican el servidor Python,
# las Edge Functions (.ts), los .sql ni scripts internos.
#
# Cloudflare Pages:
#   Build command:          bash build.sh
#   Build output directory: dist
# ============================================================
set -euo pipefail

rm -rf dist
mkdir -p dist

cp index.html sw.js _redirects _headers dist/
cp -r Login Dashboard assets dist/

mkdir -p "dist/Booking Engine"
cp -r "Booking Engine/Reservas" "dist/Booking Engine/"

# Scripts internos que nunca deben quedar públicos
rm -f dist/Login/seed-users.js

echo "Build listo:"
find dist -type f | sort
