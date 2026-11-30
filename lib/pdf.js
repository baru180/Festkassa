'use strict';
// Minimal PDF writer for Festkassa reports – no dependencies.
// Uses the built-in PDF fonts Helvetica / Helvetica-Bold with WinAnsiEncoding (umlauts, ß and € work).

// glyph widths (1/1000 em) for chars 32..126, from the standard Helvetica AFM files
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const EXTRA = { 'ä': [556, 556], 'ö': [556, 611], 'ü': [556, 611], 'Ä': [667, 722], 'Ö': [778, 778], 'Ü': [722, 722], 'ß': [611, 611], '€': [556, 556], '–': [556, 556], '—': [1000, 1000], 'é': [556, 556], 'è': [556, 556], 'á': [556, 556], 'à': [556, 556], '·': [278, 278], '…': [1000, 1000], '×': [584, 584], '„': [333, 500], '“': [333, 500], '”': [333, 500] };
// WinAnsi byte for non-ASCII characters (Latin-1 range maps 1:1)
const WIN = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97 };

function enc(str) {
  let out = '';
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    let b = c < 128 ? c : WIN[ch] !== undefined ? WIN[ch] : (c >= 0xa0 && c <= 0xff ? c : 0x3f);
    const s = String.fromCharCode(b);
    out += s === '(' || s === ')' || s === '\\' ? '\\' + s : s;
  }
  return out;
}
function textWidth(str, size, bold) {
  let w = 0;
  for (const ch of String(str)) {
    const c = ch.codePointAt(0);
    if (c >= 32 && c <= 126) w += (bold ? W_BOLD : W_REG)[c - 32];
    else w += (EXTRA[ch] || [556, 556])[bold ? 1 : 0];
  }
  return (w * size) / 1000;
}
function fit(str, maxW, size, bold) {
  str = String(str ?? '');
  if (textWidth(str, size, bold) <= maxW) return str;
  while (str.length > 1 && textWidth(str + '…', size, bold) > maxW) str = str.slice(0, -1);
  return str.trimEnd() + '…';
}
const rgb = (hex) => { const n = parseInt(hex.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255).toFixed(3)).join(' '); };

class Doc {
  constructor() { this.W = 595.28; this.H = 841.89; this.M = 40; this.pages = []; this.newPage(); }
  newPage() { this.page = []; this.pages.push(this.page); this.y = this.M; }
  get bottom() { return this.H - this.M - 24; } // leave room for footer
  ensure(h) { if (this.y + h > this.bottom) { this.newPage(); return true; } return false; }
  text(x, y, str, { size = 10, bold = false, color = '#1f1a17', align = 'left', w = 0 } = {}) {
    let tx = x;
    if (align !== 'left') { const tw = textWidth(str, size, bold); tx = align === 'right' ? x + w - tw : x + (w - tw) / 2; }
    this.page.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(color)} rg ${tx.toFixed(2)} ${(this.H - y - size * 0.8).toFixed(2)} Td (${enc(str)}) Tj ET`);
  }
  rect(x, y, w, h, color) { this.page.push(`${rgb(color)} rg ${x.toFixed(2)} ${(this.H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); }
  line(x1, y1, x2, y2, color = '#e4dbcf', width = 0.6) { this.page.push(`${rgb(color)} RG ${width} w ${x1.toFixed(2)} ${(this.H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(this.H - y2).toFixed(2)} l S`); }
  build(footer) {
    const objs = [];
    const add = (s) => { objs.push(s); return objs.length; };
    const catalog = add(null), pagesId = add(null);
    const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const kids = [];
    this.pages.forEach((ops, i) => {
      this.page = ops; footer(this, i + 1, this.pages.length);
      const stream = ops.join('\n');
      const cid = add(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.W} ${this.H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cid} 0 R >>`));
    });
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
    const offsets = [];
    objs.forEach((o, i) => { offsets.push(Buffer.byteLength(out, 'latin1')); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = Buffer.byteLength(out, 'latin1');
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`;
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Buffer.from(out, 'latin1');
  }
}

const L = {
  de: { report: 'Umsatzbericht', period: 'Zeitraum', cashier: 'Kassier/in', allCashiers: 'Alle Kassier/innen', revenue: 'Umsatz', sales: 'Verkäufe', items: 'Artikel',
    avg: 'Ø pro Verkauf', voided: 'Storniert', unpaid: 'Noch nicht kassiert', byUser: 'Nach Kassier/in', byCategory: 'Nach Kategorie', byCurrency: 'Nach Zahlungswährung',
    byProduct: 'Nach Produkt', byHour: 'Nach Stunde', salesList: 'Einzelne Verkäufe', name: 'Name', count: 'Anzahl', amount: 'Betrag', qty: 'Menge', share: 'Anteil',
    category: 'Kategorie', product: 'Produkt', currency: 'Währung', inBase: 'in', hour: 'Stunde', no: 'Nr.', time: 'Zeit', status: 'Status', st_void: 'storniert', st_unpaid: 'offen',
    table: 'Tisch', created: 'Erstellt', page: 'Seite', of: 'von', none: 'Keine Verkäufe im gewählten Zeitraum.', moreSales: 'weitere Verkäufe – vollständige Liste im CSV-Export' },
  en: { report: 'Sales report', period: 'Period', cashier: 'Cashier', allCashiers: 'All cashiers', revenue: 'Revenue', sales: 'Sales', items: 'Items',
    avg: 'Avg. per sale', voided: 'Voided', unpaid: 'Not yet collected', byUser: 'By cashier', byCategory: 'By category', byCurrency: 'By payment currency',
    byProduct: 'By product', byHour: 'By hour', salesList: 'Individual sales', name: 'Name', count: 'Count', amount: 'Amount', qty: 'Qty', share: 'Share',
    category: 'Category', product: 'Product', currency: 'Currency', inBase: 'in', hour: 'Hour', no: 'No.', time: 'Time', status: 'Status', st_void: 'voided', st_unpaid: 'unpaid',
    table: 'Table', created: 'Created', page: 'Page', of: 'of', none: 'No sales in the selected period.', moreSales: 'more sales – full list in the CSV export' },
};

/**
 * @param o.rep        report from buildReport()
 * @param o.sales      sales in the period (newest first)
 * @param o.money      (cents, currencyCode?) => formatted string
 * @param o.baseCode   base currency code
 */
function reportPdf(o) {
  const t = L[o.lang] || L.de;
  const locale = o.lang === 'en' ? 'en-GB' : 'de-AT';
  const dt = (ts, opt = { dateStyle: 'medium', timeStyle: 'short' }) => new Date(ts).toLocaleString(locale, { ...opt, timeZone: o.tz });
  const BRAND = '#7c2d12', MUTED = '#6f655d', LIGHT = '#f6f1e9';
  const d = new Doc(), M = d.M, CW = d.W - 2 * M;
  const rep = o.rep;

  // header band
  d.rect(0, 0, d.W, 78, BRAND);
  d.text(M, 20, fit(o.festivalName || 'Festkassa', CW - 150, 20, true), { size: 20, bold: true, color: '#ffffff' });
  d.text(M, 48, `${t.report}  ·  ${t.period}: ${dt(rep.from)} – ${dt(rep.to)}`, { size: 10, color: '#fde7d6' });
  d.text(M, 22, o.filterUser ? `${t.cashier}: ${o.filterUser}` : t.allCashiers, { size: 10, color: '#fde7d6', align: 'right', w: CW });
  d.y = 96;

  // key figures
  const kpis = [[t.revenue, o.money(rep.total)], [t.sales, String(rep.count)], [t.items, String(rep.items)],
    [t.avg, rep.count ? o.money(Math.round(rep.total / rep.count)) : '–'], [t.voided, `${rep.voidCount} · ${o.money(rep.voidTotal)}`]];
  if (rep.unpaidCount) kpis.push([t.unpaid, `${rep.unpaidCount} · ${o.money(rep.unpaidTotal)}`]);
  // 3 boxes per row so long amounts always fit
  const gap = 8, perRow = 3, kw = (CW - gap * (perRow - 1)) / perRow, kh = 50;
  kpis.forEach(([label, val], i) => {
    const x = M + (i % perRow) * (kw + gap), y = d.y + Math.floor(i / perRow) * (kh + gap);
    d.rect(x, y, kw, kh, LIGHT);
    d.rect(x, y, 3, kh, i === 0 ? BRAND : '#d6c9b8');
    const size = i === 0 ? 17 : 14;
    d.text(x + 11, y + 9, fit(val, kw - 18, size, true), { size, bold: true, color: i === 0 ? BRAND : '#1f1a17' });
    d.text(x + 11, y + 33, fit(label, kw - 18, 8.5), { size: 8.5, color: MUTED });
  });
  d.y += Math.ceil(kpis.length / perRow) * (kh + gap) + 14;

  // generic table with page breaks and repeated header
  function table(title, cols, rows, { bar } = {}) {
    if (!rows.length) return;
    const rowH = 17, headH = 18;
    const maxBar = bar !== undefined ? Math.max(1, ...rows.map((r) => Math.abs(r.barValue || 0))) : 1;
    d.ensure(26 + headH + rowH * Math.min(rows.length, 3));
    const head = () => {
      d.rect(M, d.y, CW, headH, LIGHT);
      let x = M;
      for (const c of cols) { d.text(x + 6, d.y + 5, c.label.toUpperCase(), { size: 7.5, bold: true, color: MUTED, align: c.align || 'left', w: c.w - 12 }); x += c.w; }
      d.y += headH;
    };
    d.text(M, d.y, title, { size: 12.5, bold: true, color: BRAND }); d.y += 22;
    head();
    rows.forEach((r) => {
      if (d.ensure(rowH)) { d.text(M, d.y, `${title} (…)`, { size: 9, bold: true, color: MUTED }); d.y += 16; head(); }
      let x = M;
      cols.forEach((c, i) => {
        if (i === bar) {
          const bw = (c.w - 12) * Math.abs(r.barValue || 0) / maxBar;
          d.rect(x + 6, d.y + 5, Math.max(bw, 0.5), 7, '#f0b58a');
        } else {
          const v = r.cells[i] ?? '';
          d.text(x + 6, d.y + 4.5, fit(v, c.w - 12, 9, !!c.bold), { size: 9, bold: !!c.bold, align: c.align || 'left', w: c.w - 12, color: r.muted ? MUTED : '#1f1a17' });
        }
        x += c.w;
      });
      d.y += rowH;
      d.line(M, d.y, M + CW, d.y);
    });
    d.y += 18;
  }

  if (!rep.count && !rep.voidCount && !rep.unpaidCount) {
    d.text(M, d.y, t.none, { size: 11, color: MUTED });
  }
  const half = CW;
  table(t.byUser, [{ label: t.name, w: half * 0.55 }, { label: t.sales, w: half * 0.2, align: 'right' }, { label: t.amount, w: half * 0.25, align: 'right', bold: true }],
    rep.byUser.map((u) => ({ cells: [u.name, String(u.count), o.money(u.total)] })));
  table(t.byCategory, [{ label: t.category, w: half * 0.55 }, { label: t.qty, w: half * 0.2, align: 'right' }, { label: t.amount, w: half * 0.25, align: 'right', bold: true }],
    rep.byCategory.map((c) => ({ cells: [c.name, String(c.qty), o.money(c.total)] })));
  if (rep.byCurrency.length > 1 || (rep.byCurrency[0] && rep.byCurrency[0].code !== o.baseCode)) {
    table(t.byCurrency, [{ label: t.currency, w: half * 0.3 }, { label: t.sales, w: half * 0.2, align: 'right' }, { label: t.amount, w: half * 0.25, align: 'right', bold: true }, { label: `${t.inBase} ${o.baseCode}`, w: half * 0.25, align: 'right' }],
      rep.byCurrency.map((c) => ({ cells: [c.code, String(c.count), o.money(c.total, c.code), o.money(c.total)] })));
  }
  table(t.byProduct, [{ label: t.product, w: CW * 0.36 }, { label: t.category, w: CW * 0.2 }, { label: t.qty, w: CW * 0.1, align: 'right', bold: true }, { label: t.amount, w: CW * 0.14, align: 'right' }, { label: t.share, w: CW * 0.2 }],
    rep.byProduct.map((p) => ({ cells: [p.name, p.category, String(p.qty), o.money(p.total)], barValue: p.total })), { bar: 4 });
  if (rep.byHour.length) {
    table(t.byHour, [{ label: t.hour, w: CW * 0.3 }, { label: t.sales, w: CW * 0.14, align: 'right' }, { label: t.amount, w: CW * 0.16, align: 'right', bold: true }, { label: '', w: CW * 0.4 }],
      rep.byHour.map((h) => ({ cells: [dt(h.hour, { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), String(h.count), o.money(h.total)], barValue: h.total })), { bar: 3 });
  }
  const MAX_SALES = 2000;
  const list = [...o.sales].sort((a, b) => a.ts - b.ts);
  table(t.salesList, [{ label: t.no, w: CW * 0.08 }, { label: t.time, w: CW * 0.17 }, { label: t.cashier, w: CW * 0.14 }, { label: t.items, w: CW * 0.37 }, { label: t.amount, w: CW * 0.13, align: 'right', bold: true }, { label: t.status, w: CW * 0.11 }],
    list.slice(0, MAX_SALES).map((s) => ({
      cells: [`#${s.no}`, dt(s.ts, { dateStyle: 'short', timeStyle: 'short' }), s.userName, (s.table ? `${t.table} ${s.table}: ` : '') + s.items.map((i) => `${i.qty}× ${i.name}`).join(', '),
        o.money(s.total), s.voided ? t.st_void : s.unpaid ? t.st_unpaid : ''],
      muted: s.voided,
    })));
  if (list.length > MAX_SALES) d.text(M, d.y, `+ ${list.length - MAX_SALES} ${t.moreSales}`, { size: 9, color: MUTED });

  return d.build((doc, n, total) => {
    doc.line(M, doc.H - M - 12, doc.W - M, doc.H - M - 12, '#d6c9b8');
    doc.text(M, doc.H - M - 6, `${o.festivalName || 'Festkassa'} · ${t.created} ${dt(o.now || Date.now())}`, { size: 8, color: MUTED });
    doc.text(M, doc.H - M - 6, `${t.page} ${n} ${t.of} ${total}`, { size: 8, color: MUTED, align: 'right', w: CW });
  });
}

module.exports = { reportPdf, textWidth };
