// Used by .github/workflows/store.yml: makes the Pulse key pair once and keeps it in the store database
// (public.signing_keys, service role only). Prints the private JWK to a file the job feeds to `supabase secrets set`,
// and the public half to stdout (public by design). Re-running finds the stored pair and reuses it, never a new one.
import fs from 'node:fs';
import { newKeyPair } from '../../supabase/functions/paddle-webhook/lib.js';
const url = process.env.SB_URL, sr = process.env.SB_SERVICE_ROLE;
const H = { apikey: sr, Authorization: 'Bearer ' + sr, 'Content-Type': 'application/json' };
let r = await fetch(url + '/rest/v1/signing_keys?name=eq.pulse&select=private_jwk,public_raw', { headers: H });
if (!r.ok) throw new Error('signing_keys read failed: ' + r.status + ' ' + await r.text());
let row = (await r.json())[0];
if (!row) {
  const k = await newKeyPair();
  row = { name: 'pulse', private_jwk: k.privateJwk, public_raw: k.publicRaw };
  r = await fetch(url + '/rest/v1/signing_keys', { method: 'POST', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify(row) });
  if (!r.ok) throw new Error('signing_keys write failed: ' + r.status + ' ' + await r.text());
}
fs.writeFileSync(process.env.JWK_OUT, JSON.stringify(row.private_jwk), { mode: 0o600 });
console.log(row.public_raw);
