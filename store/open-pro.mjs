// Puts each Pro product on sale by itself, once two things are true:
//   1. its Paddle price id is filled in (store/open-pro.json), and
//   2. Chrome has published the version that can take a key (James, 2026-12-10: "let's better safe than sorry. We just wait.").
// Run every half hour by .github/workflows/open-pro.yml. Safe to run again: what is on sale stays as it is, nothing is ever
// switched off here. DRY=true only says what it would do. Env: SB_URL, SB_SERVICE_ROLE (never printed).
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

export const newer = (have, need) => { const a = String(have || '0').split('.').map(Number), b = need.split('.').map(Number); for (let i = 0; i < Math.max(a.length, b.length); i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0); } return true; };
export const versionIn = (xml) => (/<updatecheck[^>]*\bversion="([\d.]+)"/.exec(xml) || [])[1] || '';
// The version Chrome hands out to people right now (the same question every Chrome asks when it looks for updates).
export async function chromeVersion(item, get = fetch) {
  const u = 'https://clients2.google.com/service/update2/crx?response=updatecheck&os=win&arch=x86-64&os_arch=x86-64&prod=chromecrx&prodchannel=&prodversion=9999.0.9999.0&lang=en-US&acceptformat=crx3,puff&x=id%3D' + item + '%26installsource%3Dondemand%26uc';
  const r = await get(u); if (!r.ok) throw new Error('Chrome did not answer (' + r.status + ')'); return versionIn(await r.text());
}
export async function run({ watch, url, key, dry, get = fetch, say = console.log }) {
  const H = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  const rest = (q, o) => get(url + '/rest/v1/products?' + q, Object.assign({ headers: H }, o));
  const put = async (id, body) => { if (dry) return true; const r = await rest('id=eq.' + id, { method: 'PATCH', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error(id + ': the store database said ' + r.status); return true; };
  const out = [];
  for (const w of watch) {
    const line = (t) => { out.push([w.product, t]); say(w.name + ': ' + t); };
    const r = await rest('select=id,paddle_price,price_cents,active&id=eq.' + w.product); if (!r.ok) throw new Error('the store database said ' + r.status);
    const row = (await r.json())[0]; if (!row) { line('not in the store database yet (run "Store server", task setup)'); continue; }
    if (w.paddle_price && row.paddle_price !== w.paddle_price) { await put(w.product, { paddle_price: w.paddle_price }); row.paddle_price = w.paddle_price; say(w.name + ': price id ' + (dry ? 'would be ' : '') + 'filled in'); }
    if (row.active) { line('on sale'); continue; }
    if (!row.paddle_price) { line('waiting for its Paddle price'); continue; }
    const live = await chromeVersion(w.chrome_item, get);
    if (!live || !newer(live, w.from_version)) { line('waiting for Chrome to publish ' + w.from_version + ' (people get ' + (live || 'nothing') + ' now)'); continue; }
    await put(w.product, { active: true }); line((dry ? 'would go' : 'goes') + ' ON SALE now at $' + (row.price_cents / 100).toFixed(2) + ' (Chrome has ' + live + ')');
  }
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const watch = JSON.parse(fs.readFileSync(new URL('./open-pro.json', import.meta.url), 'utf8'));
  const out = await run({ watch, url: process.env.SB_URL, key: process.env.SB_SERVICE_ROLE, dry: process.env.DRY === 'true' });
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, out.map(([p, t]) => `- \`${p}\`: ${t}`).join('\n') + '\n');
}
