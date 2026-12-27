#!/bin/bash
# Manual print bridge in a Terminal window, with a bridge key.
# Easier: "Druck-Brücke einrichten.command" (runs in the background, connected with a button in Festkassa).
HERE="$(cd "$(dirname "$0")" && pwd)"
APP=""
for c in "$HERE/Festkassa.app" "/Applications/Festkassa.app" "$HOME/Applications/Festkassa.app"; do [ -d "$c" ] && APP="$c" && break; done
if [ -z "$APP" ]; then echo "Festkassa.app nicht gefunden."; read -r; exit 1; fi
RES="$APP/Contents/Resources"
if [ "$(uname -m)" = "arm64" ]; then NODE="$RES/node/arm64/node"; else NODE="$RES/node/x64/node"; fi
"$NODE" -v >/dev/null 2>&1 || NODE="$(command -v node)"
export DATA_DIR="$HOME/Documents/Festkassa-Daten"; mkdir -p "$DATA_DIR"
CFG="$DATA_DIR/bridge.json"
clear
echo "=============================================="
echo "  FESTKASSA DRUCK-BRÜCKE (manuell, mit Schlüssel)"
echo "  Fenster offen lassen, solange gedruckt wird."
echo "=============================================="
A=n
if [ -f "$CFG" ]; then
  "$NODE" -e "try{console.log('Gespeichert: '+JSON.parse(require('fs').readFileSync(process.argv[1],'utf8')).url)}catch(e){}" "$CFG"
  read -r -p "Enter = so starten   /   n = neu eingeben: " A
fi
if [ "$A" = "n" ]; then
  echo "Beides steht in Festkassa unter Verwaltung → Drucker → Druck-Brücken → „Manuell mit Schlüssel“."
  read -r -p "Server-Adresse: " FK_URL
  read -r -p "Brücken-Schlüssel: " FK_KEY
  FK_URL="$FK_URL" FK_KEY="$FK_KEY" "$NODE" -e "let u=process.env.FK_URL.trim().replace(/\/+\$/,'');if(!/^https?:\/\//i.test(u))u='https://'+u;u=u.replace(/^(https?:\/\/)(\d+)\.(\d+)\.(\d+)\.(\d+)\.sslip\.io/i,'\$1\$2-\$3-\$4-\$5.sslip.io');require('fs').writeFileSync(process.argv[1],JSON.stringify({url:u,key:process.env.FK_KEY.trim()}))" "$CFG"
fi
while true; do
  /usr/bin/caffeinate -i "$NODE" "$RES/server.js" --bridge
  echo "Verbindung beendet – neuer Start in 5 Sekunden …"; sleep 5
done
