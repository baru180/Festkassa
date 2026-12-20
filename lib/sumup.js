'use strict';
// SumUp REST client for the Cloud API (Solo card terminal), using the merchant's secret API key.
// Only the server talks to SumUp – the key never reaches a browser.
//
// Errors carry what the caller needs to decide whether a payment state is known:
//   err.status   HTTP status from SumUp (4xx: SumUp refused – nothing happened; 5xx: unclear)
//   err.timeout / err.network   no (complete) answer – the request may or may not have been processed
const BASE = (process.env.SUMUP_API_BASE || 'https://api.sumup.com').replace(/\/+$/, '');

function message(status, data) {
  const d = data || {};
  const first = Array.isArray(d.errors) ? d.errors[0] : d.errors && typeof d.errors === 'object' ? d.errors : null;
  return (first && (first.detail || first.message || first.title)) || d.detail || d.message || d.title || d.error_message || `SumUp HTTP ${status}`;
}

async function call(apiKey, method, path, body, timeoutMs = 15000) {
  if (!apiKey) { const e = new Error('SumUp ist nicht eingerichtet (kein API-Schlüssel)'); e.status = 400; throw e; }
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(BASE + path, {
      method,
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctl.signal,
    });
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { message: text.slice(0, 200) }; }
    if (!r.ok) { const e = new Error(message(r.status, data)); e.status = r.status; e.data = data; throw e; }
    return data;
  } catch (e) {
    if (e.name === 'AbortError') { const x = new Error('SumUp antwortet nicht (Zeitüberschreitung)'); x.timeout = true; throw x; }
    if (!e.status) { e.network = true; e.message = `Keine Verbindung zu SumUp: ${e.message}`; }
    throw e;
  } finally { clearTimeout(timer); }
}

const enc = encodeURIComponent;
module.exports = {
  BASE,
  // which merchant account the key belongs to
  memberships: (key) => call(key, 'GET', '/v0.1/memberships'),
  listReaders: (key, mc) => call(key, 'GET', `/v0.1/merchants/${enc(mc)}/readers`),
  pairReader: (key, mc, pairingCode, name) => call(key, 'POST', `/v0.1/merchants/${enc(mc)}/readers`, { pairing_code: pairingCode, name }),
  deleteReader: (key, mc, id) => call(key, 'DELETE', `/v0.1/merchants/${enc(mc)}/readers/${enc(id)}`),
  readerStatus: (key, mc, id) => call(key, 'GET', `/v0.1/merchants/${enc(mc)}/readers/${enc(id)}/status`, null, 8000),
  // start a payment on the Solo; asynchronous – the answer only says the reader accepted it
  readerCheckout: (key, mc, id, body) => call(key, 'POST', `/v0.1/merchants/${enc(mc)}/readers/${enc(id)}/checkout`, body, 20000),
  getReaderCheckout: (key, mc, id, checkoutId) => call(key, 'GET', `/v0.1/merchants/${enc(mc)}/readers/${enc(id)}/checkout/${enc(checkoutId)}`, null, 10000),
  terminate: (key, mc, id) => call(key, 'POST', `/v0.1/merchants/${enc(mc)}/readers/${enc(id)}/terminate`, null, 10000),
  // the definitive record of a card payment
  transactionByClientId: (key, mc, clientTxId) => call(key, 'GET', `/v2.1/merchants/${enc(mc)}/transactions?client_transaction_id=${enc(clientTxId)}`, null, 10000),
  transactionById: (key, mc, id) => call(key, 'GET', `/v2.1/merchants/${enc(mc)}/transactions?id=${enc(id)}`, null, 10000),
  // refund a card payment: no amount = full refund; 201 = refunded. Never repeat an unclear refund blindly.
  refund: (key, mc, txId, amountMinor) => call(key, 'POST', `/v1.0/merchants/${enc(mc)}/payments/${enc(txId)}/refunds`, amountMinor ? { amount: amountMinor } : {}, 20000),
};
