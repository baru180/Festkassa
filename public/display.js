// Festkassa customer display: shows the order of the paired register to the guest.
(function () {
  'use strict';
  var app = document.getElementById('app');
  var params = new URLSearchParams(location.search);
  var code = (params.get('c') || localStorage.getItem('displayCode') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  var state = null, online = false, es = null, lastLines = [], idleTimer = null;

  var T = {
    de: { welcome: 'Herzlich willkommen!', hint: 'Ihre Bestellung wird hier angezeigt.', total: 'Summe', given: 'Gegeben', change: 'Retour', missing: 'Fehlt noch',
      thanks: 'Vielen Dank!', enjoy: 'Guten Appetit und einen schönen Tag!', items: 'Artikel', table: 'Tisch', exact: 'Passt genau',
      pairTitle: 'Kundenanzeige', pairText: 'Code der Kassa eingeben (an der Kassa: 🖥️ Kundenanzeige):', pairBtn: 'Verbinden', unpair: 'Andere Kassa' },
    en: { welcome: 'Welcome!', hint: 'Your order will be shown here.', total: 'Total', given: 'Given', change: 'Change', missing: 'Still missing',
      thanks: 'Thank you!', enjoy: 'Enjoy your meal and have a nice day!', items: 'items', table: 'Table', exact: 'Exact amount',
      pairTitle: 'Customer display', pairText: 'Enter the register code (at the register: 🖥️ Customer display):', pairBtn: 'Connect', unpair: 'Other register' },
  };
  function t(k) { var l = state && state.lang === 'en' ? 'en' : 'de'; return T[l][k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // keep the screen on (Safari 16.4+, Chrome); otherwise set Auto-Lock to "Never" on the iPad
  var lock = null;
  function wake() { try { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {}); } catch (e) {} }
  document.addEventListener('visibilitychange', wake);
  document.addEventListener('click', wake);

  function header() {
    return '<header><span class="t">' + esc(state ? state.festivalName : 'Festkassa') + '</span>' +
      (state && state.table ? '<span>' + t('table') + ' ' + esc(state.table) + '</span>' : '') +
      '<span class="dot ' + (online ? '' : 'off') + '"></span></header>';
  }

  function renderPair() {
    app.innerHTML = '<header><span class="t">Festkassa</span></header><main><div class="center"><div class="pair">' +
      '<div class="mid">' + T.de.pairTitle + '</div><p class="small">' + T.de.pairText + '</p>' +
      '<input id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC123">' +
      '<button id="go">' + T.de.pairBtn + '</button></div></div></main>';
    var inp = document.getElementById('code');
    function go() { var c = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length === 6) { localStorage.setItem('displayCode', c); location.href = '/display?c=' + c; } }
    document.getElementById('go').onclick = go;
    inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
    inp.focus();
  }

  function linesHtml(lines, fresh) {
    return lines.map(function (l, i) {
      return '<div class="line ' + (l.qty < 0 || /^-|−/.test(l.amount) ? 'neg ' : '') + (fresh.indexOf(i) >= 0 ? 'new' : '') + '"><span class="q">' + esc(l.qty) + '×</span>' +
        '<span class="n">' + esc(l.name) + '</span><span class="a">' + esc(l.amount) + '</span></div>';
    }).join('');
  }

  function render() {
    if (!state) { app.innerHTML = header() + '<main><div class="center"><div class="small">…</div></div></main>'; return; }
    clearTimeout(idleTimer);
    var mode = state.mode;
    // the thank-you screen stays for 15 seconds, then the welcome screen returns
    if (mode === 'done' && Date.now() - state.recv > 15000) mode = 'idle';
    else if (mode === 'done') idleTimer = setTimeout(render, 15000 - (Date.now() - state.recv) + 50);
    var html = header() + '<main>';
    if (mode === 'idle') {
      html += '<div class="center"><div class="big">' + t('welcome') + '</div><div class="small">' + t('hint') + '</div></div>';
      lastLines = [];
    } else if (mode === 'done') {
      html += '<div class="center"><div class="big">' + t('thanks') + '</div>' +
        (state.total ? '<div class="mid">' + t('total') + ' ' + esc(state.total) + (state.given ? ' · ' + t('given') + ' ' + esc(state.given) : '') + '</div>' : '') +
        (state.change ? '<div class="ret">' + t('change') + ': ' + esc(state.change) + '</div>' : '') +
        '<div class="small">' + t('enjoy') + '</div></div>';
      lastLines = [];
    } else {
      // highlight lines that are new or changed since the last update
      var fresh = [];
      state.lines.forEach(function (l, i) { var o = lastLines[i]; if (!o || o.name !== l.name || o.qty !== l.qty) fresh.push(i); });
      if (lastLines.length === 0) fresh = [];
      html += '<div class="lines" id="lines">' + linesHtml(state.lines, fresh) + '</div><div class="foot">' +
        '<div class="row muted"><span>' + esc(state.count) + ' ' + t('items') + '</span></div>' +
        '<div class="row total"><span>' + t('total') + '</span><span class="v">' + esc(state.total) + '</span></div>';
      if (mode === 'pay' && state.given) {
        html += '<div class="row"><span>' + t('given') + '</span><span class="v">' + esc(state.given) + '</span></div>';
        if (state.short) html += '<div class="row short"><span>' + t('missing') + '</span><span class="v">' + esc(state.change) + '</span></div>';
        else if (state.change) html += '<div class="row change"><span>' + t('change') + '</span><span class="v">' + esc(state.change) + '</span></div>';
        else html += '<div class="row change"><span>' + t('exact') + '</span><span class="v">✓</span></div>';
      }
      html += '</div>';
      lastLines = state.lines.slice();
    }
    html += '</main><button class="unpair" id="unpair">' + t('unpair') + '</button>';
    app.innerHTML = html;
    var box = document.getElementById('lines');
    if (box) { var nw = box.querySelector('.new:last-of-type') || box.lastElementChild; if (nw && nw.scrollIntoView) nw.scrollIntoView({ block: 'nearest' }); }
    document.getElementById('unpair').onclick = function () { if (confirm(t('unpair') + '?')) { localStorage.removeItem('displayCode'); location.href = '/display'; } };
  }

  function connect() {
    if (es) es.close();
    es = new EventSource('/api/display/' + code + '/events');
    es.addEventListener('state', function (e) {
      try { state = JSON.parse(e.data); state.recv = Date.now(); online = true; render(); } catch (x) {}
    });
    es.onopen = function () { online = true; if (state) render(); };
    es.onerror = function () { online = false; if (state) render(); }; // EventSource reconnects by itself
  }

  if (!/^[A-Z0-9]{6}$/.test(code)) { renderPair(); return; }
  localStorage.setItem('displayCode', code);
  render();
  connect();
  wake();
})();
