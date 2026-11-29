#!/usr/bin/env bash
# One-step install of Festkassa on a fresh Ubuntu/Debian server.  Run as root:  bash deploy/install.sh
set -euo pipefail
cd "$(dirname "$0")"
if ! command -v docker >/dev/null 2>&1; then
  echo "Installing Docker …"
  apt-get update -y && apt-get install -y ca-certificates curl
  curl -fsSL https://get.docker.com | sh
fi
if [ ! -f .env ]; then
  IP="$(curl -4 -fsS https://api.ipify.org || hostname -I | awk '{print $1}')"
  SUGGEST="${IP//./-}.sslip.io"
  echo
  echo "Which web address should Festkassa use?"
  echo "  • Your own domain (its DNS A record must point to ${IP}), e.g. kassa.pfarre-musterdorf.at"
  echo "  • or press Enter to use the free address: ${SUGGEST}"
  read -r -p "Address: " DOMAIN
  DOMAIN="${DOMAIN:-$SUGGEST}"
  echo "DOMAIN=${DOMAIN}" > .env
fi
. ./.env
docker compose up -d --build
echo
echo "  ✓ Festkassa is starting at:  https://${DOMAIN}"
echo "    (the HTTPS certificate can take up to a minute the first time)"
echo "    Guests:  https://${DOMAIN}/order"
echo "    Log in as Admin with PIN 1234 and change the PIN immediately."
