// Supabase Edge Function: is this Pulse key still good, and may this browser use it?
// Deploy: supabase functions deploy key-status --no-verify-jwt
// The key itself is checked offline by the apps. This answers refunds and seats (003_pro_seats.sql):
//   { key }                                  -> { known, revoked, product }               (older apps)
//   { key, install, label, claim? }          -> + seat: 'ok' | 'full' | 'lost', used, browsers
//   { key, install, label, move: true }      -> needs the buyer's sign-in (Authorization: Bearer <token from the
//                                               6-digit email code); frees the least recently used seat if full
//   { key, install, release: true }          -> this browser gives its seat back
const URL_ = Deno.env.get('SUPABASE_URL')!, SR = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization' };
const IDLE_DAYS = 60;
const H = { apikey: SR, Authorization: 'Bearer ' + SR, 'Content-Type': 'application/json' };
const json = (o: unknown) => new Response(JSON.stringify(o), { headers: { ...CORS, 'Content-Type': 'application/json' } });
const rest = (path: string, init: RequestInit = {}) => fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers || {}) } });
// "I could not look" is never "no such key": the app then trusts its own check of the key and asks again later.
const read = async (path: string) => { const r = await rest(path); if (!r.ok) throw new Error('read ' + r.status); return await r.json(); };
const now = () => new Date().toISOString();

Deno.serve(async (req) => {
  try { return await answer(req); }
  catch (e) { console.warn(String(e)); return new Response(JSON.stringify({ error: 'The Pulse Labs server is busy. Try again in a minute.' }), { status: 503, headers: { ...CORS, 'Content-Type': 'application/json' } }); }
});
async function answer(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { /* empty */ }
  const key = String(b.key || '').trim();
  if (!/^PLS1-[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{40,}$/.test(key) || key.length > 1000) return json({ known: false });
  const rows = await read(`licenses?select=id,user_id,revoked,product_id&pulse_key=eq.${encodeURIComponent(key)}`);
  if (!rows.length) return json({ known: false });
  const lic = rows[0];
  const out: Record<string, unknown> = { known: true, revoked: !!lic.revoked, product: lic.product_id };
  const install = String(b.install || '').slice(0, 64);
  if (!install || !/^[A-Za-z0-9_-]{8,64}$/.test(install) || lic.revoked) return json(out);
  const label = String(b.label || '').replace(/[^\w .,()+-]/g, '').slice(0, 60);

  // seats this purchase may hold
  const limit = Math.max(1, ((await read(`products?select=seats&id=eq.${encodeURIComponent(lic.product_id)}`))[0] || {}).seats || 5);
  // a seat not seen for 60 days frees itself
  const idle = new Date(Date.now() - IDLE_DAYS * 864e5).toISOString();
  await rest(`pro_seats?license_id=eq.${lic.id}&released_at=is.null&last_seen=lt.${idle}`, { method: 'PATCH', body: JSON.stringify({ released_at: now(), released_why: 'idle' }) });

  const activeQ = () => read(`pro_seats?select=id,install_id,label,last_seen&license_id=eq.${lic.id}&released_at=is.null&order=last_seen.asc`);
  let active = await activeQ();
  const mine = active.find((s: { install_id: string }) => s.install_id === install);

  if (b.release) {
    if (mine) await rest(`pro_seats?id=eq.${mine.id}`, { method: 'PATCH', body: JSON.stringify({ released_at: now(), released_why: 'removed' }) });
    return json({ ...out, seat: 'released' });
  }
  if (mine) {
    await rest(`pro_seats?id=eq.${mine.id}`, { method: 'PATCH', body: JSON.stringify({ last_seen: now(), label: label || mine.label }) });
    return json({ ...out, seat: 'ok', used: active.length, limit });
  }
  // Not seated. Moved away on purpose? Then a plain check-in doesn't take it back; the owner must move it here.
  if (!b.claim && !b.move) {
    const lr = await read(`pro_seats?select=released_why&license_id=eq.${lic.id}&install_id=eq.${encodeURIComponent(install)}&order=released_at.desc&limit=1`);
    if (lr.length && lr[0].released_why === 'moved') return json({ ...out, seat: 'lost', used: active.length, limit, browsers: active.map((s: { label: string }) => s.label) });
  }
  if (active.length >= limit) {
    if (!b.move) return json({ ...out, seat: 'full', used: active.length, limit, browsers: active.map((s: { label: string }) => s.label) });
    // Move it here: only the buyer (signed in with the code from their own email) may free a seat.
    const tok = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    const u = await fetch(`${URL_}/auth/v1/user`, { headers: { apikey: SR, Authorization: 'Bearer ' + tok } });
    const user = u.ok ? await u.json() : null;
    if (!user || !user.id || user.id !== lic.user_id) return json({ ...out, seat: 'full', used: active.length, limit, browsers: active.map((s: { label: string }) => s.label), error: 'not-owner' });
    const oldest = active[0];
    await rest(`pro_seats?id=eq.${oldest.id}`, { method: 'PATCH', body: JSON.stringify({ released_at: now(), released_why: 'moved' }) });
    out.movedFrom = oldest.label;
  }
  const ins = await rest('pro_seats', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ license_id: lic.id, install_id: install, label }) });
  active = await activeQ();
  return json({ ...out, seat: ins.ok || active.some((s: { install_id: string }) => s.install_id === install) ? 'ok' : 'full', used: active.length, limit });
}
