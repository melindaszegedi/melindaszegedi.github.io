#!/bin/bash
# Makes the intro video. The local server has to run: node game/dev/serve.js
#   make.sh <work folder> voice <recording>                cuts and cleans the voice. Without this step there is only text and music
#   make.sh <work folder> pictures <wide|tall> [part...]   records the parts, three at a time
#   make.sh <work folder> film <out folder>                 sound, stills, and the two finished files
set -e; here=$(cd "$(dirname "$0")" && pwd); work=$1; todo=$2; shift 2; page=${PAGE:-http://localhost:8098/game/}; mkdir -p "$work/wide" "$work/tall"; [ "$todo" != voice ] || node "$here/voice.mjs" "$1" "$work"; node "$here/pace.mjs" "$work"
for t in record join; do [ "$work/$t" -nt "$here/$t.swift" ] || swiftc -suppress-warnings -O "$here/$t.swift" -o "$work/$t"; done
parts=(stem tour cells cases next end)
if [ "$todo" = voice ]; then exit; elif [ "$todo" = pictures ]; then
  mode=$1; shift || true; [ $# -gt 0 ] && parts=("$@"); set +e
  for p in "${parts[@]}"; do "$work/record" video $page "$work/timing.json" $p $mode "$work/$mode/$p.mov" & while [ "$(jobs -r | wc -l)" -ge 3 ]; do sleep 0.3; done; done; wait
else
  out=$1; mkdir -p "$out"
  for m in wide tall; do ( rate=1300; [ $m = tall ] && rate=810; "$work/record" sound $page "$work/timing.json" "$work/$m" "$work/voice" "$work/$m.wav"; "$work/join" "$out/$m.mp4" ${RATE:-$rate} "$work/$m.wav" $(for p in "${parts[@]}"; do echo "$work/$m/$p.mov"; done) ) & done; wait
fi
