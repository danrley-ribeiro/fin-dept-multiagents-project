#!/usr/bin/env bash
# Converte os vídeos das demos 6 e 7 gravados pelo Playwright (web/demos, `demos.config.ts`) para os slides:
# entregas/dsm4/apresentacao/midia/demo6.mp4 e demo7.mp4, com uma capa (png) tirada do próprio vídeo.
# Uso, da raiz do repositório:
#   (cd web && PW_CHANNEL=chromium npx playwright test -c demos.config.ts)
#   bash entregas/dsm4/apresentacao/deck/videos_demos.sh
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/../../../.." && pwd)"
MIDIA="$RAIZ/entregas/dsm4/apresentacao/midia"
mkdir -p "$MIDIA"
for n in 6 7; do
  origem=$(ls "$RAIZ"/web/test-results/gravar-demo-$n-*/video.webm 2>/dev/null || true)
  if [ -z "$origem" ]; then echo "demo$n: sem gravação nova, mantém a atual"; continue; fi
  ffmpeg -v error -y -i "$origem" -an -c:v libx264 -crf 26 -preset slow -strict -2 -pix_fmt yuv420p -movflags +faststart \
    "$MIDIA/demo$n.mp4"
  ffmpeg -v error -y -ss 12 -i "$MIDIA/demo$n.mp4" -frames:v 1 "$MIDIA/demo$n.png"
  echo "demo$n: $(du -h "$MIDIA/demo$n.mp4" | cut -f1)"
done
