// store/open-pro.mjs: opens a product only when its price is in AND Chrome has the right version. node store/test/open-pro.test.mjs
import { newer, versionIn, run } from '../open-pro.mjs';
const out = []; const ok = (c, w) => out.push((c ? 'PASS ' : 'FAIL ') + w);
ok(newer('0.2.0', '0.2.0') && newer('0.10.0', '0.2.0') && newer('1.0', '0.2.0') && !newer('0.1.9', '0.2.0') && !newer('', '0.2.0'), 'versions compare as numbers');
ok(versionIn('<app><updatecheck codebase="https://x/y_0_2_0_0.crx" fp="" hash_sha256="z" size="5" status="ok" version="0.2.0"/></app>') === '0.2.0' && versionIn('<updatecheck status="noupdate"/>') === '', 'reads the version out of Chrome\'s answer');
const world = (row, live) => { const db = { row: row && { ...row }, patches: [] }; db.get = async (u, o = {}) => { if (u.startsWith('https://clients2.')) return new Response(`<updatecheck version="${live}"/>`); if (o.method === 'PATCH') { const b = JSON.parse(o.body); db.patches.push(b); Object.assign(db.row, b); return new Response(null, { status: 204 }); } return new Response(JSON.stringify(db.row ? [db.row] : [])); }; return db; };
const W = (price) => [{ product: 'p', name: 'P', paddle_price: price, chrome_item: 'x', from_version: '0.2.0' }], go = async (row, live, price, dry) => { const d = world(row, live); const r = await run({ watch: W(price), url: '', key: 'k', dry, get: d.get, say: () => {} }); return [r[0][1], d]; };
const off = { id: 'p', paddle_price: null, price_cents: 999, active: false };
let [t, d] = await go(null, '0.2.0', 'pri_1'); ok(/not in the store database/.test(t), 'no row yet: says so');
[t, d] = await go(off, '0.2.0', ''); ok(/waiting for its Paddle price/.test(t) && !d.row.active, 'no price: stays closed');
[t, d] = await go(off, '0.1.1', 'pri_1'); ok(/waiting for Chrome/.test(t) && !d.row.active && d.row.paddle_price === 'pri_1', 'old version in the store: price saved, stays closed');
[t, d] = await go(off, '0.2.0', 'pri_1'); ok(/goes ON SALE now at \$9\.99/.test(t) && d.row.active, 'both ready: on sale');
[t, d] = await go({ ...off, active: true, paddle_price: 'pri_1' }, '0.2.0', 'pri_1'); ok(t === 'on sale' && !d.patches.length, 'already on sale: nothing is touched');
[t, d] = await go(off, '0.2.0', 'pri_1', true); ok(/would go ON SALE/.test(t) && !d.patches.length, 'a dry run changes nothing');
console.log(out.join('\n')); process.exit(out.some((l) => l.startsWith('FAIL')) ? 1 : 0);
