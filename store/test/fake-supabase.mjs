// A small stand-in for Supabase (tables over HTTP, sign-in, admin lookup) so the REAL functions in supabase/functions run
// on any computer, with no account and no network: node store/test/store.test.mjs. Tests only; never deployed.
import http from 'node:http';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
export const db = { products: [], orders: [], order_items: [], licenses: [], pro_seats: [], users: [] };
export const mails = [];
export const state = { failNext: {} }; // failNext.licenses = 1 -> the next write to that table fails once

const DEFAULTS = {
  products: () => ({ bundle: [], systems: [], active: false, paddle_price: null, seats: 3 }),
  orders: () => ({ id: crypto.randomUUID(), created_at: new Date().toISOString() }),
  order_items: () => ({}),
  licenses: () => ({ id: crypto.randomUUID(), revoked: false, issued_at: new Date().toISOString() }),
  pro_seats: () => ({ id: crypto.randomUUID(), first_seen: new Date().toISOString(), last_seen: new Date().toISOString(), released_at: null, released_why: null })
};
const UNIQUE = { orders: ['provider_txn_id'], licenses: ['pulse_key'], products: ['id'] };
function match(row, q) {
  for (const [k, raw] of q) {
    if (['select', 'order', 'limit', 'on_conflict'].includes(k)) continue;
    const i = raw.indexOf('.'), op = raw.slice(0, i), v = raw.slice(i + 1), have = row[k];
    if (op === 'eq' && String(have) !== v) return false;
    if (op === 'is' && v === 'null' && have !== null && have !== undefined) return false;
    if (op === 'lt' && !(have !== null && have !== undefined && String(have) < v)) return false;
  }
  return true;
}
function rest(table, method, q, body, prefer, who) {
  const t = db[table]; if (!t) return [404, { message: 'no table ' + table }];
  let rows = t.filter((r) => match(r, q));
  // row-level security, as in the migrations: a signed-in person sees their own rows; the catalog shows what's on sale
  if (who !== 'service') rows = table === 'products' ? rows.filter((r) => r.active) : ['licenses', 'orders'].includes(table) ? rows.filter((r) => who && r.user_id === who) : [];
  if (method === 'GET') {
    const [col, dir] = (q.get('order') || '').split('.'); if (col) rows = rows.slice().sort((a, b) => (String(a[col]) < String(b[col]) ? -1 : 1) * (dir === 'desc' ? -1 : 1));
    if (q.get('limit')) rows = rows.slice(0, +q.get('limit'));
    return [200, rows];
  }
  if (who !== 'service') return [401, { message: 'row-level security' }];
  if (state.failNext[table]) { state.failNext[table]--; return [500, { message: 'made to fail by the test' }]; }
  if (method === 'PATCH') { rows.forEach((r) => Object.assign(r, body)); return [200, rows]; }
  if (method === 'POST') {
    const add = [].concat(body).map((b) => Object.assign(DEFAULTS[table](), b));
    for (const a of add) for (const u of UNIQUE[table] || []) if (t.some((r) => r[u] === a[u])) return /ignore-duplicates/.test(prefer) ? [201, []] : [409, { message: 'duplicate ' + u }];
    t.push(...add); return [201, add];
  }
  return [405, {}];
}

const handlers = {}; // the functions stay loaded when a test stops the server and starts it again on the same address
let base = '';
export async function start({ port = 0, secret = 'whsec', jwk, codes = {} }) {
  const env = { PADDLE_WEBHOOK_SECRET: secret, PLS_KEY_PRIVATE_JWK: JSON.stringify(jwk), RESEND_API_KEY: 're_test', SUPABASE_SERVICE_ROLE_KEY: 'service' };
  let loading = '';
  globalThis.Deno = { env: { get: (k) => (k === 'SUPABASE_URL' ? base : env[k]) }, serve: (h) => { handlers[loading] = h; } };
  const realFetch = globalThis.fetch;
  globalThis.fetch = (u, o) => { if (String(u).startsWith('https://api.resend.com/')) { mails.push(JSON.parse(o.body)); return Promise.resolve(new Response('{}')); } return realFetch(u, o); };
  const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization, prefer' };
  const server = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString(), url = new URL(req.url, base), q = url.searchParams;
    const tok = (req.headers.authorization || '').replace(/^Bearer\s+/i, ''), who = tok === 'service' ? 'service' : tok.startsWith('user:') ? tok.slice(5) : null;
    const send = (code, o, h) => { res.writeHead(code, { 'Content-Type': 'application/json', ...CORS, ...h }); res.end(typeof o === 'string' ? o : JSON.stringify(o)); };
    try {
      const fn = /^\/functions\/v1\/([\w-]+)$/.exec(url.pathname);
      if (fn && handlers[fn[1]]) { // the real function answers, with its own headers and nothing added
        const r = await handlers[fn[1]](new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : raw }));
        res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return;
      }
      if (req.method === 'OPTIONS') return send(204, '');
      const tb = /^\/rest\/v1\/(\w+)$/.exec(url.pathname);
      if (tb) { const [c, o] = rest(tb[1], req.method, q, raw ? JSON.parse(raw) : null, req.headers.prefer || '', who); return send(c, o); }
      if (url.pathname.startsWith('/auth/v1/admin/users/')) { const u = db.users.find((x) => x.id === url.pathname.split('/').pop()); return u ? send(200, u) : send(404, {}); }
      if (url.pathname === '/auth/v1/user') { const u = db.users.find((x) => x.id === who); return u ? send(200, u) : send(401, {}); }
      if (url.pathname === '/auth/v1/otp') { const { email } = JSON.parse(raw), u = db.users.find((x) => x.email === email); return u ? send(200, {}) : send(422, { msg: 'Signups not allowed for otp' }); }
      if (url.pathname === '/auth/v1/verify') { const { email, token } = JSON.parse(raw), u = db.users.find((x) => x.email === email); return u && token === (codes[email] || '123456') ? send(200, { access_token: 'user:' + u.id }) : send(403, { msg: 'Token has expired or is invalid' }); }
      send(404, { message: 'not here: ' + url.pathname });
    } catch (e) { send(500, { message: String(e && e.stack || e) }); }
  });
  await new Promise((ok) => server.listen(port, '127.0.0.1', ok));
  base = 'http://localhost:' + server.address().port;
  for (const f of ['paddle-webhook', 'key-status']) if (!handlers[f]) { loading = f; await import(pathToFileURL(path.join(ROOT, 'supabase/functions', f, 'index.ts')).href); }
  return { base, stop: () => { globalThis.fetch = realFetch; server.close(); server.closeAllConnections(); } };
}
// A Paddle notification, signed the way Paddle signs it.
export async function paddle(base, secret, event) {
  const raw = JSON.stringify(event), ts = Math.floor(Date.now() / 1000);
  const h1 = crypto.createHmac('sha256', secret).update(ts + ':' + raw).digest('hex');
  const r = await fetch(base + '/functions/v1/paddle-webhook', { method: 'POST', headers: { 'Paddle-Signature': `ts=${ts};h1=${h1}` }, body: raw });
  return [r.status, await r.text()];
}
export const sale = (txn, user, prices) => ({ event_type: 'transaction.completed', data: { id: txn, custom_data: { user_id: user }, currency_code: 'USD',
  items: prices.map((p) => ({ price: { id: p, unit_price: { amount: '999' } }, quantity: 1 })),
  details: { totals: { grand_total: String(999 * prices.length) }, line_items: prices.map((p, i) => ({ id: 'txnitm_' + txn + '_' + i, price_id: p, quantity: 1 })) } } });
export const refund = (txn, type, lines, event = 'adjustment.updated', status = 'approved') => ({ event_type: event, data: { id: 'adj_' + txn, action: 'refund', type, status, transaction_id: txn, items: lines.map(([i, t]) => ({ type: t, item_id: 'txnitm_' + txn + '_' + i })) } });
