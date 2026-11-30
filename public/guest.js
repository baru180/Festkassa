'use strict';
/* Festkassa – guest self-ordering page (opened via QR code). */
const T = {
  de: {
    order: 'Bestellen', table: 'Tisch', yourOrder: 'Deine Bestellung', next: 'Weiter', back: 'Zurück', send: 'Jetzt bestellen',
    name: 'Dein Name (optional)', note: 'Wünsche (optional)', notePh: 'z. B. ohne Zwiebel', tableQ: 'Tischnummer (optional)',
    payCounter: 'Bezahlt wird an der Kassa: Zeig dort deinen Code her.', payDirect: 'Die Bestellung geht direkt in die Küche. Bezahlt wird bar bei der Übergabe.',
    off: 'Bestellen per Handy ist gerade nicht aktiv. Bitte bestell an der Kassa. Hier siehst du die Speisekarte.',
    code: 'Dein Code', orderNo: 'Bestellnummer', st_pending: 'Bitte jetzt an der Kassa bezahlen und diesen Code herzeigen.',
    st_preparing: 'Wird zubereitet …', st_ready_pickup: 'Fertig! Bitte an der Ausgabe abholen.', st_ready_table: 'Fertig! Wird gleich zu deinem Tisch gebracht.',
    st_cancelled: 'Diese Bestellung wurde storniert.', st_rejected: 'Diese Bestellung wurde von der Kassa abgelehnt. Bitte frag dort nach.',
    unpaid: 'Bitte bei der Übergabe bezahlen:', cancel: 'Bestellung zurückziehen', newOrder: 'Neue Bestellung', confirmCancel: 'Bestellung wirklich zurückziehen?',
    keepOpen: 'Lass diese Seite offen – sie aktualisiert sich von selbst.', total: 'Summe', empty: 'Noch keine Produkte verfügbar.', items: 'Artikel',
    offline: 'Keine Verbindung. Bist du im Fest-WLAN?', soldOut: 'ausverkauft', left: 'noch',
  },
  en: {
    order: 'Order', table: 'Table', yourOrder: 'Your order', next: 'Continue', back: 'Back', send: 'Place order',
    name: 'Your name (optional)', note: 'Requests (optional)', notePh: 'e.g. no onions', tableQ: 'Table number (optional)',
    payCounter: 'You pay at the register: show your code there.', payDirect: 'Your order goes straight to the kitchen. Pay in cash when you receive it.',
    off: 'Phone ordering is not active right now. Please order at the register. Here is the menu.',
    code: 'Your code', orderNo: 'Order number', st_pending: 'Please pay at the register now and show this code.',
    st_preparing: 'Being prepared …', st_ready_pickup: 'Ready! Please pick it up at the counter.', st_ready_table: 'Ready! It will be brought to your table.',
    st_cancelled: 'This order was cancelled.', st_rejected: 'This order was declined at the register. Please ask there.',
    unpaid: 'Please pay on delivery:', cancel: 'Withdraw order', newOrder: 'New order', confirmCancel: 'Really withdraw this order?',
    keepOpen: 'Keep this page open – it updates automatically.', total: 'Total', empty: 'No products available yet.', items: 'items',
    offline: 'No connection. Are you on the festival Wi-Fi?', soldOut: 'sold out', left: 'left',
  },
};
const params = new URLSearchParams(location.search);
let LANG = localStorage.getItem('gLang') || ((navigator.language || 'de').startsWith('de') ? 'de' : 'en');
const t = (k) => T[LANG][k] ?? T.de[k] ?? k;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = { menu: null, cart: {}, view: 'menu', table: params.get('t') || params.get('table') || '', name: localStorage.getItem('gName') || '', note: '', order: null, busy: false };
const $ = document.getElementById('app');

function money(c) {
  const cu = G.menu.currency;
  return `${cu.symbol} ${(c / 10 ** cu.decimals).toLocaleString(LANG === 'de' ? 'de-AT' : 'en-GB', { minimumFractionDigits: cu.decimals, maximumFractionDigits: cu.decimals })}`;
}
async function call(method, url, body) {
  let r;
  try { r = await fetch('/api/guest/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); }
  catch { throw new Error(t('offline')); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || r.statusText);
  return d;
}
function showErr(msg) { const d = document.createElement('div'); d.className = 'err'; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 5000); }
const cartLines = () => Object.entries(G.cart).filter(([, q]) => q > 0).map(([id, qty]) => ({ p: G.menu.products.find((x) => x.id === id), qty })).filter((l) => l.p);
const cartTotal = () => cartLines().reduce((a, l) => a + l.p.price * l.qty, 0);
const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);

function header() {
  return `<header><button class="lang" data-a="lang">${LANG === 'de' ? 'EN' : 'DE'}</button>
    <h1>${esc(G.menu.festivalName || t('order'))}</h1>
    <div class="sub">${G.table ? `${t('table')} ${esc(G.table)} · ` : ''}${esc(G.menu.welcome || '')}</div></header>`;
}
function render() {
  if (!G.menu) return;
  const m = G.menu, off = m.mode === 'off';
  if (G.view === 'status' && G.order) return renderStatus();
  if (G.view === 'review') return renderReview();
  const cats = m.categories.filter((c) => m.products.some((p) => p.categoryId === c.id));
  $.innerHTML = header()
    + (off ? `<div class="notice">${t('off')}</div>` : '')
    + (cats.length > 1 ? `<nav class="chips">${cats.map((c) => `<a href="#c${c.id}">${esc(c.name)}</a>`).join('')}</nav>` : '')
    + (cats.length ? cats.map((c) => `<section><h2 id="c${c.id}"><i style="background:${esc(c.color)}"></i>${esc(c.name)}</h2>
      ${m.products.filter((p) => p.categoryId === c.id).map((p) => {
        const q = G.cart[p.id] || 0;
        const out = p.left !== null && p.left !== undefined && p.left <= 0;
        const full = p.left !== null && p.left !== undefined && q >= p.left;
        return `<div class="item ${out ? 'out' : ''}"><div class="n">${esc(p.name)}<div class="p">${money(p.price)}${out ? ` · <b>${t('soldOut')}</b>` : p.left !== null && p.left !== undefined && p.left < 5 ? ` · ${t('left')} ${p.left}` : ''}</div></div>
          ${off || out ? '' : `<div class="qty">${q ? `<button data-a="dec" data-id="${p.id}">−</button><b>${q}</b>` : ''}<button class="add" data-a="inc" data-id="${p.id}" ${full ? 'disabled' : ''}>+</button></div>`}</div>`;
      }).join('')}</section>`).join('') : `<div class="empty">${t('empty')}</div>`)
    + (!off && cartCount() ? `<div class="bar"><button class="primary" data-a="review"><span>${cartCount()} ${t('items')} · ${t('next')}</span><span>${money(cartTotal())}</span></button></div>` : '');
}
function renderReview() {
  const m = G.menu;
  $.innerHTML = header() + `<div class="card"><b>${t('yourOrder')}</b>
    ${cartLines().map((l) => `<div class="line"><span>${l.qty}× ${esc(l.p.name)}</span><span>${money(l.p.price * l.qty)}</span></div>`).join('')}
    <div class="total"><span>${t('total')}</span><span>${money(cartTotal())}</span></div>
    ${params.get('t') ? '' : `<label>${t('tableQ')}</label><input id="gTable" inputmode="numeric" value="${esc(G.table)}" maxlength="20">`}
    <label>${t('name')}</label><input id="gName" value="${esc(G.name)}" maxlength="40" autocomplete="given-name">
    <label>${t('note')}</label><input id="gNote" value="${esc(G.note)}" maxlength="200" placeholder="${t('notePh')}">
    <div class="hint">${m.mode === 'direct' ? t('payDirect') : t('payCounter')}</div>
    <div class="row"><button data-a="back">${t('back')}</button><button class="primary" data-a="send" ${G.busy ? 'disabled' : ''}>${t('send')}</button></div></div>`;
}
function renderStatus() {
  const o = G.order;
  const final = ['cancelled', 'rejected'].includes(o.status);
  const step = { pending: 1, preparing: 2, ready: 3 }[o.status] || 0;
  const msg = o.status === 'ready' ? t(o.serve === 'table' && o.table ? 'st_ready_table' : 'st_ready_pickup') : t('st_' + o.status);
  const showCode = o.status === 'pending' || !o.no;
  $.innerHTML = header() + `<div class="card status ${o.status === 'ready' ? 'ready' : ''} ${final ? 'bad' : ''}">
      <div class="lbl">${showCode ? t('code') : t('orderNo')}</div>
      <div class="big">${showCode ? esc(o.code) : '#' + o.no}</div>
      ${final ? '' : `<div class="steps"><span class="${step >= 1 ? 'on' : ''}"></span><span class="${step >= 2 ? 'on' : ''}"></span><span class="${step >= 3 ? 'on' : ''}"></span></div>`}
      <div class="msg">${msg}</div>
      ${o.unpaid && !final ? `<div class="hint"><b>${t('unpaid')} ${money(o.total)}</b></div>` : ''}
      ${!final && o.status !== 'ready' ? `<div class="hint">${t('keepOpen')}</div>` : ''}
    </div>
    <div class="card">${o.table ? `<div class="hint" style="margin:0 0 .5em">${t('table')} ${esc(o.table)}${o.name ? ' · ' + esc(o.name) : ''}</div>` : ''}
      ${o.items.map((i) => `<div class="line"><span>${i.qty}× ${esc(i.name)}</span><span>${money(i.price * i.qty)}</span></div>`).join('')}
      <div class="total"><span>${t('total')}</span><span>${money(o.total)}</span></div>
      ${o.note ? `<div class="hint">✎ ${esc(o.note)}</div>` : ''}
      <div class="row">${o.status === 'pending' ? `<button data-a="cancel">${t('cancel')}</button>` : ''}<button class="${final || o.status === 'ready' ? 'primary' : ''}" data-a="new">${t('newOrder')}</button></div>
    </div>`;
}

// status polling
let pollTimer = null, lastStatus = '';
async function poll() {
  clearTimeout(pollTimer);
  const saved = JSON.parse(localStorage.getItem('gOrder') || 'null');
  if (!saved) return;
  try {
    const d = await call('GET', `orders/${saved.id}?key=${saved.key}`);
    G.order = d.order;
    if (lastStatus && lastStatus !== 'ready' && d.order.status === 'ready') { try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {} chime(); }
    lastStatus = d.order.status;
    if (G.view === 'status') render();
  } catch (e) { if (/not found/i.test(e.message)) { localStorage.removeItem('gOrder'); G.order = null; G.view = 'menu'; render(); return; } }
  if (G.order && !['cancelled', 'rejected'].includes(G.order.status)) pollTimer = setTimeout(poll, G.order.status === 'ready' ? 15000 : 4000);
}
let actx = null;
function chime() { try { if (!actx) return; const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 988; o.connect(g); g.connect(actx.destination); const t0 = actx.currentTime; g.gain.setValueAtTime(.3, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + .5); o.start(t0); o.stop(t0 + .5); } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && G.view === 'status') poll(); });

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id;
  if (a === 'lang') { LANG = LANG === 'de' ? 'en' : 'de'; localStorage.setItem('gLang', LANG); render(); }
  else if (a === 'inc') { const p = G.menu.products.find((x) => x.id === id); const max = p && p.left !== null && p.left !== undefined ? Math.min(30, p.left) : 30; G.cart[id] = Math.min(max, (G.cart[id] || 0) + 1); render(); }
  else if (a === 'dec') { G.cart[id] = Math.max(0, (G.cart[id] || 0) - 1); render(); }
  else if (a === 'review') { G.view = 'review'; render(); scrollTo(0, 0); }
  else if (a === 'back') { readForm(); G.view = 'menu'; render(); }
  else if (a === 'send') {
    readForm(); G.busy = true; render();
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    try {
      const d = await call('POST', 'orders', { items: cartLines().map((l) => ({ productId: l.p.id, qty: l.qty })), table: G.table, name: G.name, note: G.note });
      localStorage.setItem('gOrder', JSON.stringify({ id: d.id, key: d.key }));
      localStorage.setItem('gName', G.name);
      G.order = d.order; lastStatus = d.order.status; G.cart = {}; G.note = ''; G.view = 'status'; G.busy = false; render(); scrollTo(0, 0); poll();
    } catch (err) { G.busy = false; try { G.menu = await call('GET', 'menu'); } catch {} render(); showErr(err.message); }
  } else if (a === 'cancel') {
    if (!confirm(t('confirmCancel'))) return;
    const saved = JSON.parse(localStorage.getItem('gOrder') || 'null');
    try { const d = await call('POST', `orders/${saved.id}/cancel?key=${saved.key}`); G.order = d.order; render(); } catch (err) { showErr(err.message); poll(); }
  } else if (a === 'new') { localStorage.removeItem('gOrder'); G.order = null; G.view = 'menu'; render(); scrollTo(0, 0); }
});
function readForm() {
  const v = (i) => document.getElementById(i);
  if (v('gTable')) G.table = v('gTable').value.trim();
  if (v('gName')) G.name = v('gName').value.trim();
  if (v('gNote')) G.note = v('gNote').value.trim();
}

(async function start() {
  try { G.menu = await call('GET', 'menu'); } catch (e) { $.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  if (!localStorage.getItem('gLang') && G.menu.language && !navigator.language) LANG = G.menu.language;
  document.title = `${t('order')} – ${G.menu.festivalName}`;
  const saved = JSON.parse(localStorage.getItem('gOrder') || 'null');
  if (saved) {
    G.view = 'status'; await poll();
    if (G.order && Date.now() - G.order.ts > 6 * 3600 * 1000) { localStorage.removeItem('gOrder'); G.order = null; }
    if (!G.order) G.view = 'menu';
  }
  render();
})();
