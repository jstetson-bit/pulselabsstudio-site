// Supabase Edge Function: Paddle -> our orders + Pulse keys. Deploy: supabase functions deploy paddle-webhook --no-verify-jwt
// Secrets (supabase secrets set ...): PADDLE_WEBHOOK_SECRET, PLS_KEY_PRIVATE_JWK (JSON), RESEND_API_KEY (key email), and the built-in SUPABASE_URL,
// SUPABASE_SERVICE_ROLE_KEY. Paddle notification destination: https://<project>.supabase.co/functions/v1/paddle-webhook
import { paddleVerify, orderFromPaddle, productsToUnlock, signPulseKey } from './lib.js';

const URL_ = Deno.env.get('SUPABASE_URL')!, SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const H = { apikey: SR, Authorization: 'Bearer ' + SR, 'Content-Type': 'application/json' };
const db = (path: string, init: RequestInit = {}) => fetch(URL_ + '/rest/v1/' + path, { ...init, headers: { ...H, ...(init.headers || {}) } });

Deno.serve(async (req) => {
  const raw = await req.text();
  if (!(await paddleVerify(raw, req.headers.get('Paddle-Signature') || '', Deno.env.get('PADDLE_WEBHOOK_SECRET') || '')))
    return new Response('bad signature', { status: 401 });
  const evt = JSON.parse(raw);
  if (evt.event_type === 'adjustment.updated' && evt.data?.action === 'refund' && evt.data?.status === 'approved') {
    // refund: mark the order refunded and revoke its keys (apps keep working offline until they re-check; that's fine)
    const o = await (await db(`orders?provider_txn_id=eq.${encodeURIComponent(evt.data.transaction_id)}&select=id`)).json();
    if (o[0]) {
      await db(`orders?id=eq.${o[0].id}`, { method: 'PATCH', body: JSON.stringify({ status: 'refunded' }) });
      await db(`licenses?order_id=eq.${o[0].id}`, { method: 'PATCH', body: JSON.stringify({ revoked: true }) });
    }
    return new Response('ok');
  }
  if (evt.event_type !== 'transaction.completed') return new Response('ignored');

  const prods = await (await db('products?select=id,name,paddle_price,bundle')).json();
  const byPrice: Record<string, any> = {}, byId: Record<string, any> = {};
  for (const p of prods) { byId[p.id] = p; if (p.paddle_price) byPrice[p.paddle_price] = p; }
  const order = orderFromPaddle(evt, byPrice);

  // the same payment is only ever recorded once (Paddle retries webhooks)
  const ins = await db('orders', { method: 'POST', headers: { Prefer: 'return=representation,resolution=ignore-duplicates' },
    body: JSON.stringify({ user_id: order.user_id, provider: order.provider, provider_txn_id: order.provider_txn_id,
                           status: order.status, currency: order.currency, total_cents: order.total_cents }) });
  const rows = await ins.json();
  if (!Array.isArray(rows) || !rows.length) return new Response('already recorded');
  const orderId = rows[0].id;
  await db('order_items', { method: 'POST', body: JSON.stringify(order.items.map((i: any) => ({ order_id: orderId, product_id: i.product_id, price_id: i.price_id, quantity: i.quantity, unit_cents: i.unit_cents }))) });

  const jwk = JSON.parse(Deno.env.get('PLS_KEY_PRIVATE_JWK')!);
  const tag = (order.user_id || 'guest').replace(/-/g, '').slice(0, 10);
  const keys = [];
  for (const pid of productsToUnlock(order, byId))
    keys.push({ user_id: order.user_id, product_id: pid, order_id: orderId,
                pulse_key: await signPulseKey(jwk, { p: pid, o: String(orderId).slice(0, 8), u: tag, t: Math.floor(Date.now() / 1000) }) });
  if (keys.length) await db('licenses', { method: 'POST', body: JSON.stringify(keys) });
  // The key also goes to the buyer by email, so it can be pasted straight into the app (owner, 2026-12-10: "the key
  // lands in the buyer's email"). Needs the RESEND_API_KEY secret; without it the buyer still unlocks with the
  // 6-digit email code or sees the key on their account page. A failed email never fails the order.
  try {
    const rk = Deno.env.get('RESEND_API_KEY');
    if (rk && keys.length && order.user_id) {
      const u = await fetch(`${URL_}/auth/v1/admin/users/${order.user_id}`, { headers: { apikey: SR, Authorization: 'Bearer ' + SR } });
      const email = u.ok ? (await u.json()).email : '';
      if (email) {
        const names = keys.map((k) => (byId[k.product_id] && byId[k.product_id].name) || k.product_id);
        const lines = keys.map((k, i) => `${names[i]}:\n${k.pulse_key}`).join('\n\n');
        const text = `Thank you for buying ${names.join(', ')}.\n\nYour key:\n\n${lines}\n\n` +
          `To unlock: open Pulse Dark's settings, paste the key in the Pro box and tap the check mark. ` +
          `Or tap "Email me a code" and use this email address. One purchase works on 3 browsers at a time; ` +
          `every Chrome or Edge signed into your browser account picks it up by itself.\n\n` +
          `Your keys are also on your account page: https://pulselabsstudio.com/account.html\n` +
          `Questions or a refund: support@pulselabsstudio.com\n\nPulse Labs Studio`;
        await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + rk, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: 'Pulse Labs Studio <support@pulselabsstudio.com>', to: [email], subject: `Your ${names[0]} key`, text }) });
      }
    }
  } catch (e) { console.warn('key email not sent:', String(e)); }
  if (order.unknown.length) console.warn('price ids not in the catalog:', order.unknown);
  return new Response('ok');
});
