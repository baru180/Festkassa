# Running Festkassa on the internet (no festival Wi-Fi needed)

Once Festkassa runs on a server on the internet, every device connects over **mobile data**: cash desk tablets, kitchen iPads and the guests' phones. Nobody has to join a Wi-Fi network, and the QR codes work everywhere.

```
 Guests' phones ─┐
 Cash desk tablets ┼──(mobile data / any internet)──►  https://kassa.your-parish.at  (Festkassa server)
 Kitchen iPads ──┘                                             ▲
                                                               │ fetches print jobs
                         Mac/laptop at the festival ───────────┘  ("Druck-Brücke")
                         └─ USB receipt printers (or network printers on a small router)
```

**Printers are the only thing that has to stay local.** A server on the internet can't reach the printers at your festival. So a Mac or laptop on site runs the **Druck-Brücke** (print bridge). It picks up print jobs over the internet, a phone hotspot is enough, and sends them to the printers:
- **USB printers** plug straight into that Mac or laptop. You need no Wi-Fi at all.
- **Network/Wi-Fi printers** need a small local router shared with the bridge computer. The router doesn't need internet.
- **Without any printers** (kitchen iPads only, guests show their order number on their phone) you don't need a bridge at all.

---

## Step 1 – Get a server (about 15 minutes, once)

Any small Linux server with Docker works. The smallest plan of a typical cloud provider is plenty (1 CPU, 1–2 GB RAM). Two common choices:

**A) Your own small cloud server (recommended).** This could be Hetzner Cloud, which has data centres in Germany and Finland, or any other provider.
1. Create a server with **Ubuntu 24.04** and note its IP address.
2. On your Mac, open Terminal, go to the folder containing `festkassa.zip`, and upload it:
   ```
   scp festkassa.zip root@YOUR-SERVER-IP:
   ```
3. Log in to the server and install Festkassa:
   ```
   ssh root@YOUR-SERVER-IP
   apt-get update && apt-get install -y unzip
   unzip festkassa.zip && bash festkassa/deploy/install.sh
   ```
4. The script asks for a web address:
   - **Without your own domain:** just press Enter. You get a free address like `https://203-0-113-5.sslip.io`.
   - **With your own domain** (e.g. `kassa.pfarre-musterdorf.at`): first create a DNS **A record** pointing to the server IP, then type the domain.

   HTTPS (the lock icon) is set up automatically.

**B) A hosting platform that runs Docker apps** (e.g. Railway, Render, Fly.io). Point it at this folder (it finds the `Dockerfile`) and set these three things:
- a **persistent volume/disk** mounted at `/data`. Without one, all sales are lost on every restart!
- the environment variable `TRUST_PROXY=1`
- the internal port `8080`

### Recommended instead: install from GitHub with automatic updates

If you use the GitHub repository (https://github.com/baru180/Festkassa), install it on the server like this instead of uploading the zip. Afterwards, every change merged on GitHub goes live on its own within about 2 minutes:

```
ssh root@YOUR-SERVER-IP
apt-get update && apt-get install -y git
git clone https://github.com/baru180/Festkassa.git /opt/festkassa
bash /opt/festkassa/deploy/enable-autoupdate.sh
```

If you already installed it from the zip, this keeps your address and all data.
- See recent updates: `journalctl -u festkassa-update -n 20`
- Switch updates off: `systemctl disable --now festkassa-update.timer`

## Step 2 – Set up Festkassa

1. Open your address, for example `https://kassa.pfarre-musterdorf.at`.
2. Log in as **Admin / 1234** and **change the PIN straight away** (a yellow bar reminds you). Give every user their own PIN, ideally 6 digits.
3. Set up products, users and kitchen users as before.
4. Already have data on your Mac? On the Mac, go to *Verwaltung → Daten → Sicherung herunterladen*. On the server, go to *Verwaltung → Daten → Sicherung einspielen*.

## Step 3 – Printers via the Druck-Brücke

The full guide with screenshots is the installation manual (PDF, German and English) in the download package. In short:

1. Under *Verwaltung → Drucker → Druck-Brücken*, create one bridge per location / Wi-Fi (e.g. *Schank*, *Küche*). With a single location, use *Standard*.
2. On each computer on site, install the bridge program once. It then runs invisibly and starts with the computer:
   - Mac: *Druck-Brücke einrichten.command*
   - Windows: *2 - Druck-Bruecke einrichten.bat*
   - mini-PC register: *1 - Einrichten.bat*
   - Raspberry Pi / Linux: `node deploy/bridge/bridge-setup.js install https://your-address`
3. The computer appears under *Computer mit Druck-Brücken-Programm*. On the bridge's card, choose it and press **▶ Verbinden**.
4. For each printer, set **Wer druckt?** to *Druck-Brücke vor Ort* and choose its bridge. Enter the printer details as seen *from the bridge computer*. Then press **Testdruck**.

If the connection drops, the bridge reconnects by itself. Print jobs wait up to 15 minutes, and printer errors appear on the bridge card and as red messages at the cash desks. The manual alternative (a window with a key) is still available on each card under *Manuell mit Schlüssel*.

The download packages are built with `deploy/packages/build.sh` (see the comment at its top).

## Step 4 – QR codes for guests

Under *Verwaltung → Gäste-QR*, the address is now your internet address. Leave the guest Wi-Fi name empty and the cards will only show the ordering QR code. Guests can order over mobile data.

---

## Good to know

- **Security:** PINs are limited to 5 wrong attempts per device. After that the device has to wait 5 minutes, and too many wrong attempts on one user lock that user for 15 minutes. Logins stay valid for 14 days, also across server restarts. Use your own PINs, and keep the number of admins small.
- **Backups:** the server keeps its own backup copies, which are on the server too. After each festival day, also download a backup under *Daten* to keep a copy off the server.
- **Updates:** with the GitHub install they happen automatically after you merge on GitHub. With the zip install, upload the new files over the old ones, then run `bash festkassa/deploy/update.sh`. Your data stays either way.
- **Logs:** `cd festkassa/deploy && docker compose logs -f`
- **Internet problems at the festival:** cash desks and kitchen iPads need a connection to the server. Where mobile reception is poor, a 5G/LTE router with a good antenna at the cash desk helps. Alternatively, keep running Festkassa on the Mac with your own Wi-Fi as before; both setups use the same app.
- **Human meets Tech games:** the folder `games/` is served at `https://YOUR-ADDRESS/games/`, separately from the cash desk (see `games/README.md`). To remove them, delete the `games` block in `deploy/Caddyfile` and the `../games` line in `deploy/docker-compose.yml`.
