'use strict';
/* Minimal service worker: makes Festkassa installable as a full-screen app (Chrome needs a fetch handler).
   Nothing is cached – all data always comes live from the server. Only page loads get a friendly
   "no connection" page instead of the browser's error page; API calls and live updates are not touched. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="font-family:system-ui,sans-serif;background:#f3f4f1;color:#0f1b3d;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:1em">' +
    '<div><h2>Keine Verbindung zum Server</h2><p>Bitte WLAN / mobile Daten prüfen.</p>' +
    '<button onclick="location.reload()" style="font:inherit;font-weight:700;background:#132a6b;color:#fff;border:0;border-radius:14px;padding:.8em 1.6em">Nochmal versuchen</button></div>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});
