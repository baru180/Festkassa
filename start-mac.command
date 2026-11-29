#!/bin/bash
cd "$(dirname "$0")"
command -v node >/dev/null || { echo "Node.js is not installed. Please install it from https://nodejs.org"; read; exit 1; }
node server.js
