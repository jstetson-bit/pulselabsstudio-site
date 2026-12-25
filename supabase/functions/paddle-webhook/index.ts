// Supabase Edge Function: Paddle -> our orders + Pulse keys. Deploy: supabase functions deploy paddle-webhook --no-verify-jwt
// Secrets (supabase secrets set ...): PADDLE_WEBHOOK_SECRET, PLS_KEY_PRIVATE_JWK (JSON), RESEND_API_KEY (key email), and the built-in SUPABASE_URL,
// SUPABASE_SERVICE_ROLE_KEY. Paddle notification destination: https://<project>.supabase.co/functions/v1/paddle-webhook
import { paddleVerify, orderFromPaddle, productsToUnlock, refundedProducts, keyEmail, signPulseKey } from './lib.js';

const URL_ = Deno.env.get('SUPABASE_URL')!, SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: SR, Authorization: 'Bearer ' + SR, 'Content-Type': 'application/json' };
const db = (path: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + path, { ...init, headers: { ...H, ...(init.headers || {}) } });
// Anything the database could not do ends here with an error: Paddle gets no 200 and sends the message again, until the buyer has the key.
const must = async (path: string, init: RequestInit = {}) => {
  const r = await db(path, init);
  if (!r.ok) throw new Error((init.method || 'GET') + ' ' + path.split('?')[0] + ' answered ' + r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : [];
};

Deno.serve(async (req) => {
  const raw = await req.text();
  if (!(await paddleVerify(raw, req.headers.get('Paddle-Signature') || '', Deno.env.get('PADDLE_WEBHOOK_SECRET') || '')))
    return new Response('bad signature', { status: 401 });
  const evt = JSON.parse(raw);
  // A refund counts once Paddle approves it: usually as an update, and right at creation when no review was needed.
  if (/^adjustment\.(updated|created)$/.test(evt.event_type) && evt.data?.action === 'refund' && evt.data?.status === 'approved') {
    // Take back what was refunded and nothing else. Apps keep working offline until their next daily check; that's fine.
    const o = await must(`orders?provider_txn_id=eq.${encodeURIComponent(evt.data.transaction_id)}&select=id`);
    if (o[0]) {
      const its = await must(`order_items?order_id=eq.${o[0].id}&select=product_id,item_id`);
      const cat: Record<string, any> = {};
      for (const p of await must('products?select=id,bundle')) cat[p.id] = p;
      const back = refundedProducts(evt.data, its, cat);
      for (const pid of back.products)
        await must(`licenses?order_id=eq.${o[0].id}&product_id=eq.${encodeURIComponent(pid)}`, { method: 'PATCH', body: JSON.stringify({ revoked: true }) });
      const left = await must(`licenses?order_id=eq.${o[0].id}&revoked=eq.false&select=id`);
      if (back.whole || (back.products.length && !left.length)) await must(`orders?id=eq.${o[0].id}`, { method: 'PATCH', body: JSON.stringify({ status: 'refunded' }) });
    }
    return new Response('ok');
  }
  if (evt.event_type !== 'transaction.completed') return new Response('ignored');

  const prods = await must('products?select=id,name,systems,paddle_price,bundle');
  const byPrice: Record<string, any> = {}, byId: Record<string, any> = {};
  for (const p of prods) { byId[p.id] = p; if (p.paddle_price) byPrice[p.paddle_price] = p; }
  const order = orderFromPaddle(evt, byPrice);

  // the same payment is only ever recorded once (Paddle retries webhooks)
  const ins = await db('orders', { method: 'POST', headers: { Prefer: 'return=representation,resolution=ignore-duplicates' },
    body: JSON.stringify({ user_id: order.user_id, provider: order.provider, provider_txn_id: order.provider_txn_id,
                           status: order.status, currency: order.currency, total_cents: order.total_cents }) });
  const rows = await ins.json();
  let orderId = Array.isArray(rows) && rows.length ? rows[0].id : null;
  if (!orderId) {
    // Seen before. If an earlier try stopped half way (order saved, no key made), finish it: a paid order always gets its key.
    const old = (await must(`orders?provider_txn_id=eq.${encodeURIComponent(order.provider_txn_id)}&select=id,status`))[0];
    if (!old) return new Response('order not saved', { status: 500 }); // Paddle tries again later
    const have = await must(`licenses?order_id=eq.${old.id}&select=id`);
    if (have.length || old.status !== 'paid') return new Response('already recorded');
    orderId = old.id;
  }
  const saved = await must(`order_items?order_id=eq.${orderId}&select=product_id`);
  if (!saved.length) await must('order_items', { method: 'POST', body: JSON.stringify(order.items.map((i: any) => ({ order_id: orderId, product_id: i.product_id, price_id: i.price_id, item_id: i.item_id, quantity: i.quantity, unit_cents: i.unit_cents }))) });

  const jwk = JSON.parse(Deno.env.get('PLS_KEY_PRIVATE_JWK')!);
  const tag = (order.user_id || 'guest').replace(/-/g, '').slice(0, 10);
  const keys = [];
  for (const pid of productsToUnlock(order, byId))
    keys.push({ user_id: order.user_id, product_id: pid, order_id: orderId,
                pulse_key: await signPulseKey(jwk, { p: pid, o: String(orderId).slice(0, 8), u: tag, t: Math.floor(Date.now() / 1000) }) });
  if (keys.length) {
    const made = await db('licenses', { method: 'POST', body: JSON.stringify(keys) });
    if (!made.ok) return new Response('key not saved', { status: 500 }); // Paddle tries again, and the lines above finish it
  }
  // The key also goes to the buyer by email, so it can be pasted straight into the app (owner, 2026-12-10: "the key
  // lands in the buyer's email"). Needs the RESEND_API_KEY secret; without it the buyer still unlocks with the
  // 6-digit email code or sees the key on their account page. A failed email never fails the order.
  try {
    const rk = Deno.env.get('RESEND_API_KEY');
    if (rk && keys.length && order.user_id) {
      const u = await fetch(`${URL_}/auth/v1/admin/users/${order.user_id}`, { headers: { apikey: SR, Authorization: 'Bearer ' + SR } });
      const email = u.ok ? (await u.json()).email : '';
      if (email) {
        const mail = keyEmail(keys.map((k: any) => ({ id: k.product_id, name: byId[k.product_id]?.name || k.product_id, systems: byId[k.product_id]?.systems || [], key: k.pulse_key })));
        await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + rk, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: 'Pulse Labs Studio <support@pulselabsstudio.com>', to: [email], subject: mail.subject, text: mail.text }) });
      }
    }
  } catch (e) { console.warn('key email not sent:', String(e)); }
  if (order.unknown.length) console.warn('price ids not in the catalog:', order.unknown);
  return new Response('ok');
});
