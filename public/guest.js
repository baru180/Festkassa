'use strict';
/* Festkassa – guest self-ordering page in kiosk style (opened via QR code on the table or menu card). */
const T = {
  de: {
    start: 'Jetzt bestellen', viewMenu: 'Speisekarte ansehen', tapToOrder: 'Tippen, auswählen, fertig – wir kümmern uns um den Rest.', table: 'Tisch',
    yourOrder: 'Deine Bestellung', items: 'Artikel', item: 'Artikel', viewOrder: 'Bestellung ansehen', next: 'Weiter', back: 'Zurück', send: 'Jetzt bestellen', total: 'Summe',
    name: 'Dein Name', optional: 'optional', note: 'Wünsche', notePh: 'z. B. ohne Zwiebel', tableQ: 'Tischnummer', goesWith: 'Passt gut dazu',
    payCounter: 'Bezahlt wird an der Kassa – dort zeigst du deinen Code her.', payDirect: 'Wir legen gleich los. Bezahlt wird bar bei der Übergabe.',
    off: 'Bestellen per Handy ist gerade nicht aktiv – bitte an der Kassa bestellen. Hier siehst du unsere Speisekarte.',
    code: 'Dein Code', orderNo: 'Bestellnummer', st_pending: 'Bitte jetzt an der Kassa bezahlen', st_pending_sub: 'Zeig dort diesen Code her.',
    st_preparing: 'Wird frisch zubereitet …', st_preparing_sub: 'Wir sagen dir hier Bescheid, sobald es fertig ist.',
    st_ready_pickup: 'Fertig! Bitte abholen 🎉', st_ready_pickup_sub: 'Komm mit deiner Nummer zur Ausgabe.',
    st_ready_table: 'Fertig! Kommt gleich 🎉', st_ready_table_sub: 'Wir bringen es an deinen Tisch.',
    st_cancelled: 'Bestellung storniert', st_rejected: 'Bestellung abgelehnt', st_bad_sub: 'Bitte frag kurz an der Kassa nach.',
    s_pay: 'Bezahlen', s_sent: 'Bestellt', s_cook: 'Zubereitung', s_ready: 'Fertig',
    unpaid: 'Bei Übergabe zu bezahlen', cancel: 'Zurückziehen', newOrder: 'Neue Bestellung', confirmCancel: 'Bestellung wirklich zurückziehen?',
    keepOpen: 'Diese Seite aktualisiert sich von selbst.', empty: 'Gerade gibt es nichts zu bestellen.', soldOut: 'Ausverkauft', left: 'Nur noch',
    offline: 'Keine Verbindung. Bist du im Fest-WLAN?', menu: 'Speisekarte', add: 'Hinzufügen', removed: 'Nicht mehr bestellbar und aus der Bestellung entfernt:',
    yourTable: 'Deine Tischnummer', tableReq: 'Bitte deine Tischnummer eingeben', tableRange: 'Tischnummer von 1 bis {n}', tableHint: 'Steht auf deinem Tisch.',
    payTable: 'Wir bringen deine Bestellung an Tisch {t}. Bezahlt wird bar bei der Lieferung.', s_way: 'Wird gebracht', s_paid: 'Bezahlt',
    st_ready_way: 'Fertig – kommt gleich an deinen Tisch 🎉', st_ready_way_sub: 'Bitte halte {a} bereit.', st_paid: 'Bezahlt – Guten Appetit! 😋', st_paid_sub: 'Danke für deine Bestellung.',
  },
  en: {
    start: 'Start your order', viewMenu: 'View the menu', tapToOrder: 'Tap, choose, done – we take care of the rest.', table: 'Table',
    yourOrder: 'Your order', items: 'items', item: 'item', viewOrder: 'View order', next: 'Continue', back: 'Back', send: 'Place order', total: 'Total',
    name: 'Your name', optional: 'optional', note: 'Requests', notePh: 'e.g. no onions', tableQ: 'Table number', goesWith: 'Goes well with it',
    payCounter: 'You pay at the register – show your code there.', payDirect: 'We start right away. Pay in cash when you receive it.',
    off: 'Phone ordering is not active right now – please order at the register. Here is our menu.',
    code: 'Your code', orderNo: 'Order number', st_pending: 'Please pay at the register now', st_pending_sub: 'Show this code there.',
    st_preparing: 'Being freshly prepared …', st_preparing_sub: 'We will let you know right here when it is ready.',
    st_ready_pickup: 'Ready! Please pick it up 🎉', st_ready_pickup_sub: 'Come to the counter with your number.',
    st_ready_table: 'Ready! Coming right up 🎉', st_ready_table_sub: 'We will bring it to your table.',
    st_cancelled: 'Order cancelled', st_rejected: 'Order declined', st_bad_sub: 'Please ask at the register.',
    s_pay: 'Pay', s_sent: 'Ordered', s_cook: 'Preparing', s_ready: 'Ready',
    unpaid: 'Pay on hand-over', cancel: 'Withdraw', newOrder: 'New order', confirmCancel: 'Really withdraw this order?',
    keepOpen: 'This page updates by itself.', empty: 'Nothing to order right now.', soldOut: 'Sold out', left: 'Only',
    offline: 'No connection. Are you on the festival Wi-Fi?', menu: 'Menu', add: 'Add', removed: 'No longer available and removed from your order:',
    yourTable: 'Your table number', tableReq: 'Please enter your table number', tableRange: 'Table number from 1 to {n}', tableHint: 'You find it on your table.',
    payTable: 'We bring your order to table {t}. Please pay in cash on delivery.', s_way: 'On its way', s_paid: 'Paid',
    st_ready_way: 'Ready – coming to your table now 🎉', st_ready_way_sub: 'Please have {a} ready.', st_paid: 'Paid – enjoy your meal! 😋', st_paid_sub: 'Thank you for your order.',
  },
};
const params = new URLSearchParams(location.search);
let LANG = localStorage.getItem('gLang') || ((navigator.language || 'de').startsWith('de') ? 'de' : 'en');
const t = (k) => T[LANG][k] ?? T.de[k] ?? k;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G = { menu: null, cart: {}, view: 'welcome', table: params.get('t') || params.get('table') || '', name: localStorage.getItem('gName') || '', note: '', order: null, busy: false, pop: null };
const $ = document.getElementById('app');

// ---------------------------------------------------------------- helpers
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
function showErr(msg) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 5000); }
const catOf = (p) => G.menu.categories.find((c) => c.id === p.categoryId);
const icon = (p) => window.festIcon.product(p, catOf(p));
// own picture if uploaded, otherwise the emoji
const pic = (x, emoji) => (x && x.image ? `<img class="fit-${x.fit === 'contain' ? 'contain' : 'cover'}" src="${esc(x.image)}" alt="" loading="lazy" decoding="async">` : `<span>${emoji}</span>`);
function tint(hex, a = 0.16) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fdf1e7'; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
const tintOf = (p) => tint(catOf(p)?.color);
const leftOf = (p) => (p.left === null || p.left === undefined ? null : p.left);
const isOut = (p) => leftOf(p) !== null && leftOf(p) <= 0;
const maxOf = (p) => (leftOf(p) === null ? 30 : Math.min(30, leftOf(p)));
const cartLines = () => Object.entries(G.cart).filter(([, q]) => q > 0).map(([id, qty]) => ({ p: G.menu.products.find((x) => x.id === id), qty })).filter((l) => l.p);
const cartTotal = () => cartLines().reduce((a, l) => a + l.p.price * l.qty, 0);
const cartCount = () => cartLines().reduce((a, l) => a + l.qty, 0);
const stickyH = () => (document.querySelector('.head')?.offsetHeight || 64) + (innerWidth < 820 ? (document.getElementById('cats')?.offsetHeight || 0) : 0);
const tableMode = () => G.menu && G.menu.mode === 'direct';
const tableOk = (v) => { const n = Number(String(v || '').trim()); return Number.isInteger(n) && n >= 1 && (!G.menu.tables || n <= G.menu.tables); };
const tableMsg = () => (G.menu.tables ? t('tableRange').replace('{n}', G.menu.tables) : t('tableReq'));
const visibleCats = () => G.menu.categories.filter((c) => G.menu.products.some((p) => p.categoryId === c.id));
const langToggle = (cls = 'iconbtn') => `<button class="${cls}" data-a="lang" aria-label="Language">${LANG === 'de' ? 'EN' : 'DE'}</button>`;

// ---------------------------------------------------------------- views
function render() {
  if (!G.menu) return;
  document.documentElement.lang = LANG;
  if (G.view === 'status' && G.order) return renderStatus();
  if (G.view === 'review' && cartCount()) return renderReview();
  if (G.view === 'welcome') return renderWelcome();
  return renderMenu();
}

function renderWelcome() {
  const m = G.menu, off = m.mode === 'off';
  const emojis = [...new Set(m.products.map(icon))];
  const fill = Array.from({ length: 64 }, (_, i) => emojis[i % Math.max(1, emojis.length)] || '🍽️');
  $.innerHTML = `<div class="welcome">
    <div class="floaters" aria-hidden="true">${fill.map((e) => `<span>${e}</span>`).join('')}</div>
    <div class="top"><button class="langbtn ${LANG === 'de' ? 'on' : ''}" data-a="setLang" data-l="de">Deutsch</button><button class="langbtn ${LANG === 'en' ? 'on' : ''}" data-a="setLang" data-l="en">English</button></div>
    <div class="hero">
      ${G.table ? `<span class="badge">🪑 ${t('table')} ${esc(G.table)}</span>` : ''}
      <h1>${esc(m.festivalName || t('menu'))}</h1>
      <p>${esc(m.welcome || t('tapToOrder'))}</p>
    </div>
    <div class="cta">
      ${tableMode() && !params.get('t') ? `<label class="field wtable"><span>🪑 ${t('yourTable')}</span><input id="wTable" inputmode="numeric" pattern="[0-9]*" value="${esc(G.table)}" maxlength="4" placeholder="${t('tableHint')}"></label>` : ''}
      <button class="bigbtn" data-a="startOrder">${off ? t('viewMenu') : t('start')}<span class="arrow">➜</span></button></div>
  </div>`;
}

function card(p) {
  const q = G.cart[p.id] || 0, out = isOut(p), off = G.menu.mode === 'off', left = leftOf(p);
  const ctl = off || out ? '' : q
    ? `<div class="stepper"><button data-a="dec" data-id="${p.id}" aria-label="−">−</button><b>${q}</b><button data-a="inc" data-id="${p.id}" aria-label="+" ${q >= maxOf(p) ? 'disabled' : ''}>+</button></div>`
    : `<span class="plus" aria-hidden="true">+</span>`;
  return `<div class="card ${q ? 'inCart' : ''} ${out ? 'out' : ''} ${G.pop === p.id ? 'pop' : ''}" ${off || out ? '' : `data-a="cardAdd" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.name)} ${t('add')}"`} style="--tint:${tintOf(p)}">
    ${out ? `<span class="tag">${t('soldOut')}</span>` : left !== null && left < 5 ? `<span class="tag">${t('left')} ${left}</span>` : ''}
    ${q ? `<span class="qbadge">${q}</span>` : ''}
    <div class="pic ${p.image ? 'has-img' : ''}">${pic(p, icon(p))}</div>
    <div class="name">${esc(p.name)}</div>
    <div class="foot"><span class="price">${money(p.price)}</span>${ctl}</div>
  </div>`;
}

function renderMenu() {
  const m = G.menu, off = m.mode === 'off', cats = visibleCats();
  const y = window.scrollY;
  $.innerHTML = `<div class="head">
      <div class="bar">
        <button class="iconbtn" data-a="home" aria-label="Start">🏠</button>
        <div class="title"><b>${esc(m.festivalName || t('menu'))}</b><small>${t('menu')}</small></div>
        ${G.table ? `<span class="tablechip">🪑 ${esc(G.table)}</span>` : ''}
        ${langToggle()}
      </div>
      ${off ? `<div class="notice">${t('off')}</div>` : ''}
    </div>
    <div class="layout">
      <nav class="cats" id="cats">${cats.map((c, i) => `<button class="cat ${i === 0 ? 'on' : ''}" data-a="jump" data-id="${c.id}"><i>${pic(c, window.festIcon.category(c))}</i>${esc(c.name)}</button>`).join('')}</nav>
      <main>${cats.length ? cats.map((c) => `<section><h2 id="c${c.id}">${esc(c.name)}</h2>
        <div class="grid">${m.products.filter((p) => p.categoryId === c.id).map(card).join('')}</div></section>`).join('') : `<div class="empty">${t('empty')}</div>`}</main>
    </div>
    ${off ? '' : `<button class="cartbar ${cartCount() ? 'show' : ''} ${G.bump ? 'bump' : ''}" data-a="review">
      <span class="count">${cartCount()}</span>
      <span class="lbl">${t('viewOrder')}<small>${money(cartTotal())}</small></span>
      <span class="go">${t('next')} ➜</span></button>`}`;
  const head = document.querySelector('.head');
  if (head) document.documentElement.style.setProperty('--headH', head.offsetHeight + 'px');
  window.scrollTo(0, y);
  G.pop = null; G.bump = false;
  syncCats();
}

function suggestions() {
  const inCartCats = new Set(cartLines().map((l) => l.p.categoryId));
  return G.menu.products.filter((p) => !inCartCats.has(p.categoryId) && !isOut(p) && !G.cart[p.id]).slice(0, 8);
}
function renderReview() {
  const m = G.menu, lines = cartLines(), sugg = suggestions();
  $.innerHTML = `<div class="head"><div class="bar">
      <button class="iconbtn" data-a="back" aria-label="${t('back')}">←</button>
      <div class="title"><b>${t('yourOrder')}</b><small>${cartCount()} ${cartCount() === 1 ? t('item') : t('items')}</small></div>
      ${G.table ? `<span class="tablechip">🪑 ${esc(G.table)}</span>` : ''}
    </div></div>
    <div class="page">
      <div class="panel">${lines.map((l) => `<div class="line" style="--tint:${tintOf(l.p)}">
        <div class="ic">${pic(l.p, icon(l.p))}</div>
        <div class="txt"><b>${esc(l.p.name)}</b><small>${money(l.p.price)}</small><br>
          <div class="stepper light"><button data-a="dec" data-id="${l.p.id}" aria-label="−">${l.qty === 1 ? '🗑' : '−'}</button><b>${l.qty}</b><button data-a="inc" data-id="${l.p.id}" aria-label="+" ${l.qty >= maxOf(l.p) ? 'disabled' : ''}>+</button></div></div>
        <div class="sum">${money(l.p.price * l.qty)}</div></div>`).join('')}
        <div class="totalrow"><span>${t('total')}</span><span>${money(cartTotal())}</span></div></div>
      ${sugg.length ? `<div class="sugg"><h3>✨ ${t('goesWith')}</h3><div class="row">${sugg.map((p) => `<button class="mini" data-a="inc" data-id="${p.id}" style="--tint:${tintOf(p)}">
        <div class="pic">${pic(p, icon(p))}</div><b>${esc(p.name)}</b><div class="foot"><span>${money(p.price)}</span><span class="plus">+</span></div></button>`).join('')}</div></div>` : ''}
      ${params.get('t') ? '' : tableMode()
        ? `<label class="field ${G.tableErr ? 'err' : ''}"><span>🪑 ${t('yourTable')} *</span><input id="gTable" inputmode="numeric" pattern="[0-9]*" value="${esc(G.table)}" maxlength="4" placeholder="${t('tableHint')}">${G.tableErr ? `<em>${tableMsg()}</em>` : ''}</label>`
        : `<label class="field"><span>${t('tableQ')} · ${t('optional')}</span><input id="gTable" inputmode="numeric" value="${esc(G.table)}" maxlength="20" placeholder="7"></label>`}
      <label class="field"><span>${t('name')} · ${t('optional')}</span><input id="gName" value="${esc(G.name)}" maxlength="40" autocomplete="given-name"></label>
      <label class="field"><span>${t('note')} · ${t('optional')}</span><input id="gNote" value="${esc(G.note)}" maxlength="200" placeholder="${t('notePh')}"></label>
      <div class="payhint"><i>${m.mode === 'direct' ? '💶' : '🧾'}</i><span>${m.mode === 'direct' ? (tableOk(G.table) ? t('payTable').replace('{t}', esc(G.table)) : t('payDirect')) : t('payCounter')}</span></div>
    </div>
    <div class="bottomcta"><button class="bigbtn" data-a="send" ${G.busy ? 'disabled' : ''}><span>${t('send')}</span><span>${money(cartTotal())}</span></button></div>`;
}

function renderStatus() {
  const o = G.order, m = G.menu;
  const bad = ['cancelled', 'rejected'].includes(o.status);
  const paid = o.status === 'paid';
  const ready = o.status === 'ready' || paid;
  const counter = (o.mode || m.mode) !== 'direct' || o.status === 'pending';
  const toTable = !counter; // ordered at the table: waiter brings it and collects the money
  const step = toTable ? ({ preparing: 1, ready: 2, paid: 4 }[o.status] ?? -1) : ({ pending: 0, preparing: 1, ready: 2 }[o.status] ?? -1);
  const steps = toTable ? [['📨', t('s_sent')], ['👨‍🍳', t('s_cook')], ['🚶', t('s_way')], ['✅', t('s_paid')]]
    : [[counter ? '🧾' : '📨', counter ? t('s_pay') : t('s_sent')], ['👨‍🍳', t('s_cook')], ['✅', t('s_ready')]];
  const table = o.serve === 'table' && o.table;
  const msg = bad ? t('st_' + o.status) : paid ? t('st_paid') : ready ? t(toTable ? 'st_ready_way' : table ? 'st_ready_table' : 'st_ready_pickup') : t('st_' + o.status);
  const sub = bad ? t('st_bad_sub') : paid ? t('st_paid_sub') : ready ? (toTable ? t('st_ready_way_sub').replace('{a}', money(o.total)) : t(table ? 'st_ready_table_sub' : 'st_ready_pickup_sub')) : t('st_' + o.status + '_sub');
  const showCode = o.status === 'pending' || !o.no;
  const colors = ['#f8b93c', '#ffffff', '#fde68a', '#bbf7d0', '#fca5a5'];
  $.innerHTML = `<div class="status ${ready ? 'ready' : ''} ${bad ? 'bad' : ''}">
    <div class="hero">
      ${ready ? `<div class="confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${colors[i % colors.length]};animation-delay:${(i % 9) * 0.28}s;animation-duration:${2.2 + (i % 5) * 0.3}s"></i>`).join('')}</div>` : ''}
      <div class="top"><span>${esc(m.festivalName || '')}</span>${langToggle('langbtn')}</div>
      <div class="lbl">${showCode ? t('code') : t('orderNo')}</div>
      <div class="ring">${showCode ? esc(o.code) : '#' + o.no}</div>
      <div class="msg">${msg}</div>
      <div class="sub">${sub}</div>
    </div>
    ${bad ? '' : `<div class="steps">${steps.map(([ic, l], i) => `<div class="step ${i < step || (!toTable && ready && i === 2) ? 'done' : i === step ? 'now' : ''}"><span class="dot">${ic}</span>${l}</div>`).join('')}</div>`}
    <div class="body">
      <div class="panel">
        ${o.items.map((i) => { const p = m.products.find((x) => x.name === i.name) || { name: i.name }; return `<div class="line" style="--tint:${p.categoryId ? tintOf(p) : '#fdf1e7'}"><div class="ic">${pic(p, icon(p))}</div><div class="txt"><b>${i.qty}× ${esc(i.name)}</b></div><div class="sum">${money(i.price * i.qty)}</div></div>`; }).join('')}
        <div class="totalrow"><span>${t('total')}</span><span>${money(o.total)}</span></div>
        ${o.unpaid && !bad ? `<div class="payhint" style="margin:6px 0 10px"><i>💶</i><span>${t('unpaid')}: <b>${money(o.total)}</b></span></div>` : ''}
        ${o.table || o.name || o.note ? `<div class="line"><div class="txt"><small>${[o.table && `🪑 ${t('table')} ${esc(o.table)}`, o.name && `👤 ${esc(o.name)}`, o.note && `✎ ${esc(o.note)}`].filter(Boolean).join(' · ')}</small></div></div>` : ''}
      </div>
      ${!bad && !ready ? `<p style="text-align:center;color:var(--muted);font-weight:600">${t('keepOpen')}</p>` : ''}
      <div class="btnrow">${o.status === 'pending' ? `<button class="btn2" data-a="cancel">${t('cancel')}</button>` : ''}<button class="btn2 ${bad || ready ? 'primary' : ''}" data-a="new">${t('newOrder')}</button></div>
    </div></div>`;
}

// highlight the category that is currently on screen
function syncCats() {
  const nav = document.getElementById('cats'); if (!nav) return;
  const secs = [...document.querySelectorAll('section h2')];
  let cur = secs[0]?.id;
  for (const h of secs) if (h.getBoundingClientRect().top < stickyH() + 40) cur = h.id;
  for (const b of nav.querySelectorAll('.cat')) {
    const on = 'c' + b.dataset.id === cur;
    if (on && !b.classList.contains('on') && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: b.offsetLeft - 14, behavior: 'smooth' });
    b.classList.toggle('on', on);
  }
}
let scrollTick = null;
addEventListener('scroll', () => { if (G.view !== 'menu' || scrollTick) return; scrollTick = requestAnimationFrame(() => { scrollTick = null; syncCats(); }); }, { passive: true });

// ---------------------------------------------------------------- keep the menu current (categories/products switched off, sold out)
async function refreshMenu() {
  try { G.menu = await call('GET', 'menu'); } catch { return; }
  const gone = [];
  for (const id of Object.keys(G.cart)) {
    const p = G.menu.products.find((x) => x.id === id);
    if (!p || isOut(p)) { if (G.cart[id] > 0) gone.push(G.lastNames?.[id] || '?'); delete G.cart[id]; }
    else if (G.cart[id] > maxOf(p)) G.cart[id] = maxOf(p);
  }
  if (gone.length) showErr(`${t('removed')} ${gone.join(', ')}`);
  if (G.view === 'review' && !cartCount()) G.view = 'menu';
  if (['menu', 'review'].includes(G.view) && !document.activeElement?.matches?.('input')) render();
}
setInterval(() => { if (document.visibilityState === 'visible' && ['menu', 'review', 'welcome'].includes(G.view)) refreshMenu(); }, 30000);

// ---------------------------------------------------------------- status polling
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
  if (G.order && !['cancelled', 'rejected', 'paid'].includes(G.order.status)) pollTimer = setTimeout(poll, G.order.status === 'ready' && !G.order.unpaid ? 15000 : 4000);
}
let actx = null;
function chime() {
  try {
    if (!actx) return;
    [0, 0.16, 0.32].forEach((dt, i) => {
      const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = [784, 988, 1319][i]; o.connect(g); g.connect(actx.destination);
      const t0 = actx.currentTime + dt; g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.3, t0 + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + .35); o.start(t0); o.stop(t0 + .36);
    });
  } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (G.view === 'status') poll(); else refreshMenu(); });

// ---------------------------------------------------------------- actions
function readForm() {
  const v = (i) => document.getElementById(i);
  if (v('gTable')) G.table = v('gTable').value.trim();
  if (v('gName')) G.name = v('gName').value.trim();
  if (v('gNote')) G.note = v('gNote').value.trim();
}
function addOne(id) {
  const p = G.menu.products.find((x) => x.id === id); if (!p || isOut(p)) return;
  (G.lastNames = G.lastNames || {})[id] = p.name;
  if ((G.cart[id] || 0) >= maxOf(p)) { showErr(`${t('left')} ${leftOf(p)} × ${p.name}`); return; }
  G.cart[id] = (G.cart[id] || 0) + 1; G.pop = id; G.bump = true;
  try { navigator.vibrate && navigator.vibrate(12); } catch {}
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id;
  if (a === 'lang') { LANG = LANG === 'de' ? 'en' : 'de'; localStorage.setItem('gLang', LANG); render(); }
  else if (a === 'setLang') { LANG = el.dataset.l; localStorage.setItem('gLang', LANG); render(); }
  else if (a === 'startOrder') {
    const w = document.getElementById('wTable');
    if (w) { G.table = w.value.trim(); if (!tableOk(G.table)) { showErr(tableMsg()); w.focus(); return; } }
    G.view = 'menu'; sessionStorage.setItem('gStarted', '1'); scrollTo(0, 0); render(); }
  else if (a === 'home') { G.view = 'welcome'; render(); scrollTo(0, 0); }
  else if (a === 'cardAdd') { if (e.target.closest('.stepper')) return; addOne(id); render(); }
  else if (a === 'inc') { e.stopPropagation(); readForm(); addOne(id); render(); }
  else if (a === 'dec') { e.stopPropagation(); readForm(); G.cart[id] = Math.max(0, (G.cart[id] || 0) - 1); if (G.view === 'review' && !cartCount()) G.view = 'menu'; render(); }
  else if (a === 'jump') { const h = document.getElementById('c' + id); if (h) { const y = h.getBoundingClientRect().top + scrollY - stickyH() - 6; scrollTo({ top: y, behavior: 'smooth' }); } }
  else if (a === 'review') { if (!cartCount()) return; G.view = 'review'; render(); scrollTo(0, 0); }
  else if (a === 'back') { readForm(); G.view = 'menu'; render(); }
  else if (a === 'send') {
    readForm();
    if (tableMode() && !tableOk(G.table)) { G.tableErr = true; render(); showErr(tableMsg()); document.getElementById('gTable')?.focus(); return; }
    G.tableErr = false; G.busy = true; render();
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch {}
    try {
      const d = await call('POST', 'orders', { items: cartLines().map((l) => ({ productId: l.p.id, qty: l.qty })), table: G.table, name: G.name, note: G.note });
      localStorage.setItem('gOrder', JSON.stringify({ id: d.id, key: d.key }));
      localStorage.setItem('gName', G.name);
      G.order = d.order; lastStatus = d.order.status; G.cart = {}; G.note = ''; G.view = 'status'; G.busy = false; render(); scrollTo(0, 0); poll();
    } catch (err) { G.busy = false; await refreshMenu(); render(); showErr(err.message.split(' / ')[0]); }
  } else if (a === 'cancel') {
    if (!confirm(t('confirmCancel'))) return;
    const saved = JSON.parse(localStorage.getItem('gOrder') || 'null');
    try { const d = await call('POST', `orders/${saved.id}/cancel?key=${saved.key}`); G.order = d.order; render(); } catch (err) { showErr(err.message); poll(); }
  } else if (a === 'new') {
    localStorage.removeItem('gOrder'); G.order = null; G.view = 'menu';
    try { G.menu = await call('GET', 'menu'); } catch {}
    render(); scrollTo(0, 0);
  }
});
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.a === 'cardAdd') { e.preventDefault(); e.target.click(); } });

(async function start() {
  try { G.menu = await call('GET', 'menu'); } catch (e) { $.innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
  document.title = `${G.menu.festivalName || t('menu')}`;
  if (sessionStorage.getItem('gStarted')) G.view = 'menu';
  const saved = JSON.parse(localStorage.getItem('gOrder') || 'null');
  if (saved) {
    G.view = 'status'; await poll();
    if (G.order && Date.now() - G.order.ts > 6 * 3600 * 1000) { localStorage.removeItem('gOrder'); G.order = null; }
    if (!G.order) G.view = sessionStorage.getItem('gStarted') ? 'menu' : 'welcome';
  }
  render();
})();
