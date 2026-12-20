#!/bin/bash
# Festkassa: installs the print bridge program on this Mac (once). It then runs invisibly in the background
# and starts with the Mac. Connect it in Festkassa: Verwaltung → Drucker → Druck-Brücken → „Verbinden“.
HERE="$(cd "$(dirname "$0")" && pwd)"
APP=""
for c in "$HERE/Festkassa.app" "/Applications/Festkassa.app" "$HOME/Applications/Festkassa.app"; do [ -d "$c" ] && APP="$c" && break; done
if [ -z "$APP" ]; then echo "Festkassa.app nicht gefunden – bitte im Ordner Festkassa-Mac starten."; read -r; exit 1; fi
RES="$APP/Contents/Resources"
if [ "$(uname -m)" = "arm64" ]; then NODE="$RES/node/arm64/node"; else NODE="$RES/node/x64/node"; fi
"$NODE" -v >/dev/null 2>&1 || NODE="$(command -v node)"
clear
export FESTKASSA_URL="${FESTKASSA_URL:-__DEFAULT_URL__}"
"$NODE" "$RES/bridge-setup.js" install
echo
read -r -p "Enter drücken zum Schließen " _
