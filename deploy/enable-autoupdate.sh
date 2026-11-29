#!/usr/bin/env bash
# One-time setup on the server: install/start Festkassa from this Git checkout and
# switch on automatic updates (checks GitHub every 2 minutes).
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
# reuse the address chosen during an earlier zip-based install
for old in /root/festkassa/deploy/.env "$HOME/festkassa/deploy/.env"; do
  if [ ! -f "$DIR/deploy/.env" ] && [ -f "$old" ] && [ "$old" != "$DIR/deploy/.env" ]; then cp "$old" "$DIR/deploy/.env"; echo "Using existing address from $old"; fi
done
bash "$DIR/deploy/install.sh"
cat > /etc/systemd/system/festkassa-update.service <<UNIT
[Unit]
Description=Festkassa automatic update from GitHub
After=network-online.target docker.service
[Service]
Type=oneshot
ExecStart=/usr/bin/env bash $DIR/deploy/autoupdate.sh
UNIT
cat > /etc/systemd/system/festkassa-update.timer <<UNIT
[Unit]
Description=Check for Festkassa updates every 2 minutes
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now festkassa-update.timer
echo
echo "  ✓ Automatic updates are on. New versions merged on GitHub go live within ~2 minutes."
echo "    See what happened:  journalctl -u festkassa-update -n 20"
echo "    Switch off:         systemctl disable --now festkassa-update.timer"
