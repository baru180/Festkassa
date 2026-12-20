#!/bin/bash
# Festkassa: stops the print bridge program on this Mac and removes it from the start-up items.
HERE="$(cd "$(dirname "$0")" && pwd)"
APP=""
for c in "$HERE/Festkassa.app" "/Applications/Festkassa.app" "$HOME/Applications/Festkassa.app"; do [ -d "$c" ] && APP="$c" && break; done
RES="$APP/Contents/Resources"
if [ "$(uname -m)" = "arm64" ]; then NODE="$RES/node/arm64/node"; else NODE="$RES/node/x64/node"; fi
"$NODE" -v >/dev/null 2>&1 || NODE="$(command -v node)"
"$NODE" "$RES/bridge-setup.js" remove
echo
read -r -p "Enter drücken zum Schließen " _
