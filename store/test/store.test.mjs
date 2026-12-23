// The money path, end to end, against the real server functions: a signed Paddle sale -> order -> key -> email -> refund.
//   node store/test/store.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { db, mails, state, start, paddle, sale, refund } from './fake-supabase.mjs';
import { newKeyPair, checkPulseKey } from '../../supabase/functions/paddle-webhook/lib.js';
const out = []; const ok = (c, w) => out.push((c ? 'PASS ' : 'FAIL ') + w);
const kp = await newKeyPair(), S = 'whsec_test', ann = 'aaaaaaaa-0000-4000-8000-000000000001';
const srv = await start({ secret: S, jwk: kp.privateJwk });
db.users.push({ id: ann, email: 'ann@example.com' });
// the catalog rows come out of the migration itself, so the test fails if the migration is wrong
const sql = fs.readFileSync(path.resolve(import.meta.dirname, '../../supabase/migrations/005_extension_pros.sql'), 'utf8');
for (const m of sql.matchAll(/\('([\w-]+)',\s*'([^']+)',\s*'([^']+)',\s*'\{(\w+)\}',\s*(\d+),\s*(\d+),\s*(\d+)\)/g))
  db.products.push({ id: m[1], name: m[2], purpose: m[3], systems: [m[4]], price_cents: +m[5], sort: +m[6], seats: +m[7], bundle: [], active: false, paddle_price: 'pri_' + m[1] });
db.products.push({ id: 'pulse-dark-pro', name: 'Pulse Darkmode Pro', systems: ['chrome'], price_cents: 1499, seats: 5, bundle: [], active: true, paddle_price: 'pri_dark' });
ok(db.products.length === 3 && db.products[0].price_cents === 999 && db.products[1].seats === 5 && !db.products[0].active, 'the migration adds both products: $9.99, 5 browsers, switched off');
const lic = (p) => db.licenses.filter((l) => l.product_id === p);
const F = 'pri_pulse-focus-pro', M = 'pri_plsmark-pro';

ok((await fetch(srv.base + '/functions/v1/paddle-webhook', { method: 'POST', headers: { 'Paddle-Signature': 'ts=1;h1=00' }, body: '{}' })).status === 401, 'a notice that is not signed by Paddle is refused');
let r = await paddle(srv.base, S, sale('txn_1', ann, [F]));
ok(r[0] === 200 && lic('pulse-focus-pro').length === 1, 'a Pulse Focus Pro sale makes one key');
const key = lic('pulse-focus-pro')[0].pulse_key;
ok(!!(await checkPulseKey(kp.publicRaw, key, 'pulse-focus-pro')) && !(await checkPulseKey(kp.publicRaw, key, 'plsmark-pro')), 'the key opens Pulse Focus and nothing else');
const m1 = mails[0]; ok(m1.to[0] === 'ann@example.com' && m1.subject === 'Your Pulse Focus Pro key' && m1.text.includes(key) && /click Pulse Focus in your browser's toolbar/.test(m1.text) && !/Pulse Dark/.test(m1.text), 'the email carries the key and says how to unlock Pulse Focus, not Pulse Dark');
r = await paddle(srv.base, S, sale('txn_1', ann, [F])); ok(r[1] === 'already recorded' && lic('pulse-focus-pro').length === 1, 'the same sale sent twice makes no second key');

state.failNext.licenses = 1; // the database hiccups right after the order is saved
r = await paddle(srv.base, S, sale('txn_2', ann, [M])); ok(r[0] === 500 && lic('plsmark-pro').length === 0, 'a hiccup while saving the key answers "try again"');
r = await paddle(srv.base, S, sale('txn_2', ann, [M])); ok(r[0] === 200 && lic('plsmark-pro').length === 1 && db.order_items.filter((i) => i.price_id === M).length === 1, 'Paddle\'s next try finishes it: the buyer gets the key');
ok(/PlsMark Pro/.test(mails.at(-1).subject) && /click PlsMark in your browser's toolbar/.test(mails.at(-1).text), 'the PlsMark email says how to unlock PlsMark');

await paddle(srv.base, S, sale('txn_3', ann, [F, M])); const two = db.licenses.filter((l) => l.order_id === db.orders.at(-1).id);
ok(two.length === 2 && mails.at(-1).subject === 'Your Pulse Focus Pro and PlsMark Pro keys', 'two products in one sale make two keys and one email');
await paddle(srv.base, S, refund('txn_3', 'partial', [[0, 'full']])); ok(two.find((l) => l.product_id === 'pulse-focus-pro').revoked && !two.find((l) => l.product_id === 'plsmark-pro').revoked && db.orders.at(-1).status === 'paid', 'refunding one of two takes back only that one');
await paddle(srv.base, S, refund('txn_3', 'partial', [[1, 'full']])); ok(two.every((l) => l.revoked) && db.orders.at(-1).status === 'refunded', 'refunding the other one closes the order');
await paddle(srv.base, S, refund('txn_2', 'partial', [[0, 'partial']])); ok(!lic('plsmark-pro')[0].revoked, 'money back on part of a line keeps the key');
await paddle(srv.base, S, refund('txn_2', 'full', [[0, 'full']], 'adjustment.created', 'pending_approval')); ok(!lic('plsmark-pro')[0].revoked, 'a refund still waiting on approval changes nothing');
await paddle(srv.base, S, refund('txn_2', 'full', [[0, 'full']], 'adjustment.created')); ok(lic('plsmark-pro')[0].revoked, 'a refund approved on the spot takes the key back');
r = await paddle(srv.base, S, sale('txn_2', ann, [M])); ok(r[1] === 'already recorded' && lic('plsmark-pro').filter((l) => !l.revoked).length === 0, 'an old sale notice after a refund makes no new key');
await paddle(srv.base, S, sale('txn_4', ann, ['pri_dark'])); ok(/open Pulse Darkmode's settings/.test(mails.at(-1).text) && lic('pulse-dark-pro').length === 1, 'Pulse Darkmode Pro still sells as before');
const pre = await fetch(srv.base + '/functions/v1/key-status', { method: 'OPTIONS', headers: { Origin: 'chrome-extension://abc' } }); ok(pre.headers.get('access-control-allow-origin') === '*', 'the key check answers extensions that have no site permission');
console.log(out.join('\n')); srv.stop(); process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
