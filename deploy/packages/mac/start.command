#!/bin/bash
# Festkassa on the Mac: runs the register server. Leave this window open (closing it stops the register).
RES="$(cd "$(dirname "$0")" && pwd)"
if [ "$(uname -m)" = "arm64" ]; then NODE="$RES/node/arm64/node"; else NODE="$RES/node/x64/node"; fi
"$NODE" -v >/dev/null 2>&1 || NODE="$(command -v node)"
export PORT="${PORT:-8080}"
export DATA_DIR="${DATA_DIR:-$HOME/Documents/Festkassa-Daten}"
mkdir -p "$DATA_DIR"
clear
echo "=============================================="
echo "  FESTKASSA – dieses Fenster offen lassen!"
echo "  (Fenster schließen = Kassa beenden)"
echo "=============================================="
echo "Daten: $DATA_DIR"
echo
if nc -z 127.0.0.1 "$PORT" 2>/dev/null; then
  echo "Festkassa läuft schon – die Kassa wird geöffnet."
  open "http://localhost:$PORT"; sleep 2; exit 0
fi
( sleep 2; open "http://localhost:$PORT" ) &
# caffeinate: the Mac does not go to sleep while the register runs
exec /usr/bin/caffeinate -i "$NODE" "$RES/server.js"
