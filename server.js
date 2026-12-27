// Festkassa – cashier desk for community festivals
// Zero dependencies. Requires Node.js 18+.  Start with:  node server.js
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const net = require('net');
const os = require('os');
const { spawn } = require('child_process');
const { reportPdf } = require('./lib/pdf');
const sumup = require('./lib/sumup');

const PORT = parseInt(process.env.PORT || '8080', 10);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const TRUST_PROXY = /^(1|true|yes)$/i.test(process.env.TRUST_PROXY || ''); // set when running behind Caddy/nginx/a hosting platform
const BRIDGE_MODE = process.argv.includes('--bridge');
const BRIDGE_SERVICE = process.argv.includes('--bridge-service'); // background program on the computers at the festival

// ---------------------------------------------------------------- storage
fs.mkdirSync(DATA_DIR, { recursive: true });
let db;
let saveTimer = null;

function uid() { return crypto.randomBytes(6).toString('hex'); }
function hashPin(pin, salt) { return crypto.scryptSync(String(pin), salt, 32).toString('hex'); }
function makeUser(name, role, pin) {
  const salt = crypto.randomBytes(8).toString('hex');
  return { id: uid(), name, role, salt, pinHash: hashPin(pin, salt), active: true };
}

function seed() {
  const cat = (name, color, sort) => ({ id: uid(), name, color, sort, printerId: '', kitchen: name !== 'Pfand', guest: name !== 'Pfand' });
  const food = cat('Essen', '#c2410c', 1), sweet = cat('Mehlspeisen', '#a16207', 2),
    drinks = cat('Getränke', '#1d4ed8', 3), alc = cat('Bier & Wein', '#15803d', 4), dep = cat('Pfand', '#6b7280', 5);
  let s = 0;
  const p = (name, c, price) => ({ id: uid(), name, categoryId: c.id, price, active: true, sort: ++s });
  return {
    version: 1,
    settings: {
      festivalName: 'Pfarrfest', receiptHeader: 'Pfarrfest\nDanke für Ihre Unterstützung!',
      receiptFooter: 'Vergelt\'s Gott!', baseCurrency: 'EUR', ticketMode: 'receipt',
      defaultPrinterId: '', openDrawer: false, language: 'de',
      guestMode: 'off', guestServe: 'pickup', guestWelcome: 'Willkommen! Einfach auswählen und bestellen.', wifiSsid: '', wifiPassword: '', publicUrl: '',
    },
    currencies: [
      { code: 'EUR', symbol: '€', rate: 1, decimals: 2, active: true },
      { code: 'CHF', symbol: 'CHF', rate: 0.94, decimals: 2, active: false },
    ],
    users: [makeUser('Admin', 'admin', '1234')],
    categories: [food, sweet, drinks, alc, dep],
    products: [
      p('Schnitzelsemmel', food, 650), p('Bratwurst mit Brot', food, 500), p('Käsekrainer mit Brot', food, 550),
      p('Leberkässemmel', food, 400), p('Pommes', food, 400), p('Gulasch mit Semmel', food, 750),
      p('Kaiserschmarrn', sweet, 600), p('Apfelstrudel', sweet, 400), p('Krapfen', sweet, 250), p('Kuchenstück', sweet, 300),
      p('Kaffee / Melange', drinks, 300), p('Almdudler 0,5l', drinks, 400), p('Apfelsaft gespritzt 0,5l', drinks, 350),
      p('Mineralwasser 0,5l', drinks, 250), p('Cola / Fanta 0,5l', drinks, 400),
      p('Bier Krügerl 0,5l', alc, 450), p('Bier Seidl 0,3l', alc, 350), p('Radler 0,5l', alc, 450),
      p('Spritzer weiß 0,25l', alc, 300), p('Most 0,5l', alc, 350), p('Glühwein', alc, 400),
      p('Becherpfand', dep, 200), p('Pfand-Rückgabe', dep, -200),
    ],
    printers: [],
    sales: [],
    guestOrders: [],
    seq: 0,
  };
}

function load() {
  if (fs.existsSync(DB_FILE)) {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    migrate();
  } else {
    db = seed();
    migrate();
    saveNow();
    console.log('Created new database with sample products. Default login: Admin / PIN 1234');
  }
}
// ---------------------------------------------------------------- events (Veranstaltungen)
// The ACTIVE event's data lives at the top level of db (categories, products, sales, …) so all
// selling/printing code works unchanged. Stored events keep the same fields in event.data.
const EVENT_SETTINGS = ['festivalName', 'receiptHeader', 'receiptFooter', 'guestWelcome', 'guestMode', 'guestServe', 'printMatrix', 'customerReceipt', 'receiptTo', 'userPrint', 'desks', 'lowStock', 'guestPrinterId', 'guestTables', 'tableLayout'];
const activeEvent = () => db.events.find((e) => e.id === db.activeEventId);
function stashActive() { // move the active event's data from the top level into its record
  const ev = activeEvent();
  const settings = {};
  for (const k of EVENT_SETTINGS) settings[k] = db.settings[k] === undefined ? undefined : JSON.parse(JSON.stringify(db.settings[k]));
  ev.name = db.settings.festivalName || ev.name;
  ev.data = { categories: db.categories, products: db.products, sales: db.sales, guestOrders: db.guestOrders, seq: db.seq, settings };
}
function loadEventData(ev) { // make a stored event the active one
  const d = ev.data;
  db.categories = d.categories; db.products = d.products; db.sales = d.sales; db.guestOrders = d.guestOrders || []; db.seq = d.seq || 0;
  for (const k of EVENT_SETTINGS) if (d.settings && d.settings[k] !== undefined) db.settings[k] = d.settings[k];
  db.settings.festivalName = ev.name;
  ev.data = null; db.activeEventId = ev.id;
}
function eventSales(id) { // sales of any event (active or stored)
  if (!id || id === db.activeEventId) return db.sales;
  const ev = db.events.find((e) => e.id === id);
  if (!ev) throw new HttpError(404, 'Veranstaltung nicht gefunden / event not found');
  return ev.data.sales;
}
const eventName = (id) => (!id || id === db.activeEventId ? db.settings.festivalName : db.events.find((e) => e.id === id)?.name) || 'Festkassa';
function eventSummary(ev) {
  const sales = ev.id === db.activeEventId ? db.sales : ev.data.sales;
  const products = ev.id === db.activeEventId ? db.products : ev.data.products;
  const ok = sales.filter((x) => !x.voided && !x.unpaid);
  return { id: ev.id, name: ev.id === db.activeEventId ? db.settings.festivalName : ev.name, active: ev.id === db.activeEventId, created: ev.created,
    activatedAt: ev.activatedAt || null, first: sales.length ? Math.min(...sales.map((x) => x.ts)) : null, last: sales.length ? Math.max(...sales.map((x) => x.ts)) : null,
    sales: ok.length, total: ok.reduce((a, x) => a + x.total, 0), products: products.length };
}

function migrate() {
  if (!Array.isArray(db.events) || !db.events.length) { // first start with events: the existing data becomes event #1
    const id = uid();
    db.events = [{ id, name: (db.settings && db.settings.festivalName) || 'Fest', created: Math.min(Date.now(), ...((db.sales || []).map((x) => x.ts))), activatedAt: Date.now(), data: null }];
    db.activeEventId = id;
  }
  if (!activeEvent()) { const ev = db.events.find((e) => e.data); if (ev) loadEventData(ev); else db.activeEventId = db.events[0].id; }
  for (const c of db.categories) if (c.kitchen === undefined) c.kitchen = c.name !== 'Pfand';
  for (const s of db.sales) if (!s.done) s.done = {};
  for (const c of db.categories) if (c.guest === undefined) c.guest = c.name !== 'Pfand';
  if (!Array.isArray(db.guestOrders)) db.guestOrders = [];
  if (!db.sessions || typeof db.sessions !== 'object') db.sessions = {};
  if (!db.settings.bridgeKey) db.settings.bridgeKey = crypto.randomBytes(18).toString('base64url');
  // several print bridges (one per Wi-Fi / location). The first one keeps the previous key, so running bridges stay connected.
  if (!Array.isArray(db.bridges) || !db.bridges.length) db.bridges = [{ id: 'default', name: 'Standard', key: db.settings.bridgeKey }];
  const std = db.bridges.find((b) => b.id === 'default'); if (std) db.settings.bridgeKey = std.key;
  for (const p of db.printers || []) if (p.via === 'bridge' && !db.bridges.some((b) => b.id === p.bridgeId)) p.bridgeId = 'default';
  // computers running the bridge program in the background (they register themselves; the admin connects bridges to them)
  if (!Array.isArray(db.bridgeHosts)) db.bridgeHosts = [];
  for (const h of db.bridgeHosts) h.bridgeIds = (h.bridgeIds || []).filter((id) => db.bridges.some((b) => b.id === id));
  for (const p of db.printers) if (!p.via) p.via = 'direct';
  if (!db.settings.timeZone) db.settings.timeZone = 'Europe/Vienna';
  // SumUp card terminal: secret API key + paired Solo readers (kept out of db.settings so it never reaches a register)
  if (!db.sumup || typeof db.sumup !== 'object') db.sumup = { apiKey: '', merchantCode: '', merchantName: '', readers: [], publicUrl: '' };
  if (!Array.isArray(db.sumup.readers)) db.sumup.readers = [];
  if (!Array.isArray(db.cardPayments)) db.cardPayments = [];
  if (!db.settings.printMatrix || typeof db.settings.printMatrix !== 'object') {
    // convert the old setting ("what gets printed" + printer per category) into the print matrix
    const tm = db.settings.ticketMode || 'receipt';
    db.settings.customerReceipt = tm !== 'tickets';
    db.settings.printMatrix = {};
    if (tm !== 'receipt') for (const c of db.categories) db.settings.printMatrix[c.id] = { [c.printerId || 'station']: 'voucher' };
  }
  if (db.settings.customerReceipt === undefined) db.settings.customerReceipt = true;
  // where the customer receipt prints: 'station' (printer of the register) | printer id | 'none'
  if (!db.settings.receiptTo) db.settings.receiptTo = db.settings.customerReceipt === false ? 'none' : 'station';
  if (!db.settings.userPrint || typeof db.settings.userPrint !== 'object') db.settings.userPrint = {};
  migrateDesks();
  if (db.settings.lowStock === undefined) db.settings.lowStock = 5;
  for (const p of db.products) if (p.stock === undefined) p.stock = null; // null = not counted
  const g = { guestMode: 'off', guestServe: 'pickup', guestWelcome: 'Willkommen! Einfach auswählen und bestellen.', wifiSsid: '', wifiPassword: '', publicUrl: '', guestPrinterId: '', guestTables: 0, tableLayout: { w: 1200, h: 800, items: [] } };
  for (const k in g) if (db.settings[k] === undefined) db.settings[k] = g[k];
}
function saveNow() {
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, DB_FILE);
}
function save() { // debounce, but never lose more than ~300 ms
  if (saveTimer) return;
  saveTimer = setTimeout(() => { saveTimer = null; saveNow(); }, 300);
}
// ---------------------------------------------------------------- images (product & category pictures)
// Stored as files in DATA_DIR/images/<random>.<ext>; products/categories keep only the file name.
const IMG_DIR = path.join(DATA_DIR, 'images');
fs.mkdirSync(IMG_DIR, { recursive: true });
const IMG_TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };
const IMG_NAME = /^[a-f0-9]{24}\.(png|jpg|webp|gif)$/;
function sniffImage(buf) { // only real raster images (no SVG/HTML), checked by their first bytes
  if (buf.length > 8 && buf[0] === 0x89 && buf.toString('latin1', 1, 4) === 'PNG') return 'png';
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 12 && buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  if (buf.length > 6 && buf.toString('latin1', 0, 4) === 'GIF8') return 'gif';
  return null;
}
function saveImage(dataUrl, write = true) { // "data:image/...;base64,..." → file name
  const m = /^data:image\/[a-z+.-]+;base64,([A-Za-z0-9+/=\s]+)$/i.exec(String(dataUrl || ''));
  if (!m) throw new HttpError(400, 'Kein gültiges Bild / not an image');
  const buf = Buffer.from(m[1], 'base64');
  if (buf.length > 1.5 * 1024 * 1024) throw new HttpError(413, 'Bild zu groß (max. 1,5 MB) / image too large');
  const ext = sniffImage(buf);
  if (!ext) throw new HttpError(400, 'Nur PNG, JPG, WebP oder GIF / only PNG, JPG, WebP or GIF');
  const name = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 24) + '.' + ext; // same picture → same file
  const file = path.join(IMG_DIR, name);
  if (write && !fs.existsSync(file)) fs.writeFileSync(file, buf);
  return name;
}
const imgUrl = (name) => (name && IMG_NAME.test(name) ? `/img/${name}` : '');
function imageDataUrl(name) {
  if (!name || !IMG_NAME.test(name)) return '';
  try { return `data:${IMG_TYPES[name.split('.').pop()]};base64,${fs.readFileSync(path.join(IMG_DIR, name)).toString('base64')}`; } catch { return ''; }
}
function usedImages() { // across all events
  const used = new Set();
  const scan = (cats, prods) => { for (const x of [...(cats || []), ...(prods || [])]) if (x.image) used.add(x.image); };
  scan(db.categories, db.products);
  for (const e of db.events || []) if (e.data) scan(e.data.categories, e.data.products);
  return used;
}
function cleanImages() { // remove pictures nobody uses any more (keeps the last 2 days for undo)
  try {
    const used = usedImages();
    for (const f of fs.readdirSync(IMG_DIR)) {
      if (!IMG_NAME.test(f) || used.has(f)) continue;
      const st = fs.statSync(path.join(IMG_DIR, f));
      if (Date.now() - st.mtimeMs > 2 * 864e5) fs.unlinkSync(path.join(IMG_DIR, f));
    }
  } catch (e) { console.error('Image cleanup:', e.message); }
}

function backupDaily() {
  const d = new Date().toISOString().slice(0, 10);
  const f = path.join(DATA_DIR, `backup-${d}.json`);
  try { fs.writeFileSync(f, JSON.stringify(db)); } catch (e) { console.error('Backup failed', e.message); }
}
process.on('SIGINT', () => { if (saveTimer) saveNow(); process.exit(0); });
process.on('SIGTERM', () => { if (saveTimer) saveNow(); process.exit(0); });

// ---------------------------------------------------------------- money
const cur = (code) => db.currencies.find((c) => c.code === code);
const base = () => cur(db.settings.baseCurrency) || db.currencies[0];
function fmt(cents, code) {
  const b = base();
  const c = cur(code || b.code) || b;
  const dec = b.decimals ?? 2;
  let v = cents / Math.pow(10, dec);
  if (c.code !== b.code) v = v * c.rate;
  const [int, frac] = Math.abs(v).toFixed(c.decimals ?? 2).split('.');
  const s = (v < 0 ? '-' : '') + int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (frac ? ',' + frac : ''); // 2.928,50
  return `${c.symbol || c.code} ${s}`;
}

// ---------------------------------------------------------------- ESC/POS
const MAP_850 = { 'Ç': 0x80, 'ü': 0x81, 'é': 0x82, 'â': 0x83, 'ä': 0x84, 'à': 0x85, 'å': 0x86, 'ç': 0x87, 'ê': 0x88, 'ë': 0x89,
  'è': 0x8a, 'ï': 0x8b, 'î': 0x8c, 'ì': 0x8d, 'Ä': 0x8e, 'Å': 0x8f, 'É': 0x90, 'ô': 0x93, 'ö': 0x94, 'ò': 0x95, 'û': 0x96,
  'ù': 0x97, 'Ö': 0x99, 'Ü': 0x9a, '£': 0x9c, 'á': 0xa0, 'í': 0xa1, 'ó': 0xa2, 'ú': 0xa3, 'ñ': 0xa4, 'Ñ': 0xa5, '½': 0xab,
  'ß': 0xe1, '°': 0xf8, '§': 0xf5, '·': 0xfa };
const TRANSLIT = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'Ä': 'Ae', 'Ö': 'Oe', 'Ü': 'Ue', 'ß': 'ss', '€': 'EUR', 'é': 'e', 'è': 'e', 'á': 'a', 'à': 'a', '½': '1/2', '–': '-', '—': '-', '„': '"', '“': '"', '”': '"', '’': "'" };
const CODEPAGES = { cp858: 19, cp1252: 16, cp850: 2, cp437: 0, ascii: null };
// Windows-1252: Latin-1 letters keep their code, plus € and typographic quotes (supported by many low-cost printers)
const MAP_1252 = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97 };

// can this character be printed as one byte in the given character set? (otherwise it is written out, e.g. € → EUR)
function canEncode(ch, cp) {
  const c = ch.codePointAt(0);
  if (c < 128) return true;
  if (cp === 'ascii') return false;
  if (cp === 'cp1252') return MAP_1252[ch] !== undefined || (c >= 0xa0 && c <= 0xff);
  if (ch === '€') return cp === 'cp858';
  return MAP_850[ch] !== undefined && !(cp === 'cp437' && ['§', '·'].includes(ch));
}
// replace characters the printer can't print BEFORE laying out columns, so the line widths stay right
const printable = (s, cp) => [...String(s)].map((ch) => (canEncode(ch, cp) ? ch : (TRANSLIT[ch] || '?'))).join('');
function encode(str, codepage) {
  const out = [];
  for (const ch of str) {
    const c = ch.codePointAt(0);
    if (c < 128) { out.push(c); continue; }
    if (codepage === 'cp1252') {
      if (MAP_1252[ch] !== undefined) { out.push(MAP_1252[ch]); continue; }
      if (c >= 0xa0 && c <= 0xff) { out.push(c); continue; }
    } else if (codepage !== 'ascii') {
      if (ch === '€' && codepage === 'cp858') { out.push(0xd5); continue; }
      if (MAP_850[ch] !== undefined && !(codepage === 'cp437' && ['§', '·'].includes(ch))) { out.push(MAP_850[ch]); continue; }
    }
    const t = TRANSLIT[ch] || '?';
    for (const x of t) out.push(x.charCodeAt(0));
  }
  return out;
}

// A print "document" is a list of simple ops, rendered either to ESC/POS bytes
// (server-side printers) or to HTML (browser printing on the cash desk device).
function toEscPos(doc, printer) {
  let cp = printer.codepage || 'cp858';
  const b = [0x1b, 0x40];
  if (CODEPAGES[cp] !== null && CODEPAGES[cp] !== undefined) b.push(0x1b, 0x74, CODEPAGES[cp]);
  const width = printer.width || 48;
  for (const op of doc) {
    if (op.t === 'text') {
      b.push(0x1b, 0x61, op.align === 'center' ? 1 : op.align === 'right' ? 2 : 0);
      b.push(0x1b, 0x45, op.bold ? 1 : 0);
      b.push(0x1d, 0x21, op.big ? 0x11 : 0x00);
      b.push(...encode(op.s, cp), 0x0a);
    } else if (op.t === 'lr') {
      const w = op.big ? Math.floor(width / 2) : width;
      // printers without a € sign would print "EUR" on every line – keep product lines short, the total shows the currency
      const r = op.item && !['cp858', 'cp1252'].includes(cp) ? String(op.r).replace(/^€\s/, '') : op.r;
      b.push(0x1b, 0x61, 0, 0x1b, 0x45, op.bold ? 1 : 0, 0x1d, 0x21, op.big ? 0x11 : 0);
      b.push(...encode(padLR(printable(op.l, cp), printable(r, cp), w), cp), 0x0a);
    } else if (op.t === 'line') {
      b.push(0x1b, 0x61, 0, 0x1b, 0x45, 0, 0x1d, 0x21, 0, ...encode('-'.repeat(width), cp), 0x0a);
    } else if (op.t === 'feed') {
      b.push(0x1b, 0x64, op.n || 1);
    } else if (op.t === 'cp' && CODEPAGES[op.cp] !== undefined) { // switch character set (used by the test print)
      cp = op.cp;
      if (CODEPAGES[cp] !== null) b.push(0x1b, 0x74, CODEPAGES[cp]);
    } else if (op.t === 'cut') {
      b.push(0x1b, 0x64, 4);
      if (printer.cut !== false) b.push(0x1d, 0x56, 0x42, 0x00);
    }
  }
  b.push(0x1d, 0x21, 0, 0x1b, 0x45, 0, 0x1b, 0x61, 0);
  return Buffer.from(b);
}
function padLR(l, r, w) {
  l = String(l); r = String(r);
  if (l.length + r.length + 1 > w) {
    // wrap left text, put amount on last line
    const lines = [];
    let rest = l;
    while (rest.length + r.length + 1 > w) {
      let cutAt = rest.lastIndexOf(' ', w);
      if (cutAt <= 0) cutAt = w;
      lines.push(rest.slice(0, cutAt));
      rest = rest.slice(cutAt).trimStart();
    }
    return lines.join('\n') + '\n' + rest + ' '.repeat(Math.max(1, w - rest.length - r.length)) + r;
  }
  return l + ' '.repeat(w - l.length - r.length) + r;
}
// all dates are shown in the festival's time zone, also when the server runs in UTC (e.g. in Docker)
function tz() { return (db && db.settings && db.settings.timeZone) || 'Europe/Vienna'; }
function validTz(z) { try { new Intl.DateTimeFormat('en', { timeZone: z }); return true; } catch { return false; } }
const localTime = (ts) => new Date(ts).toLocaleString('de-AT', { dateStyle: 'short', timeStyle: 'short', timeZone: tz() });

function receiptDoc(sale) {
  const s = db.settings;
  const d = [];
  for (const line of (s.receiptHeader || s.festivalName || '').split('\n')) if (line.trim()) d.push({ t: 'text', s: line, align: 'center', bold: d.length === 0, big: d.length === 0 });
  d.push({ t: 'feed', n: 1 });
  d.push({ t: 'text', s: `Nr. ${sale.no}`, align: 'center', bold: true, big: true });
  d.push({ t: 'lr', l: `Kassa: ${sale.userName}`, r: localTime(sale.ts) });
  if (sale.table || sale.guestName) d.push({ t: 'text', s: [sale.table && `Tisch ${sale.table}`, sale.guestName].filter(Boolean).join(' · '), bold: true });
  if (sale.note) d.push({ t: 'text', s: `Notiz: ${sale.note}`, bold: true });
  if (sale.unpaid) d.push({ t: 'text', s: '*** NOCH NICHT BEZAHLT ***', align: 'center', bold: true });
  if (sale.voided) d.push({ t: 'text', s: '*** STORNIERT ***', align: 'center', bold: true, big: true });
  d.push({ t: 'line' });
  for (const it of sale.items) d.push({ t: 'lr', l: `${it.qty} x ${it.name}`, r: fmt(it.price * it.qty), item: true });
  d.push({ t: 'line' });
  d.push({ t: 'lr', l: 'SUMME', r: fmt(sale.total), bold: true, big: true });
  if (sale.currency !== base().code) d.push({ t: 'lr', l: `in ${sale.currency}`, r: fmt(sale.total, sale.currency) });
  if (sale.method === 'card') {
    d.push({ t: 'lr', l: 'Bezahlt mit Karte', r: sale.card && sale.card.last4 ? `**** ${sale.card.last4}` : 'SumUp' });
    if (sale.card && sale.card.txCode) d.push({ t: 'lr', l: 'Transaktion', r: sale.card.txCode });
  } else if (sale.paid != null) {
    d.push({ t: 'lr', l: 'Gegeben', r: `${cur(sale.currency)?.symbol || sale.currency} ${(sale.paid).toFixed(cur(sale.currency)?.decimals ?? 2).replace('.', ',')}` });
    d.push({ t: 'lr', l: 'Retour', r: fmt(sale.change), bold: true });
  }
  if (s.receiptFooter) { d.push({ t: 'feed', n: 1 }); for (const l of s.receiptFooter.split('\n')) d.push({ t: 'text', s: l, align: 'center' }); }
  d.push({ t: 'cut' });
  return d;
}
// order slip: one slip per printer and order with all items of the categories set to "Bon"
function orderSlipDoc(sale, items, printerName) {
  const d = [
    { t: 'text', s: printerName, align: 'center' },
    { t: 'text', s: `Nr. ${sale.no}`, align: 'center', bold: true, big: true },
    { t: 'lr', l: sale.userName, r: localTime(sale.ts) },
  ];
  if (sale.table || sale.guestName) d.push({ t: 'text', s: [sale.table && `Tisch ${sale.table}`, sale.guestName].filter(Boolean).join(' · '), bold: true, big: !!sale.table });
  if (sale.note) d.push({ t: 'text', s: `Notiz: ${sale.note}`, bold: true });
  d.push({ t: 'line' });
  for (const it of items) d.push({ t: 'lr', l: `${it.qty} x ${it.name}`, r: fmt(it.price * it.qty), bold: true, item: true });
  if (items.length > 1) { d.push({ t: 'line' }); d.push({ t: 'lr', l: 'Summe', r: fmt(items.reduce((a, i) => a + i.price * i.qty, 0)) }); }
  d.push({ t: 'cut' });
  return d;
}
// category voucher: one slip per category with all its items – the guest fetches them at that counter
function categoryVoucherDoc(sale, catName, items) {
  const d = [
    { t: 'text', s: db.settings.festivalName || '', align: 'center' },
    { t: 'line' },
    { t: 'text', s: catName, align: 'center', bold: true, big: true },
    { t: 'lr', l: `Nr. ${sale.no}`, r: localTime(sale.ts), bold: true },
  ];
  if (sale.table || sale.guestName) d.push({ t: 'text', s: [sale.table && `Tisch ${sale.table}`, sale.guestName].filter(Boolean).join(' · '), bold: true });
  if (sale.note) d.push({ t: 'text', s: `Notiz: ${sale.note}`, bold: true });
  d.push({ t: 'line' });
  for (const it of items) d.push({ t: 'text', s: `${it.qty} x ${it.name}` }); // same size as on the customer receipt
  d.push({ t: 'line' });
  d.push({ t: 'text', s: 'Bitte an der Ausgabe abgeben', align: 'center' });
  d.push({ t: 'cut' });
  return d;
}
function ticketDocs(sale, items) {
  const docs = [];
  for (const it of items) {
    for (let i = 0; i < it.qty; i++) {
      docs.push([
        { t: 'text', s: db.settings.festivalName || '', align: 'center' },
        { t: 'line' },
        { t: 'feed', n: 1 },
        { t: 'text', s: it.name, align: 'center' }, // same size as on the customer receipt
        { t: 'feed', n: 1 },
        { t: 'text', s: fmt(it.price), align: 'center' },
        ...(sale.table ? [{ t: 'text', s: `Tisch ${sale.table}`, align: 'center', bold: true }] : []),
        ...(sale.note ? [{ t: 'text', s: sale.note, align: 'center', bold: true }] : []),
        { t: 'line' },
        { t: 'lr', l: `Bon ${sale.no}  ${i + 1}/${it.qty}`, r: localTime(sale.ts) },
        { t: 'cut' },
      ]);
    }
  }
  return docs;
}
function reportDoc(rep, title, name) {
  const d = [
    { t: 'text', s: name || db.settings.festivalName || '', align: 'center', bold: true, big: true },
    { t: 'text', s: title, align: 'center', bold: true },
    { t: 'text', s: `${localTime(rep.from)} – ${localTime(rep.to)}`, align: 'center' },
    { t: 'line' },
    { t: 'lr', l: 'Umsatz', r: fmt(rep.total), bold: true, big: true },
    { t: 'lr', l: 'Verkäufe', r: String(rep.count) },
    { t: 'lr', l: 'Artikel', r: String(rep.items) },
    { t: 'lr', l: `Storniert (${rep.voidCount})`, r: fmt(rep.voidTotal) },
    { t: 'line' }, { t: 'text', s: 'Nach Kassier/in', bold: true },
  ];
  for (const u of rep.byUser) d.push({ t: 'lr', l: `${u.name} (${u.count})`, r: fmt(u.total) });
  d.push({ t: 'line' }, { t: 'text', s: 'Nach Währung', bold: true });
  for (const c of rep.byCurrency) d.push({ t: 'lr', l: `${c.code} (${c.count})`, r: fmt(c.total, c.code) });
  d.push({ t: 'line' }, { t: 'text', s: 'Nach Kategorie', bold: true });
  for (const c of rep.byCategory) d.push({ t: 'lr', l: c.name, r: fmt(c.total) });
  d.push({ t: 'line' }, { t: 'text', s: 'Nach Produkt', bold: true });
  for (const p of rep.byProduct) d.push({ t: 'lr', l: `${p.qty} x ${p.name}`, r: fmt(p.total) });
  d.push({ t: 'line' }, { t: 'text', s: `Gedruckt ${localTime(Date.now())}`, align: 'center' }, { t: 'cut' });
  return d;
}

// Windows: send the ESC/POS bytes unchanged ("RAW") to an installed Windows printer, by its name as shown
// in Settings → Printers. Uses the Windows print spooler (winspool) via PowerShell – no extra software needed.
const WIN_RAW_PS = `$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System; using System.Runtime.InteropServices; using System.ComponentModel;
public class FkRaw {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] public class DOCINFO { public string pDocName; public string pOutputFile; public string pDataType; }
  [DllImport("winspool.drv", CharSet = CharSet.Unicode, SetLastError = true)] public static extern bool OpenPrinter(string name, out IntPtr h, IntPtr d);
  [DllImport("winspool.drv", SetLastError = true)] public static extern bool ClosePrinter(IntPtr h);
  [DllImport("winspool.drv", CharSet = CharSet.Unicode, SetLastError = true)] public static extern int StartDocPrinter(IntPtr h, int level, [In] DOCINFO di);
  [DllImport("winspool.drv", SetLastError = true)] public static extern bool EndDocPrinter(IntPtr h);
  [DllImport("winspool.drv", SetLastError = true)] public static extern bool StartPagePrinter(IntPtr h);
  [DllImport("winspool.drv", SetLastError = true)] public static extern bool EndPagePrinter(IntPtr h);
  [DllImport("winspool.drv", SetLastError = true)] public static extern bool WritePrinter(IntPtr h, byte[] b, int n, out int written);
  public static void Send(string printer, byte[] data) {
    IntPtr h;
    if (!OpenPrinter(printer, out h, IntPtr.Zero)) throw new Exception("Windows-Drucker nicht gefunden: " + printer);
    try {
      DOCINFO di = new DOCINFO(); di.pDocName = "Festkassa"; di.pDataType = "RAW";
      if (StartDocPrinter(h, 1, di) == 0) throw new Win32Exception();
      StartPagePrinter(h);
      int written; bool ok = WritePrinter(h, data, data.Length, out written);
      EndPagePrinter(h); EndDocPrinter(h);
      if (!ok || written != data.Length) throw new Win32Exception();
    } finally { ClosePrinter(h); }
  }
}
"@
[FkRaw]::Send($env:FK_PRINTER, [IO.File]::ReadAllBytes($env:FK_FILE))
`;
function winRawPrint(name, buf) {
  return new Promise((resolve, reject) => {
    if (!name) return reject(new Error('Kein Windows-Druckername eingetragen'));
    const base = path.join(os.tmpdir(), `festkassa-${process.pid}-${crypto.randomBytes(6).toString('hex')}`);
    const tmp = `${base}.bin`, script = `${base}.ps1`;
    fs.writeFileSync(tmp, buf);
    fs.writeFileSync(script, '\ufeff' + WIN_RAW_PS); // BOM: Windows PowerShell 5 reads the file as UTF-8
    const cleanup = () => { fs.unlink(tmp, () => {}); fs.unlink(script, () => {}); };
    const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', script],
      { env: { ...process.env, FK_PRINTER: name, FK_FILE: tmp }, windowsHide: true });
    let err = '';
    const timer = setTimeout(() => p.kill(), 30000);
    p.stderr.on('data', (x) => (err += x));
    p.stdout.on('data', () => {});
    p.on('error', (e) => { clearTimeout(timer); cleanup(); reject(e); });
    p.on('close', (code) => {
      clearTimeout(timer); cleanup();
      if (code === 0) return resolve();
      const msg = (err.match(/(Windows-Drucker nicht gefunden[^\r\n"]*)/) || [])[1] || err.split(/\r?\n/).find((l) => l.trim()) || `PowerShell exited with ${code}`;
      reject(new Error(msg.trim()));
    });
    p.stdin.end();
  });
}

// one queue per printer so jobs don't interleave
const queues = new Map();
function sendRaw(printer, buf) {
  const prev = queues.get(printer.id) || Promise.resolve();
  const job = prev.catch(() => {}).then(() => new Promise((resolve, reject) => {
    if (printer.type === 'network') {
      const sock = net.connect({ host: printer.host, port: parseInt(printer.port || 9100, 10) });
      const timer = setTimeout(() => { sock.destroy(); reject(new Error(`Timeout – printer ${printer.host} not reachable`)); }, 6000);
      sock.on('connect', () => sock.end(buf));
      sock.on('close', (hadErr) => { clearTimeout(timer); if (!hadErr) resolve(); });
      sock.on('error', (e) => { clearTimeout(timer); reject(e); });
    } else if (printer.type === 'device') {
      fs.writeFile(printer.path, buf, (e) => (e ? reject(e) : resolve()));
    } else if (printer.type === 'cups' && process.platform === 'win32') {
      winRawPrint(printer.queue, buf).then(resolve, reject);
    } else if (printer.type === 'cups') {
      const p = spawn('lp', ['-d', printer.queue, '-o', 'raw']);
      let err = '';
      p.stderr.on('data', (x) => (err += x));
      p.on('error', reject);
      p.on('close', (code) => (code === 0 ? resolve() : reject(new Error(err || `lp exited with ${code}`))));
      p.stdin.end(buf);
    } else reject(new Error('Unknown printer type'));
  }));
  queues.set(printer.id, job);
  return job;
}

// Prints docs on a printer. Browser printers are returned to the client to print locally,
// handheld printers (built into the device running the Festkassa app) get the ESC/POS bytes back.
async function printDocs(printerId, docs, opts = {}) {
  const printer = db.printers.find((p) => p.id === printerId);
  if (!printer || !docs.length) return { browserDocs: [], errors: [] };
  if (printer.type === 'browser') return { browserDocs: docs, width: printer.width || 48, errors: [] };
  if (printer.type === 'handheld') return { browserDocs: [], deviceData: docs.map((d) => toEscPos(d, printer).toString('base64')), errors: [] };
  let buf = Buffer.concat(docs.map((d) => toEscPos(d, printer)));
  if (opts.drawer && printer.drawer) buf = Buffer.concat([Buffer.from([0x1b, 0x70, 0x00, 0x19, 0xfa]), buf]);
  if (printer.via === 'bridge') { enqueueBridge(printer, buf); return { browserDocs: [], errors: [] }; }
  try { await sendRaw(printer, buf); return { browserDocs: [], errors: [] }; }
  catch (e) { return { browserDocs: [], errors: [`${printer.name}: ${e.message}`] }; }
}
// ---------------------------------------------------------------- print bridge (server on the internet → printers at the festival)
// Several bridges, one per location/Wi-Fi: each printer belongs to one bridge (printer.bridgeId) and only that
// bridge receives its jobs – a bridge never gets a job for a printer it cannot reach.
const bridges = new Map(); // bridge id → { jobs, waiters, lastSeen, host }
function bridgeState(id) {
  if (!bridges.has(id)) bridges.set(id, { jobs: [], waiters: [], lastSeen: 0, host: '' });
  return bridges.get(id);
}
const printerBridge = (printer) => (db.bridges.some((b) => b.id === printer.bridgeId) ? printer.bridgeId : 'default');
function enqueueBridge(printer, buf) {
  const { id, name, type, host, port, path: p, queue, cut } = printer;
  const bs = bridgeState(printerBridge(printer));
  bs.jobs.push({ id: uid(), ts: Date.now(), sentTs: 0, printer: { id, name, type, host, port, path: p, queue, cut }, data: buf.toString('base64') });
  flushBridge(bs);
}
function takeBridgeJobs(bs) {
  const now = Date.now();
  bs.jobs = bs.jobs.filter((j) => now - j.ts < 15 * 60 * 1000); // drop very old jobs
  const out = bs.jobs.filter((j) => !j.sentTs || now - j.sentTs > 60 * 1000); // resend if not confirmed within 60 s
  for (const j of out) j.sentTs = now;
  return out;
}
function flushBridge(bs) {
  if (!bs.waiters.length) return;
  const jobs = takeBridgeJobs(bs);
  if (!jobs.length) return;
  const w = bs.waiters.shift(); clearTimeout(w.timer); w.res.end(JSON.stringify({ jobs }));
  for (const other of bs.waiters.splice(0)) { clearTimeout(other.timer); other.res.end('{"jobs":[]}'); } // the same bridge running twice: only one copy gets each job
}
// computers with the bridge program: live state (not saved) → id → { lastSeen, ip, version, running: { bridgeId: { state, error, printed } } }
const hostLive = new Map();
const HOST_ONLINE_MS = 15000;
const hostOnline = (h) => { const l = hostLive.get(h.id); return !!l && Date.now() - l.lastSeen < HOST_ONLINE_MS; };
const hostOf = (bridgeId) => db.bridgeHosts.find((h) => h.bridgeIds.includes(bridgeId));
function bridgeByKey(key) {
  const a = Buffer.from(String(key || ''));
  if (!a.length) return null;
  for (const b of db.bridges) { const k = Buffer.from(b.key || ''); if (k.length === a.length && crypto.timingSafeEqual(a, k)) return b; }
  return null;
}
function mergeResults(results) {
  const out = { browserDocs: [], deviceData: [], errors: [], width: 48 };
  for (const r of results) { out.browserDocs.push(...r.browserDocs); out.deviceData.push(...(r.deviceData || [])); out.errors.push(...r.errors); if (r.width) out.width = r.width; }
  return out;
}

// Print matrix: settings.printMatrix[categoryId][printerId | 'station'] = 'receipt' | 'voucher' | 'both' | 'category'
//   'station' = the printer of the register device that made the sale
//   receipt → one order slip per printer listing the items · voucher → one slip per item unit
//   category → one voucher per category with all its items (guest fetches them at that counter)
// settings.customerReceipt → full customer receipt (with prices, given, change) at the register printer.
// service slip for table orders: the waiter takes it to the table and collects the amount
function serviceSlipDoc(sale) {
  const d = [
    { t: 'text', s: 'SERVICE', align: 'center', bold: true },
    { t: 'text', s: `TISCH ${sale.table || '?'}`, align: 'center', bold: true, big: true },
    { t: 'lr', l: `Nr. ${sale.no}`, r: localTime(sale.ts) },
  ];
  if (sale.guestName) d.push({ t: 'text', s: sale.guestName, bold: true });
  if (sale.note) d.push({ t: 'text', s: `Notiz: ${sale.note}`, bold: true });
  d.push({ t: 'line' });
  for (const it of sale.items) d.push({ t: 'lr', l: `${it.qty} x ${it.name}`, r: fmt(it.price * it.qty), item: true });
  d.push({ t: 'line' });
  d.push({ t: 'lr', l: sale.unpaid ? 'ZU KASSIEREN' : 'BEZAHLT', r: fmt(sale.total), bold: true, big: true });
  d.push({ t: 'feed', n: 1 }, { t: 'text', s: db.settings.festivalName || '', align: 'center' }, { t: 'cut' });
  return d;
}
async function printTableOrder(sale) { // service slip at the guest-order printer + kitchen/bar slips from the print matrix
  const s = db.settings;
  const station = s.guestPrinterId || s.defaultPrinterId;
  const jobs = new Map();
  const add = (pid, docs) => { if (pid && docs.length) jobs.set(pid, [...(jobs.get(pid) || []), ...docs]); };
  add(station, [serviceSlipDoc(sale)]);
  for (const [pid, docs] of matrixJobs(sale, station, deskFor('guest').matrix || {})) add(pid, docs);
  const results = await Promise.all([...jobs].map(([pid, docs]) => printDocs(pid, docs)));
  const r = mergeResults(results);
  for (const e of r.errors) { console.error('Print:', e); broadcast('printerror', { message: e }); }
  if (r.browserDocs.length || r.deviceData.length) broadcast('printerror', { message: 'Gästebestellungen brauchen einen Netzwerk-, USB- oder Brücken-Drucker (kein Browser-Druck) / guest orders need a network, USB or bridge printer' });
  return r;
}
const validTable = (v) => { // tables are numbered 1 … guestTables (0 = any number)
  const n = Number(String(v || '').trim());
  if (!Number.isInteger(n) || n < 1) return false;
  const max = Number(db.settings.guestTables) || 0;
  return !max || n <= max;
};

// what: 'auto' (new sale) | 'receipt' (customer receipt only) | 'kitchen' (matrix only)
// vouchers always come out in the same order: category order (as set in Verwaltung), then product order,
// regardless of the order in which items were tapped
function catRank(id) {
  const i = db.categories.findIndex((c) => c.id === id);
  return i < 0 ? 1e9 : (Number(db.categories[i].sort) || 0) * 1e4 + i;
}
function byPrintOrder(sale, idxs) {
  const prodRank = (it) => { const i = db.products.findIndex((p) => p.id === it.productId); return i < 0 ? 1e9 : (Number(db.products[i].sort) || 0) * 1e4 + i; };
  return idxs.map((i) => sale.items[i])
    .map((it, n) => ({ it, n }))
    .sort((a, b) => catRank(a.it.categoryId) - catRank(b.it.categoryId) || prodRank(a.it) - prodRank(b.it) || a.n - b.n)
    .map((x) => x.it);
}
// ---------------------------------------------------------------- cashier desks ("Kassen & Druck")
// A cashier desk is a login (user), e.g. "Schank", "Kalte Küche", "Hauptkassa", or a waiter with a handheld.
// settings.desks[key] = {
//   cats:    null (sells every category) | [categoryId, …] (the register only shows and sells these),
//   receipt: [target, …]   where the customer receipt prints (empty = no receipt),
//   matrix:  { categoryId: { target: 'category' | 'voucher' | 'receipt' | 'both' } }   pickup vouchers / slips
// }
//   key = user id | '*' (users without their own entry, e.g. created later) | 'guest' (QR guest orders)
//   target = printer id | 'station' (the printer of the device that sells: register printer, the
//            handheld's built-in printer, or for guest orders the guest-order printer)
const DESK_MODES = ['category', 'voucher', 'receipt', 'both'];
function migrateDesks() { // build the desks from the previous print matrix (same printing as before)
  const s = db.settings;
  if (s.desks && typeof s.desks === 'object') return;
  const clone = (x) => JSON.parse(JSON.stringify(x || {}));
  const tgt = (to) => (!to || to === 'none' ? [] : [to]);
  const std = { cats: null, receipt: tgt(s.receiptTo || (s.customerReceipt === false ? 'none' : 'station')), matrix: clone(s.printMatrix) };
  s.desks = { '*': std, guest: { cats: null, receipt: [], matrix: clone(s.printMatrix) } };
  for (const u of db.users || []) {
    if (u.role === 'kitchen') continue;
    const own = (s.userPrint || {})[u.id];
    s.desks[u.id] = own && own.matrix ? { cats: null, receipt: tgt(own.receiptTo || 'station'), matrix: clone(own.matrix) } : clone(std);
  }
}
function deskFor(key) {
  const d = (db.settings.desks || {})[key] || (db.settings.desks || {})['*'];
  return d || { cats: null, receipt: ['station'], matrix: {} };
}
const deskSells = (desk, catId) => !Array.isArray(desk.cats) || desk.cats.includes(catId);

// Print profile of the user who made the sale: their own matrix + receipt target if the admin set one up,
// otherwise the standard matrix (settings.printMatrix / settings.receiptTo).
//   settings.userPrint[userId] = { matrix: { categoryId: { printerId | 'station': mode } }, receiptTo }
function printProfile(userId) {
  const own = userId && (db.settings.userPrint || {})[userId];
  if (own && own.matrix) return { matrix: own.matrix, receiptTo: own.receiptTo || 'station', own: true };
  return { matrix: db.settings.printMatrix || {}, receiptTo: db.settings.receiptTo || (db.settings.customerReceipt === false ? 'none' : 'station'), own: false };
}
function receiptPrinter(prof, station) {
  if (prof.receiptTo === 'none') return '';
  if (prof.receiptTo && prof.receiptTo !== 'station' && db.printers.some((p) => p.id === prof.receiptTo)) return prof.receiptTo;
  return station;
}
function matrixJobs(sale, station, matrix = db.settings.printMatrix || {}) {
  const per = new Map(); // printerId -> { slip: Set(item index), vouchers: Set(item index) }
  sale.items.forEach((it, idx) => {
    if (it.price < 0 || it.qty <= 0) return; // nothing to prepare for deposit returns
    for (const [col, mode] of Object.entries(matrix[it.categoryId] || {})) {
      if (!mode) continue;
      const pid = col === 'station' ? station : col;
      if (!pid || !db.printers.some((p) => p.id === pid)) continue;
      if (!per.has(pid)) per.set(pid, { slip: new Set(), vouchers: new Set(), cats: new Map() });
      const e = per.get(pid);
      if (mode === 'receipt' || mode === 'both') e.slip.add(idx);
      if (mode === 'voucher' || mode === 'both') e.vouchers.add(idx);
      if (mode === 'category') { if (!e.cats.has(it.categoryId)) e.cats.set(it.categoryId, []); e.cats.get(it.categoryId).push(idx); }
    }
  });
  const out = new Map();
  for (const [pid, e] of per) {
    const name = db.printers.find((p) => p.id === pid)?.name || '';
    const docs = [];
    if (e.slip.size) docs.push(orderSlipDoc(sale, [...e.slip].map((i) => sale.items[i]), name));
    for (const [cid, idxs] of [...e.cats].sort((a, b) => catRank(a[0]) - catRank(b[0]))) {
      const items = idxs.map((i) => sale.items[i]);
      docs.push(categoryVoucherDoc(sale, db.categories.find((c) => c.id === cid)?.name || items[0].category || '', items));
    }
    docs.push(...ticketDocs(sale, byPrintOrder(sale, [...e.vouchers])));
    out.set(pid, docs);
  }
  return out;
}
async function printSale(sale, stationPrinterId, what = 'auto') {
  const s = db.settings;
  const station = stationPrinterId || s.defaultPrinterId;
  const isNew = what === 'auto';
  const jobs = new Map();
  const add = (pid, docs) => { if (pid && docs.length) jobs.set(pid, [...(jobs.get(pid) || []), ...docs]); };
  const desk = deskFor(sale.userId);
  const targets = [...new Set((desk.receipt || []).map((t) => (t === 'station' ? station : t)))].filter((pid) => db.printers.some((p) => p.id === pid));
  if (what === 'receipt') for (const pid of targets.length ? targets : [station]) add(pid, [receiptDoc(sale)]); // reprint on request even if normally none
  else if (isNew) for (const pid of targets) add(pid, [receiptDoc(sale)]);
  if (what === 'kitchen' || isNew) for (const [pid, docs] of matrixJobs(sale, station, desk.matrix || {})) add(pid, docs);
  const results = await Promise.all([...jobs].map(([pid, docs]) => printDocs(pid, docs, { drawer: isNew && s.openDrawer && pid === station })));
  return mergeResults(results);
}

// ---------------------------------------------------------------- reports
// Books a paid sale (cash or card) – the one place a new sale is created.
function bookSale(user, items, { currency = base().code, rate = 1, paid = null, note = '', table = '', go = null, method = 'cash', card = null } = {}) {
  const total = items.reduce((a, it) => a + it.price * it.qty, 0);
  const change = paid === null ? null : Math.round((paid / rate) * Math.pow(10, base().decimals ?? 2)) - total;
  const sale = { id: uid(), no: ++db.seq, ts: Date.now(), userId: user.id, userName: user.name, items, total, currency, rate, paid, change, voided: false, note: str(note, 200), done: {} };
  if (method === 'card') { sale.method = 'card'; sale.card = card || {}; }
  if (go) { go.status = 'paid'; go.saleId = sale.id; Object.assign(sale, { table: go.table, guestName: go.name, source: 'guest' }); broadcast('guest'); }
  else if (table) sale.table = str(table, 20);
  db.sales.push(sale); applyStock(items, -1); save();
  broadcast('order', { id: sale.id });
  return sale;
}

// ---------------------------------------------------------------- SumUp Solo card payments (Cloud API)
// 1. The register asks for a card payment → an attempt is stored FIRST, then the Solo gets the amount.
// 2. The result comes as a webhook (notification only) and by polling the reader checkout.
// 3. A payment counts only after the SumUp transaction itself is looked up: status SUCCESSFUL,
//    same amount and currency. Only then is the sale booked and printed – exactly once per attempt.
// 4. If SumUp gives no answer, the attempt becomes "uncertain": nothing is booked automatically and
//    the cashier checks the terminal before trying again.
const sumupPublic = () => ({ enabled: !!(db.sumup && db.sumup.apiKey && db.sumup.merchantCode), readers: (db.sumup?.readers || []).map((r) => ({ id: r.id, name: r.name })) });
const cardPublic = (a) => a && ({ id: a.id, status: a.status, total: a.total, readerId: a.readerId, readerName: a.readerName, error: a.error || '', saleId: a.saleId || null,
  sale: a.saleId ? db.sales.find((s) => s.id === a.saleId) || null : null, print: a.print || null, cancelRequested: !!a.cancelRequested, created: a.created });
const CARD_FINAL = new Set(['paid', 'failed', 'cancelled']);
const reconciling = new Map(); // attempt id → promise (one check at a time per attempt)

function sumupWebhookUrl() {
  const u = (db.sumup.publicUrl || '').replace(/\/+$/, '');
  return /^https:\/\//.test(u) ? `${u}/api/sumup/webhook` : undefined; // SumUp only calls HTTPS addresses
}
async function startCardPayment(attempt) {
  const s = db.sumup, dec = base().decimals ?? 2;
  const body = {
    total_amount: { currency: base().code, minor_unit: dec, value: attempt.total },
    description: `${(db.settings.festivalName || 'Festkassa').slice(0, 60)} · ${attempt.userName}`,
  };
  const hook = sumupWebhookUrl(); if (hook) body.return_url = hook;
  try {
    const r = await sumup.readerCheckout(s.apiKey, s.merchantCode, attempt.readerId, body);
    attempt.checkoutId = r?.data?.checkout_id || null;
    attempt.clientTxId = r?.data?.client_transaction_id || null;
    attempt.status = attempt.clientTxId ? 'pending' : 'uncertain';
    if (!attempt.clientTxId) attempt.error = 'SumUp hat keine Transaktions-ID geliefert – bitte am Terminal prüfen';
  } catch (e) {
    if (e.status && e.status < 500) { attempt.status = 'failed'; attempt.error = readerError(e); } // SumUp refused – nothing started
    else { attempt.status = 'uncertain'; attempt.error = 'Keine eindeutige Antwort von SumUp – bitte am Terminal prüfen, ob bezahlt wurde.'; }
  }
  attempt.updated = Date.now(); save();
}
function readerError(e) {
  const m = String(e.message || '');
  if (e.status === 422 || /offline|not online|unavailable/i.test(m)) return `Terminal nicht bereit (ausgeschaltet, offline oder beschäftigt). ${m}`.trim();
  if (e.status === 401 || e.status === 403) return 'SumUp lehnt den API-Schlüssel ab – bitte unter Verwaltung → SumUp prüfen.';
  if (e.status === 404) return 'Terminal bei SumUp nicht gefunden – bitte neu koppeln.';
  return m;
}
function reconcileCard(attempt) {
  if (!attempt || CARD_FINAL.has(attempt.status) || !attempt.clientTxId) return Promise.resolve();
  if (reconciling.has(attempt.id)) return reconciling.get(attempt.id);
  const p = (async () => {
    const s = db.sumup;
    let co = null;
    try { co = (await sumup.getReaderCheckout(s.apiKey, s.merchantCode, attempt.readerId, attempt.checkoutId || attempt.clientTxId))?.data; } catch (e) { co = null; }
    const st = co && co.status;
    if (st === 'failed' || st === 'cancelled') {
      attempt.status = st === 'cancelled' || attempt.cancelRequested ? 'cancelled' : 'failed';
      attempt.error = st === 'cancelled' || attempt.cancelRequested ? 'Zahlung abgebrochen' : 'Zahlung abgelehnt oder fehlgeschlagen';
      attempt.updated = Date.now(); save(); broadcast('card', { id: attempt.id });
      return;
    }
    // successful (or checkout lookup unavailable): the transaction record decides
    if (st === 'successful' || attempt.hinted || !co) {
      let tx = null;
      try { tx = await sumup.transactionByClientId(s.apiKey, s.merchantCode, attempt.clientTxId); } catch (e) { if (e.status !== 404) return; }
      if (!tx) return; // not visible yet – next round
      const txStatus = String(tx.status || '').toUpperCase();
      if (txStatus === 'SUCCESSFUL') {
        const dec = base().decimals ?? 2;
        const cents = Math.round(Number(tx.amount) * Math.pow(10, dec));
        if (cents !== attempt.total || String(tx.currency).toUpperCase() !== base().code) {
          attempt.status = 'uncertain'; attempt.error = `SumUp meldet ${tx.amount} ${tx.currency}, erwartet ${fmt(attempt.total)} – bitte prüfen.`;
          attempt.updated = Date.now(); save(); broadcast('card', { id: attempt.id });
          return;
        }
        await finishCardPayment(attempt, { txCode: tx.transaction_code || '', txId: tx.id || '', last4: tx.card?.last_4_digits || '', cardType: tx.card?.type || '' });
      } else if (txStatus === 'FAILED' || txStatus === 'CANCELLED') {
        attempt.status = txStatus === 'CANCELLED' ? 'cancelled' : 'failed';
        attempt.error = txStatus === 'CANCELLED' ? 'Zahlung abgebrochen' : 'Zahlung abgelehnt oder fehlgeschlagen';
        attempt.updated = Date.now(); save(); broadcast('card', { id: attempt.id });
      }
    }
  })().finally(() => reconciling.delete(attempt.id));
  reconciling.set(attempt.id, p);
  return p;
}
async function finishCardPayment(attempt, card, manualBy) {
  if (attempt.saleId) return; // booked already – never twice
  const user = db.users.find((u) => u.id === attempt.userId) || { id: attempt.userId, name: attempt.userName };
  const cardInfo = { provider: 'sumup', ...card, readerName: attempt.readerName, ...(manualBy ? { manual: true, confirmedBy: manualBy } : {}) };
  let sale;
  if (attempt.payForSaleId) { // waiter collects a guest order that went to the kitchen unpaid
    sale = db.sales.find((x) => x.id === attempt.payForSaleId);
    if (!sale) { attempt.status = 'uncertain'; attempt.error = 'Bestellung nicht mehr gefunden – Zahlung bitte prüfen'; save(); return; }
    Object.assign(sale, { unpaid: false, userId: user.id, userName: user.name, currency: base().code, rate: 1, paid: null, change: null, paidTs: Date.now(), method: 'card', card: cardInfo });
    save(); broadcast('change', { id: sale.id }); broadcast('guest');
  } else {
    const go = attempt.guestOrderId ? db.guestOrders.find((g) => g.id === attempt.guestOrderId && g.status === 'pending') : null;
    sale = bookSale(user, attempt.items, { note: attempt.note, table: attempt.table, go, method: 'card', card: cardInfo });
  }
  attempt.saleId = sale.id; attempt.status = 'paid'; attempt.error = ''; attempt.updated = Date.now(); save();
  try { attempt.print = attempt.doPrint === false ? { browserDocs: [], errors: [] } : await printSale(sale, attempt.printerId, attempt.payForSaleId ? 'receipt' : undefined); }
  catch (e) { attempt.print = { browserDocs: [], errors: [String(e.message || e)] }; }
  broadcast('card', { id: attempt.id });
}
// Storno of a card sale → full refund at SumUp. The sale is only voided once SumUp confirmed the refund.
// An unclear refund is never sent again blindly: the next try first asks SumUp whether it already happened.
function refundError(code, msg, canSkip = true) { const e = new HttpError(code, msg); e.extra = { refund: true, canSkipRefund: canSkip }; return e; }
async function refundCardSale(sale, me) {
  const c = sale.card, s = db.sumup;
  if (c.refund && c.refund.status === 'done') return;
  if (!c.txId) throw refundError(409, 'Für diese Kartenzahlung ist keine SumUp-Transaktion bekannt (manuell bestätigt). Bitte in der SumUp-App erstatten und dann ohne Rückerstattung stornieren.');
  if (!sumupPublic().enabled) throw refundError(409, 'SumUp ist nicht mehr eingerichtet – Rückerstattung nicht möglich. Bitte in der SumUp-App erstatten.');
  const alreadyRefunded = async () => {
    const tx = await sumup.transactionById(s.apiKey, s.merchantCode, c.txId);
    const evs = [...(tx.events || []), ...(tx.transaction_events || [])];
    return String(tx.status).toUpperCase() === 'REFUNDED' || evs.some((ev) => ev.type === 'REFUND' && !/FAILED/i.test(ev.status || ''));
  };
  if (c.refund && (c.refund.status === 'uncertain' || c.refund.status === 'pending')) {
    let done = false;
    try { done = await alreadyRefunded(); } catch (e) { throw refundError(502, `Konnte bei SumUp nicht prüfen, ob schon erstattet wurde (${e.message}). Bitte später nochmal – oder in der SumUp-App nachsehen.`, false); }
    if (done) { c.refund = { ...c.refund, status: 'done', ts: Date.now(), by: me.name, checked: true }; save(); return; }
  }
  c.refund = { status: 'pending', by: me.name, ts: Date.now(), amount: sale.total }; save(); // recorded BEFORE asking SumUp
  try {
    await sumup.refund(s.apiKey, s.merchantCode, c.txId);
    c.refund = { ...c.refund, status: 'done', ts: Date.now() }; save();
  } catch (e) {
    if (e.status === 409 || e.status === 422) { // maybe refunded already (e.g. in the SumUp app)
      let done = false; try { done = await alreadyRefunded(); } catch (x) { done = false; }
      if (done) { c.refund = { ...c.refund, status: 'done', ts: Date.now(), checked: true }; save(); return; }
    }
    if (e.status && e.status < 500) {
      c.refund = { ...c.refund, status: 'failed', error: e.message }; save();
      const why = e.status === 403 ? 'Der API-Schlüssel darf keine Rückerstattungen durchführen.' : e.status === 404 ? 'SumUp kennt diese Transaktion nicht (anderes Konto?).' : e.message;
      throw refundError(409, `SumUp hat die Rückerstattung abgelehnt: ${why}`);
    }
    c.refund = { ...c.refund, status: 'uncertain', error: e.message }; save();
    throw refundError(502, 'Unklar, ob SumUp erstattet hat (keine Antwort). Nichts storniert. Nochmal „Stornieren“ prüft zuerst bei SumUp und erstattet nicht doppelt.', false);
  }
}

// safety net: keep checking open attempts even if the register closed the dialog or the webhook never came
setInterval(() => {
  if (!db || !db.cardPayments) return;
  const now = Date.now();
  for (const a of db.cardPayments) {
    if (a.status !== 'pending') continue;
    if (now - a.created > 15 * 60000) { a.status = 'uncertain'; a.error = 'Kein Ergebnis vom Terminal nach 15 Minuten – bitte in der SumUp-App prüfen.'; save(); continue; }
    reconcileCard(a).catch(() => {});
  }
  if (db.cardPayments.length > 500) db.cardPayments = db.cardPayments.filter((a) => !CARD_FINAL.has(a.status) || now - a.created < 7 * 864e5);
}, 3000).unref?.();

function buildReport({ from, to, userId, event }) {
  from = Number(from) || 0; to = Number(to) || Date.now();
  const sales = eventSales(event).filter((s) => s.ts >= from && s.ts <= to && (!userId || s.userId === userId));
  const rep = { from: from || (sales[0]?.ts ?? Date.now()), to, total: 0, count: 0, items: 0, voidCount: 0, voidTotal: 0, unpaidCount: 0, unpaidTotal: 0, byProduct: [], byCategory: [], byUser: [], byCurrency: [], byHour: [], byMethod: [] };
  const M = new Map();
  const P = new Map(), C = new Map(), U = new Map(), K = new Map(), H = new Map();
  const add = (m, k, init) => { if (!m.has(k)) m.set(k, init()); return m.get(k); };
  for (const s of sales) {
    if (s.voided) { rep.voidCount++; rep.voidTotal += s.total; continue; }
    if (s.unpaid) { rep.unpaidCount++; rep.unpaidTotal += s.total; continue; }
    rep.total += s.total; rep.count++;
    const u = add(U, s.userId, () => ({ userId: s.userId, name: s.userName, count: 0, total: 0 })); u.count++; u.total += s.total;
    const k = add(K, s.currency, () => ({ code: s.currency, count: 0, total: 0 })); k.count++; k.total += s.total;
    const pm = s.method === 'card' ? 'card' : 'cash'; const mm = add(M, pm, () => ({ method: pm, count: 0, total: 0 })); mm.count++; mm.total += s.total;
    const hr = new Date(s.ts); hr.setMinutes(0, 0, 0);
    const h = add(H, hr.getTime(), () => ({ hour: hr.getTime(), count: 0, total: 0 })); h.count++; h.total += s.total;
    for (const it of s.items) {
      const amt = it.price * it.qty;
      rep.items += it.price >= 0 ? it.qty : 0;
      const p = add(P, it.name + '|' + it.price, () => ({ name: it.name, category: it.category, price: it.price, qty: 0, total: 0 })); p.qty += it.qty; p.total += amt;
      const c = add(C, it.category, () => ({ name: it.category, qty: 0, total: 0 })); c.qty += it.qty; c.total += amt;
    }
  }
  rep.byProduct = [...P.values()].sort((a, b) => b.total - a.total);
  rep.byCategory = [...C.values()].sort((a, b) => b.total - a.total);
  rep.byUser = [...U.values()].sort((a, b) => b.total - a.total);
  rep.byCurrency = [...K.values()];
  rep.byMethod = [...M.values()].sort((a, b) => (a.method < b.method ? 1 : -1));
  rep.byHour = [...H.values()].sort((a, b) => a.hour - b.hour);
  return rep;
}
// ---------------------------------------------------------------- dashboard (Berichte → Dashboard)
// Everything one event needs for the charts. A filter (category / product name / user) turns it into the
// drill-down view: only matching items count. Products and categories are matched by NAME so different
// events (each with its own copies) can be compared.
function dashData(evId, f = {}) {
  const ev = db.events.find((e) => e.id === (evId || db.activeEventId));
  if (!ev) throw new HttpError(404, 'Veranstaltung nicht gefunden / event not found');
  const sales = eventSales(ev.id).filter((s) => !s.voided && !s.unpaid && (!f.userId || s.userId === f.userId));
  const hourOf = (ts) => Number(new Date(ts).toLocaleString('en-GB', { timeZone: tz(), hour: '2-digit', hour12: false })) % 24;
  const dayOf = (ts) => new Date(ts).toLocaleDateString('sv-SE', { timeZone: tz() });
  const out = { id: ev.id, name: eventName(ev.id), active: ev.id === db.activeEventId, total: 0, count: 0, items: 0, first: null, last: null,
    byCategory: [], byProduct: [], byUser: [], byHourOfDay: Array.from({ length: 24 }, (_, h) => ({ h, total: 0, count: 0 })), byDay: [], curve: [], voidCount: 0, voidTotal: 0 };
  for (const s of eventSales(ev.id)) if (s.voided && (!f.userId || s.userId === f.userId)) { out.voidCount++; out.voidTotal += s.total; }
  const C = new Map(), P = new Map(), U = new Map(), D = new Map();
  const add = (m, k, init) => { if (!m.has(k)) m.set(k, init()); return m.get(k); };
  const points = []; // [ts, amount] for the cumulative curve
  for (const s of sales) {
    const items = s.items.filter((it) => (!f.category || it.category === f.category) && (!f.product || it.name === f.product));
    if (!items.length) continue;
    const amt = items.reduce((a, it) => a + it.price * it.qty, 0);
    out.total += amt; out.count++;
    out.first = out.first === null ? s.ts : Math.min(out.first, s.ts); out.last = Math.max(out.last || 0, s.ts);
    points.push([s.ts, amt]);
    const hd = out.byHourOfDay[hourOf(s.ts)]; hd.total += amt; hd.count++;
    const d = add(D, dayOf(s.ts), () => ({ day: dayOf(s.ts), total: 0, count: 0 })); d.total += amt; d.count++;
    const u = add(U, s.userId, () => ({ id: s.userId, name: s.userName, total: 0, count: 0 })); u.total += amt; u.count++;
    for (const it of items) {
      const a = it.price * it.qty;
      if (it.price >= 0) out.items += it.qty;
      const c = add(C, it.category, () => ({ name: it.category, color: (db.categories.find((x) => x.id === it.categoryId) || {}).color || '', total: 0, qty: 0 })); c.total += a; c.qty += it.qty;
      const p = add(P, it.name, () => ({ name: it.name, category: it.category, total: 0, qty: 0 })); p.total += a; p.qty += it.qty;
    }
  }
  out.byCategory = [...C.values()].sort((a, b) => b.total - a.total);
  out.byProduct = [...P.values()].sort((a, b) => b.total - a.total);
  out.byUser = [...U.values()].sort((a, b) => b.total - a.total);
  out.byDay = [...D.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
  // cumulative revenue in 15-minute steps from the first sale, so events of different dates line up
  if (points.length) {
    points.sort((a, b) => a[0] - b[0]);
    const step = 15 * 60000, start = points[0][0], n = Math.floor((points[points.length - 1][0] - start) / step) + 1;
    let i = 0, sum = 0;
    for (let k = 0; k < Math.min(n, 2000); k++) { // 2000 steps = 20 days
      const end = start + (k + 1) * step;
      while (i < points.length && points[i][0] < end) sum += points[i++][1];
      out.curve.push({ m: (k + 1) * 15, total: sum });
    }
  }
  out.avg = out.count ? Math.round(out.total / out.count) : 0;
  return out;
}
function csvCell(v) { v = String(v ?? ''); return /[";\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; }
function salesCsv(q) {
  const from = Number(q.from) || 0, to = Number(q.to) || Date.now();
  const dec = base().decimals ?? 2;
  const money = (c) => (c / Math.pow(10, dec)).toFixed(dec).replace('.', ',');
  const rows = [['Bon', 'Datum', 'Zeit', 'Kassier', 'Produkt', 'Kategorie', 'Menge', 'Einzelpreis', 'Summe', 'Währung bezahlt', 'Storniert', 'Tisch', 'Offen']];
  for (const s of eventSales(q.event)) {
    if (s.ts < from || s.ts > to || (q.userId && s.userId !== q.userId)) continue;
    const d = new Date(s.ts);
    for (const it of s.items) rows.push([s.no, d.toLocaleDateString('de-AT', { timeZone: tz() }), d.toLocaleTimeString('de-AT', { timeZone: tz() }), s.userName, it.name, it.category, it.qty, money(it.price), money(it.price * it.qty), s.currency, s.voided ? 'ja' : '', s.table || '', s.unpaid ? 'ja' : '']);
  }
  return '﻿' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n');
}

// ---------------------------------------------------------------- live updates (Server-Sent Events)
const sseClients = new Set();
function broadcast(type, data = {}) {
  const msg = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) { try { res.write(msg); } catch {} }
}
setInterval(() => { for (const res of sseClients) { try { res.write(': ping\n\n'); } catch {} } }, 20000);
const kitchenSale = (s) => ({ id: s.id, no: s.no, ts: s.ts, userName: s.userName, note: s.note || '', done: s.done || {}, table: s.table || '', guestName: s.guestName || '', unpaid: !!s.unpaid,
  items: s.items.filter((i) => i.price >= 0).map((i) => ({ name: i.name, qty: i.qty, categoryId: i.categoryId })) });

// ---------------------------------------------------------------- floor plan (Tischplan)
// Canvas in abstract units; items are tables (with a number), areas (stage, bar, …) and text labels.
const emptyLayout = () => ({ w: 1200, h: 800, items: [] });
function cleanLayout(b) {
  const n = (v, d = 0) => { const x = Math.round(Number(v)); return Number.isFinite(x) ? x : d; };
  const w = Math.max(400, Math.min(4000, n(b && b.w) || 1200)), h = Math.max(300, Math.min(3000, n(b && b.h) || 800));
  const items = (Array.isArray(b && b.items) ? b.items : []).slice(0, 600).map((it) => {
    const kind = ['table', 'area', 'label'].includes(it.kind) ? it.kind : 'table';
    const iw = Math.max(20, Math.min(w, n(it.w) || 80)), ih = Math.max(20, Math.min(h, n(it.h) || 80));
    return { id: str(it.id, 16) || uid(), kind, shape: it.shape === 'round' ? 'round' : 'rect',
      no: kind === 'table' ? str(it.no, 8) : '', label: str(it.label, 40), color: /^#[0-9a-f]{6}$/i.test(it.color || '') ? it.color : '',
      x: Math.max(0, Math.min(w - iw, n(it.x))), y: Math.max(0, Math.min(h - ih, n(it.y))), w: iw, h: ih };
  });
  return { w, h, items };
}

// ---------------------------------------------------------------- customer displays
// A screen facing the guest (e.g. iPad mini) shows what the register it is paired with has entered.
// The register pushes its state; the display (no login) follows it via its own event stream.
const DISPLAY_CODE = /^[A-Z0-9]{6}$/;
const displays = new Map(); // code -> { state, clients: Set<res> }
function displayOf(code) {
  if (!displays.has(code)) displays.set(code, { state: { mode: 'idle', ts: Date.now() }, clients: new Set() });
  return displays.get(code);
}
function displayPayload(d) { return { ...d.state, festivalName: db.settings.festivalName || 'Festkassa' }; }
function pushDisplay(d) {
  const msg = `event: state\ndata: ${JSON.stringify(displayPayload(d))}\n\n`;
  for (const res of d.clients) { try { res.write(msg); } catch {} }
}
function cleanDisplayState(b) {
  const mode = ['idle', 'cart', 'pay', 'done'].includes(b.mode) ? b.mode : 'idle';
  const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 80).map((l) => ({ name: str(l.name, 60), qty: Math.max(-999, Math.min(999, Math.round(Number(l.qty) || 0))), amount: str(l.amount, 30) }));
  return { mode, lines, count: Math.max(0, Math.round(Number(b.count) || 0)), total: str(b.total, 30), given: str(b.given, 30), change: str(b.change, 30),
    short: !!b.short, table: str(b.table, 20), lang: b.lang === 'en' ? 'en' : 'de', ts: Date.now() };
}
setInterval(() => { for (const d of displays.values()) for (const res of d.clients) { try { res.write(': ping\n\n'); } catch {} } }, 20000);

// ---------------------------------------------------------------- guest self-ordering
function buildItems(lines, guestOnly) {
  const items = [], unavailable = [];
  for (const line of lines || []) {
    const p = db.products.find((x) => x.id === line.productId);
    const qty = int(line.qty);
    if (qty === 0) continue;
    if (!p) { if (guestOnly) unavailable.push('?'); continue; }
    const c = db.categories.find((x) => x.id === p.categoryId);
    if (guestOnly && (qty < 0 || qty > 30)) continue;
    // guests may only order active products of categories switched on for guest orders
    if (guestOnly && (!p.active || p.price < 0 || (c && c.guest === false))) { unavailable.push(p.name); continue; }
    items.push({ productId: p.id, name: p.name, categoryId: p.categoryId, category: c ? c.name : '-', price: p.price, qty });
  }
  if (unavailable.length) throw new HttpError(409, `Gerade nicht bestellbar / not available right now: ${unavailable.join(', ')}`);
  return items;
}
// ---------------------------------------------------------------- stock (null = not counted)
const tracked = (p) => p && p.stock !== null && p.stock !== undefined && p.stock !== '';
function checkStock(items) { // throws if an order needs more than is left
  const need = new Map();
  for (const it of items) if (it.qty > 0) need.set(it.productId, (need.get(it.productId) || 0) + it.qty);
  for (const [id, qty] of need) {
    const p = db.products.find((x) => x.id === id);
    if (tracked(p) && qty > p.stock) throw new HttpError(409, p.stock <= 0 ? `${p.name} ist ausverkauft / sold out` : `Nur noch ${p.stock} × ${p.name} verfügbar / only ${p.stock} left`);
  }
}
function applyStock(items, sign) { // sign -1 = sell, +1 = give back (void); returns changed products
  const changed = new Map();
  for (const it of items) {
    const p = db.products.find((x) => x.id === it.productId);
    if (!tracked(p)) continue;
    p.stock = Math.max(0, p.stock + sign * it.qty);
    changed.set(p.id, { id: p.id, name: p.name, stock: p.stock });
  }
  if (changed.size) broadcast('stock', { changes: [...changed.values()], low: db.settings.lowStock ?? 5 });
  return changed;
}

function saleReady(sale) {
  const kitchenItems = sale.items.filter((i) => i.price >= 0 && (db.categories.find((c) => c.id === i.categoryId)?.kitchen !== false));
  return kitchenItems.every((i) => sale.done && sale.done[i.categoryId]);
}
function guestStatus(go) {
  const out = { id: go.id, code: go.code, ts: go.ts, table: go.table, name: go.name, note: go.note, total: go.total,
    items: go.items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })), mode: db.settings.guestMode, serve: db.settings.guestServe };
  if (go.status !== 'paid') return { ...out, status: go.status }; // pending | rejected | cancelled
  const sale = db.sales.find((x) => x.id === go.saleId);
  if (!sale || sale.voided) return { ...out, status: 'cancelled' };
  const paidAtTable = sale.source === 'guest' && !sale.unpaid && !!sale.paidTs;
  return { ...out, status: paidAtTable ? 'paid' : saleReady(sale) ? 'ready' : 'preparing', no: sale.no, unpaid: !!sale.unpaid,
    total: sale.total, items: sale.items.filter((i) => i.price >= 0).map((i) => ({ name: i.name, qty: i.qty, price: i.price })) };
}
const guestHits = new Map(); // ip -> timestamps (simple rate limit)
function clientIp(req) {
  if (TRUST_PROXY && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
  return req.socket.remoteAddress || '?';
}
function guestRateLimit(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const list = (guestHits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (list.length >= 40) throw new HttpError(429, 'Too many orders – please ask at the register');
  list.push(now); guestHits.set(ip, list);
}
function lanUrls() {
  const urls = [];
  for (const ifs of Object.values(os.networkInterfaces())) for (const i of ifs || [])
    if (i.family === 'IPv4' && !i.internal) urls.push(`http://${i.address}:${PORT}`);
  return urls;
}
async function guestApi(req, res, parts, q) {
  const s = db.settings;
  if (req.method === 'GET' && parts[1] === 'menu') {
    const cats = db.categories.filter((c) => c.guest !== false).sort((a, b) => a.sort - b.sort);
    const ids = new Set(cats.map((c) => c.id));
    return send(res, 200, {
      festivalName: s.festivalName, welcome: s.guestWelcome, mode: s.guestMode, serve: s.guestServe, language: s.language, tables: Number(s.guestTables) || 0,
      currency: { code: base().code, symbol: base().symbol, decimals: base().decimals ?? 2 },
      categories: cats.map((c) => ({ id: c.id, name: c.name, color: c.color, icon: c.icon || '', image: imgUrl(c.image), fit: c.imageFit || 'cover' })),
      products: db.products.filter((p) => p.active && p.price >= 0 && ids.has(p.categoryId)).sort((a, b) => a.sort - b.sort)
        .map((p) => ({ id: p.id, name: p.name, price: p.price, categoryId: p.categoryId, icon: p.icon || '', image: imgUrl(p.image), fit: p.imageFit || 'cover', left: tracked(p) ? p.stock : null })),
    });
  }
  if (s.guestMode === 'off') throw new HttpError(403, 'Guest ordering is switched off');
  if (req.method === 'POST' && parts[1] === 'orders' && parts.length === 2) {
    guestRateLimit(req);
    const b = await readBody(req);
    const items = buildItems((b.items || []).slice(0, 40), true);
    if (!items.length) throw new HttpError(400, 'Cart is empty');
    if (s.guestMode === 'direct' && !validTable(b.table)) {
      const max = Number(s.guestTables) || 0;
      throw new HttpError(400, max ? `Bitte eine Tischnummer von 1 bis ${max} eingeben / please enter a table number 1–${max}` : 'Bitte die Tischnummer eingeben / please enter your table number');
    }
    checkStock(items);
    if (db.guestOrders.filter((g) => g.status === 'pending').length > 300) throw new HttpError(503, 'Too many open orders – please order at the register');
    let code;
    do code = String(1000 + crypto.randomInt(9000)); while (db.guestOrders.some((g) => g.code === code && g.status === 'pending'));
    const go = { id: uid(), key: crypto.randomBytes(12).toString('hex'), code, ts: Date.now(), table: s.guestMode === 'direct' ? String(Number(String(b.table).trim())) : str(b.table, 20), name: str(b.name, 40), note: str(b.note, 200),
      items, total: items.reduce((a, i) => a + i.price * i.qty, 0), status: 'pending', saleId: '' };
    db.guestOrders.push(go);
    if (s.guestMode === 'direct') { // straight to the kitchen; the waiter delivers and collects at the table
      const sale = { id: uid(), no: ++db.seq, ts: go.ts, userId: 'guest', userName: 'Gast', items, total: go.total, currency: base().code, rate: 1, paid: null, change: null,
        voided: false, note: go.note, done: {}, table: go.table, guestName: go.name, source: 'guest', unpaid: true };
      db.sales.push(sale); go.status = 'paid'; go.saleId = sale.id; applyStock(items, -1);
      printTableOrder(sale);
      broadcast('order', { id: sale.id });
    }
    save(); broadcast('guest');
    return send(res, 200, { id: go.id, key: go.key, order: guestStatus(go) });
  }
  const go = db.guestOrders.find((g) => g.id === parts[2]);
  if (!go || go.key !== q.key) throw new HttpError(404, 'Order not found');
  if (req.method === 'GET') return send(res, 200, { order: guestStatus(go) });
  if (req.method === 'POST' && parts[3] === 'cancel') {
    if (go.status !== 'pending') throw new HttpError(400, 'Order is already being prepared – please ask at the register');
    go.status = 'cancelled'; save(); broadcast('guest');
    return send(res, 200, { order: guestStatus(go) });
  }
  throw new HttpError(404, 'Unknown endpoint');
}

// ---------------------------------------------------------------- product import
function parseCsv(text) {
  text = text.replace(/^\ufeff/, '');
  const first = text.split(/\r?\n/)[0] || '';
  const sep = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : (first.includes('\t') ? '\t' : ',');
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => String(c).trim()));
}
function parseProductFile(content, filename) {
  const dec = base().decimals ?? 2;
  const t = content.trim();
  if (t.startsWith('{')) {
    let d; try { d = JSON.parse(t); } catch { throw new HttpError(400, 'Die Datei ist kein gültiges JSON / invalid JSON'); }
    if (Array.isArray(d.users) && d.settings) throw new HttpError(400, 'Das ist eine komplette Sicherung – bitte unter „Daten → Sicherung einspielen“ verwenden / this is a full backup');
    if (!Array.isArray(d.products)) throw new HttpError(400, 'Keine Produktliste gefunden / no products found');
    return { categories: Array.isArray(d.categories) ? d.categories : [], products: d.products.map((p) => ({ ...p, price: Math.round(Number(p.price)) })) };
  }
  const rows = parseCsv(content);
  if (rows.length < 2) throw new HttpError(400, 'Die CSV-Datei enthält keine Produkte / CSV has no rows');
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names) => head.findIndex((h) => names.includes(h));
  const ci = { cat: col('kategorie', 'category'), name: col('produkt', 'product', 'name'), price: col('preis', 'price'), stock: col('lagerstand', 'lager', 'stock', 'bestand'), active: col('aktiv', 'active'), sort: col('reihenfolge', 'sort', 'order') };
  if (ci.name < 0 || ci.price < 0) throw new HttpError(400, 'CSV braucht mindestens die Spalten „Produkt“ und „Preis“ / needs columns Produkt and Preis');
  const num = (v) => { v = String(v ?? '').trim().replace(/[^\d,.\-]/g, ''); if (!v) return NaN; return Number(v.includes(',') ? v.replace(/\./g, '').replace(',', '.') : v); };
  const products = [];
  rows.slice(1).forEach((r, i) => {
    const name = String(r[ci.name] ?? '').trim(); if (!name) return;
    const price = num(r[ci.price]);
    if (!Number.isFinite(price)) throw new HttpError(400, `Zeile ${i + 2}: Preis „${r[ci.price] ?? ''}“ ist keine Zahl`);
    const stockRaw = ci.stock >= 0 ? String(r[ci.stock] ?? '').trim() : '';
    const activeRaw = ci.active >= 0 ? String(r[ci.active] ?? '').trim().toLowerCase() : '';
    products.push({ category: ci.cat >= 0 ? String(r[ci.cat] ?? '').trim() : '', name, price: Math.round(price * 10 ** dec),
      stock: stockRaw === '' ? null : Math.max(0, Math.round(num(stockRaw)) || 0),
      active: activeRaw === '' ? true : !['nein', 'no', '0', 'false', 'inaktiv', 'n'].includes(activeRaw),
      sort: ci.sort >= 0 && String(r[ci.sort]).trim() !== '' ? Math.round(num(r[ci.sort])) || 0 : i + 1 });
  });
  return { categories: [], products };
}
function importImage(v, dryRun) { // data URL from an export → stored file name ('' if missing/invalid)
  if (!v) return '';
  if (IMG_NAME.test(v)) return v;
  try { return saveImage(v, !dryRun); } catch { return ''; }
}
const PALETTE = ['#c2410c', '#a16207', '#1d4ed8', '#15803d', '#7c3aed', '#be185d', '#0f766e', '#6b7280'];
function importProducts(data, mode, dryRun) {
  const sum = { newProducts: [], updated: [], unchanged: 0, removed: [], newCategories: [], skipped: [] };
  const lc = (x) => String(x || '').trim().toLowerCase();
  const cats = dryRun ? db.categories.map((c) => ({ ...c })) : db.categories;
  const prods = dryRun ? db.products.map((p) => ({ ...p })) : db.products;
  const catFor = (name) => {
    name = String(name || '').trim() || 'Sonstiges';
    let c = cats.find((x) => lc(x.name) === lc(name));
    if (!c) {
      const meta = (data.categories || []).find((x) => lc(x.name) === lc(name)) || {};
      c = { id: uid(), name, color: /^#[0-9a-f]{6}$/i.test(meta.color || '') ? meta.color : PALETTE[cats.length % PALETTE.length], sort: Number.isFinite(meta.sort) ? meta.sort : cats.length + 1,
        printerId: '', icon: String(meta.icon || '').slice(0, 16), image: meta.image ? importImage(meta.image, dryRun) || '' : '', imageFit: meta.imageFit === 'contain' ? 'contain' : 'cover', kitchen: meta.kitchen !== undefined ? meta.kitchen !== false : !/pfand/i.test(name), guest: meta.guest !== undefined ? meta.guest !== false : !/pfand/i.test(name) };
      cats.push(c); sum.newCategories.push(name);
    }
    return c;
  };
  // category colours/flags from a JSON export
  for (const m of data.categories || []) {
    const c = catFor(m.name);
    if (!dryRun && /^#[0-9a-f]{6}$/i.test(m.color || '')) c.color = m.color;
    if (!dryRun && m.image) { const img = importImage(m.image, false); if (img) { c.image = img; c.imageFit = m.imageFit === 'contain' ? 'contain' : 'cover'; } }
  }
  const seen = new Set();
  for (const ip of data.products) {
    const name = String(ip.name || '').trim();
    if (!name || !Number.isFinite(ip.price) || Math.abs(ip.price) > 1e8) { sum.skipped.push(name || '?'); continue; }
    const c = catFor(ip.category);
    const next = { name, categoryId: c.id, price: ip.price, active: ip.active !== false, sort: Number.isFinite(ip.sort) ? ip.sort : 0,
      stock: ip.stock === null || ip.stock === undefined || ip.stock === '' ? null : Math.max(0, Math.round(Number(ip.stock)) || 0),
      icon: ip.icon === undefined ? '' : String(ip.icon).slice(0, 16),
      image: ip.image === undefined ? undefined : importImage(ip.image, dryRun), imageFit: ip.imageFit === 'contain' ? 'contain' : 'cover' };
    const ex = prods.find((p) => lc(p.name) === lc(name) && !seen.has(p.id)) ;
    if (ex) {
      seen.add(ex.id);
      if (ip.icon === undefined) next.icon = ex.icon || ''; // CSV has no icon column: keep the current one
      if (next.image === undefined) { next.image = ex.image || ''; next.imageFit = ex.imageFit || 'cover'; }
      const diff = ['categoryId', 'price', 'active', 'sort', 'stock', 'icon', 'image'].some((k) => (ex[k] ?? '') !== (next[k] ?? '')); // missing = empty
      if (diff) { sum.updated.push(name); Object.assign(ex, next); } else sum.unchanged++;
    } else {
      const p = { id: uid(), ...next, image: next.image || '' }; prods.push(p); seen.add(p.id); sum.newProducts.push(name);
    }
  }
  if (mode === 'replace') {
    for (let i = prods.length - 1; i >= 0; i--) if (!seen.has(prods[i].id)) { sum.removed.push(prods[i].name); prods.splice(i, 1); }
    // drop categories that are now empty and were not in the file (sales keep their own copy of names)
    const fileCats = new Set([...data.products.map((p) => lc(p.category || 'Sonstiges')), ...(data.categories || []).map((c) => lc(c.name))]);
    for (let i = cats.length - 1; i >= 0; i--) if (!prods.some((p) => p.categoryId === cats[i].id) && !fileCats.has(lc(cats[i].name))) {
      if (!dryRun && db.settings.printMatrix) delete db.settings.printMatrix[cats[i].id];
      cats.splice(i, 1);
    }
  }
  return { mode, dryRun, counts: { new: sum.newProducts.length, updated: sum.updated.length, unchanged: sum.unchanged, removed: sum.removed.length, newCategories: sum.newCategories.length, skipped: sum.skipped.length }, ...sum };
}

// ---------------------------------------------------------------- auth
// sessions survive restarts: only a hash of each token is stored
const SESSION_DAYS = 14;
const tokHash = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');
const sessions = {
  get: (tok) => tok && db.sessions[tokHash(tok)],
  set: (tok, v) => { db.sessions[tokHash(tok)] = v; save(); },
  delete: (tok) => { delete db.sessions[tokHash(tok)]; save(); },
  clear: () => { db.sessions = {}; },
  dropUser: (userId) => { for (const [k, v] of Object.entries(db.sessions)) if (v.userId === userId) delete db.sessions[k]; },
};
function authUser(req) {
  const h = req.headers.authorization || '';
  const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
  const s = sessions.get(tok);
  if (!s) return null;
  const now = Date.now();
  if (now - s.ts > SESSION_DAYS * 864e5) { sessions.delete(tok); return null; }
  if (now - s.ts > 3600e3) { s.ts = now; save(); } // sliding expiry, written at most hourly
  const u = db.users.find((x) => x.id === s.userId && x.active !== false);
  return u || null;
}
// failed PIN attempts: 5 wrong PINs per device+user → 5 min pause; 30 per user in 15 min → 15 min pause
const loginFails = new Map();
function checkLoginLock(keys) {
  const now = Date.now();
  for (const k of keys) {
    const f = loginFails.get(k);
    if (f && f.until > now) throw new HttpError(429, `Zu viele falsche PINs – bitte ${Math.ceil((f.until - now) / 60000)} Min. warten / Too many wrong PINs, please wait`);
  }
}
function noteLoginFail(key, max, windowMs, lockMs) {
  const now = Date.now();
  const f = loginFails.get(key) || { n: 0, first: now, until: 0 };
  if (now - f.first > windowMs) { f.n = 0; f.first = now; }
  if (++f.n >= max) { f.until = now + lockMs; f.n = 0; f.first = now; }
  loginFails.set(key, f);
}
// ---------------------------------------------------------------- menu access (which user sees which menu item)
const VIEWS = ['pos', 'service', 'tables', 'kitchen', 'reports'];
function roleViews(role) {
  if (role === 'kitchen') return ['kitchen'];
  const direct = db.settings.guestMode === 'direct';
  if (role === 'waiter') return ['service', 'tables', 'reports'];
  if (role === 'mobile') return ['pos', ...(direct ? ['service', 'tables'] : []), 'reports']; // waiter selling on a phone
  return ['pos', ...(direct ? ['service', 'tables'] : []), 'kitchen', 'reports'];
}
function userViews(u) {
  if (u.role === 'admin') return [...roleViews('cashier'), 'admin']; // admins always see everything (Service only with table service)
  return Array.isArray(u.views) ? VIEWS.filter((v) => u.views.includes(v)) : roleViews(u.role);
}
const publicUser = (u) => ({ id: u.id, name: u.name, role: u.role, active: u.active !== false, views: userViews(u), customViews: u.role !== 'admin' && Array.isArray(u.views) });

// ---------------------------------------------------------------- http helpers
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
function send(res, code, body, type = 'application/json') {
  const data = type === 'application/json' ? JSON.stringify(body) : body;
  res.writeHead(code, { 'Content-Type': type + (type.startsWith('text') || type === 'application/json' ? '; charset=utf-8' : ''), 'Cache-Control': 'no-store' });
  res.end(data);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let d = '';
    req.on('data', (c) => { d += c; if (d.length > 20e6) { reject(new HttpError(413, 'Too large')); req.destroy(); } });
    req.on('end', () => { try { resolve(d ? JSON.parse(d) : {}); } catch { reject(new HttpError(400, 'Invalid JSON')); } });
  });
}
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/manifest+json' };
// installable web app: "Add to home screen" in Chrome opens Festkassa full screen without the address bar (kiosk use on handhelds)
function serveManifest(res) {
  const name = String(db.settings.festivalName || 'Festkassa').slice(0, 60);
  const m = { name, short_name: name.length > 12 ? 'Festkassa' : name, id: '/', start_url: '/?src=app', scope: '/', display: 'fullscreen', display_override: ['fullscreen', 'standalone'],
    orientation: 'any', background_color: '#f3f4f1', theme_color: '#132a6b', lang: 'de',
    icons: [{ src: '/app-192.png', sizes: '192x192', type: 'image/png' }, { src: '/app-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/app-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
  res.writeHead(200, { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(JSON.stringify(m));
}
function serveStatic(req, res, pathname) {
  let p = pathname === '/' ? '/index.html' : (pathname === '/order' || pathname === '/order/') ? '/guest.html' : (pathname === '/display' || pathname === '/display/') ? '/display.html' : (pathname === '/m' || pathname === '/m/') ? '/guest-m.html' : pathname;
  const file = path.normalize(path.join(PUBLIC_DIR, p));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return send(res, 404, 'Not found', 'text/plain');
  res.writeHead(200, { 'Content-Type': (MIME[path.extname(file)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-cache' });
  fs.createReadStream(file).pipe(res);
}

// ---------------------------------------------------------------- validation for admin collections
const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const int = (v) => { const n = Math.round(Number(v)); if (!Number.isFinite(n)) throw new HttpError(400, 'Invalid number'); return n; };
const COLLECTIONS = {
  products: (b) => ({ name: req1(str(b.name)), categoryId: str(b.categoryId), price: int(b.price), active: b.active !== false, sort: int(b.sort ?? 0),
    stock: b.stock === null || b.stock === undefined || b.stock === '' ? null : Math.max(0, int(b.stock)), icon: str(b.icon, 16),
    image: IMG_NAME.test(b.image || '') ? b.image : '', imageFit: b.imageFit === 'contain' ? 'contain' : 'cover' }),
  categories: (b) => ({ name: req1(str(b.name)), color: str(b.color, 20) || '#475569', sort: int(b.sort ?? 0), printerId: str(b.printerId), kitchen: b.kitchen !== false, guest: b.guest !== false, icon: str(b.icon, 16),
    image: IMG_NAME.test(b.image || '') ? b.image : '', imageFit: b.imageFit === 'contain' ? 'contain' : 'cover' }),
  printers: (b) => {
    const type = ['network', 'device', 'cups', 'browser', 'handheld'].includes(b.type) ? b.type : 'network';
    return { name: req1(str(b.name)), type, via: b.via === 'bridge' && type !== 'browser' && type !== 'handheld' ? 'bridge' : 'direct', host: str(b.host), port: int(b.port || 9100), path: str(b.path, 500), queue: str(b.queue),
      width: [32, 42, 48].includes(Number(b.width)) ? Number(b.width) : 48, codepage: CODEPAGES[b.codepage] !== undefined ? b.codepage : 'cp858',
      cut: b.cut !== false, drawer: !!b.drawer,
      bridgeId: b.via === 'bridge' && db.bridges.some((x) => x.id === b.bridgeId) ? b.bridgeId : 'default' };
  },
  currencies: (b) => ({ code: req1(str(b.code, 5).toUpperCase()), symbol: str(b.symbol, 5) || str(b.code, 5).toUpperCase(),
    rate: (() => { const r = Number(b.rate); if (!(r > 0)) throw new HttpError(400, 'Rate must be > 0'); return r; })(),
    decimals: Math.min(3, Math.max(0, int(b.decimals ?? 2))), active: b.active !== false }),
  users: (b, existing) => {
    const u = { name: req1(str(b.name, 60)), role: ['admin', 'kitchen', 'waiter', 'mobile'].includes(b.role) ? b.role : 'cashier', active: b.active !== false };
    if (b.pin) {
      if (!/^\d{4,8}$/.test(String(b.pin))) throw new HttpError(400, 'PIN must be 4–8 digits');
      u.salt = crypto.randomBytes(8).toString('hex'); u.pinHash = hashPin(b.pin, u.salt);
    } else if (!existing) throw new HttpError(400, 'PIN required');
    return u;
  },
};
function req1(v) { if (!v) throw new HttpError(400, 'Name is required'); return v; }

// ---------------------------------------------------------------- routes
async function api(req, res, url) {
  const parts = url.pathname.split('/').filter(Boolean).slice(1); // after 'api'
  const method = req.method;
  const q = Object.fromEntries(url.searchParams);

  // public
  if (parts[0] === 'guest') return guestApi(req, res, parts, q);
  // customer display (no login): current state + live stream of the paired register
  if (method === 'GET' && parts[0] === 'display' && DISPLAY_CODE.test(parts[1] || '')) {
    const d = displayOf(parts[1]);
    if (parts[2] !== 'events') return send(res, 200, displayPayload(d));
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    res.write(`event: state\ndata: ${JSON.stringify(displayPayload(d))}\n\n`);
    d.clients.add(res);
    req.on('close', () => d.clients.delete(res));
    return;
  }
  if (parts[0] === 'bridge') {
    const br = bridgeByKey(q.key || req.headers['x-bridge-key']);
    if (!br) { await new Promise((r) => setTimeout(r, 500)); throw new HttpError(403, 'Wrong bridge key'); }
    const bridge = bridgeState(br.id);
    bridge.lastSeen = Date.now(); bridge.host = clientIp(req);
    if (method === 'GET' && parts[1] === 'jobs') {
      const jobs = takeBridgeJobs(bridge);
      if (jobs.length) return send(res, 200, { jobs });
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' }); // headers now → bridge sees "connected" immediately
      res.flushHeaders();
      const w = { res, timer: setTimeout(() => { bridge.waiters = bridge.waiters.filter((x) => x !== w); res.end('{"jobs":[]}'); }, 25000) };
      bridge.waiters.push(w);
      req.on('close', () => { clearTimeout(w.timer); bridge.waiters = bridge.waiters.filter((x) => x !== w); });
      return;
    }
    if (method === 'POST' && parts[1] === 'done') {
      const b = await readBody(req);
      for (const r of b.results || []) {
        const j = bridge.jobs.find((x) => x.id === r.id);
        bridge.jobs = bridge.jobs.filter((x) => x.id !== r.id);
        if (r.error) broadcast('printerror', { message: `${j ? j.printer.name : 'Drucker'}: ${String(r.error).slice(0, 200)}` });
      }
      return send(res, 200, { ok: true });
    }
    throw new HttpError(404, 'Unknown endpoint');
  }
  if (method === 'POST' && parts[0] === 'bridge-host') { // the bridge program on a computer at the festival checks in every few seconds
    const b = await readBody(req).catch(() => ({}));
    const token = typeof b.token === 'string' ? b.token : '';
    if (token.length < 32 || token.length > 200) throw new HttpError(400, 'Bad token');
    const th = tokHash(token);
    let h = db.bridgeHosts.find((x) => x.tokenHash === th);
    const name = str(b.name, 60) || 'Computer';
    const platform = str(b.platform, 20);
    if (!h) {
      // forget computers that have no bridge and were not seen for an hour, so the list stays short
      db.bridgeHosts = db.bridgeHosts.filter((x) => x.bridgeIds.length || (hostLive.get(x.id) && Date.now() - hostLive.get(x.id).lastSeen < 3600e3));
      if (db.bridgeHosts.length >= 30) { await new Promise((r) => setTimeout(r, 1000)); throw new HttpError(429, 'Too many computers'); }
      h = { id: uid(), tokenHash: th, name, platform, created: Date.now(), bridgeIds: [] };
      db.bridgeHosts.push(h); save(); broadcast('bridges');
    } else if (h.name !== name || h.platform !== platform) { h.name = name; h.platform = platform; save(); }
    const wasOnline = hostOnline(h);
    const running = {};
    for (const r of Array.isArray(b.running) ? b.running.slice(0, 20) : []) if (r && typeof r.id === 'string')
      running[r.id] = { state: str(r.state, 20), error: str(r.error, 200), printed: int(r.printed) || 0 };
    hostLive.set(h.id, { lastSeen: Date.now(), ip: clientIp(req), version: str(b.version, 20), running });
    if (!wasOnline) broadcast('bridges');
    const list = h.bridgeIds.map((id) => db.bridges.find((x) => x.id === id)).filter(Boolean).map((x) => ({ id: x.id, name: x.name, key: x.key }));
    return send(res, 200, { id: h.id, name: h.name, bridges: list });
  }
  if (method === 'GET' && parts[0] === 'login-users') {
    return send(res, 200, { users: db.users.filter((u) => u.active !== false).map((u) => ({ id: u.id, name: u.name })), festivalName: db.settings.festivalName, language: db.settings.language });
  }
  if (method === 'POST' && parts[0] === 'client-error') { // browser errors from devices → server log (helps debugging old tablets)
    const b = await readBody(req).catch(() => ({}));
    const now = Date.now(); if (now - (api.lastClientErr || 0) > 1000) {
      api.lastClientErr = now;
      console.log(`[client-error] ${clientIp(req)} ${str(b.view, 20)} | ${str(b.msg, 300)} | ${str(b.where, 120)} | ${str(b.ua, 200)}`);
    }
    return send(res, 200, { ok: true });
  }
  // SumUp payment notification (no login). Only a hint: the payment is confirmed by asking SumUp directly.
  if (method === 'POST' && parts[0] === 'sumup' && parts[1] === 'webhook') {
    let b = {};
    try { b = await readBody(req); } catch (e) { b = {}; }
    const pl = (b && b.payload) || {};
    const a = pl.client_transaction_id && db.cardPayments.find((x) => x.clientTxId === pl.client_transaction_id);
    if (a && (!pl.merchant_code || pl.merchant_code === db.sumup.merchantCode) && !CARD_FINAL.has(a.status)) {
      if (pl.status === 'successful') a.hinted = true;
      reconcileCard(a).catch(() => {});
    }
    return send(res, 200, { ok: true });
  }
  if (method === 'POST' && parts[0] === 'login') {
    const b = await readBody(req);
    const u = db.users.find((x) => x.id === b.userId && x.active !== false);
    const ip = clientIp(req);
    const keys = [`ip:${ip}:${b.userId}`, `user:${b.userId}`];
    checkLoginLock(keys);
    await new Promise((r) => setTimeout(r, 300));
    if (!u || hashPin(b.pin, u.salt) !== u.pinHash) {
      noteLoginFail(keys[0], 5, 15 * 60e3, 5 * 60e3);
      noteLoginFail(keys[1], 30, 15 * 60e3, 15 * 60e3);
      throw new HttpError(401, 'Wrong PIN');
    }
    loginFails.delete(keys[0]);
    const token = crypto.randomBytes(24).toString('hex');
    sessions.set(token, { userId: u.id, ts: Date.now() });
    return send(res, 200, { token, user: publicUser(u) });
  }

  if (method === 'GET' && parts[0] === 'events') { // EventSource cannot send headers → token in query
    req.headers.authorization = 'Bearer ' + (q.token || '');
    if (!authUser(req)) throw new HttpError(401, 'Not logged in');
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    sseClients.add(res);
    req.on('close', () => sseClients.delete(res));
    return;
  }
  const me = authUser(req);
  if (!me) throw new HttpError(401, 'Not logged in');
  const isAdmin = me.role === 'admin';
  const needAdmin = () => { if (!isAdmin) throw new HttpError(403, 'Admins only'); };
  const myViews = userViews(me);
  const can = (...v) => v.some((x) => myViews.includes(x));
  const needView = (...v) => { if (!can(...v)) throw new HttpError(403, 'This menu item is not enabled for your user'); };

  if (method === 'PUT' && parts[0] === 'display' && DISPLAY_CODE.test(parts[1] || '')) { // register → its customer display
    needView('pos', 'service');
    const d = displayOf(parts[1]);
    d.state = cleanDisplayState(await readBody(req));
    pushDisplay(d);
    return send(res, 200, { ok: true, displays: d.clients.size });
  }

  if (method === 'POST' && parts[0] === 'logout') {
    sessions.delete((req.headers.authorization || '').slice(7));
    return send(res, 200, { ok: true });
  }
  if (method === 'GET' && parts[0] === 'bootstrap') {
    return send(res, 200, {
      event: { id: db.activeEventId, name: db.settings.festivalName }, events: isAdmin ? db.events.map((e) => ({ id: e.id, name: e.id === db.activeEventId ? db.settings.festivalName : e.name, active: e.id === db.activeEventId })) : [],
      me: { ...publicUser(me), defaultPin: me.role === 'admin' && hashPin('1234', me.salt) === me.pinHash },
      settings: isAdmin ? db.settings : { ...db.settings, bridgeKey: undefined }, currencies: db.currencies, categories: db.categories, products: db.products,
      sumup: sumupPublic(),
      printers: db.printers.map((p) => ({ ...p })), users: isAdmin ? db.users.map(publicUser) : [],
      lastSale: [...db.sales].reverse().find((s) => s.userId === me.id) || null,
    });
  }
  if (method === 'POST' && parts[0] === 'me' && parts[1] === 'pin') {
    const b = await readBody(req);
    if (hashPin(b.oldPin, me.salt) !== me.pinHash) throw new HttpError(400, 'Old PIN is wrong');
    if (!/^\d{4,8}$/.test(String(b.newPin))) throw new HttpError(400, 'PIN must be 4–8 digits');
    me.salt = crypto.randomBytes(8).toString('hex'); me.pinHash = hashPin(b.newPin, me.salt); save();
    return send(res, 200, { ok: true });
  }

  // ---- sales
  if (parts[0] === 'sales') {
    if (method === 'POST' && parts.length === 1) {
      const b = await readBody(req);
      needView('pos');
      if (!Array.isArray(b.items) || !b.items.length) throw new HttpError(400, 'Cart is empty');
      const items = buildItems(b.items, false);
      if (!items.length) throw new HttpError(400, 'Cart is empty');
      const go = b.guestOrderId ? db.guestOrders.find((g) => g.id === b.guestOrderId && g.status === 'pending') : null;
      if (!go && !isAdmin) { // a desk only sells its categories ("Kassen & Druck"); paying a guest order is always allowed
        const desk = deskFor(me.id);
        const bad = items.find((it) => !deskSells(desk, it.categoryId));
        if (bad) throw new HttpError(400, `„${bad.category || bad.name}“ wird an dieser Kassa nicht verkauft / not sold at this register`);
      }
      checkStock(items);
      const currency = cur(b.currency) ? b.currency : base().code;
      const c = cur(currency);
      let paid = null;
      if (b.paid !== undefined && b.paid !== null && b.paid !== '') {
        paid = Number(b.paid);
        if (!Number.isFinite(paid)) throw new HttpError(400, 'Invalid amount');
      }
      const sale = bookSale(me, items, { currency, rate: c.rate, paid, note: b.note, table: b.table, go });
      const print = b.print === false ? { browserDocs: [], errors: [] } : await printSale(sale, b.printerId);
      return send(res, 200, { sale, print });
    }
    if (method === 'GET' && parts.length === 1) {
      needView('pos', 'service', 'reports');
      const from = Number(q.from) || 0, to = Number(q.to) || Date.now();
      if (q.event && q.event !== db.activeEventId && !isAdmin) throw new HttpError(403, 'Admins only');
      let list = eventSales(q.event).filter((s) => s.ts >= from && s.ts <= to);
      if (!isAdmin) list = list.filter((s) => s.userId === me.id);
      else if (q.userId) list = list.filter((s) => s.userId === q.userId);
      return send(res, 200, { sales: list.slice(-500).reverse() });
    }
    const sale = db.sales.find((s) => s.id === parts[1]);
    if (!sale) throw new HttpError(404, 'Sale not found');
    if (method === 'POST' && parts[2] === 'void') {
      const own = (sale.userId === me.id && Date.now() - sale.ts < 15 * 60 * 1000) || (sale.unpaid && can('pos', 'service', 'tables'));
      if (!isAdmin && !own) throw new HttpError(403, 'Only admins can cancel older or other people\'s sales');
      const b = await readBody(req).catch(() => ({}));
      if (sale.method === 'card') {
        const rf = (sale.card = sale.card || {}).refund;
        if (sale.voided && rf && rf.status === 'done') throw new HttpError(400, 'Dieser Betrag wurde bereits auf die Karte zurückerstattet – der Verkauf kann nicht wiederhergestellt werden.');
        if (!sale.voided) {
          if (b.noRefund) sale.card.refund = { status: 'skipped', by: me.name, ts: Date.now() }; // e.g. the guest got cash back
          else await refundCardSale(sale, me);
        }
      }
      sale.voided = !sale.voided; sale.voidedBy = me.name; sale.voidTs = Date.now();
      applyStock(sale.items, sale.voided ? +1 : -1); // voiding gives the items back to stock
      save();
      broadcast('change', { id: sale.id });
      return send(res, 200, { sale });
    }
    if (method === 'POST' && parts[2] === 'pay') { // collect money for a guest order that went straight to the kitchen
      needView('pos', 'service', 'tables');
      if (!sale.unpaid || sale.voided) throw new HttpError(400, 'This order is already paid');
      const b = await readBody(req);
      const currency = cur(b.currency) ? b.currency : base().code; const c = cur(currency);
      let paid = null, change = null;
      if (b.paid !== undefined && b.paid !== null && b.paid !== '') {
        paid = Number(b.paid); if (!Number.isFinite(paid)) throw new HttpError(400, 'Invalid amount');
        change = Math.round((paid / c.rate) * Math.pow(10, base().decimals ?? 2)) - sale.total;
        if (change < 0) throw new HttpError(400, 'Amount too small');
      }
      Object.assign(sale, { unpaid: false, userId: me.id, userName: me.name, currency, rate: c.rate, paid, change, paidTs: Date.now() });
      save(); broadcast('change', { id: sale.id }); broadcast('guest');
      const print = b.print === false ? { browserDocs: [], errors: [] } : await printSale(sale, b.printerId, 'receipt');
      return send(res, 200, { sale, print });
    }
    if (method === 'POST' && parts[2] === 'ready') { // kitchen monitor: mark categories of this order as ready (or undo)
      needView('kitchen', 'service');
      const b = await readBody(req);
      const ids = Array.isArray(b.categoryIds) ? b.categoryIds : [];
      sale.done = sale.done || {};
      for (const cid of ids) {
        if (!sale.items.some((i) => i.categoryId === cid)) continue;
        if (b.undo) delete sale.done[cid]; else sale.done[cid] = Date.now();
      }
      save(); broadcast('change', { id: sale.id });
      return send(res, 200, { sale: kitchenSale(sale) });
    }
    if (method === 'POST' && parts[2] === 'reprint') {
      if (!isAdmin && sale.userId !== me.id && !(sale.source === 'guest' && can('pos', 'service'))) throw new HttpError(403, 'Forbidden');
      const b = await readBody(req);
      if (b.what === 'service') { const r = await printTableOrder(sale); return send(res, 200, { print: { ...r, browserDocs: [] } }); }
      // 'auto': the customer receipt if the seller's print profile prints one, otherwise the vouchers
      const what = b.what === 'auto' ? ((deskFor(sale.userId).receipt || []).length ? 'receipt' : 'kitchen') : b.what;
      const print = await printSale(sale, b.printerId, what === 'kitchen' || what === 'tickets' ? 'kitchen' : 'receipt');
      return send(res, 200, { print });
    }
  }

  // ---- guest orders waiting at the register
  if (parts[0] === 'guest-orders') {
    needView('pos', 'service', 'tables');
    if (method === 'GET') {
      const since = Date.now() - 18 * 3600 * 1000;
      return send(res, 200, {
        pending: db.guestOrders.filter((g) => g.status === 'pending' && g.ts >= since).map((g) => ({ ...guestStatus(g), lines: g.items.map((i) => ({ productId: i.productId, qty: i.qty })) })),
        unpaid: db.sales.filter((x) => x.unpaid && !x.voided && x.ts >= since).map((x) => ({ ...kitchenSale(x), total: x.total, ready: saleReady(x) })),
      });
    }
    const go = db.guestOrders.find((g) => g.id === parts[1]);
    if (!go) throw new HttpError(404, 'Not found');
    if (method === 'POST' && parts[2] === 'reject') {
      if (go.status === 'pending') go.status = 'rejected';
      save(); broadcast('guest');
      return send(res, 200, { ok: true });
    }
  }
  if (method === 'GET' && parts[0] === 'server-info') { needAdmin(); return send(res, 200, { urls: lanUrls(), port: PORT }); }
  if (method === 'GET' && parts[0] === 'bridge-info') {
    needAdmin();
    const now = Date.now();
    const list = db.bridges.map((b) => { const st = bridgeState(b.id); const h = hostOf(b.id); const run = h && hostLive.get(h.id) && hostLive.get(h.id).running[b.id];
      return { id: b.id, name: b.name, key: b.key, lastSeen: st.lastSeen, host: st.host, pending: st.jobs.length,
        connected: st.waiters.length > 0 || now - st.lastSeen < 10000, printers: db.printers.filter((p) => p.via === 'bridge' && printerBridge(p) === b.id).map((p) => p.name),
        hostId: h ? h.id : null, hostName: h ? h.name : '', hostOnline: h ? hostOnline(h) : false, run: run || null }; });
    const hosts = db.bridgeHosts.map((h) => { const l = hostLive.get(h.id); return { id: h.id, name: h.name, platform: h.platform, online: hostOnline(h),
      lastSeen: l ? l.lastSeen : 0, ip: l ? l.ip : '', version: l ? l.version : '', bridgeIds: h.bridgeIds }; });
    const d = list.find((b) => b.id === 'default') || list[0];
    return send(res, 200, { bridges: list, hosts, now, key: d.key, connected: d.connected, lastSeen: d.lastSeen, pending: d.pending, host: d.host });
  }
  if (method === 'POST' && parts[0] === 'bridge-key') { // new key for one bridge (default: Standard)
    needAdmin();
    const b = await readBody(req).catch(() => ({}));
    const br = db.bridges.find((x) => x.id === (b.id || 'default'));
    if (!br) throw new HttpError(404, 'Druck-Brücke nicht gefunden');
    br.key = crypto.randomBytes(18).toString('base64url');
    if (br.id === 'default') db.settings.bridgeKey = br.key;
    save();
    return send(res, 200, { key: br.key });
  }
  if (parts[0] === 'bridge-hosts' && parts[1] && method === 'DELETE') { // forget a computer (its bridges stop there)
    needAdmin();
    const h = db.bridgeHosts.find((x) => x.id === parts[1]);
    if (!h) throw new HttpError(404, 'Computer nicht gefunden');
    db.bridgeHosts = db.bridgeHosts.filter((x) => x !== h); hostLive.delete(h.id); save(); broadcast('bridges');
    return send(res, 200, { ok: true });
  }
  if (parts[0] === 'bridges') { // named bridges, one per location / Wi-Fi
    needAdmin();
    const b = await readBody(req).catch(() => ({}));
    if (method === 'POST' && !parts[1]) {
      const name = str(b.name, 40);
      if (!name) throw new HttpError(400, 'Bitte einen Namen eingeben (z. B. „Schank“).');
      if (db.bridges.some((x) => x.name.toLowerCase() === name.toLowerCase())) throw new HttpError(400, 'Diesen Namen gibt es schon.');
      const br = { id: uid(), name, key: crypto.randomBytes(18).toString('base64url') };
      db.bridges.push(br); save();
      return send(res, 200, { bridge: br });
    }
    const br = db.bridges.find((x) => x.id === parts[1]);
    if (!br) throw new HttpError(404, 'Druck-Brücke nicht gefunden');
    if (method === 'PUT') { const name = str(b.name, 40); if (!name) throw new HttpError(400, 'Name fehlt'); br.name = name; save(); return send(res, 200, { bridge: br }); }
    if (method === 'POST' && parts[2] === 'connect') { // run this bridge on a computer – only one computer per bridge (two would split the jobs)
      const h = db.bridgeHosts.find((x) => x.id === b.hostId);
      if (!h) throw new HttpError(400, 'Bitte einen Computer auswählen.');
      for (const x of db.bridgeHosts) x.bridgeIds = x.bridgeIds.filter((id) => id !== br.id);
      h.bridgeIds.push(br.id); save(); broadcast('bridges');
      return send(res, 200, { ok: true });
    }
    if (method === 'POST' && parts[2] === 'disconnect') {
      for (const x of db.bridgeHosts) x.bridgeIds = x.bridgeIds.filter((id) => id !== br.id);
      save(); broadcast('bridges');
      return send(res, 200, { ok: true });
    }
    if (method === 'DELETE') {
      if (br.id === 'default') throw new HttpError(400, 'Die Standard-Brücke kann nicht gelöscht werden.');
      const moved = db.printers.filter((p) => p.bridgeId === br.id);
      for (const p of moved) p.bridgeId = 'default';
      const st = bridges.get(br.id);
      if (st) { for (const w of st.waiters.splice(0)) { clearTimeout(w.timer); w.res.end('{"jobs":[]}'); } bridges.delete(br.id); }
      for (const x of db.bridgeHosts) x.bridgeIds = x.bridgeIds.filter((id) => id !== br.id);
      db.bridges = db.bridges.filter((x) => x.id !== br.id); save(); broadcast('config');
      return send(res, 200, { ok: true, moved: moved.map((p) => p.name) });
    }
    throw new HttpError(404, 'Not found');
  }

  // ---- kitchen monitor: orders of the last 18 hours
  if (method === 'GET' && parts[0] === 'kitchen') {
    needView('kitchen', 'service');
    const since = Date.now() - 18 * 3600 * 1000;
    return send(res, 200, { sales: db.sales.filter((s) => s.ts >= since && !s.voided).map(kitchenSale), now: Date.now() });
  }

  // ---- SumUp card terminal
  if (parts[0] === 'sumup') {
    const S_ = db.sumup;
    if (method === 'GET' && parts[1] === 'config') {
      needAdmin();
      return send(res, 200, { configured: !!S_.apiKey, keyHint: S_.apiKey ? `…${S_.apiKey.slice(-4)}` : '', merchantCode: S_.merchantCode, merchantName: S_.merchantName,
        readers: S_.readers, webhook: sumupWebhookUrl() || '', apiBase: sumup.BASE });
    }
    if (method === 'PUT' && parts[1] === 'config') {
      needAdmin();
      const b = await readBody(req);
      if (b.apiKey !== undefined) {
        const key = str(b.apiKey, 200);
        if (key && !/^sup_sk_[A-Za-z0-9_-]+$/.test(key)) throw new HttpError(400, 'Das ist kein geheimer SumUp-API-Schlüssel (er beginnt mit sup_sk_).');
        S_.apiKey = key;
        if (!key) { S_.merchantCode = ''; S_.merchantName = ''; S_.readers = []; }
      }
      if (b.merchantCode !== undefined) S_.merchantCode = str(b.merchantCode, 20).toUpperCase();
      const host = req.headers['x-forwarded-host'] || req.headers.host || '';
      const proto = req.headers['x-forwarded-proto'] || (req.socket.encrypted ? 'https' : 'http');
      if (host && !/^(localhost|127\.|\[::1\])/.test(host)) S_.publicUrl = `${proto}://${host}`;
      if (S_.apiKey && !S_.merchantCode) { // find the merchant the key belongs to
        try {
          const m = await sumup.memberships(S_.apiKey);
          const it = (m.items || []).find((x) => x.type === 'merchant') || (m.items || [])[0];
          if (it) { S_.merchantCode = it.resource?.attributes?.merchant_code || it.resource_id || ''; S_.merchantName = it.resource?.name || ''; }
        } catch (e) { if (e.status === 401) throw new HttpError(400, 'SumUp lehnt den API-Schlüssel ab.'); }
      }
      save(); broadcast('settings');
      return send(res, 200, { ok: true });
    }
    if (method === 'POST' && parts[1] === 'readers' && parts[2] === 'sync') { // test connection + load the paired terminals
      needAdmin();
      if (!S_.apiKey || !S_.merchantCode) throw new HttpError(400, 'Bitte zuerst API-Schlüssel und Händler-Code speichern.');
      let list;
      try { list = await sumup.listReaders(S_.apiKey, S_.merchantCode); } catch (e) { throw new HttpError(e.status && e.status < 500 ? 400 : 502, readerError(e)); }
      S_.readers = (list.items || []).map((r) => ({ id: r.id, name: r.name, status: r.status, model: r.device?.model || '', serial: r.device?.identifier || '' }));
      const out = [];
      for (const r of S_.readers) {
        let st = null;
        if (r.status === 'paired') { try { st = (await sumup.readerStatus(S_.apiKey, S_.merchantCode, r.id))?.data || null; } catch (e) { st = null; } }
        out.push({ ...r, online: st ? st.status === 'ONLINE' : null, battery: st?.battery_level ?? null, connection: st?.connection_type || '', state: st?.state || '' });
      }
      save(); broadcast('settings');
      return send(res, 200, { readers: out });
    }
    if (method === 'POST' && parts[1] === 'readers' && !parts[2]) { // pair a Solo with the code shown on its screen
      needAdmin();
      const b = await readBody(req);
      const code = str(b.pairingCode, 12).toUpperCase().replace(/\s+/g, ''), name = str(b.name, 60) || 'Solo';
      if (!/^[A-Z0-9]{8,9}$/.test(code)) throw new HttpError(400, 'Der Kopplungscode hat 8 oder 9 Zeichen (Buchstaben/Ziffern).');
      try {
        const r = await sumup.pairReader(S_.apiKey, S_.merchantCode, code, name);
        S_.readers = S_.readers.filter((x) => x.id !== r.id).concat([{ id: r.id, name: r.name, status: r.status, model: r.device?.model || '', serial: r.device?.identifier || '' }]);
      } catch (e) { throw new HttpError(e.status && e.status < 500 ? 400 : 502, readerError(e)); }
      save(); broadcast('settings');
      return send(res, 200, { readers: S_.readers });
    }
    if (method === 'DELETE' && parts[1] === 'readers' && parts[2]) {
      needAdmin();
      try { await sumup.deleteReader(S_.apiKey, S_.merchantCode, parts[2]); } catch (e) { if (e.status !== 404) throw new HttpError(e.status && e.status < 500 ? 400 : 502, readerError(e)); }
      S_.readers = S_.readers.filter((x) => x.id !== parts[2]); save(); broadcast('settings');
      return send(res, 200, { readers: S_.readers });
    }
    // --- register: start a card payment on a Solo
    if (method === 'POST' && parts[1] === 'pay' && !parts[2]) {
      needView('pos', 'service', 'tables');
      if (!sumupPublic().enabled) throw new HttpError(400, 'SumUp ist nicht eingerichtet.');
      const b = await readBody(req);
      const reader = S_.readers.find((r) => r.id === b.readerId);
      if (!reader) throw new HttpError(400, 'Bitte ein Kartenterminal auswählen.');
      if (db.cardPayments.some((a) => a.readerId === reader.id && a.status === 'pending' && Date.now() - a.created < 3 * 60000))
        throw new HttpError(409, `Am Terminal „${reader.name}“ läuft gerade eine andere Zahlung.`);
      const attempt = { id: uid(), status: 'starting', created: Date.now(), updated: Date.now(), userId: me.id, userName: me.name, readerId: reader.id, readerName: reader.name,
        printerId: b.printerId || '', doPrint: b.print !== false, error: '' };
      if (b.saleId) { // collect an unpaid guest order
        const sale = db.sales.find((x) => x.id === b.saleId);
        if (!sale || !sale.unpaid || sale.voided) throw new HttpError(400, 'This order is already paid');
        Object.assign(attempt, { payForSaleId: sale.id, total: sale.total });
      } else {
        if (!Array.isArray(b.items) || !b.items.length) throw new HttpError(400, 'Cart is empty');
        const items = buildItems(b.items, false);
        if (!items.length) throw new HttpError(400, 'Cart is empty');
        const go = b.guestOrderId ? db.guestOrders.find((g) => g.id === b.guestOrderId && g.status === 'pending') : null;
        if (!go && !isAdmin) {
          const desk = deskFor(me.id);
          const bad = items.find((it) => !deskSells(desk, it.categoryId));
          if (bad) throw new HttpError(400, `„${bad.category || bad.name}“ wird an dieser Kassa nicht verkauft / not sold at this register`);
        }
        checkStock(items);
        Object.assign(attempt, { items, total: items.reduce((a, it) => a + it.price * it.qty, 0), note: str(b.note, 200), table: str(b.table, 20), guestOrderId: go ? go.id : '' });
      }
      if (attempt.total <= 0) throw new HttpError(400, 'Kartenzahlung nur für Beträge über 0.');
      db.cardPayments.push(attempt); save(); // stored BEFORE talking to SumUp
      await startCardPayment(attempt);
      return send(res, 200, { attempt: cardPublic(attempt) });
    }
    const attempt = parts[1] === 'pay' && db.cardPayments.find((a) => a.id === parts[2]);
    if (parts[1] === 'pay' && !attempt) throw new HttpError(404, 'Zahlung nicht gefunden');
    if (attempt && attempt.userId !== me.id && !isAdmin) throw new HttpError(403, 'Not your payment');
    if (attempt && method === 'GET' && !parts[3]) {
      if (attempt.status === 'pending') await reconcileCard(attempt).catch(() => {});
      return send(res, 200, { attempt: cardPublic(attempt) });
    }
    if (attempt && method === 'POST' && parts[3] === 'cancel') {
      if (attempt.status === 'pending') {
        attempt.cancelRequested = true; save();
        try { await sumup.terminate(S_.apiKey, S_.merchantCode, attempt.readerId); } catch (e) { /* too late or offline: the result check decides */ }
        await reconcileCard(attempt).catch(() => {});
      } else if (attempt.status === 'uncertain' || attempt.status === 'starting') { attempt.status = 'cancelled'; attempt.error = 'Als nicht bezahlt markiert'; attempt.updated = Date.now(); save(); }
      return send(res, 200, { attempt: cardPublic(attempt) });
    }
    if (attempt && method === 'POST' && parts[3] === 'confirm') { // unclear result: the cashier saw "successful" on the terminal
      if (attempt.status !== 'uncertain') throw new HttpError(400, 'Nur bei unklarem Ergebnis möglich');
      if (attempt.clientTxId) { // ask SumUp first – it knows better than a manual confirmation
        attempt.hinted = true; attempt.status = 'pending'; await reconcileCard(attempt).catch(() => {});
        if (attempt.status === 'paid') return send(res, 200, { attempt: cardPublic(attempt) });
        if (attempt.status === 'failed' || attempt.status === 'cancelled') throw new HttpError(400, 'SumUp meldet diese Zahlung als NICHT bezahlt – nichts gebucht.');
      }
      await finishCardPayment(attempt, { txCode: '' }, me.name);
      return send(res, 200, { attempt: cardPublic(attempt) });
    }
    throw new HttpError(404, 'Not found');
  }

  // ---- reports
  if (parts[0] === 'report') {
    needView('reports');
    if (!isAdmin) { q.userId = me.id; delete q.event; } // cashiers only see their own sales of the running event
    if (method === 'GET' && parts[1] === 'csv') {
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="verkaeufe-${new Date().toISOString().slice(0, 10)}.csv"` });
      return res.end(salesCsv(q));
    }
    if (method === 'GET' && parts[1] === 'pdf') {
      const rep = buildReport(q);
      const from = Number(q.from) || 0, to = Number(q.to) || Date.now();
      const sales = eventSales(q.event).filter((s) => s.ts >= from && s.ts <= to && (!q.userId || s.userId === q.userId));
      const u = q.userId && (db.users.find((x) => x.id === q.userId) || { name: sales[0]?.userName });
      const pdf = reportPdf({ rep, sales, lang: q.lang === 'en' ? 'en' : 'de', tz: tz(), festivalName: eventName(q.event),
        filterUser: u ? u.name : '', money: fmt, baseCode: base().code, now: Date.now() });
      const day = new Date().toLocaleDateString('sv-SE', { timeZone: tz() });
      res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Length': pdf.length, 'Content-Disposition': `attachment; filename="bericht-${day}.pdf"`, 'Cache-Control': 'no-store' });
      return res.end(pdf);
    }
    if (method === 'GET' && parts[1] === 'dash') {
      const f = { category: str(q.category, 80), product: str(q.product, 120), userId: q.userId ? str(q.userId, 40) : '' };
      let ids = String(q.events || '').split(',').filter(Boolean).slice(0, 4);
      if (!isAdmin) ids = [db.activeEventId];
      if (!ids.length) ids = [db.activeEventId];
      return send(res, 200, { filter: f, events: ids.map((id) => dashData(id, f)) });
    }
    if (method === 'GET') return send(res, 200, buildReport(q));
    if (method === 'POST' && parts[1] === 'print') {
      const b = await readBody(req);
      if (!isAdmin) { b.userId = me.id; delete b.event; }
      const rep = buildReport(b);
      const u = b.userId && db.users.find((x) => x.id === b.userId);
      const print = await printDocs(b.printerId || db.settings.defaultPrinterId, [reportDoc(rep, u ? `Bericht ${u.name}` : 'Tagesbericht', eventName(b.event))]);
      return send(res, 200, { print });
    }
  }

  // ---- printers: test
  if (method === 'POST' && parts[0] === 'printers' && parts[2] === 'test') {
    needAdmin();
    const p = db.printers.find((x) => x.id === parts[1]);
    if (!p) throw new HttpError(404, 'Printer not found');
    const doc = [
      { t: 'text', s: 'Testdruck', align: 'center', bold: true, big: true },
      { t: 'text', s: p.name, align: 'center' }, { t: 'line' },
      { t: 'text', s: 'Umlaute: ÄÖÜ äöü ß  Euro: €' },
      { t: 'lr', l: '1 x Schnitzelsemmel', r: fmt(650) },
      { t: 'lr', l: 'Breite', r: `${p.width || 48} Zeichen` },
      { t: 'text', s: '1234567890'.repeat(5).slice(0, p.width || 48) },
    ];
    if (p.type !== 'browser') { // which character set prints € and umlauts correctly on this printer?
      const cur = p.codepage || 'cp858';
      doc.push({ t: 'line' }, { t: 'text', s: 'Zeichensatz-Test', bold: true }, { t: 'text', s: 'Welche Zeile zeigt € und Umlaute richtig?' });
      for (const [cp, label] of [['cp858', 'A CP858'], ['cp1252', 'B Win-1252'], ['cp850', 'C CP850'], ['cp437', 'D CP437']]) {
        doc.push({ t: 'cp', cp }, { t: 'text', s: `${label}${cp === cur ? ' *' : ''}: € 6,50 äöü ÄÖÜ ß` });
      }
      doc.push({ t: 'cp', cp: cur }, { t: 'text', s: '* = aktuell eingestellt' });
    }
    doc.push({ t: 'cut' });
    const print = await printDocs(p.id, [doc], { drawer: true });
    return send(res, 200, { print });
  }

  // ---- settings
  // ---- floor plan with tables (Tischplan) – per event
  if (parts[0] === 'table-layout' && method === 'PUT') {
    needAdmin();
    db.settings.tableLayout = cleanLayout(await readBody(req));
    save(); broadcast('config');
    return send(res, 200, { tableLayout: db.settings.tableLayout });
  }

  if (parts[0] === 'settings' && method === 'PUT') {
    needAdmin();
    const b = await readBody(req);
    const s = db.settings;
    s.festivalName = str(b.festivalName ?? s.festivalName) || s.festivalName;
    if (activeEvent()) activeEvent().name = s.festivalName;
    s.receiptHeader = str(b.receiptHeader ?? s.receiptHeader, 1000);
    s.receiptFooter = str(b.receiptFooter ?? s.receiptFooter, 1000);
    if (b.baseCurrency && cur(b.baseCurrency)) {
      if (b.baseCurrency !== s.baseCurrency && db.sales.length) throw new HttpError(400, 'Base currency can only be changed while there are no sales');
      s.baseCurrency = b.baseCurrency;
    }
    if (b.customerReceipt !== undefined) s.customerReceipt = !!b.customerReceipt;
    const cleanMatrix = (src) => {
      const m = {};
      const cols = new Set(['station', ...db.printers.map((p) => p.id)]);
      for (const c of db.categories) {
        const row = (src || {})[c.id] || {};
        for (const [col, mode] of Object.entries(row)) if (cols.has(col) && ['receipt', 'voucher', 'both', 'category'].includes(mode)) (m[c.id] = m[c.id] || {})[col] = mode;
      }
      return m;
    };
    const cleanTarget = (v) => (v === 'none' || v === 'station' || db.printers.some((p) => p.id === v) ? v : 'station');
    if (b.printMatrix !== undefined) s.printMatrix = cleanMatrix(b.printMatrix);
    if (b.receiptTo !== undefined) { s.receiptTo = cleanTarget(b.receiptTo); s.customerReceipt = s.receiptTo !== 'none'; }
    else if (b.customerReceipt !== undefined) s.receiptTo = b.customerReceipt ? (s.receiptTo && s.receiptTo !== 'none' ? s.receiptTo : 'station') : 'none';
    if (b.desks !== undefined) {
      const cols = new Set(['station', ...db.printers.map((p) => p.id)]);
      const catIds = new Set(db.categories.map((c) => c.id));
      const out = {};
      for (const [key, d] of Object.entries(b.desks || {})) {
        if (!d || !(key === '*' || key === 'guest' || db.users.some((u) => u.id === key))) continue;
        out[key] = {
          cats: Array.isArray(d.cats) ? [...new Set(d.cats.filter((c) => catIds.has(c)))] : null,
          receipt: Array.isArray(d.receipt) ? [...new Set(d.receipt.filter((t) => cols.has(t)))] : [],
          matrix: cleanMatrix(d.matrix),
        };
        if (key === 'guest') out[key].receipt = [];
        // vouchers only for categories the desk sells
        if (out[key].cats) for (const cid of Object.keys(out[key].matrix)) if (!out[key].cats.includes(cid)) delete out[key].matrix[cid];
      }
      if (!out['*']) out['*'] = { cats: null, receipt: ['station'], matrix: {} };
      if (!out.guest) out.guest = { cats: null, receipt: [], matrix: {} };
      s.desks = out;
    }
    if (b.userPrint !== undefined) {
      const up = {};
      for (const [uid, prof] of Object.entries(b.userPrint || {})) {
        if (!prof || !db.users.some((u) => u.id === uid)) continue;
        up[uid] = { matrix: cleanMatrix(prof.matrix), receiptTo: cleanTarget(prof.receiptTo) };
      }
      s.userPrint = up;
    }
    if (b.defaultPrinterId !== undefined) s.defaultPrinterId = str(b.defaultPrinterId);
    if (b.openDrawer !== undefined) s.openDrawer = !!b.openDrawer;
    if (['de', 'en'].includes(b.language)) s.language = b.language;
    if (b.lowStock !== undefined) s.lowStock = Math.max(0, Math.min(1000, int(b.lowStock)));
    if (b.timeZone !== undefined) { if (!validTz(b.timeZone)) throw new HttpError(400, 'Unknown time zone, e.g. Europe/Vienna'); s.timeZone = b.timeZone; }
    if (['off', 'counter', 'direct'].includes(b.guestMode)) s.guestMode = b.guestMode;
    if (b.guestPrinterId !== undefined) s.guestPrinterId = str(b.guestPrinterId);
    if (b.guestTables !== undefined) s.guestTables = Math.max(0, Math.min(9999, int(b.guestTables || 0)));
    if (['pickup', 'table'].includes(b.guestServe)) s.guestServe = b.guestServe;
    for (const k of ['guestWelcome', 'wifiSsid', 'wifiPassword', 'publicUrl']) if (b[k] !== undefined) s[k] = str(b[k], 300);
    save(); broadcast('config');
    return send(res, 200, { settings: s });
  }

  // ---- picture upload (admin): { data: 'data:image/png;base64,…' } → { image: name, url }
  if (method === 'POST' && parts[0] === 'images') {
    needAdmin();
    const b = await readBody(req);
    const name = saveImage(b.data);
    return send(res, 200, { image: name, url: imgUrl(name) });
  }

  // ---- drag & drop order (admin): { collection: 'products' | 'categories', ids: [...] in the new order }
  if (method === 'POST' && parts[0] === 'reorder') {
    needAdmin();
    const b = await readBody(req);
    if (!['products', 'categories'].includes(b.collection) || !Array.isArray(b.ids)) throw new HttpError(400, 'Invalid order');
    const list = db[b.collection];
    const items = b.ids.map((id) => list.find((x) => x.id === id)).filter(Boolean);
    // reuse the sort numbers these items already occupy, so items not in the list keep their place
    const slots = items.map((x) => x.sort).sort((x, y) => x - y);
    const distinct = new Set(slots).size === slots.length;
    items.forEach((x, i) => { x.sort = distinct ? slots[i] : (slots[0] || 0) + i; });
    save(); broadcast('config');
    return send(res, 200, { ok: true, order: items.map((x) => ({ id: x.id, sort: x.sort })) });
  }

  // ---- stock quick update (admin): { stock: number | null }
  if (method === 'POST' && parts[0] === 'products' && parts[2] === 'stock') {
    needAdmin();
    const p = db.products.find((x) => x.id === parts[1]);
    if (!p) throw new HttpError(404, 'Not found');
    const b = await readBody(req);
    p.stock = b.stock === null || b.stock === '' || b.stock === undefined ? null : Math.max(0, int(b.stock));
    save(); broadcast('stock', { changes: [{ id: p.id, name: p.name, stock: p.stock }], low: db.settings.lowStock ?? 5, silent: true });
    return send(res, 200, { product: p });
  }

  // ---- product import / export
  if (method === 'GET' && parts[0] === 'products-export') {
    needAdmin();
    const day = new Date().toLocaleDateString('sv-SE', { timeZone: tz() });
    const catName = (id) => db.categories.find((c) => c.id === id)?.name || '';
    const prods = [...db.products].sort((a, b) => (db.categories.findIndex((c) => c.id === a.categoryId) - db.categories.findIndex((c) => c.id === b.categoryId)) || a.sort - b.sort);
    if (q.format === 'csv') {
      const dec = base().decimals ?? 2;
      const rows = [['Kategorie', 'Produkt', 'Preis', 'Lagerstand', 'Aktiv', 'Reihenfolge']];
      for (const p of prods) rows.push([catName(p.categoryId), p.name, (p.price / 10 ** dec).toFixed(dec).replace('.', ','), tracked(p) ? p.stock : '', p.active ? 'ja' : 'nein', p.sort]);
      res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="produkte-${day}.csv"` });
      return res.end('\ufeff' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n'));
    }
    const data = { festkassa: 'products', version: 1, exported: new Date().toISOString(), currency: base().code,
      categories: db.categories.map(({ name, color, sort, kitchen, guest, icon, image, imageFit }) => ({ name, color, sort, kitchen: kitchen !== false, guest: guest !== false, icon: icon || '', image: imageDataUrl(image), imageFit: imageFit || 'cover' })),
      products: prods.map((p) => ({ category: catName(p.categoryId), name: p.name, price: p.price, stock: tracked(p) ? p.stock : null, active: p.active, sort: p.sort, icon: p.icon || '', image: imageDataUrl(p.image), imageFit: p.imageFit || 'cover' })) };
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="produkte-${day}.json"` });
    return res.end(JSON.stringify(data, null, 2));
  }
  if (method === 'POST' && parts[0] === 'products-import') {
    needAdmin();
    const b = await readBody(req);
    const parsed = parseProductFile(String(b.content || ''), b.filename || '');
    const result = importProducts(parsed, b.mode === 'replace' ? 'replace' : 'merge', !!b.dryRun);
    if (!b.dryRun) { save(); broadcast('config'); }
    return send(res, 200, result);
  }

  // ---- events (Veranstaltungen): list, create, activate, rename, delete
  if (parts[0] === 'fests') {
    needAdmin();
    if (method === 'GET' && parts.length === 1) return send(res, 200, { events: db.events.map(eventSummary).sort((a, b) => (b.active - a.active) || (b.created - a.created)), activeId: db.activeEventId });
    if (method === 'POST' && parts.length === 1) {
      const b = await readBody(req);
      const name = req1(str(b.name, 80));
      if (db.events.some((e) => (e.id === db.activeEventId ? db.settings.festivalName : e.name).toLowerCase() === name.toLowerCase())) throw new HttpError(400, 'Eine Veranstaltung mit diesem Namen gibt es schon / name exists');
      // copy products, categories and print matrix from another event (or start empty)
      let src = null;
      if (b.copyFrom) {
        if (b.copyFrom === db.activeEventId) src = { categories: db.categories, products: db.products, settings: Object.fromEntries(EVENT_SETTINGS.map((k) => [k, db.settings[k]])) };
        else { const ev = db.events.find((e) => e.id === b.copyFrom); if (!ev) throw new HttpError(404, 'Vorlage nicht gefunden'); src = ev.data; }
      }
      const catMap = new Map();
      const categories = src ? src.categories.map((c) => { const n = { ...JSON.parse(JSON.stringify(c)), id: uid() }; catMap.set(c.id, n.id); return n; }) : [];
      const products = src ? src.products.map((p) => ({ ...JSON.parse(JSON.stringify(p)), id: uid(), categoryId: catMap.get(p.categoryId) || '', stock: b.keepStock ? (p.stock ?? null) : null })) : [];
      const settings = {};
      for (const k of EVENT_SETTINGS) settings[k] = src && src.settings && src.settings[k] !== undefined ? JSON.parse(JSON.stringify(src.settings[k])) : undefined;
      const remap = (mx) => { const m = {}; for (const [cid, row] of Object.entries(mx || {})) if (catMap.has(cid)) m[catMap.get(cid)] = row; return m; };
      settings.printMatrix = remap(settings.printMatrix);
      if (settings.userPrint) for (const prof of Object.values(settings.userPrint)) prof.matrix = remap(prof.matrix);
      if (settings.desks) for (const d of Object.values(settings.desks)) {
        d.matrix = remap(d.matrix);
        if (Array.isArray(d.cats)) d.cats = d.cats.filter((c) => catMap.has(c)).map((c) => catMap.get(c));
      }
      settings.festivalName = name;
      // first line of the receipt header = event name, further lines (e.g. "Danke …") are kept
      settings.receiptHeader = [name, ...String(settings.receiptHeader || '').split('\n').slice(1)].join('\n');
      const ev = { id: uid(), name, created: Date.now(), activatedAt: null, data: { categories, products, sales: [], guestOrders: [], seq: 0, settings } };
      db.events.push(ev);
      if (b.activate) { stashActive(); loadEventData(ev); ev.activatedAt = Date.now(); }
      backupDaily(); saveNow(); broadcast('config');
      return send(res, 200, { event: eventSummary(ev) });
    }
    const ev = db.events.find((e) => e.id === parts[1]);
    if (!ev) throw new HttpError(404, 'Veranstaltung nicht gefunden / event not found');
    if (method === 'POST' && parts[2] === 'activate') {
      if (ev.id !== db.activeEventId) {
        if (db.guestOrders.some((g) => g.status === 'pending') && !(await readBody(req)).force) throw new HttpError(409, 'Es gibt noch offene Gastbestellungen. Trotzdem wechseln? / open guest orders');
        backupDaily(); stashActive(); loadEventData(ev); ev.activatedAt = Date.now();
        for (const st of bridges.values()) st.jobs = [];
        saveNow(); broadcast('config', { eventChanged: true });
      }
      return send(res, 200, { event: eventSummary(ev) });
    }
    if (method === 'PUT') {
      const b = await readBody(req);
      const name = req1(str(b.name, 80));
      if (db.events.some((e) => e.id !== ev.id && (e.id === db.activeEventId ? db.settings.festivalName : e.name).toLowerCase() === name.toLowerCase())) throw new HttpError(400, 'Name schon vergeben / name exists');
      if (ev.id === db.activeEventId) db.settings.festivalName = name; else ev.data.settings.festivalName = name;
      ev.name = name; save(); broadcast('config');
      return send(res, 200, { event: eventSummary(ev) });
    }
    if (method === 'DELETE') {
      if (ev.id === db.activeEventId) throw new HttpError(400, 'Die aktive Veranstaltung kann nicht gelöscht werden – zuerst eine andere aktivieren / cannot delete the active event');
      const b = await readBody(req);
      if (String(b.confirm || '').trim().toLowerCase() !== ev.name.toLowerCase()) throw new HttpError(400, 'Zum Löschen den genauen Namen eingeben / type the exact name');
      backupDaily(); db.events = db.events.filter((e) => e.id !== ev.id); saveNow();
      return send(res, 200, { ok: true });
    }
  }

  // ---- data management
  if (parts[0] === 'backup' && method === 'GET') {
    needAdmin();
    res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="festkassa-backup-${new Date().toISOString().slice(0, 10)}.json"` });
    const images = {}; for (const n of usedImages()) { const d = imageDataUrl(n); if (d) images[n] = d; }
    // the SumUp API key never leaves the server in a backup file (it stays on the server across a restore)
    return res.end(JSON.stringify({ ...db, sumup: db.sumup ? { ...db.sumup, apiKey: '' } : undefined, images }, null, 1));
  }
  if (parts[0] === 'restore' && method === 'POST') {
    needAdmin();
    const b = await readBody(req);
    if (!b || !Array.isArray(b.users) || !Array.isArray(b.products) || !b.settings) throw new HttpError(400, 'Not a Festkassa backup file');
    for (const [n, d] of Object.entries(b.images || {})) { try { if (IMG_NAME.test(n)) { const saved = saveImage(d); if (saved !== n) console.warn('Image renamed on restore', n, saved); } } catch {} }
    delete b.images;
    const keepSumup = db.sumup, keepHosts = db.bridgeHosts;
    backupDaily(); db = b;
    if (!Array.isArray(db.bridgeHosts) && keepHosts) db.bridgeHosts = keepHosts; // the computers keep their connections
    if (keepSumup && keepSumup.apiKey && !(db.sumup && db.sumup.apiKey)) db.sumup = { ...keepSumup, readers: (db.sumup && db.sumup.readers && db.sumup.readers.length ? db.sumup.readers : keepSumup.readers) };
    migrate(); sessions.clear(); saveNow(); broadcast('config');
    return send(res, 200, { ok: true });
  }
  if (parts[0] === 'clear-sales' && method === 'POST') {
    needAdmin();
    const b = await readBody(req);
    if (b.confirm !== 'DELETE') throw new HttpError(400, 'Confirmation missing');
    backupDaily(); db.sales = []; db.seq = 0; saveNow(); broadcast('change');
    return send(res, 200, { ok: true });
  }

  // ---- admin CRUD
  // ---- menu access matrix: PUT /api/users/:id/views { views: ['pos', …] | null (= standard of the role) }
  if (method === 'PUT' && parts[0] === 'users' && parts[2] === 'views') {
    needAdmin();
    const u = db.users.find((x) => x.id === parts[1]);
    if (!u) throw new HttpError(404, 'Not found');
    if (u.role === 'admin') throw new HttpError(400, 'Admins always see every menu item');
    const b = await readBody(req);
    u.views = Array.isArray(b.views) ? VIEWS.filter((v) => b.views.includes(v)) : null;
    save(); broadcast('config');
    return send(res, 200, { item: publicUser(u) });
  }
  if (COLLECTIONS[parts[0]]) {
    needAdmin();
    const name = parts[0];
    const list = db[name];
    const key = name === 'currencies' ? 'code' : 'id';
    if (method === 'POST' && parts.length === 1) {
      const b = await readBody(req);
      const item = COLLECTIONS[name](b, null);
      if (name === 'currencies') { if (cur(item.code)) throw new HttpError(400, 'Currency exists'); }
      else item.id = uid();
      if (name === 'users' && db.users.some((u) => u.name.toLowerCase() === item.name.toLowerCase())) throw new HttpError(400, 'A user with this name exists');
      list.push(item); save(); broadcast('config');
      return send(res, 200, { item: name === 'users' ? publicUser(item) : item });
    }
    const idx = list.findIndex((x) => x[key] === decodeURIComponent(parts[1] || ''));
    if (idx < 0) throw new HttpError(404, 'Not found');
    if (method === 'PUT') {
      const b = await readBody(req);
      const upd = COLLECTIONS[name](b, list[idx]);
      if (name === 'currencies') {
        upd.code = list[idx].code; // code is the key
        if (upd.code === db.settings.baseCurrency) { upd.rate = 1; upd.active = true; }
      }
      if (name === 'users' && list[idx].id === me.id && (upd.role !== 'admin' || !upd.active)) throw new HttpError(400, 'You cannot remove your own admin rights');
      if (name === 'users' && upd.role !== list[idx].role) upd.views = null; // new role → its standard menu
      Object.assign(list[idx], upd); save(); broadcast('config');
      return send(res, 200, { item: name === 'users' ? publicUser(list[idx]) : list[idx] });
    }
    if (method === 'DELETE') {
      const item = list[idx];
      if (name === 'users') {
        if (item.id === me.id) throw new HttpError(400, 'You cannot delete yourself');
        if (item.role === 'admin' && db.users.filter((u) => u.role === 'admin').length <= 1) throw new HttpError(400, 'Last admin cannot be deleted');
        sessions.dropUser(item.id);
      }
      if (name === 'currencies' && item.code === db.settings.baseCurrency) throw new HttpError(400, 'Base currency cannot be deleted');
      if (name === 'categories' && db.products.some((p) => p.categoryId === item.id)) throw new HttpError(400, 'Category still has products');
      if (name === 'printers') {
        if (db.settings.defaultPrinterId === item.id) db.settings.defaultPrinterId = '';
        if (db.settings.guestPrinterId === item.id) db.settings.guestPrinterId = '';
        for (const c of db.categories) if (c.printerId === item.id) c.printerId = '';
        for (const row of Object.values(db.settings.printMatrix || {})) delete row[item.id];
        if (db.settings.receiptTo === item.id) db.settings.receiptTo = 'station';
        for (const prof of Object.values(db.settings.userPrint || {})) {
          for (const row of Object.values(prof.matrix || {})) delete row[item.id];
          if (prof.receiptTo === item.id) prof.receiptTo = 'station';
        }
      }
      if (name === 'categories' && db.settings.printMatrix) delete db.settings.printMatrix[item.id];
      if (name === 'categories') for (const prof of Object.values(db.settings.userPrint || {})) delete (prof.matrix || {})[item.id];
      if (name === 'users' && db.settings.userPrint) delete db.settings.userPrint[item.id];
      if (name === 'users' && db.settings.desks) delete db.settings.desks[item.id];
      for (const d of Object.values(db.settings.desks || {})) {
        if (name === 'printers') { d.receipt = (d.receipt || []).filter((t) => t !== item.id); for (const row of Object.values(d.matrix || {})) delete row[item.id]; }
        if (name === 'categories') { delete (d.matrix || {})[item.id]; if (Array.isArray(d.cats)) d.cats = d.cats.filter((c) => c !== item.id); }
      }
      list.splice(idx, 1); save(); broadcast('config'); // sales keep a copy of names, so reports stay complete
      return send(res, 200, { ok: true });
    }
  }
  throw new HttpError(404, 'Unknown endpoint');
}

// ---------------------------------------------------------------- bridge client
// Manually:  node server.js --bridge https://kassa.example.com <bridge-key>
// (or BRIDGE_URL / BRIDGE_KEY env vars, or data/bridge.json {"url": "...", "key": "..."})
const sleepFor = (ms, signal) => new Promise((r) => { const t = setTimeout(r, ms); if (signal) signal.addEventListener('abort', () => { clearTimeout(t); r(); }, { once: true }); });
// One bridge: fetch the jobs of this bridge and print them. Runs until `signal` is aborted.
async function bridgeLoop(url, key, label, { signal, status = {} } = {}) {
  const tag = label ? `[${label}] ` : '';
  const both = (a, b) => { // AbortSignal.any needs Node 20 – Raspberry Pi OS ships Node 18
    if (AbortSignal.any) return AbortSignal.any([a, b]);
    const c = new AbortController();
    for (const s of [a, b]) { if (s.aborted) c.abort(); else s.addEventListener('abort', () => c.abort(), { once: true }); }
    return c.signal;
  };
  const sig = (ms) => (signal ? both(signal, AbortSignal.timeout(ms)) : AbortSignal.timeout(ms));
  let online = null;
  status.state = 'starting'; status.printed = status.printed || 0;
  while (!(signal && signal.aborted)) {
    try {
      const r = await fetch(`${url}/api/bridge/jobs`, { headers: { 'X-Bridge-Key': key }, signal: sig(40000) });
      if (r.status === 403) { status.state = 'badkey'; console.error(`  ✗ ${tag}Bridge key is wrong – copy it again from Verwaltung → Drucker.`); online = null; await sleepFor(10000, signal); continue; }
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      if (online !== true) { console.log(`  ✓ ${tag}Connected ${new Date().toLocaleTimeString('de-AT')}`); online = true; }
      status.state = 'online';
      const { jobs } = await r.json();
      if (!jobs.length) continue;
      const results = [];
      for (const j of jobs) {
        try { await sendRaw(j.printer, Buffer.from(j.data, 'base64')); results.push({ id: j.id }); status.printed++; status.error = ''; console.log(`  🖨  ${tag}${new Date().toLocaleTimeString('de-AT')}  ${j.printer.name}`); }
        catch (e) { results.push({ id: j.id, error: e.message }); status.error = `${j.printer.name}: ${e.message}`; console.error(`  ✗ ${tag}${j.printer.name}: ${e.message}`); }
      }
      await fetch(`${url}/api/bridge/done`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Bridge-Key': key }, body: JSON.stringify({ results }), signal: sig(15000) });
    } catch (e) {
      if (signal && signal.aborted) break;
      status.state = 'offline';
      if (online !== false) { console.error(`  … ${tag}no connection to the server (${e.message}) – retrying`); online = false; }
      await sleepFor(3000, signal);
    }
  }
  status.state = 'stopped';
}
async function runBridge() {
  const i = process.argv.indexOf('--bridge');
  let url = process.argv[i + 1] && !process.argv[i + 1].startsWith('-') ? process.argv[i + 1] : process.env.BRIDGE_URL;
  let key = process.argv[i + 2] || process.env.BRIDGE_KEY;
  const cfgFile = path.join(DATA_DIR, 'bridge.json');
  if ((!url || !key) && fs.existsSync(cfgFile)) { try { const c = JSON.parse(fs.readFileSync(cfgFile, 'utf8')); url = url || c.url; key = key || c.key; } catch {} }
  if (!url || !key) { console.error('Usage: node server.js --bridge https://your-festkassa-address BRIDGE-KEY'); process.exit(1); }
  url = url.replace(/\/+$/, '');
  console.log(`\n  Festkassa Druck-Brücke / print bridge\n  Server: ${url}\n  Leave this window open while the festival is running.\n`);
  await bridgeLoop(url, key, '');
}

// Background program (installed once per computer, starts with the computer):
//   node server.js --bridge-service https://kassa.example.com
// The computer registers itself with the server; in Festkassa (Verwaltung → Drucker → Druck-Brücken) the admin
// presses "Verbinden" and picks this computer – it then runs that bridge, no key or terminal needed.
// Settings in DATA_DIR/bridge-service.json { url, token, name }.
const fixServerUrl = (u) => {
  let url = String(u || '').trim().replace(/\/+$/, '');
  if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url.replace(/^(https?:\/\/)(\d+)\.(\d+)\.(\d+)\.(\d+)\.sslip\.io/i, '$1$2-$3-$4-$5.sslip.io');
};
async function runBridgeService() {
  // running invisibly in the background: write what it does to a log file (kept small)
  if (process.env.BRIDGE_LOG) {
    const lf = process.env.BRIDGE_LOG;
    try { if (fs.statSync(lf).size > 1e6) fs.renameSync(lf, lf + '.old'); } catch {}
    const w = (...a) => { try { fs.appendFileSync(lf, `${new Date().toLocaleString('de-AT')}  ${a.join(' ').trim()}\n`); } catch {} };
    console.log = w; console.error = w;
  }
  const i = process.argv.indexOf('--bridge-service');
  const cfgFile = path.join(DATA_DIR, 'bridge-service.json');
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(cfgFile, 'utf8')); } catch {}
  const arg = process.argv[i + 1] && !process.argv[i + 1].startsWith('-') ? process.argv[i + 1] : process.env.BRIDGE_URL;
  if (arg) cfg.url = arg;
  cfg.url = fixServerUrl(cfg.url);
  if (!cfg.url) { console.error('Usage: node server.js --bridge-service https://your-festkassa-address'); process.exit(1); }
  if (!cfg.token) cfg.token = crypto.randomBytes(32).toString('base64url');
  try { fs.writeFileSync(cfgFile, JSON.stringify(cfg, null, 1), { mode: 0o600 }); } catch (e) { console.error('  ✗ Cannot save settings:', e.message); }
  // only one copy per computer: the local port works as a lock
  const lock = net.createServer(() => {});
  const locked = await new Promise((r) => { lock.once('error', () => r(false)); lock.listen(Number(process.env.BRIDGE_LOCK_PORT) || 41415, '127.0.0.1', () => r(true)); });
  if (!locked) { console.log('  The Festkassa print bridge is already running on this computer.'); process.exit(0); }
  const name = String(cfg.name || os.hostname()).replace(/\.(local|lan|home|fritz\.box)$/i, '').slice(0, 60);
  let version = '';
  try { version = require('./package.json').version || ''; } catch {}
  console.log(`\n  Festkassa Druck-Brücke (Hintergrund) · ${new Date().toLocaleString('de-AT')}\n  Server: ${cfg.url}\n  Computer: ${name}\n`);
  const running = new Map(); // bridge id → { key, name, ctrl, status }
  let online = null, lastList = null;
  // Mac: keep the computer awake while it prints for at least one bridge (and only then)
  let awake = null;
  const keepAwake = (on) => {
    if (process.platform !== 'darwin') return;
    if (on && !awake) { try { awake = require('child_process').spawn('/usr/bin/caffeinate', ['-i', '-w', String(process.pid)], { stdio: 'ignore' }); awake.on('exit', () => { awake = null; }); } catch { awake = null; } }
    if (!on && awake) { awake.kill(); awake = null; }
  };
  for (;;) {
    let changed = false;
    try {
      const r = await fetch(`${cfg.url}/api/bridge-host`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000),
        body: JSON.stringify({ token: cfg.token, name, platform: process.platform, version, running: [...running].map(([id, x]) => ({ id, ...x.status })) }),
      });
      if (r.status === 404) throw new Error('server too old – please update Festkassa');
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = await r.json();
      if (online !== true) { console.log(`  ✓ Verbunden mit dem Server ${new Date().toLocaleTimeString('de-AT')}`); online = true; }
      const want = new Map((d.bridges || []).map((b) => [b.id, b]));
      for (const [id, x] of running) {
        const w = want.get(id);
        if (!w || w.key !== x.key) { x.ctrl.abort(); running.delete(id); changed = true; if (!w) console.log(`  – Druck-Brücke „${x.name}“ getrennt`); }
      }
      for (const [id, b] of want) {
        if (running.has(id)) { running.get(id).name = b.name; continue; }
        const x = { key: b.key, name: b.name, ctrl: new AbortController(), status: {} };
        running.set(id, x); changed = true;
        console.log(`  + Druck-Brücke „${b.name}“ läuft`);
        bridgeLoop(cfg.url, b.key, b.name, { signal: x.ctrl.signal, status: x.status }).catch((e) => console.error(e));
      }
      keepAwake(running.size > 0);
      const list = [...want.values()].map((b) => b.name).join(', ');
      if (list !== lastList) { if (!list) console.log('  Noch keine Druck-Brücke verbunden – in Festkassa: Verwaltung → Drucker → Druck-Brücken → „Verbinden“.'); lastList = list; }
    } catch (e) {
      if (online !== false) { console.error(`  … keine Verbindung zum Server (${e.message}) – neuer Versuch`); online = false; }
    }
    await sleepFor(changed ? 800 : 3000); // after a change, report the new state right away
  }
}

// ---------------------------------------------------------------- start
if (BRIDGE_SERVICE) { runBridgeService(); } else if (BRIDGE_MODE) { runBridge(); } else {
load();
backupDaily();
cleanImages();
setInterval(() => { backupDaily(); cleanImages(); }, 30 * 60 * 1000);

// ---------------------------------------------------------------- Android app download (handheld POS devices)
// The APK is built by GitHub (see android/) and published as a release. The server fetches it once an hour
// and serves it itself – old Android devices can't always open github.com (certificates).
const APK_URL = process.env.APP_APK_URL || 'https://github.com/baru180/Festkassa/releases/latest/download/festkassa.apk';
const APK_FILE = path.join(DATA_DIR, 'app', 'festkassa.apk');
let apkFetching = null;
function fetchFollow(u, n = 0) {
  return new Promise((resolve, reject) => {
    if (n > 5) return reject(new Error('Too many redirects'));
    require('https').get(u, { headers: { 'User-Agent': 'Festkassa' }, timeout: 30000 }, (r) => {
      if ([301, 302, 303, 307, 308].includes(r.statusCode) && r.headers.location) { r.resume(); return resolve(fetchFollow(new URL(r.headers.location, u).href, n + 1)); }
      if (r.statusCode !== 200) { r.resume(); return reject(new Error(`HTTP ${r.statusCode}`)); }
      const chunks = []; let size = 0;
      r.on('data', (c) => { size += c.length; if (size > 50e6) { r.destroy(); reject(new Error('Too large')); } else chunks.push(c); });
      r.on('end', () => resolve(Buffer.concat(chunks))); r.on('error', reject);
    }).on('error', reject).on('timeout', function () { this.destroy(new Error('Timeout')); });
  });
}
async function refreshApk() {
  if (!apkFetching) apkFetching = (async () => {
    const buf = await fetchFollow(APK_URL);
    if (buf.slice(0, 2).toString() !== 'PK') throw new Error('Not an APK');
    fs.mkdirSync(path.dirname(APK_FILE), { recursive: true });
    fs.writeFileSync(APK_FILE + '.tmp', buf); fs.renameSync(APK_FILE + '.tmp', APK_FILE);
  })().finally(() => { apkFetching = null; });
  return apkFetching;
}
async function serveApk(res) {
  let st = fs.existsSync(APK_FILE) ? fs.statSync(APK_FILE) : null;
  if (!st || Date.now() - st.mtimeMs > 3600e3) {
    try { await refreshApk(); st = fs.statSync(APK_FILE); }
    catch (e) { if (!st) return send(res, 503, `Die App ist noch nicht verfügbar (${e.message}). / The app is not available yet.`, 'text/plain; charset=utf-8'); }
  }
  res.writeHead(200, { 'Content-Type': 'application/vnd.android.package-archive', 'Content-Length': st.size, 'Content-Disposition': 'attachment; filename="festkassa.apk"', 'Cache-Control': 'no-store' });
  fs.createReadStream(APK_FILE).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname.startsWith('/img/')) {
      const name = url.pathname.slice(5);
      const file = path.join(IMG_DIR, name);
      if (!IMG_NAME.test(name) || !fs.existsSync(file)) return send(res, 404, 'Not found', 'text/plain');
      res.writeHead(200, { 'Content-Type': IMG_TYPES[name.split('.').pop()], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
      return fs.createReadStream(file).pipe(res);
    }
    if (url.pathname === '/app/festkassa.apk') return serveApk(res);
    if (url.pathname === '/manifest.webmanifest') return serveManifest(res);
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else serveStatic(req, res, url.pathname);
  } catch (e) {
    if (!(e instanceof HttpError)) console.error(e);
    if (!res.headersSent) send(res, e.code || 500, { error: e.message || 'Server error', ...(e.extra || {}) });
  }
});
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`\n  Port ${PORT} is already in use – Festkassa is probably running already. Open http://localhost:${PORT}\n`);
  else console.error(e);
  process.exit(1);
});
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  Festkassa is running. Open on this computer:  http://localhost:' + PORT);
  for (const ifs of Object.values(os.networkInterfaces())) for (const i of ifs || [])
    if (i.family === 'IPv4' && !i.internal) console.log('  Open on tablets/phones in the same network:  http://' + i.address + ':' + PORT + '   (guests: /order)');
  console.log('  Data is stored in ' + DATA_DIR + '\n');
});
}
