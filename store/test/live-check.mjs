// Read-only questions to the live store: can an extension with no site permission talk to it? Changes nothing, sends no email.
//   node store/test/live-check.mjs
import fs from 'node:fs';
const cfg = fs.readFileSync(new URL('../../store-config.js', import.meta.url), 'utf8'), URL_ = /supabaseUrl: '([^']+)'/.exec(cfg)[1], ANON = /supabaseAnonKey: '([^']+)'/.exec(cfg)[1];
const Origin = 'chrome-extension://hlbokaadkohpdecphkcpipiagdmfnfai', out = []; const ok = (c, w) => out.push((c ? 'PASS ' : 'FAIL ') + w);
const allows = (r) => ['*', Origin].includes(r.headers.get('access-control-allow-origin'));
for (const [path, method] of [['/functions/v1/key-status', 'POST'], ['/auth/v1/otp', 'POST'], ['/auth/v1/verify', 'POST'], ['/rest/v1/licenses', 'GET']]) {
  const r = await fetch(URL_ + path, { method: 'OPTIONS', headers: { Origin, 'Access-Control-Request-Method': method, 'Access-Control-Request-Headers': 'apikey,authorization,content-type' } });
  const h = (r.headers.get('access-control-allow-headers') || '').toLowerCase(); ok(r.ok && allows(r) && (h === '*' || ['apikey', 'authorization', 'content-type'].every((x) => h.includes(x))), `${path} lets an extension ask (${r.status}, ${r.headers.get('access-control-allow-origin')})`);
}
const H = { Origin, apikey: ANON, Authorization: 'Bearer ' + ANON, 'Content-Type': 'application/json' };
let r = await fetch(URL_ + '/functions/v1/key-status', { method: 'POST', headers: H, body: JSON.stringify({ key: 'PLS1-not-a-real-key' }) }); ok(r.ok && allows(r) && (await r.json()).known === false, 'the key check answers, and knows a made-up key is not one of ours');
r = await fetch(URL_ + '/rest/v1/licenses?select=pulse_key&limit=1', { headers: H }); ok(r.ok && allows(r) && (await r.json()).length === 0, 'nobody can list keys without signing in');
r = await fetch(URL_ + '/rest/v1/products?select=id,name,price_cents,paddle_price&order=sort.asc', { headers: H }); const p = await r.json(); ok(r.ok && Array.isArray(p), 'on sale right now: ' + p.map((x) => `${x.name} $${(x.price_cents / 100).toFixed(2)}`).join(', '));
console.log(out.join('\n')); process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
