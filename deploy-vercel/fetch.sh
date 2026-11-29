#!/bin/sh
# Vercel build step: copy the finished Learning per Dollar site (static files) into public/.
# Code and font file names are read from the live page, so this keeps working after site updates.
SRC=https://learning-per-dollar.higgsfield.app
UA="Mozilla/5.0 (Vercel build)"
get() { [ -f "public$1" ] && return 0; mkdir -p "public$(dirname "$1")"; curl -fsSL -A "$UA" "$SRC$1" -o "public$1" || echo "missing $1"; }
mkdir -p public
curl -fsSL -A "$UA" "$SRC/" -o public/index.html || exit 1
for p in /apple-touch-icon.png /favicon-16.png /favicon-32.png /favicon.ico /icon-192.png /icon-512.png /icon-512-maskable.png \
  /robots.txt /site.webmanifest /vendor/plotly.min.js /vendor/topojson/world_110m.json \
  /fonts/Caveat.ttf /fonts/CourierPrime-Bold.ttf /fonts/CourierPrime-Regular.ttf /fonts/Satoshi-Variable.woff2 \
  /assets/classroom-dim.jpg /assets/classroom-lit-sm.jpg /assets/classroom-lit.jpg /assets/cover.jpg /assets/og.jpg /assets/paper.jpg /assets/logo-mark.png \
  /assets/icons/books.png /assets/icons/coin.png /assets/icons/globe.png /assets/icons/podium.png /assets/icons/report.png /assets/icons/search.png \
  /assets/illustrations/compare.jpg /assets/illustrations/learning.jpg /assets/illustrations/money.jpg; do get "$p"; done
# everything the page, its scripts and its stylesheets point to (repeat to catch lazy-loaded chunks)
for i in 1 2 3 4; do
  for p in $(cat public/index.html public/assets/*.js public/assets/*.css 2>/dev/null \
      | grep -oE '(/assets/|\./)[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.(js|css|woff2|woff|ttf)' | sed 's#^\./#/assets/#' | sort -u); do get "$p"; done
done
echo "copied $(find public -type f | wc -l) files"
