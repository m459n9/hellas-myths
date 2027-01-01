#!/bin/bash
# Produce a download below the per-file repository limit without splitting chapters.
set -eu
cd "$(dirname "$0")/.."
input="dist/Эллада — От Геликона до Итаки.mp4"
tmp=$(mktemp -d dist/film-XXXXXX)
trap 'rm -rf "$tmp"' EXIT
options=(-nostdin -hide_banner -loglevel error -xerror -i "$input" -map 0:v:0 -map 0:a:0 -map_metadata 0 -map_chapters 0
  -c:v libx264 -preset fast -threads 6 -b:v 820k -pix_fmt yuv420p -passlogfile "$tmp/stats")
ffmpeg "${options[@]}" -pass 1 -an -f null -
ffmpeg "${options[@]}" -pass 2 -c:a copy -movflags +faststart "$tmp/final.mp4"
test "$(stat -f%z "$tmp/final.mp4")" -lt 104857600
mv "$tmp/final.mp4" dist/Hellas-Chronicle.mp4
