-- 005 (2026-12-22): Pulse Focus Pro and PlsMark Pro, the Chrome extensions' one-time unlocks. James, 20:47 CT: "Let's get
-- that rolling." $9.99 once each, tax included, 5 browsers per purchase (house price; same terms as Pulse Darkmode Pro).
-- Both start switched OFF (active=false). store/open-pro.mjs puts each one on sale by itself once two things are true:
-- its Paddle price id is filled in, and Chrome has published the version that can take a key (James, 2026-12-10: "let's
-- better safe than sorry. We just wait."), so nobody ever pays for a key they can't use yet.
insert into public.products (id, name, purpose, systems, price_cents, sort, seats) values
  ('pulse-focus-pro', 'Pulse Focus Pro', 'Schedules, Lockdown, your own block message and stats. One time.',              '{chrome}', 999, 62, 5),
  ('plsmark-pro',     'PlsMark Pro',     'The full screenshot editor: highlighter, hide, colors, steps and stamp. One time.', '{chrome}', 999, 63, 5)
on conflict (id) do nothing;

-- Which line of the payment each product was, so refunding one of two products takes back only that one.
alter table public.order_items add column if not exists item_id text;
