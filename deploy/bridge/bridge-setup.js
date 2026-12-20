// Festkassa print bridge – installs the background program on this computer (once).
// It starts with the computer, runs invisibly and prints for the bridges that are connected to this computer
// in Festkassa (Verwaltung → Drucker → Druck-Brücken → „Verbinden“). No key or terminal needed afterwards.
//
//   node bridge-setup.js install [server-address]     (asks for the address if none is given)
//   node bridge-setup.js remove
//
// Lies next to server.js (Mac: Festkassa.app/Contents/Resources, Windows: app\, Linux: the Festkassa folder).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), net = require('net'), cp = require('child_process');
const action = process.argv[2] || 'install';
const NODE = process.execPath, HOME = os.homedir();
// the Festkassa program: next to this file (packages) or two folders up (git checkout: deploy/bridge/)
const HERE = [__dirname, path.join(__dirname, '..', '..')].find((d) => fs.existsSync(path.join(d, 'server.js'))) || __dirname;
const LABEL = 'at.festkassa.bruecke';
const WIN_STARTUP = path.join(process.env.APPDATA || '', 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup');
const WIN_VBS = path.join(WIN_STARTUP, 'Festkassa Druck-Bruecke.vbs');
const MAC_DIR = path.join(HOME, 'Library', 'Application Support', 'Festkassa-Bruecke');
const MAC_PLIST = path.join(HOME, 'Library', 'LaunchAgents', LABEL + '.plist');
const LINUX_UNIT = path.join(HOME, '.config', 'systemd', 'user', 'festkassa-bruecke.service');
const dataDir = { win32: path.join(HOME, 'Documents', 'Festkassa-Daten'), darwin: path.join(MAC_DIR, 'data') }[process.platform] || path.join(HOME, '.festkassa-bruecke');
const cfgFile = path.join(dataDir, 'bridge-service.json');
const logFile = path.join(dataDir, 'druckbruecke.log');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const say = (s = '') => console.log(s);
const run = (cmd, args) => { try { return cp.execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString().trim(); } catch { return ''; } };
const runOk = (cmd, args) => { try { cp.execFileSync(cmd, args, { stdio: 'ignore' }); return true; } catch { return false; } };
const fixUrl = (u) => {
  let url = String(u || '').trim().replace(/\/+$/, '');
  if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url.replace(/^(https?:\/\/)(\d+)\.(\d+)\.(\d+)\.(\d+)\.sslip\.io/i, '$1$2-$3-$4-$5.sslip.io');
};
const ask = (q) => new Promise((r) => { const rl = require('readline').createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); r(a.trim()); }); });
const isRunning = () => new Promise((r) => { const s = net.connect(41415, '127.0.0.1'); s.on('connect', () => { s.destroy(); r(true); }); s.on('error', () => r(false)); s.setTimeout(1500, () => { s.destroy(); r(false); }); });
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function computerName() {
  if (process.platform === 'darwin') return run('/usr/sbin/scutil', ['--get', 'ComputerName']) || os.hostname();
  if (process.platform === 'win32') return process.env.COMPUTERNAME || os.hostname();
  return os.hostname();
}

function stop() {
  if (process.platform === 'darwin') {
    run('/bin/launchctl', ['bootout', `gui/${process.getuid()}/${LABEL}`]);
    run('/bin/launchctl', ['unload', MAC_PLIST]);
  } else if (process.platform === 'win32') {
    // the hidden starter (wscript … .vbs) and the program itself
    run('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command',
      "Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match '--bridge-service|Festkassa Druck-Bruecke\\.vbs' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"]);
  } else {
    run('systemctl', ['--user', 'stop', 'festkassa-bruecke']);
  }
}

async function install() {
  say('==============================================');
  say('  FESTKASSA DRUCK-BRÜCKE – einmalig einrichten');
  say('==============================================');
  say('Das Programm läuft danach unsichtbar im Hintergrund und startet');
  say('automatisch mit dem Computer. Verbunden wird in Festkassa:');
  say('Verwaltung → Drucker → Druck-Brücken → „Verbinden“.');
  say();
  fs.mkdirSync(dataDir, { recursive: true });
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8')); } catch {}
  let url = fixUrl(process.argv[3]);
  if (!url) {
    const def = fixUrl(cfg.url || (/__/.test(process.env.FESTKASSA_URL || '') ? '' : process.env.FESTKASSA_URL)); // __DEFAULT_URL__ = placeholder, filled in when the packages are built
    const a = await ask(`Server-Adresse${def ? ` [Enter = ${def}]` : ' (z. B. https://kassa.example.at)'}: `);
    url = fixUrl(a || def);
  }
  if (!url) { say('Keine Server-Adresse – abgebrochen.'); return false; }
  try { // is this really a Festkassa server?
    const r = await fetch(url + '/api/login-users', { signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const d = await r.json(); say(`✓ Server gefunden: ${d.festivalName || url}`);
  } catch (e) { say(`⚠️  Der Server antwortet gerade nicht (${e.message}). Ich richte trotzdem ein – das Programm versucht es laufend weiter.`); }
  cfg.url = url; cfg.name = computerName();
  fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 1), { mode: 0o600 });

  stop(); await sleep(800);
  const p = process.platform;
  if (p === 'darwin') {
    // own copy in ~/Library, so it keeps working when the download folder is tidied up
    fs.mkdirSync(MAC_DIR, { recursive: true });
    fs.copyFileSync(path.join(HERE, 'server.js'), path.join(MAC_DIR, 'server.js'));
    for (const f of ['package.json', 'bridge-setup.js']) if (fs.existsSync(path.join(HERE, f))) fs.copyFileSync(path.join(HERE, f), path.join(MAC_DIR, f));
    fs.cpSync(path.join(HERE, 'lib'), path.join(MAC_DIR, 'lib'), { recursive: true });
    fs.copyFileSync(NODE, path.join(MAC_DIR, 'node')); fs.chmodSync(path.join(MAC_DIR, 'node'), 0o755);
    fs.mkdirSync(path.dirname(MAC_PLIST), { recursive: true });
    fs.writeFileSync(MAC_PLIST, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key><array><string>${xml(path.join(MAC_DIR, 'node'))}</string><string>${xml(path.join(MAC_DIR, 'server.js'))}</string><string>--bridge-service</string></array>
  <key>EnvironmentVariables</key><dict><key>DATA_DIR</key><string>${xml(dataDir)}</string><key>BRIDGE_LOG</key><string>${xml(logFile)}</string></dict>
  <key>WorkingDirectory</key><string>${xml(MAC_DIR)}</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
  <key>ThrottleInterval</key><integer>10</integer>
</dict></plist>
`);
    if (!runOk('/bin/launchctl', ['bootstrap', `gui/${process.getuid()}`, MAC_PLIST])) runOk('/bin/launchctl', ['load', '-w', MAC_PLIST]); // older macOS
  } else if (p === 'win32') {
    // hidden starter in the Startup folder: restarts the program if it ever stops with an error
    const old = path.join(WIN_STARTUP, 'Festkassa Druck-Bruecke.lnk'); // previous window version with a key
    if (fs.existsSync(old)) { fs.unlinkSync(old); say('(alte Autostart-Verknüpfung mit Schlüssel entfernt)'); }
    const q = (s) => '""' + s + '""';
    const vbs = [
      "' Festkassa Druck-Bruecke - startet unsichtbar mit Windows (entfernen: 'Druck-Bruecke entfernen')",
      'Set sh = CreateObject("WScript.Shell")',
      `sh.Environment("Process")("DATA_DIR") = "${dataDir}"`,
      `sh.Environment("Process")("BRIDGE_LOG") = "${logFile}"`,
      `sh.CurrentDirectory = "${HERE}"`,
      'Do',
      `  rc = sh.Run("${q(NODE)} ${q(path.join(HERE, 'server.js'))} --bridge-service", 0, True)`,
      '  If rc = 0 Then Exit Do',
      '  WScript.Sleep 5000',
      'Loop', ''].join('\r\n');
    fs.mkdirSync(WIN_STARTUP, { recursive: true });
    fs.writeFileSync(WIN_VBS, Buffer.from(vbs, 'latin1'));
    cp.spawn('wscript.exe', [WIN_VBS], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  } else {
    fs.mkdirSync(path.dirname(LINUX_UNIT), { recursive: true });
    fs.writeFileSync(LINUX_UNIT, `[Unit]
Description=Festkassa Druck-Bruecke
After=network-online.target

[Service]
Environment=DATA_DIR=${dataDir}
ExecStart=${NODE} ${path.join(HERE, 'server.js')} --bridge-service
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target
`);
    run('systemctl', ['--user', 'daemon-reload']); run('systemctl', ['--user', 'enable', '--now', 'festkassa-bruecke']);
    say(`Damit es auch ohne Anmeldung startet (Raspberry Pi):  sudo loginctl enable-linger ${os.userInfo().username}`);
  }
  for (let i = 0; i < 20 && !(await isRunning()); i++) await sleep(500);
  say();
  if (await isRunning()) {
    say(`✓ Fertig – die Druck-Brücke läuft im Hintergrund und startet ab jetzt mit dem Computer.`);
    say(`  Dieser Computer heißt in Festkassa:  „${cfg.name}“`);
    say('  Jetzt in Festkassa: Verwaltung → Drucker → Druck-Brücken → bei der Brücke');
    say(`  „${cfg.name}“ auswählen und auf „Verbinden“ tippen.`);
    return true;
  }
  say('✗ Das Programm ist nicht gestartet. Bitte ein Foto von diesem Fenster schicken.');
  try { say(fs.readFileSync(logFile, 'utf8').split('\n').slice(-8).join('\n')); } catch {}
  return false;
}

async function remove() {
  stop();
  for (const f of [WIN_VBS, MAC_PLIST, LINUX_UNIT]) if (fs.existsSync(f)) fs.unlinkSync(f);
  if (process.platform === 'linux') run('systemctl', ['--user', 'disable', 'festkassa-bruecke']);
  await sleep(800);
  say(await isRunning() ? '⚠️  Das Programm läuft noch – bitte den Computer neu starten.' : '✓ Druck-Brücke entfernt – sie startet nicht mehr mit dem Computer.');
  say('  (In Festkassa unter Verwaltung → Drucker → Druck-Brücken kann der Computer jetzt „Entfernt“ werden.)');
  return true;
}

(action === 'remove' ? remove() : install()).then((ok) => process.exit(ok ? 0 : 1), (e) => { console.error(e); process.exit(1); });
