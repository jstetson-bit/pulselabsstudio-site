-- 004 (2026-12-10): Pulse Dark Pro goes on sale. James, 17:56 ET: "So Pulse Paddle is now live ... get the pro version out."
-- Paddle (live, Pulse National LLC): product pro_01m9h33z8bv04m75ragvf9556j, price pri_01m9h34k1fqrqhgn7rg85bj5gr,
-- one-time USD 14.99, tax included.
-- 5 browsers per purchase (James, 18:52 ET: "it needs to cover as many browsers that they have open on their computer";
-- a browser = one Chrome/Edge profile, all its windows and tabs).
update public.products set paddle_price = 'pri_01m9h34k1fqrqhgn7rg85bj5gr', price_cents = 1499, active = true, seats = 5
 where id = 'pulse-dark-pro';

-- The Pulse key pair's private half, kept inside the store database too, so the nightly (encrypted) backup carries it:
-- Supabase secrets can't be read back, and a lost private key would mean no new keys could match the apps' public key.
-- Nobody but the service role can read this table (no policies).
create table if not exists public.signing_keys (
  name        text primary key,
  private_jwk jsonb not null,
  public_raw  text not null,
  created_at  timestamptz not null default now()
);
alter table public.signing_keys enable row level security;
