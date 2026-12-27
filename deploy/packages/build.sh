#!/bin/bash
# Builds the download packages from this repository:
#   Festkassa-Mac            Festkassa.app (Apple Silicon + Intel) + print bridge set-up
#   Festkassa-Windows        Windows 10/11, 64 bit: server and/or print bridge
#   Festkassa-Kasse-Win32    mini-PC register: Windows 10, 32 bit, 800 × 600, Edge kiosk + print bridge
#   Festkassa-Linux          source for Raspberry Pi / Linux / own server (Node.js from the system)
#
# Usage: deploy/packages/build.sh NODE_DIR OUT_DIR [SERVER_URL]
#   NODE_DIR holds the official Node.js 22 builds: mac-arm64/node  mac-x64/node  win-x64/node.exe  win-x86/node.exe
#   SERVER_URL (optional) is suggested in the set-up steps, e.g. https://kassa.example.at
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/../.." && pwd); T="$ROOT/deploy/packages"; B="$ROOT/deploy/bridge"
NODE_DIR=$(cd "$1" && pwd); OUT=$2; URL=${3:-https://}
mkdir -p "$OUT"; OUT=$(cd "$OUT" && pwd)
VER=$(node -p "require('$ROOT/package.json').version"); DATE=$(date +%d.%m.%Y); REV=$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo -)
NV=$("$NODE_DIR/mac-x64/node" -v 2>/dev/null || node -v)
fill() { sed -e "s#__DEFAULT_URL__#${URL}#g" -e "s#__VERSION__#${VER}#g" "$1" > "$2"; }
appfiles() { mkdir -p "$1"; cp -r "$ROOT/server.js" "$ROOT/package.json" "$ROOT/lib" "$ROOT/public" "$1/"; cp "$B/bridge-setup.js" "$1/"; }
crlf() { python3 -c "import sys;d=open(sys.argv[1],encoding='utf-8').read().replace('\r\n','\n').replace('\n','\r\n');open(sys.argv[1],'w',encoding='utf-8',newline='').write(d)" "$1"; }
version() { printf 'Festkassa %s – %s\nVersion %s vom %s (Code %s)\nNode.js %s (offiziell, signiert von der OpenJS Foundation)\n' "$1" "$2" "$VER" "$DATE" "$REV" "$NV" > "$3"; }
rm -rf "$OUT"/Festkassa-Mac "$OUT"/Festkassa-Windows "$OUT"/Festkassa-Kasse-Win32 "$OUT"/Festkassa-Linux

# ---------------------------------------------------------------- Mac
M="$OUT/Festkassa-Mac"; A="$M/Festkassa.app/Contents"
mkdir -p "$A/MacOS" "$A/Resources/node/arm64" "$A/Resources/node/x64"
fill "$T/mac/Info.plist" "$A/Info.plist"
cp "$T/mac/Festkassa" "$A/MacOS/Festkassa"
appfiles "$A/Resources"
cp "$T/mac/start.command" "$A/Resources/"
cp "$NODE_DIR/mac-arm64/node" "$A/Resources/node/arm64/node"; cp "$NODE_DIR/mac-x64/node" "$A/Resources/node/x64/node"
python3 -c "from PIL import Image;Image.open('$ROOT/public/app-512.png').convert('RGBA').save('$A/Resources/Festkassa.icns',sizes=[(16,16),(32,32),(64,64),(128,128),(256,256),(512,512)])"
cp "$T/mac/Druck-Brücke.command" "$M/"
for f in "Druck-Brücke einrichten.command" "Druck-Brücke entfernen.command"; do fill "$B/$f" "$M/$f"; done
chmod +x "$A/MacOS/Festkassa" "$A/Resources/start.command" "$A/Resources/node/"*/node "$M/"*.command
cp "$T/readme/LIES-MICH-Mac.txt" "$M/LIES MICH - READ ME.txt"
version "für den Mac" "macOS 11 oder neuer, Apple Silicon und Intel" "$M/VERSION.txt"

# ---------------------------------------------------------------- Windows 64 bit
W="$OUT/Festkassa-Windows"
appfiles "$W/app"; cp "$NODE_DIR/win-x64/node.exe" "$W/app/node.exe"
cp "$T/windows/1 - Festkassa starten.bat" "$T/windows/3 - Windows-Drucker anzeigen.bat" "$T/windows/5 - Druck-Bruecke im Fenster (mit Schluessel).bat" "$W/"
fill "$B/2 - Druck-Bruecke einrichten.bat" "$W/2 - Druck-Bruecke einrichten.bat"
cp "$B/Druck-Bruecke entfernen.bat" "$W/4 - Druck-Bruecke entfernen.bat"
cp "$T/readme/LIES-MICH-Windows.txt" "$W/LIES MICH - READ ME.txt"
version "für Windows" "Windows 10/11, 64 Bit" "$W/VERSION.txt"

# ---------------------------------------------------------------- Windows 32 bit mini-PC register
K="$OUT/Festkassa-Kasse-Win32"
appfiles "$K/app"; cp "$NODE_DIR/win-x86/node.exe" "$K/app/node.exe"
fill "$T/win32/1 - Einrichten.bat" "$K/1 - Einrichten.bat"
cp "$T/win32/2 - Kasse starten.bat" "$T/win32/3 - Windows-Drucker anzeigen.bat" "$T/win32/4 - Kasse bei Windows-Start (ein-aus).bat" "$K/"
cp "$B/Druck-Bruecke entfernen.bat" "$K/5 - Druck-Bruecke entfernen.bat"
cp "$T/readme/LIES-MICH-Win32.txt" "$K/LIES MICH - READ ME.txt"
version "Kasse Mini-PC" "Windows 10, 32 Bit, 800 × 600" "$K/VERSION.txt"
for f in "$W"/*.bat "$W"/*.txt "$K"/*.bat "$K"/*.txt; do crlf "$f"; done

# ---------------------------------------------------------------- Linux / Raspberry Pi / own server
L="$OUT/Festkassa-Linux"; mkdir -p "$L"
(cd "$ROOT" && git ls-files -z | grep -zv '^android/' | xargs -0 -I{} cp --parents {} "$L/")
cp "$T/readme/LIES-MICH-Linux.txt" "$L/LIES MICH - READ ME.txt"
version "für Linux / Raspberry Pi" "Node.js 18 oder neuer aus dem System" "$L/VERSION.txt"
echo "Built in $OUT: Festkassa-Mac Festkassa-Windows Festkassa-Kasse-Win32 Festkassa-Linux"
